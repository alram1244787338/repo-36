export interface CrashSample {
  id: string;
  sampleNo: string;
  version: string;
  device: string;
  crashTime: string;
  stackTrace: string;
  errorMessage: string;
  occurrenceCount: number;
  appChannel: string;
  osVersion: string;
  status: SampleStatus;
  createdAt: string;
  updatedAt: string;
}

export type SampleStatus = 
  | 'pending' 
  | 'info_gap' 
  | 'annotated' 
  | 'confirmed' 
  | 'archived';

export type AnnotationLabel = 
  | 'reproducible' 
  | 'not_reproducible' 
  | 'support_related' 
  | 'known_cluster' 
  | 'new_cluster_candidate' 
  | 'fix_candidate' 
  | 'low_priority' 
  | 'duplicate';

export interface LabelRecord {
  id: string;
  sampleId: string;
  labels: AnnotationLabel[];
  annotator: string;
  createdAt: string;
  updatedAt: string;
  previousLabels?: AnnotationLabel[];
}

export interface ReproNote {
  id: string;
  sampleId: string;
  steps: string;
  confidence: number;
  attachments: string[];
  createdAt: string;
  updatedAt: string;
}

export interface KnownCluster {
  id: string;
  signature: string;
  title: string;
  description: string;
  affectedVersions: string[];
  affectedDevices: string[];
  fixVersion?: string;
  status: ClusterStatus;
  createdAt: string;
  updatedAt: string;
}

export type ClusterStatus = 'active' | 'fixed' | 'wont_fix' | 'investigating';

export interface SupportLink {
  id: string;
  sampleId: string;
  ticketNo: string;
  summary: string;
  status: TicketStatus;
  createdAt: string;
  updatedAt: string;
}

export type TicketStatus = 'open' | 'in_progress' | 'resolved' | 'closed';

export interface ReviewBatch {
  id: string;
  name: string;
  description: string;
  sampleIds: string[];
  totalCount: number;
  annotatedCount: number;
  confirmedCount: number;
  progress: number;
  status: BatchStatus;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

export type BatchStatus = 'draft' | 'in_progress' | 'completed' | 'archived';

export interface ConflictFlag {
  id: string;
  sampleId: string;
  reason: ConflictReason;
  severity: ConflictSeverity;
  description: string;
  resolved: boolean;
  resolvedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export type ConflictReason = 
  | 'known_vs_new_cluster' 
  | 'reproducible_vs_not' 
  | 'fix_candidate_conflict'
  | 'duplicate_conflict';

export type ConflictSeverity = 'high' | 'medium' | 'low';

export interface ImportRecord {
  id: string;
  fileName: string;
  sampleCount: number;
  importedCount: number;
  failedCount: number;
  errors: ImportError[];
  importedAt: string;
}

export interface ImportError {
  row: number;
  field: string;
  message: string;
}

export interface ExportConfig {
  format: 'json' | 'csv' | 'xlsx';
  includeFields: string[];
  dateRange?: {
    start: string;
    end: string;
  };
  statusFilter?: SampleStatus[];
  labelFilter?: AnnotationLabel[];
}

export interface FilterState {
  searchText: string;
  version?: string;
  device?: string;
  status?: SampleStatus[];
  labels?: AnnotationLabel[];
  hasConflict?: boolean;
  dateRange?: [string, string];
}

export interface BatchAnnotationOperation {
  sampleIds: string[];
  labelsToAdd: AnnotationLabel[];
  labelsToRemove: AnnotationLabel[];
  annotator: string;
  timestamp: string;
}

export interface AppSettings {
  reproConfidenceThreshold: number;
  autoSaveInterval: number;
  defaultAnnotator: string;
  theme: 'light' | 'dark';
}

export const DEFAULT_SETTINGS: AppSettings = {
  reproConfidenceThreshold: 3,
  autoSaveInterval: 30000,
  defaultAnnotator: 'QA',
  theme: 'light',
};

export const SAMPLE_STATUS_COLORS: Record<SampleStatus, string> = {
  pending: 'default',
  info_gap: 'orange',
  annotated: 'blue',
  confirmed: 'green',
  archived: 'gray',
};

export const LABEL_COLORS: Record<AnnotationLabel, string> = {
  reproducible: 'green',
  not_reproducible: 'red',
  support_related: 'purple',
  known_cluster: 'blue',
  new_cluster_candidate: 'orange',
  fix_candidate: 'cyan',
  low_priority: 'default',
  duplicate: 'default',
};

export const CONFLICT_SEVERITY_COLORS: Record<ConflictSeverity, string> = {
  high: 'red',
  medium: 'orange',
  low: 'yellow',
};
