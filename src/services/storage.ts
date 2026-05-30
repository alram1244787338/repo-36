import { v4 as uuidv4 } from 'uuid';
import {
  CrashSample,
  KnownCluster,
  LabelRecord,
  ReproNote,
  SupportLink,
  ReviewBatch,
  ConflictFlag,
  ImportRecord,
  AppSettings,
  DEFAULT_SETTINGS,
  BatchAnnotationOperation,
} from '../types';

const STORAGE_KEYS = {
  SAMPLES: 'crash_samples',
  CLUSTERS: 'known_clusters',
  LABELS: 'label_records',
  REPRO_NOTES: 'repro_notes',
  SUPPORT_LINKS: 'support_links',
  BATCHES: 'review_batches',
  CONFLICTS: 'conflict_flags',
  IMPORTS: 'import_records',
  SETTINGS: 'app_settings',
  BATCH_HISTORY: 'batch_annotation_history',
} as const;

class StorageService {
  private getItem<T>(key: string): T | null {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch {
      console.error(`Error reading from localStorage: ${key}`);
      return null;
    }
  }

  private setItem<T>(key: string, value: T): boolean {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error(`Error writing to localStorage: ${key}`, error);
      return false;
    }
  }

  getSamples(): CrashSample[] {
    return this.getItem<CrashSample[]>(STORAGE_KEYS.SAMPLES) || [];
  }

  setSamples(samples: CrashSample[]): boolean {
    return this.setItem(STORAGE_KEYS.SAMPLES, samples);
  }

  addSample(sample: Omit<CrashSample, 'id' | 'createdAt' | 'updatedAt'>): CrashSample {
    const samples = this.getSamples();
    const newSample: CrashSample = {
      ...sample,
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    samples.push(newSample);
    this.setSamples(samples);
    return newSample;
  }

  addSamples(samples: Omit<CrashSample, 'id' | 'createdAt' | 'updatedAt'>[]): CrashSample[] {
    const existingSamples = this.getSamples();
    const newSamples = samples.map(sample => ({
      ...sample,
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }));
    const allSamples = [...existingSamples, ...newSamples];
    this.setSamples(allSamples);
    return newSamples;
  }

  updateSample(id: string, updates: Partial<CrashSample>): CrashSample | null {
    const samples = this.getSamples();
    const index = samples.findIndex(s => s.id === id);
    if (index === -1) return null;
    
    samples[index] = {
      ...samples[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    this.setSamples(samples);
    return samples[index];
  }

  deleteSample(id: string): boolean {
    const samples = this.getSamples();
    const filtered = samples.filter(s => s.id !== id);
    if (filtered.length === samples.length) return false;
    this.setSamples(filtered);
    return true;
  }

  getClusters(): KnownCluster[] {
    return this.getItem<KnownCluster[]>(STORAGE_KEYS.CLUSTERS) || [];
  }

  setClusters(clusters: KnownCluster[]): boolean {
    return this.setItem(STORAGE_KEYS.CLUSTERS, clusters);
  }

  addCluster(cluster: Omit<KnownCluster, 'id' | 'createdAt' | 'updatedAt'>): KnownCluster {
    const clusters = this.getClusters();
    const newCluster: KnownCluster = {
      ...cluster,
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    clusters.push(newCluster);
    this.setClusters(clusters);
    return newCluster;
  }

  updateCluster(id: string, updates: Partial<KnownCluster>): KnownCluster | null {
    const clusters = this.getClusters();
    const index = clusters.findIndex(c => c.id === id);
    if (index === -1) return null;
    
    clusters[index] = {
      ...clusters[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    this.setClusters(clusters);
    return clusters[index];
  }

  deleteCluster(id: string): boolean {
    const clusters = this.getClusters();
    const filtered = clusters.filter(c => c.id !== id);
    if (filtered.length === clusters.length) return false;
    this.setClusters(filtered);
    return true;
  }

  getLabelRecords(): LabelRecord[] {
    return this.getItem<LabelRecord[]>(STORAGE_KEYS.LABELS) || [];
  }

  setLabelRecords(records: LabelRecord[]): boolean {
    return this.setItem(STORAGE_KEYS.LABELS, records);
  }

  getLabelRecordBySampleId(sampleId: string): LabelRecord | null {
    const records = this.getLabelRecords();
    return records.find(r => r.sampleId === sampleId) || null;
  }

  addLabelRecord(record: Omit<LabelRecord, 'id' | 'createdAt' | 'updatedAt'>): LabelRecord {
    const records = this.getLabelRecords();
    const newRecord: LabelRecord = {
      ...record,
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    records.push(newRecord);
    this.setLabelRecords(records);
    return newRecord;
  }

  updateLabelRecord(id: string, updates: Partial<LabelRecord>): LabelRecord | null {
    const records = this.getLabelRecords();
    const index = records.findIndex(r => r.id === id);
    if (index === -1) return null;
    
    records[index] = {
      ...records[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    this.setLabelRecords(records);
    return records[index];
  }

  upsertLabelRecord(
    sampleId: string, 
    labels: string[], 
    annotator: string
  ): LabelRecord {
    const existing = this.getLabelRecordBySampleId(sampleId);
    if (existing) {
      return this.updateLabelRecord(existing.id, {
        labels: labels as any,
        previousLabels: existing.labels,
        annotator,
      })!;
    }
    return this.addLabelRecord({
      sampleId,
      labels: labels as any,
      annotator,
    });
  }

  getReproNotes(): ReproNote[] {
    return this.getItem<ReproNote[]>(STORAGE_KEYS.REPRO_NOTES) || [];
  }

  getReproNoteBySampleId(sampleId: string): ReproNote | null {
    const notes = this.getReproNotes();
    return notes.find(n => n.sampleId === sampleId) || null;
  }

  addReproNote(note: Omit<ReproNote, 'id' | 'createdAt' | 'updatedAt'>): ReproNote {
    const notes = this.getReproNotes();
    const newNote: ReproNote = {
      ...note,
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    notes.push(newNote);
    this.setItem(STORAGE_KEYS.REPRO_NOTES, notes);
    return newNote;
  }

  updateReproNote(id: string, updates: Partial<ReproNote>): ReproNote | null {
    const notes = this.getReproNotes();
    const index = notes.findIndex(n => n.id === id);
    if (index === -1) return null;
    
    notes[index] = {
      ...notes[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    this.setItem(STORAGE_KEYS.REPRO_NOTES, notes);
    return notes[index];
  }

  upsertReproNote(
    sampleId: string, 
    steps: string, 
    confidence: number,
    attachments: string[] = []
  ): ReproNote {
    const existing = this.getReproNoteBySampleId(sampleId);
    if (existing) {
      return this.updateReproNote(existing.id, { steps, confidence, attachments })!;
    }
    return this.addReproNote({ sampleId, steps, confidence, attachments });
  }

  getSupportLinks(): SupportLink[] {
    return this.getItem<SupportLink[]>(STORAGE_KEYS.SUPPORT_LINKS) || [];
  }

  getSupportLinksBySampleId(sampleId: string): SupportLink[] {
    const links = this.getSupportLinks();
    return links.filter(l => l.sampleId === sampleId);
  }

  addSupportLink(link: Omit<SupportLink, 'id' | 'createdAt' | 'updatedAt'>): SupportLink {
    const links = this.getSupportLinks();
    const newLink: SupportLink = {
      ...link,
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    links.push(newLink);
    this.setItem(STORAGE_KEYS.SUPPORT_LINKS, links);
    return newLink;
  }

  getBatches(): ReviewBatch[] {
    return this.getItem<ReviewBatch[]>(STORAGE_KEYS.BATCHES) || [];
  }

  addBatch(batch: Omit<ReviewBatch, 'id' | 'createdAt' | 'updatedAt'>): ReviewBatch {
    const batches = this.getBatches();
    const newBatch: ReviewBatch = {
      ...batch,
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    batches.push(newBatch);
    this.setItem(STORAGE_KEYS.BATCHES, batches);
    return newBatch;
  }

  updateBatch(id: string, updates: Partial<ReviewBatch>): ReviewBatch | null {
    const batches = this.getBatches();
    const index = batches.findIndex(b => b.id === id);
    if (index === -1) return null;
    
    batches[index] = {
      ...batches[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    this.setItem(STORAGE_KEYS.BATCHES, batches);
    return batches[index];
  }

  getConflicts(): ConflictFlag[] {
    return this.getItem<ConflictFlag[]>(STORAGE_KEYS.CONFLICTS) || [];
  }

  getConflictsBySampleId(sampleId: string): ConflictFlag[] {
    const conflicts = this.getConflicts();
    return conflicts.filter(c => c.sampleId === sampleId);
  }

  addConflict(conflict: Omit<ConflictFlag, 'id' | 'createdAt' | 'updatedAt'>): ConflictFlag {
    const conflicts = this.getConflicts();
    const newConflict: ConflictFlag = {
      ...conflict,
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    conflicts.push(newConflict);
    this.setItem(STORAGE_KEYS.CONFLICTS, conflicts);
    return newConflict;
  }

  resolveConflict(id: string): ConflictFlag | null {
    const conflicts = this.getConflicts();
    const index = conflicts.findIndex(c => c.id === id);
    if (index === -1) return null;
    
    conflicts[index] = {
      ...conflicts[index],
      resolved: true,
      resolvedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.setItem(STORAGE_KEYS.CONFLICTS, conflicts);
    return conflicts[index];
  }

  getImportRecords(): ImportRecord[] {
    return this.getItem<ImportRecord[]>(STORAGE_KEYS.IMPORTS) || [];
  }

  addImportRecord(record: Omit<ImportRecord, 'id'>): ImportRecord {
    const records = this.getImportRecords();
    const newRecord: ImportRecord = {
      ...record,
      id: uuidv4(),
    };
    records.push(newRecord);
    this.setItem(STORAGE_KEYS.IMPORTS, records);
    return newRecord;
  }

  getSettings(): AppSettings {
    return this.getItem<AppSettings>(STORAGE_KEYS.SETTINGS) || DEFAULT_SETTINGS;
  }

  updateSettings(updates: Partial<AppSettings>): AppSettings {
    const settings = this.getSettings();
    const newSettings = { ...settings, ...updates };
    this.setItem(STORAGE_KEYS.SETTINGS, newSettings);
    return newSettings;
  }

  getBatchAnnotationHistory(): BatchAnnotationOperation[] {
    return this.getItem<BatchAnnotationOperation[]>(STORAGE_KEYS.BATCH_HISTORY) || [];
  }

  addBatchAnnotationOperation(operation: BatchAnnotationOperation): void {
    const history = this.getBatchAnnotationHistory();
    history.push(operation);
    this.setItem(STORAGE_KEYS.BATCH_HISTORY, history);
  }

  clearAllData(): void {
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
  }

  getStorageUsage(): { used: number; total: number } {
    let used = 0;
    for (const key in localStorage) {
      if (localStorage.hasOwnProperty(key)) {
        used += localStorage[key].length * 2;
      }
    }
    return {
      used: Math.round(used / 1024),
      total: 5 * 1024 * 1024,
    };
  }
}

export const storageService = new StorageService();
export default storageService;
