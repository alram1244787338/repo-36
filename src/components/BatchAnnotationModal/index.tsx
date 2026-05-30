import React, { useState } from 'react';
import { Modal, Form, Select, InputNumber, Input, Button, Space, message, Divider, Alert } from 'antd';
import { TagOutlined, PlusOutlined, MinusCircleOutlined } from '@ant-design/icons';
import { AnnotationLabel, LABEL_COLORS, BatchAnnotationOperation } from '../../types';
import { storageService } from '../../services/storage';

const { TextArea } = Input;

interface BatchAnnotationModalProps {
  open: boolean;
  onClose: () => void;
  selectedSampleIds: string[];
  onSuccess: () => void;
}

const allLabels: { value: AnnotationLabel; label: string }[] = [
  { value: 'reproducible', label: '可复现' },
  { value: 'not_reproducible', label: '不可复现' },
  { value: 'support_related', label: '客服相关' },
  { value: 'known_cluster', label: '已知簇' },
  { value: 'new_cluster_candidate', label: '新簇候选' },
  { value: 'fix_candidate', label: '修复候选' },
  { value: 'low_priority', label: '低优先级' },
  { value: 'duplicate', label: '重复' },
];

export const BatchAnnotationModal: React.FC<BatchAnnotationModalProps> = ({
  open,
  onClose,
  selectedSampleIds,
  onSuccess,
}) => {
  const [labelsToAdd, setLabelsToAdd] = useState<AnnotationLabel[]>([]);
  const [labelsToRemove, setLabelsToRemove] = useState<AnnotationLabel[]>([]);
  const [annotator, setAnnotator] = useState('QA');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (selectedSampleIds.length === 0) {
      message.warning('请选择要标注的样本');
      return;
    }

    if (labelsToAdd.length === 0 && labelsToRemove.length === 0) {
      message.warning('请选择要添加或移除的标签');
      return;
    }

    setLoading(true);

    try {
      for (const sampleId of selectedSampleIds) {
        const existingRecord = storageService.getLabelRecordBySampleId(sampleId);
        let currentLabels: AnnotationLabel[] = existingRecord?.labels || [];

        if (labelsToRemove.length > 0) {
          currentLabels = currentLabels.filter(l => !labelsToRemove.includes(l));
        }

        if (labelsToAdd.length > 0) {
          const newLabels = labelsToAdd.filter(l => !currentLabels.includes(l));
          currentLabels = [...currentLabels, ...newLabels];
        }

        storageService.upsertLabelRecord(sampleId, currentLabels, annotator);

        const sample = storageService.getSamples().find(s => s.id === sampleId);
        if (sample && sample.status === 'pending') {
          storageService.updateSample(sampleId, { status: 'annotated' });
        }
      }

      const operation: BatchAnnotationOperation = {
        sampleIds: selectedSampleIds,
        labelsToAdd,
        labelsToRemove,
        annotator,
        timestamp: new Date().toISOString(),
      };
      storageService.addBatchAnnotationOperation(operation);

      message.success(`成功标注 ${selectedSampleIds.length} 个样本`);
      setLabelsToAdd([]);
      setLabelsToRemove([]);
      onSuccess();
      onClose();
    } catch (error) {
      message.error('批量标注失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title={
        <Space>
          <TagOutlined />
          批量标注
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
          key="submit" 
          type="primary" 
          loading={loading}
          onClick={handleSubmit}
        >
          确认标注
        </Button>,
      ]}
    >
      <Alert
        message={`已选择 ${selectedSampleIds.length} 个样本`}
        type="info"
        showIcon
        style={{ marginBottom: 16 }}
      />

      <Form layout="vertical">
        <Form.Item label="标注人" required>
          <Input 
            value={annotator} 
            onChange={(e) => setAnnotator(e.target.value)}
            placeholder="请输入标注人名称"
          />
        </Form.Item>

        <Form.Item label="添加标签">
          <Select
            mode="multiple"
            value={labelsToAdd}
            onChange={setLabelsToAdd}
            placeholder="选择要添加的标签"
            style={{ width: '100%' }}
            options={allLabels}
          />
        </Form.Item>

        <Form.Item label="移除标签">
          <Select
            mode="multiple"
            value={labelsToRemove}
            onChange={setLabelsToRemove}
            placeholder="选择要移除的标签"
            style={{ width: '100%' }}
            options={allLabels}
          />
        </Form.Item>

        <Divider />

        <Alert
          message="标注规则提醒"
          description={
            <ul style={{ margin: 0, paddingLeft: 16 }}>
              <li>同一样本不能同时标注为"已知簇"和"新簇候选"</li>
              <li>复现信心低于阈值时不能进入修复候选</li>
              <li>批量标注会保留之前的标注记录</li>
            </ul>
          }
          type="warning"
          showIcon
        />
      </Form>
    </Modal>
  );
};

export default BatchAnnotationModal;
