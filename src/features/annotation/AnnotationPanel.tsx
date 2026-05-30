import React, { useState, useEffect } from 'react';
import { Card, Select, Button, Space, Tag, Checkbox, message, Modal, Form, Input, Divider } from 'antd';
import { SaveOutlined, CheckCircleOutlined, TagOutlined, LinkOutlined } from '@ant-design/icons';
import { CrashSample, AnnotationLabel, LabelRecord, KnownCluster, SupportLink, LABEL_COLORS, SampleStatus } from '../../types';
import { storageService } from '../../services/storage';
import { validateLabelsForConflict, matchClusters, REPRO_CONFIDENCE_THRESHOLD } from '../../utils';
import { ReproPathCard } from '../../components/ReproPathCard';

const { TextArea } = Input;

interface AnnotationPanelProps {
  sample: CrashSample;
  clusters: KnownCluster[];
  onUpdate: () => void;
}

const labelOptions: { value: AnnotationLabel; label: string; description: string }[] = [
  { value: 'reproducible', label: '可复现', description: '可以稳定复现的崩溃' },
  { value: 'not_reproducible', label: '不可复现', description: '无法复现的崩溃' },
  { value: 'support_related', label: '客服相关', description: '与客服问题相关的崩溃' },
  { value: 'known_cluster', label: '已知簇', description: '匹配到已知崩溃簇' },
  { value: 'new_cluster_candidate', label: '新簇候选', description: '可能是新的崩溃模式' },
  { value: 'fix_candidate', label: '修复候选', description: '建议优先修复' },
  { value: 'low_priority', label: '低优先级', description: '影响较小的崩溃' },
  { value: 'duplicate', label: '重复', description: '重复的崩溃样本' },
];

export const AnnotationPanel: React.FC<AnnotationPanelProps> = ({
  sample,
  clusters,
  onUpdate,
}) => {
  const [selectedLabels, setSelectedLabels] = useState<AnnotationLabel[]>([]);
  const [annotator, setAnnotator] = useState('QA');
  const [saving, setSaving] = useState(false);
  const [showAddTicket, setShowAddTicket] = useState(false);
  const [ticketNo, setTicketNo] = useState('');
  const [ticketSummary, setTicketSummary] = useState('');

  useEffect(() => {
    const existingRecord = storageService.getLabelRecordBySampleId(sample.id);
    if (existingRecord) {
      setSelectedLabels(existingRecord.labels);
      setAnnotator(existingRecord.annotator);
    }
  }, [sample.id]);

  const matchedClusters = matchClusters(sample, clusters);
  const labelRecord = storageService.getLabelRecordBySampleId(sample.id);
  const supportLinks = storageService.getSupportLinksBySampleId(sample.id);

  const handleLabelChange = (labels: AnnotationLabel[]) => {
    const hasKnownCluster = labels.includes('known_cluster');
    const hasNewClusterCandidate = labels.includes('new_cluster_candidate');

    if (hasKnownCluster && hasNewClusterCandidate) {
      Modal.confirm({
        title: '标注冲突',
        content: '同一样本不能同时标注为"已知簇"和"新簇候选"，请选择其中之一。',
        okText: '我知道了',
        cancelButtonProps: { style: { display: 'none' } },
      });
      return;
    }

    setSelectedLabels(labels);
  };

  const handleSave = async () => {
    if (selectedLabels.length === 0) {
      message.warning('请至少选择一个标签');
      return;
    }

    const conflict = validateLabelsForConflict(sample.id, selectedLabels);
    if (conflict) {
      storageService.addConflict({
        ...conflict,
        sampleId: sample.id,
      });
      message.warning('检测到标注冲突，已创建冲突标记');
    }

    setSaving(true);

    try {
      storageService.upsertLabelRecord(sample.id, selectedLabels, annotator);

      const currentStatus = sample.status;
      if (currentStatus === 'pending' || currentStatus === 'info_gap') {
        storageService.updateSample(sample.id, { status: 'annotated' });
      }

      message.success('标注保存成功');
      onUpdate();
    } catch (error) {
      message.error('保存失败');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirm = async () => {
    await handleSave();
    storageService.updateSample(sample.id, { status: 'confirmed' });
    message.success('样本已确认');
    onUpdate();
  };

  const handleAddSupportLink = () => {
    if (!ticketNo.trim() || !ticketSummary.trim()) {
      message.warning('请填写工单号和摘要');
      return;
    }

    storageService.addSupportLink({
      sampleId: sample.id,
      ticketNo: ticketNo.trim(),
      summary: ticketSummary.trim(),
      status: 'open',
    });

    message.success('客服工单已关联');
    setShowAddTicket(false);
    setTicketNo('');
    setTicketSummary('');
    onUpdate();
  };

  return (
    <Card
      title={
        <Space>
          <TagOutlined />
          标注面板 - {sample.sampleNo}
        </Space>
      }
      size="small"
    >
      <Space direction="vertical" style={{ width: '100%' }} size="middle">
        <div>
          <Space style={{ marginBottom: 8 }}>
            <span>标注人:</span>
            <Input 
              value={annotator}
              onChange={(e) => setAnnotator(e.target.value)}
              style={{ width: 120 }}
              size="small"
            />
          </Space>
        </div>

        <Divider orientation="left">标签选择</Divider>

        <Checkbox.Group
          value={selectedLabels}
          onChange={(values) => handleLabelChange(values as AnnotationLabel[])}
          style={{ width: '100%' }}
        >
          <Space direction="vertical" style={{ width: '100%' }}>
            {labelOptions.map(option => (
              <Checkbox key={option.value} value={option.value}>
                <Tag color={LABEL_COLORS[option.value]}>{option.label}</Tag>
                <span style={{ color: '#8c8c8c', fontSize: 12 }}>{option.description}</span>
              </Checkbox>
            ))}
          </Space>
        </Checkbox.Group>

        {matchedClusters.length > 0 && (
          <>
            <Divider orientation="left">匹配的已知簇</Divider>
            <div>
              {matchedClusters.map(cluster => (
                <Tag key={cluster.id} color="blue" style={{ marginBottom: 4 }}>
                  {cluster.title}
                </Tag>
              ))}
            </div>
          </>
        )}

        <Divider orientation="left">复现路径</Divider>
        
        <ReproPathCard 
          sampleId={sample.id}
          onSave={() => onUpdate()}
        />

        <Divider orientation="left">客服工单关联</Divider>

        <div>
          {supportLinks.map(link => (
            <Tag 
              key={link.id} 
              color={link.status === 'resolved' ? 'green' : 'orange'}
              style={{ marginBottom: 4 }}
            >
              {link.ticketNo} - {link.summary}
            </Tag>
          ))}
          
          <Button 
            type="link" 
            icon={<LinkOutlined />}
            onClick={() => setShowAddTicket(true)}
          >
            关联工单
          </Button>
        </div>

        <Divider />

        <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
          <Button
            type="primary"
            icon={<SaveOutlined />}
            loading={saving}
            onClick={handleSave}
          >
            保存标注
          </Button>
          <Button
            type="primary"
            icon={<CheckCircleOutlined />}
            onClick={handleConfirm}
          >
            确认样本
          </Button>
        </Space>
      </Space>

      <Modal
        title="关联客服工单"
        open={showAddTicket}
        onCancel={() => setShowAddTicket(false)}
        onOk={handleAddSupportLink}
      >
        <Form layout="vertical">
          <Form.Item label="工单号" required>
            <Input
              value={ticketNo}
              onChange={(e) => setTicketNo(e.target.value)}
              placeholder="例如: TICKET-2025-00123"
            />
          </Form.Item>
          <Form.Item label="工单摘要" required>
            <TextArea
              value={ticketSummary}
              onChange={(e) => setTicketSummary(e.target.value)}
              placeholder="简要描述工单内容"
              rows={2}
            />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};

export default AnnotationPanel;
