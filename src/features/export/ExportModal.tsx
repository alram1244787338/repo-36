import React, { useState } from 'react';
import { Modal, Form, Select, Checkbox, Button, Space, message, Radio } from 'antd';
import { DownloadOutlined, FileTextOutlined, FileExcelOutlined } from '@ant-design/icons';
import { CrashSample, ExportConfig, SampleStatus, AnnotationLabel } from '../../types';
import { storageService } from '../../services/storage';
import { exportToJSON, exportToCSV } from '../../utils';

interface ExportModalProps {
  open: boolean;
  onClose: () => void;
  samples: CrashSample[];
}

const allFields = [
  { key: 'sampleNo', label: '样本号' },
  { key: 'version', label: '版本' },
  { key: 'device', label: '设备' },
  { key: 'crashTime', label: '崩溃时间' },
  { key: 'errorMessage', label: '错误信息' },
  { key: 'stackTrace', label: '堆栈跟踪' },
  { key: 'occurrenceCount', label: '发生次数' },
  { key: 'appChannel', label: '应用渠道' },
  { key: 'osVersion', label: '系统版本' },
  { key: 'status', label: '状态' },
];

export const ExportModal: React.FC<ExportModalProps> = ({
  open,
  onClose,
  samples,
}) => {
  const [format, setFormat] = useState<'json' | 'csv'>('json');
  const [selectedFields, setSelectedFields] = useState<string[]>(
    allFields.map(f => f.key)
  );
  const [loading, setLoading] = useState(false);

  const handleExport = async () => {
    if (samples.length === 0) {
      message.warning('没有可导出的数据');
      return;
    }

    if (selectedFields.length === 0) {
      message.warning('请至少选择一个导出字段');
      return;
    }

    setLoading(true);

    try {
      const labelRecords = storageService.getLabelRecords();
      const labelMap = new Map(labelRecords.map(r => [r.sampleId, r]));

      const exportData = samples.map(sample => {
        const record = labelMap.get(sample.id);
        const obj: Record<string, unknown> = {};
        
        selectedFields.forEach(field => {
          if (field in sample) {
            obj[field] = (sample as any)[field];
          }
        });

        if (record) {
          obj.labels = record.labels.join(', ');
          obj.annotator = record.annotator;
        }

        return obj;
      });

      let content: string;
      let mimeType: string;
      let extension: string;

      if (format === 'json') {
        content = exportToJSON(exportData);
        mimeType = 'application/json';
        extension = 'json';
      } else {
        content = exportToCSV(exportData as Record<string, unknown>[]);
        mimeType = 'text/csv';
        extension = 'csv';
      }

      const blob = new Blob([content], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `crash_samples_${new Date().toISOString().slice(0, 10)}.${extension}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      message.success(`成功导出 ${samples.length} 条数据`);
      onClose();
    } catch (error) {
      message.error('导出失败');
      console.error('Export error:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleAllFields = (checked: boolean) => {
    if (checked) {
      setSelectedFields(allFields.map(f => f.key));
    } else {
      setSelectedFields([]);
    }
  };

  return (
    <Modal
      title={
        <Space>
          <DownloadOutlined />
          导出数据
        </Space>
      }
      open={open}
      onCancel={onClose}
      width={500}
      footer={[
        <Button key="cancel" onClick={onClose}>
          取消
        </Button>,
        <Button 
          key="export" 
          type="primary" 
          loading={loading}
          icon={<DownloadOutlined />}
          onClick={handleExport}
        >
          导出
        </Button>,
      ]}
    >
      <Form layout="vertical">
        <Form.Item label="导出格式">
          <Radio.Group 
            value={format} 
            onChange={(e) => setFormat(e.target.value)}
          >
            <Radio.Button value="json">
              <Space>
                <FileTextOutlined />
                JSON
              </Space>
            </Radio.Button>
            <Radio.Button value="csv">
              <Space>
                <FileExcelOutlined />
                CSV
              </Space>
            </Radio.Button>
          </Radio.Group>
        </Form.Item>

        <Form.Item label="导出字段">
          <Checkbox
            checked={selectedFields.length === allFields.length}
            onChange={(e) => toggleAllFields(e.target.checked)}
            style={{ marginBottom: 8 }}
          >
            全选
          </Checkbox>
          <Checkbox.Group
            value={selectedFields}
            onChange={(values) => setSelectedFields(values as string[])}
            style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
          >
            {allFields.map(field => (
              <Checkbox key={field.key} value={field.key}>
                {field.label}
              </Checkbox>
            ))}
          </Checkbox.Group>
        </Form.Item>

        <div style={{ marginTop: 16 }}>
          <strong>导出预览: </strong>
          将导出 {samples.length} 条记录
        </div>
      </Form>
    </Modal>
  );
};

export default ExportModal;
