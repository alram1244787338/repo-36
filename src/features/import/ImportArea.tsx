import React, { useState, useRef } from 'react';
import { Upload, Button, Space, Table, Alert, message, Typography, Card } from 'antd';
import { InboxOutlined, FileExcelOutlined, WarningOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { CrashSample, SampleStatus, ImportRecord, ImportError } from '../../types';
import { storageService } from '../../services/storage';
import { validateSampleForInfoGap } from '../../utils';

const { Dragger } = Upload;
const { Text } = Typography;

interface ImportData {
  sampleNo: string;
  version: string;
  device: string;
  crashTime: string;
  stackTrace: string;
  errorMessage: string;
  occurrenceCount: number;
  appChannel: string;
  osVersion: string;
}

interface ImportAreaProps {
  onImportComplete: () => void;
}

export const ImportArea: React.FC<ImportAreaProps> = ({ onImportComplete }) => {
  const [importing, setImporting] = useState(false);
  const [errors, setErrors] = useState<ImportError[]>([]);
  const [importResult, setImportResult] = useState<{
    total: number;
    success: number;
    failed: number;
  } | null>(null);
  const [importHistory, setImportHistory] = useState<ImportRecord[]>([]);

  React.useEffect(() => {
    setImportHistory(storageService.getImportRecords());
  }, []);

  const validateImportData = (data: ImportData[]): ImportError[] => {
    const validationErrors: ImportError[] = [];
    
    data.forEach((item, index) => {
      if (!item.sampleNo) {
        validationErrors.push({
          row: index + 1,
          field: 'sampleNo',
          message: '样本号不能为空',
        });
      }
      if (!item.version) {
        validationErrors.push({
          row: index + 1,
          field: 'version',
          message: '版本号不能为空',
        });
      }
      if (!item.device) {
        validationErrors.push({
          row: index + 1,
          field: 'device',
          message: '设备型号不能为空',
        });
      }
    });

    return validationErrors;
  };

  const processImport = async (file: File) => {
    setImporting(true);
    setErrors([]);
    setImportResult(null);

    try {
      const text = await file.text();
      let data: ImportData[];

      if (file.name.endsWith('.json')) {
        const parsed = JSON.parse(text);
        data = Array.isArray(parsed) ? parsed : [parsed];
      } else if (file.name.endsWith('.csv')) {
        const lines = text.split('\n').filter(line => line.trim());
        const headers = lines[0].split(',').map(h => h.trim());
        
        data = lines.slice(1).map(line => {
          const values = line.split(',');
          const obj: ImportData = {
            sampleNo: '',
            version: '',
            device: '',
            crashTime: '',
            stackTrace: '',
            errorMessage: '',
            occurrenceCount: 1,
            appChannel: '',
            osVersion: '',
          };
          headers.forEach((header, index) => {
            const value = values[index]?.trim() || '';
            if (header in obj) {
              (obj as any)[header] = header === 'occurrenceCount' ? parseInt(value) || 1 : value;
            }
          });
          return obj;
        });
      } else {
        message.error('不支持的文件格式，请使用 JSON 或 CSV 文件');
        setImporting(false);
        return;
      }

      const validationErrors = validateImportData(data);
      
      if (validationErrors.length > 0) {
        setErrors(validationErrors);
        setImporting(false);
        return;
      }

      const samples: Omit<CrashSample, 'id' | 'createdAt' | 'updatedAt'>[] = data.map(item => {
        const tempSample: CrashSample = {
          id: '',
          sampleNo: item.sampleNo,
          version: item.version,
          device: item.device,
          crashTime: item.crashTime || new Date().toISOString(),
          stackTrace: item.stackTrace || '',
          errorMessage: item.errorMessage || '',
          occurrenceCount: item.occurrenceCount || 1,
          appChannel: item.appChannel || 'Unknown',
          osVersion: item.osVersion || '',
          status: 'pending',
          createdAt: '',
          updatedAt: '',
        };
        const status: SampleStatus = validateSampleForInfoGap(tempSample) ? 'info_gap' : 'pending';

        return {
          sampleNo: item.sampleNo,
          version: item.version,
          device: item.device,
          crashTime: item.crashTime || new Date().toISOString(),
          stackTrace: item.stackTrace || '',
          errorMessage: item.errorMessage || '',
          occurrenceCount: item.occurrenceCount || 1,
          appChannel: item.appChannel || 'Unknown',
          osVersion: item.osVersion || '',
          status,
        };
      });

      const addedSamples = storageService.addSamples(samples);

      const result = {
        total: samples.length,
        success: addedSamples.length,
        failed: samples.length - addedSamples.length,
      };

      setImportResult(result);

      storageService.addImportRecord({
        fileName: file.name,
        sampleCount: result.total,
        importedCount: result.success,
        failedCount: result.failed,
        errors: validationErrors,
        importedAt: new Date().toISOString(),
      });

      setImportHistory(storageService.getImportRecords());
      message.success(`成功导入 ${result.success} 条数据`);
      onImportComplete();
    } catch (error) {
      message.error('文件解析失败，请检查文件格式');
      console.error('Import error:', error);
    } finally {
      setImporting(false);
    }
  };

  const columns = [
    {
      title: '文件名',
      dataIndex: 'fileName',
      key: 'fileName',
    },
    {
      title: '导入数量',
      dataIndex: 'sampleCount',
      key: 'sampleCount',
    },
    {
      title: '成功',
      dataIndex: 'importedCount',
      key: 'importedCount',
      render: (count: number) => <Text type="success">{count}</Text>,
    },
    {
      title: '失败',
      dataIndex: 'failedCount',
      key: 'failedCount',
      render: (count: number) => count > 0 ? <Text type="danger">{count}</Text> : count,
    },
    {
      title: '导入时间',
      dataIndex: 'importedAt',
      key: 'importedAt',
      render: (date: string) => new Date(date).toLocaleString('zh-CN'),
    },
  ];

  return (
    <Space direction="vertical" style={{ width: '100%' }} size="large">
      <Card title="导入崩溃样本" size="small">
        <Dragger
          accept=".json,.csv"
          showUploadList={false}
          beforeUpload={(file) => {
            processImport(file);
            return false;
          }}
          disabled={importing}
        >
          <p className="ant-upload-drag-icon">
            <InboxOutlined />
          </p>
          <p className="ant-upload-text">点击或拖拽文件到此处上传</p>
          <p className="ant-upload-hint">
            支持 JSON 和 CSV 格式的崩溃样本数据
          </p>
        </Dragger>
      </Card>

      {importResult && (
        <Alert
          message={
            <Space>
              <CheckCircleOutlined />
              <span>导入完成</span>
              <Text>共 {importResult.total} 条，成功 {importResult.success} 条</Text>
              {importResult.failed > 0 && (
                <Text type="danger">失败 {importResult.failed} 条</Text>
              )}
            </Space>
          }
          type="success"
          showIcon
        />
      )}

      {errors.length > 0 && (
        <Alert
          message={`发现 ${errors.length} 个数据错误`}
          description={
            <ul style={{ margin: '8px 0', paddingLeft: 20, maxHeight: 200, overflow: 'auto' }}>
              {errors.slice(0, 10).map((error, index) => (
                <li key={index}>
                  第 {error.row} 行 - {error.field}: {error.message}
                </li>
              ))}
              {errors.length > 10 && (
                <li>... 还有 {errors.length - 10} 个错误</li>
              )}
            </ul>
          }
          type="warning"
          showIcon
          icon={<WarningOutlined />}
        />
      )}

      {importHistory.length > 0 && (
        <Card title="导入历史" size="small">
          <Table
            dataSource={importHistory}
            columns={columns}
            rowKey="id"
            size="small"
            pagination={{ pageSize: 5 }}
          />
        </Card>
      )}
    </Space>
  );
};

export default ImportArea;
