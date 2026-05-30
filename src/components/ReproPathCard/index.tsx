import React, { useState, useEffect } from 'react';
import { Card, InputNumber, Input, Button, Space, message, Slider, Typography } from 'antd';
import { SaveOutlined, ClearOutlined } from '@ant-design/icons';
import { ReproNote } from '../../types';
import { storageService } from '../../services/storage';
import { REPRO_CONFIDENCE_THRESHOLD } from '../../utils';

const { TextArea } = Input;
const { Text } = Typography;

interface ReproPathCardProps {
  sampleId: string;
  onSave?: (note: ReproNote) => void;
}

export const ReproPathCard: React.FC<ReproPathCardProps> = ({
  sampleId,
  onSave,
}) => {
  const [steps, setSteps] = useState('');
  const [confidence, setConfidence] = useState(3);
  const [attachments, setAttachments] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const existingNote = storageService.getReproNoteBySampleId(sampleId);
    if (existingNote) {
      setSteps(existingNote.steps);
      setConfidence(existingNote.confidence);
      setAttachments(existingNote.attachments);
    }
  }, [sampleId]);

  const handleSave = async () => {
    if (!steps.trim()) {
      message.warning('请输入复现步骤');
      return;
    }

    setLoading(true);

    try {
      const note = storageService.upsertReproNote(sampleId, steps, confidence, attachments);
      message.success('复现路径已保存');
      if (onSave) {
        onSave(note);
      }
    } catch (error) {
      message.error('保存失败');
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setSteps('');
    setConfidence(3);
    setAttachments([]);
  };

  const isEligibleForFixCandidate = confidence >= REPRO_CONFIDENCE_THRESHOLD;

  return (
    <Card
      title="复现路径记录"
      size="small"
      extra={
        <Space>
          <Button 
            icon={<ClearOutlined />} 
            size="small"
            onClick={handleClear}
          >
            清空
          </Button>
          <Button 
            type="primary"
            icon={<SaveOutlined />} 
            size="small"
            loading={loading}
            onClick={handleSave}
          >
            保存
          </Button>
        </Space>
      }
    >
      <Space direction="vertical" style={{ width: '100%' }} size="middle">
        <div>
          <Text strong style={{ display: 'block', marginBottom: 8 }}>复现步骤</Text>
          <TextArea
            value={steps}
            onChange={(e) => setSteps(e.target.value)}
            placeholder="请详细描述复现步骤，每行一个步骤..."
            rows={4}
            style={{ fontFamily: 'monospace' }}
          />
        </div>

        <div>
          <Text strong style={{ display: 'block', marginBottom: 8 }}>
            复现信心度: {confidence}/5
          </Text>
          <Slider
            min={1}
            max={5}
            marks={{
              1: '极低',
              2: '低',
              3: '中',
              4: '高',
              5: '极高',
            }}
            value={confidence}
            onChange={setConfidence}
          />
          <div style={{ marginTop: 8 }}>
            {isEligibleForFixCandidate ? (
              <Text type="success">✓ 符合修复候选条件 (信心度 ≥ {REPRO_CONFIDENCE_THRESHOLD})</Text>
            ) : (
              <Text type="warning">
                ✗ 不符合修复候选条件 (信心度需 ≥ {REPRO_CONFIDENCE_THRESHOLD})
              </Text>
            )}
          </div>
        </div>

        <div>
          <Text strong style={{ display: 'block', marginBottom: 8 }}>附件</Text>
          <Input
            placeholder="输入附件URL或文件名，多个用逗号分隔"
            value={attachments.join(', ')}
            onChange={(e) => setAttachments(e.target.value.split(',').map(s => s.trim()).filter(Boolean))}
          />
        </div>
      </Space>
    </Card>
  );
};

export default ReproPathCard;
