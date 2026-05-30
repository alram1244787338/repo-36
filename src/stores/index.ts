import { useState, useEffect, useCallback } from 'react';
import { CrashSample, LabelRecord, KnownCluster, FilterState, AnnotationLabel } from '../types';
import { storageService } from '../services/storage';
import { validateSampleForInfoGap, matchClusters, getSampleStats, filterSamples } from '../utils';

export function useSamples() {
  const [samples, setSamples] = useState<CrashSample[]>([]);
  const [loading, setLoading] = useState(true);

  const loadSamples = useCallback(() => {
    const data = storageService.getSamples();
    setSamples(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadSamples();
  }, [loadSamples]);

  const addSamples = useCallback((newSamples: Omit<CrashSample, 'id' | 'createdAt' | 'updatedAt'>[]) => {
    const added = storageService.addSamples(newSamples);
    loadSamples();
    return added;
  }, [loadSamples]);

  const updateSample = useCallback((id: string, updates: Partial<CrashSample>) => {
    const updated = storageService.updateSample(id, updates);
    loadSamples();
    return updated;
  }, [loadSamples]);

  const deleteSample = useCallback((id: string) => {
    const result = storageService.deleteSample(id);
    loadSamples();
    return result;
  }, [loadSamples]);

  return {
    samples,
    loading,
    addSamples,
    updateSample,
    deleteSample,
    refresh: loadSamples,
  };
}

export function useClusters() {
  const [clusters, setClusters] = useState<KnownCluster[]>([]);
  const [loading, setLoading] = useState(true);

  const loadClusters = useCallback(() => {
    const data = storageService.getClusters();
    setClusters(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadClusters();
  }, [loadClusters]);

  const addCluster = useCallback((cluster: Omit<KnownCluster, 'id' | 'createdAt' | 'updatedAt'>) => {
    const added = storageService.addCluster(cluster);
    loadClusters();
    return added;
  }, [loadClusters]);

  const updateCluster = useCallback((id: string, updates: Partial<KnownCluster>) => {
    const updated = storageService.updateCluster(id, updates);
    loadClusters();
    return updated;
  }, [loadClusters]);

  return {
    clusters,
    loading,
    addCluster,
    updateCluster,
    refresh: loadClusters,
  };
}

export function useLabelRecords() {
  const [records, setRecords] = useState<LabelRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const loadRecords = useCallback(() => {
    const data = storageService.getLabelRecords();
    setRecords(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  const upsertRecord = useCallback((
    sampleId: string,
    labels: AnnotationLabel[],
    annotator: string
  ) => {
    const record = storageService.upsertLabelRecord(sampleId, labels, annotator);
    loadRecords();
    return record;
  }, [loadRecords]);

  const getRecordBySampleId = useCallback((sampleId: string) => {
    return records.find(r => r.sampleId === sampleId) || null;
  }, [records]);

  return {
    records,
    loading,
    upsertRecord,
    getRecordBySampleId,
    refresh: loadRecords,
  };
}

export function useSampleFilter(samples: CrashSample[]) {
  const [filters, setFilters] = useState<FilterState>({
    searchText: '',
    version: undefined,
    device: undefined,
    status: undefined,
    labels: undefined,
    hasConflict: undefined,
    dateRange: undefined,
  });

  const updateFilters = useCallback((newFilters: Partial<FilterState>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters({
      searchText: '',
      version: undefined,
      device: undefined,
      status: undefined,
      labels: undefined,
      hasConflict: undefined,
      dateRange: undefined,
    });
  }, []);

  const filteredSamples = filterSamples(samples, {
    searchText: filters.searchText,
    version: filters.version,
    device: filters.device,
    status: filters.status,
    hasConflict: filters.hasConflict,
  });

  return {
    filters,
    updateFilters,
    resetFilters,
    filteredSamples,
  };
}

export function useSampleStats(samples: CrashSample[]) {
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    annotated: 0,
    confirmed: 0,
    infoGap: 0,
    archived: 0,
    withConflicts: 0,
  });

  useEffect(() => {
    setStats(getSampleStats(samples));
  }, [samples]);

  return stats;
}

export function useMatchedClusters(sample: CrashSample, clusters: KnownCluster[]) {
  const [matchedClusters, setMatchedClusters] = useState<KnownCluster[]>([]);

  useEffect(() => {
    setMatchedClusters(matchClusters(sample, clusters));
  }, [sample, clusters]);

  return matchedClusters;
}

export function useSelection() {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const toggleSelection = useCallback((id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const selectAll = useCallback((ids: string[]) => {
    setSelectedIds(new Set(ids));
  }, []);

  const clearSelection = useCallback(() => {
    setSelectedIds(new Set());
  }, []);

  const isSelected = useCallback((id: string) => {
    return selectedIds.has(id);
  }, [selectedIds]);

  return {
    selectedIds,
    selectedCount: selectedIds.size,
    toggleSelection,
    selectAll,
    clearSelection,
    isSelected,
  };
}
