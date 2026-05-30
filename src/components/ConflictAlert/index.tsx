import React from 'react';
import { Alert, Button, Space, Typography, Tag } from 'antd';
import { ExclamationCircleOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { ConflictFlag, CONFLICT_SEVERITY_COLORS } from '../../types';

const { Text, Paragraph } = Typography;

interface ConflictAlertProps {
  conflicts: ConflictFlag[];
  onResolve?: (conflictId: string) => void;
  onViewDetails?: (sampleId: string) => void;
}

const conflictReasonLabels: Record<string, string> = {
  known_vs_new_cluster: '已知簇 vs 新簇冲突',
  reproducible_vs_not: '可复现状态冲突',
  fix_candidate_conflict: '修复候选状态冲突',
  duplicate_conflict: '重复标注冲突',
};

export const ConflictAlert: React.FC<ConflictAlertProps> = ({
  conflicts,
  onResolve,
  onViewDetails,
}) => {
  if (conflicts.length === 0) {
    return null;
  }

  const unresolvedConflicts = conflicts.filter(c => !c.resolved);

  if (unresolvedConflicts.length === 0) {
    return (
      <Alert
        message="所有冲突已解决"
        type="success"
        showIcon
        icon={<CheckCircleOutlined />}
        style={{ marginBottom: 16 }}
      />
    );
  }

  return (
    <div style={{ marginBottom: 16 }}>
      {unresolvedConflicts.map((conflict) => (
        <Alert
          key={conflict.id}
          message={
            <Space>
              <ExclamationCircleOutlined style={{ color: CONFLICT_SEVERITY_COLORS[conflict.severity] }} />
              <Text strong>{conflictReasonLabels[conflict.reason] || conflict.reason}</Text>
              <Tag color={CONFLICT_SEVERITY_COLORS[conflict.severity]}>
                {conflict.severity === 'high' ? '高' : conflict.severity === 'medium' ? '中' : '低'}
              </Tag>
            </Space>
          }
          description={
            <div>
              <Paragraph style={{ marginBottom: 8 }}>{conflict.description}</Paragraph>
              <Space>
                {onResolve && (
                  <Button 
                    size="small" 
                    type="primary"
                    onClick={() => onResolve(conflict.id)}
                  >
                    标记已解决
                  </Button>
                )}
                {onViewDetails && (
                  <Button 
                    size="small"
                    onClick={() => onViewDetails(conflict.sampleId)}
                  >
                    查看样本
                  </Button>
                )}
              </Space>
            </div>
          }
          type={conflict.severity === 'high' ? 'error' : conflict.severity === 'medium' ? 'warning' : 'info'}
          showIcon
          style={{ marginBottom: 8 }}
        />
      ))}
    </div>
  );
};

export default ConflictAlert;
