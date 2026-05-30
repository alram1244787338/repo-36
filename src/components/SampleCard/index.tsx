import React from 'react';
import { Card, Tag, Space, Typography, Tooltip, Button, Badge } from 'antd';
import { 
  WarningOutlined, 
  CheckCircleOutlined, 
  ClockCircleOutlined, 
  FileTextOutlined,
  ExclamationCircleOutlined,
} from '@ant-design/icons';
import { CrashSample, SAMPLE_STATUS_COLORS, SampleStatus, ConflictFlag } from '../../types';
import dayjs from 'dayjs';

const { Text, Paragraph } = Typography;

interface SampleCardProps {
  sample: CrashSample;
  conflicts?: ConflictFlag[];
  selected?: boolean;
  onSelect?: (id: string) => void;
  onClick?: (sample: CrashSample) => void;
  showCheckbox?: boolean;
}

const statusConfig: Record<SampleStatus, { label: string; icon: React.ReactNode }> = {
  pending: { label: '待标注', icon: <ClockCircleOutlined /> },
  info_gap: { label: '信息缺口', icon: <ExclamationCircleOutlined /> },
  annotated: { label: '已标注', icon: <FileTextOutlined /> },
  confirmed: { label: '已确认', icon: <CheckCircleOutlined /> },
  archived: { label: '已归档', icon: <WarningOutlined /> },
};

export const SampleCard: React.FC<SampleCardProps> = ({
  sample,
  conflicts = [],
  selected = false,
  onSelect,
  onClick,
  showCheckbox = false,
}) => {
  const hasUnresolvedConflict = conflicts.some(c => !c.resolved);
  
  const handleClick = () => {
    if (onClick) {
      onClick(sample);
    }
  };

  return (
    <Card
      size="small"
      style={{ 
        marginBottom: 12, 
        borderColor: selected ? '#1890ff' : undefined,
        borderWidth: selected ? '2px' : '1px',
        cursor: onClick ? 'pointer' : 'default',
        backgroundColor: hasUnresolvedConflict ? '#fff2f0' : undefined,
      }}
      onClick={handleClick}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ flex: 1 }}>
          <Space size="small" style={{ marginBottom: 8 }}>
            {showCheckbox && (
              <input
                type="checkbox"
                checked={selected}
                onChange={(e) => {
                  e.stopPropagation();
                  if (onSelect) onSelect(sample.id);
                }}
                onClick={(e) => e.stopPropagation()}
              />
            )}
            <Text strong style={{ fontSize: 14 }}>{sample.sampleNo}</Text>
            <Tag color={SAMPLE_STATUS_COLORS[sample.status]}>
              {statusConfig[sample.status]?.icon} {statusConfig[sample.status]?.label}
            </Tag>
            {hasUnresolvedConflict && (
              <Tag color="red">存在冲突</Tag>
            )}
          </Space>
          
          <Space size="large" style={{ marginBottom: 8 }}>
            <Text type="secondary">版本: {sample.version || '-'}</Text>
            <Text type="secondary">设备: {sample.device || '-'}</Text>
            <Text type="secondary">发生次数: {sample.occurrenceCount}</Text>
          </Space>

          <Paragraph 
            style={{ marginBottom: 4, fontSize: 12 }} 
            ellipsis={{ rows: 2, expandable: false }}
          >
            {sample.errorMessage}
          </Paragraph>

          <Space size="small">
            <Text type="secondary" style={{ fontSize: 12 }}>
              {dayjs(sample.crashTime).format('YYYY-MM-DD HH:mm')}
            </Text>
            <Text type="secondary" style={{ fontSize: 12 }}>|</Text>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {sample.osVersion}
            </Text>
            <Text type="secondary" style={{ fontSize: 12 }}>|</Text>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {sample.appChannel}
            </Text>
          </Space>
        </div>

        {conflicts.length > 0 && (
          <Tooltip title={`${conflicts.length} 个冲突标记`}>
            <Badge count={conflicts.length} offset={[5, 5]}>
              <ExclamationCircleOutlined style={{ fontSize: 18, color: '#ff4d4f' }} />
            </Badge>
          </Tooltip>
        )}
      </div>
    </Card>
  );
};

export default SampleCard;
