import { describe, it, expect, beforeEach } from 'vitest';
import {
  validateSampleForInfoGap,
  validateReproForFixCandidate,
  matchClusters,
  getSampleStats,
  filterSamples,
  getUniqueVersions,
  exportToJSON,
  exportToCSV,
} from '../../src/utils';
import { CrashSample, KnownCluster } from '../../src/types';

describe('Business Rules Validation', () => {
  describe('validateSampleForInfoGap', () => {
    it('should return true when version is missing', () => {
      const sample: CrashSample = {
        id: '1',
        sampleNo: 'CRASH-001',
        version: '',
        device: 'iPhone 14',
        crashTime: '2025-01-01',
        stackTrace: '',
        errorMessage: '',
        occurrenceCount: 1,
        appChannel: 'App Store',
        osVersion: 'iOS 17',
        status: 'pending',
        createdAt: '',
        updatedAt: '',
      };
      expect(validateSampleForInfoGap(sample)).toBe(true);
    });

    it('should return true when device is missing', () => {
      const sample: CrashSample = {
        id: '1',
        sampleNo: 'CRASH-001',
        version: '8.5.0',
        device: '',
        crashTime: '2025-01-01',
        stackTrace: '',
        errorMessage: '',
        occurrenceCount: 1,
        appChannel: 'App Store',
        osVersion: 'iOS 17',
        status: 'pending',
        createdAt: '',
        updatedAt: '',
      };
      expect(validateSampleForInfoGap(sample)).toBe(true);
    });

    it('should return false when both version and device exist', () => {
      const sample: CrashSample = {
        id: '1',
        sampleNo: 'CRASH-001',
        version: '8.5.0',
        device: 'iPhone 14',
        crashTime: '2025-01-01',
        stackTrace: '',
        errorMessage: '',
        occurrenceCount: 1,
        appChannel: 'App Store',
        osVersion: 'iOS 17',
        status: 'pending',
        createdAt: '',
        updatedAt: '',
      };
      expect(validateSampleForInfoGap(sample)).toBe(false);
    });
  });

  describe('validateReproForFixCandidate', () => {
    it('should return true when confidence is above threshold', () => {
      expect(validateReproForFixCandidate(4)).toBe(true);
      expect(validateReproForFixCandidate(5)).toBe(true);
    });

    it('should return false when confidence is below threshold', () => {
      expect(validateReproForFixCandidate(2)).toBe(false);
      expect(validateReproForFixCandidate(1)).toBe(false);
    });

    it('should return true when confidence equals threshold', () => {
      expect(validateReproForFixCandidate(3)).toBe(true);
    });
  });

  describe('matchClusters', () => {
    const clusters: KnownCluster[] = [
      {
        id: '1',
        signature: 'NullPointerException',
        title: '空指针崩溃',
        description: 'Test',
        affectedVersions: ['8.5.0', '8.5.1'],
        affectedDevices: ['iPhone 14'],
        status: 'active',
        createdAt: '',
        updatedAt: '',
      },
      {
        id: '2',
        signature: 'OutOfMemoryError',
        title: '内存溢出',
        description: 'Test',
        affectedVersions: ['8.4.0'],
        affectedDevices: ['Samsung Galaxy S23'],
        status: 'fixed',
        createdAt: '',
        updatedAt: '',
      },
    ];

    it('should match cluster by version and signature', () => {
      const sample: CrashSample = {
        id: '1',
        sampleNo: 'CRASH-001',
        version: '8.5.0',
        device: 'iPhone 14',
        crashTime: '2025-01-01',
        stackTrace: 'java.lang.NullPointerException',
        errorMessage: 'NullPointerException',
        occurrenceCount: 1,
        appChannel: 'App Store',
        osVersion: 'iOS 17',
        status: 'pending',
        createdAt: '',
        updatedAt: '',
      };
      const matches = matchClusters(sample, clusters);
      expect(matches.length).toBe(1);
      expect(matches[0].id).toBe('1');
    });
  });

  describe('getSampleStats', () => {
    it('should return correct statistics', () => {
      const samples: CrashSample[] = [
        { id: '1', sampleNo: '1', version: '8.5', device: 'iPhone', crashTime: '', stackTrace: '', errorMessage: '', occurrenceCount: 1, appChannel: '', osVersion: '', status: 'pending', createdAt: '', updatedAt: '' },
        { id: '2', sampleNo: '2', version: '8.5', device: 'iPhone', crashTime: '', stackTrace: '', errorMessage: '', occurrenceCount: 1, appChannel: '', osVersion: '', status: 'annotated', createdAt: '', updatedAt: '' },
        { id: '3', sampleNo: '3', version: '8.5', device: 'iPhone', crashTime: '', stackTrace: '', errorMessage: '', occurrenceCount: 1, appChannel: '', osVersion: '', status: 'confirmed', createdAt: '', updatedAt: '' },
        { id: '4', sampleNo: '4', version: '8.5', device: 'iPhone', crashTime: '', stackTrace: '', errorMessage: '', occurrenceCount: 1, appChannel: '', osVersion: '', status: 'info_gap', createdAt: '', updatedAt: '' },
      ];

      const stats = getSampleStats(samples);
      expect(stats.total).toBe(4);
      expect(stats.pending).toBe(1);
      expect(stats.annotated).toBe(1);
      expect(stats.confirmed).toBe(1);
      expect(stats.infoGap).toBe(1);
    });
  });

  describe('filterSamples', () => {
    const samples: CrashSample[] = [
      { id: '1', sampleNo: 'CRASH-001', version: '8.5.0', device: 'iPhone 14', crashTime: '', stackTrace: '', errorMessage: 'NullPointer', occurrenceCount: 1, appChannel: 'App Store', osVersion: 'iOS 17', status: 'pending', createdAt: '', updatedAt: '' },
      { id: '2', sampleNo: 'CRASH-002', version: '8.5.1', device: 'Samsung S23', crashTime: '', stackTrace: '', errorMessage: 'OutOfMemory', occurrenceCount: 1, appChannel: 'Google Play', osVersion: 'Android 14', status: 'annotated', createdAt: '', updatedAt: '' },
    ];

    it('should filter by search text', () => {
      const filtered = filterSamples(samples, { searchText: 'Null' });
      expect(filtered.length).toBe(1);
      expect(filtered[0].sampleNo).toBe('CRASH-001');
    });

    it('should filter by version', () => {
      const filtered = filterSamples(samples, { version: '8.5.0' });
      expect(filtered.length).toBe(1);
      expect(filtered[0].sampleNo).toBe('CRASH-001');
    });

    it('should filter by status', () => {
      const filtered = filterSamples(samples, { status: ['annotated'] });
      expect(filtered.length).toBe(1);
      expect(filtered[0].sampleNo).toBe('CRASH-002');
    });
  });

  describe('getUniqueVersions', () => {
    it('should return unique versions sorted', () => {
      const samples: CrashSample[] = [
        { id: '1', sampleNo: '1', version: '8.5.0', device: '', crashTime: '', stackTrace: '', errorMessage: '', occurrenceCount: 1, appChannel: '', osVersion: '', status: 'pending', createdAt: '', updatedAt: '' },
        { id: '2', sampleNo: '2', version: '8.5.1', device: '', crashTime: '', stackTrace: '', errorMessage: '', occurrenceCount: 1, appChannel: '', osVersion: '', status: 'pending', createdAt: '', updatedAt: '' },
        { id: '3', sampleNo: '3', version: '8.5.0', device: '', crashTime: '', stackTrace: '', errorMessage: '', occurrenceCount: 1, appChannel: '', osVersion: '', status: 'pending', createdAt: '', updatedAt: '' },
      ];
      const versions = getUniqueVersions(samples);
      expect(versions).toEqual(['8.5.0', '8.5.1']);
    });
  });

  describe('exportToJSON', () => {
    it('should export data as JSON string', () => {
      const data = { name: 'test', value: 123 };
      const result = exportToJSON(data);
      expect(result).toBe('{\n  "name": "test",\n  "value": 123\n}');
    });
  });

  describe('exportToCSV', () => {
    it('should export data as CSV string', () => {
      const data = [
        { name: 'test1', value: '123' },
        { name: 'test2', value: '456' },
      ];
      const result = exportToCSV(data as Record<string, unknown>[]);
      expect(result).toContain('name,value');
      expect(result).toContain('test1,123');
      expect(result).toContain('test2,456');
    });

    it('should handle empty data', () => {
      const result = exportToCSV([]);
      expect(result).toBe('');
    });
  });
});
