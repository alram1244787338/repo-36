import React from 'react';
import { Progress, Space, Typography } from 'antd';
import type { ProgressProps } from 'antd';
import { CheckCircleOutlined, ClockCircleOutlined, FileTextOutlined, ExclamationCircleOutlined } from '@ant-design/icons';

const { Text } = Typography;

interface ProgressBarProps {
  total: number;
  annotated: number;
  confirmed: number;
  infoGap?: number;
  showLabels?: boolean;
  size?: ProgressProps['size'];
}

export const AnnotationProgressBar: React.FC<ProgressBarProps> = ({
  total,
  annotated,
  confirmed,
  infoGap = 0,
  showLabels = true,
  size = 'default',
}) => {
  if (total === 0) {
    return (
      <div style={{ padding: '20px 0', textAlign: 'center' }}>
        <Text type="secondary">暂无数据</Text>
      </div>
    );
  }

  const progressPercent = Math.round(((annotated + confirmed) / total) * 100);
  const confirmedPercent = Math.round((confirmed / total) * 100);
  const annotatedPercent = Math.round((annotated / total) * 100) - confirmedPercent;

  const getStrokeColor = (percent: number): string => {
    if (percent >= 80) return '#52c41a';
    if (percent >= 50) return '#1890ff';
    if (percent >= 30) return '#faad14';
    return '#ff4d4f';
  };

  return (
    <div>
      <Space direction="vertical" style={{ width: '100%' }} size={size === 'small' ? 4 : 8}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text>标注进度</Text>
          <Text strong>{progressPercent}%</Text>
        </div>
        
        <Progress 
          percent={progressPercent} 
          strokeColor={getStrokeColor(progressPercent)}
          size={size}
          showInfo={false}
        />

        {showLabels && (
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', marginTop: 8 }}>
            <Space size="small">
              <FileTextOutlined style={{ color: '#1890ff' }} />
              <Text type="secondary" style={{ fontSize: 12 }}>已标注: {annotated}</Text>
            </Space>
            <Space size="small">
              <CheckCircleOutlined style={{ color: '#52c41a' }} />
              <Text type="secondary" style={{ fontSize: 12 }}>已确认: {confirmed}</Text>
            </Space>
            {infoGap > 0 && (
              <Space size="small">
                <ExclamationCircleOutlined style={{ color: '#faad14' }} />
                <Text type="secondary" style={{ fontSize: 12 }}>信息缺口: {infoGap}</Text>
              </Space>
            )}
            <Space size="small">
              <ClockCircleOutlined style={{ color: '#8c8c8c' }} />
              <Text type="secondary" style={{ fontSize: 12 }}>待处理: {total - annotated - confirmed}</Text>
            </Space>
          </div>
        )}
      </Space>
    </div>
  );
};

export default AnnotationProgressBar;
