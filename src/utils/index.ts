import {
  CrashSample,
  LabelRecord,
  AnnotationLabel,
  ConflictFlag,
  ConflictReason,
  ConflictSeverity,
  KnownCluster,
} from '../types';
import { storageService } from '../services/storage';

export const REPRO_CONFIDENCE_THRESHOLD = 3;

export function validateSampleForInfoGap(sample: CrashSample): boolean {
  return !sample.version || !sample.device;
}

export function validateLabelsForConflict(
  sampleId: string,
  newLabels: AnnotationLabel[]
): ConflictFlag | null {
  const hasKnownCluster = newLabels.includes('known_cluster');
  const hasNewClusterCandidate = newLabels.includes('new_cluster_candidate');
  
  if (hasKnownCluster && hasNewClusterCandidate) {
    return {
      id: '',
      sampleId,
      reason: 'known_vs_new_cluster',
      severity: 'high' as ConflictSeverity,
      description: '样本不能同时标注为"已知簇"和"新簇候选"',
      resolved: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  const existingRecord = storageService.getLabelRecordBySampleId(sampleId);
  if (existingRecord) {
    const hasReproducible = newLabels.includes('reproducible');
    const hasNotReproducible = newLabels.includes('not_reproducible');
    const existingReproducible = existingRecord.labels.includes('reproducible');
    const existingNotReproducible = existingRecord.labels.includes('not_reproducible');

    if ((hasReproducible && existingNotReproducible) || 
        (hasNotReproducible && existingReproducible)) {
      return {
        id: '',
        sampleId,
        reason: 'reproducible_vs_not' as ConflictReason,
        severity: 'medium' as ConflictSeverity,
        description: '复现状态标注与历史记录冲突',
        resolved: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    }

    const hasFixCandidate = newLabels.includes('fix_candidate');
    const existingFixCandidate = existingRecord.labels.includes('fix_candidate');
    if (hasFixCandidate !== existingFixCandidate && 
        existingRecord.labels.length > 0 &&
        hasFixCandidate) {
      return {
        id: '',
        sampleId,
        reason: 'fix_candidate_conflict' as ConflictReason,
        severity: 'low' as ConflictSeverity,
        description: '修复候选状态与历史记录不一致',
        resolved: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    }
  }

  return null;
}

export function validateReproForFixCandidate(confidence: number): boolean {
  return confidence >= REPRO_CONFIDENCE_THRESHOLD;
}

export function matchClusters(sample: CrashSample, clusters: KnownCluster[]): KnownCluster[] {
  return clusters.filter(cluster => {
    const versionMatch = cluster.affectedVersions.includes(sample.version);
    const deviceMatch = cluster.affectedDevices.some(d => 
      sample.device.toLowerCase().includes(d.toLowerCase()) ||
      d.toLowerCase().includes(sample.device.toLowerCase())
    );
    const signatureMatch = sample.stackTrace.includes(cluster.signature) ||
                          sample.errorMessage.includes(cluster.signature);
    return versionMatch && (deviceMatch || signatureMatch);
  });
}

export function getSampleStats(samples: CrashSample[]): {
  total: number;
  pending: number;
  annotated: number;
  confirmed: number;
  infoGap: number;
  archived: number;
  withConflicts: number;
} {
  const conflicts = storageService.getConflicts();
  const conflictSampleIds = new Set(conflicts.filter(c => !c.resolved).map(c => c.sampleId));

  return {
    total: samples.length,
    pending: samples.filter(s => s.status === 'pending').length,
    annotated: samples.filter(s => s.status === 'annotated').length,
    confirmed: samples.filter(s => s.status === 'confirmed').length,
    infoGap: samples.filter(s => s.status === 'info_gap').length,
    archived: samples.filter(s => s.status === 'archived').length,
    withConflicts: samples.filter(s => conflictSampleIds.has(s.id)).length,
  };
}

export function calculateBatchProgress(batch: { sampleIds: string[]; totalCount: number }): number {
  if (batch.totalCount === 0) return 0;
  return Math.round((batch.sampleIds.length / batch.totalCount) * 100);
}

export function filterSamples(
  samples: CrashSample[],
  filters: {
    searchText?: string;
    version?: string;
    device?: string;
    status?: string[];
    hasConflict?: boolean;
  }
): CrashSample[] {
  let filtered = [...samples];

  if (filters.searchText) {
    const searchLower = filters.searchText.toLowerCase();
    filtered = filtered.filter(s => 
      s.sampleNo.toLowerCase().includes(searchLower) ||
      s.errorMessage.toLowerCase().includes(searchLower) ||
      s.stackTrace.toLowerCase().includes(searchLower)
    );
  }

  if (filters.version) {
    filtered = filtered.filter(s => s.version === filters.version);
  }

  if (filters.device) {
    filtered = filtered.filter(s => s.device.toLowerCase().includes(filters.device!.toLowerCase()));
  }

  if (filters.status && filters.status.length > 0) {
    filtered = filtered.filter(s => filters.status!.includes(s.status));
  }

  if (filters.hasConflict !== undefined) {
    const conflicts = storageService.getConflicts();
    const conflictSampleIds = new Set(
      conflicts.filter(c => !c.resolved).map(c => c.sampleId)
    );
    filtered = filtered.filter(s => 
      filters.hasConflict ? conflictSampleIds.has(s.id) : !conflictSampleIds.has(s.id)
    );
  }

  return filtered;
}

export function getUniqueVersions(samples: CrashSample[]): string[] {
  const versions = new Set(samples.map(s => s.version).filter(v => v));
  return Array.from(versions).sort();
}

export function getUniqueDevices(samples: CrashSample[]): string[] {
  const devices = new Set(samples.map(s => s.device).filter(d => d));
  return Array.from(devices).sort();
}

export function groupSamplesByStatus(samples: CrashSample[]): Record<string, CrashSample[]> {
  return samples.reduce((acc, sample) => {
    const status = sample.status;
    if (!acc[status]) {
      acc[status] = [];
    }
    acc[status].push(sample);
    return acc;
  }, {} as Record<string, CrashSample[]>);
}

export function exportToJSON(data: unknown): string {
  return JSON.stringify(data, null, 2);
}

export function exportToCSV(data: Record<string, unknown>[]): string {
  if (data.length === 0) return '';
  
  const headers = Object.keys(data[0]);
  const rows = data.map(row => 
    headers.map(header => {
      const value = row[header];
      if (value === null || value === undefined) return '';
      if (typeof value === 'string' && value.includes(',')) {
        return `"${value.replace(/"/g, '""')}"`;
      }
      return String(value);
    }).join(',')
  );
  
  return [headers.join(','), ...rows].join('\n');
}
