import React from 'react';
import { Card, Descriptions, Tag, Space, Typography, Divider } from 'antd';
import { CrashSample, LabelRecord, KnownCluster, ReproNote, SupportLink } from '../../types';
import dayjs from 'dayjs';

const { Text, Paragraph } = Typography;

interface SampleDetailProps {
  sample: CrashSample;
  labelRecord?: LabelRecord | null;
  matchedClusters?: KnownCluster[];
  reproNote?: ReproNote | null;
  supportLinks?: SupportLink[];
}

const statusLabels: Record<string, string> = {
  pending: '待标注',
  info_gap: '信息缺口',
  annotated: '已标注',
  confirmed: '已确认',
  archived: '已归档',
};

const labelLabels: Record<string, string> = {
  reproducible: '可复现',
  not_reproducible: '不可复现',
  support_related: '客服相关',
  known_cluster: '已知簇',
  new_cluster_candidate: '新簇候选',
  fix_candidate: '修复候选',
  low_priority: '低优先级',
  duplicate: '重复',
};

export const SampleDetail: React.FC<SampleDetailProps> = ({
  sample,
  labelRecord,
  matchedClusters = [],
  reproNote,
  supportLinks = [],
}) => {
  return (
    <Card title={`样本详情 - ${sample.sampleNo}`} size="small">
      <Descriptions column={2} size="small">
        <Descriptions.Item label="样本号">{sample.sampleNo}</Descriptions.Item>
        <Descriptions.Item label="状态">
          <Tag>{statusLabels[sample.status]}</Tag>
        </Descriptions.Item>
        <Descriptions.Item label="版本">{sample.version || '-'}</Descriptions.Item>
        <Descriptions.Item label="设备">{sample.device || '-'}</Descriptions.Item>
        <Descriptions.Item label="崩溃时间">
          {dayjs(sample.crashTime).format('YYYY-MM-DD HH:mm:ss')}
        </Descriptions.Item>
        <Descriptions.Item label="发生次数">{sample.occurrenceCount}</Descriptions.Item>
        <Descriptions.Item label="应用渠道">{sample.appChannel}</Descriptions.Item>
        <Descriptions.Item label="系统版本">{sample.osVersion}</Descriptions.Item>
      </Descriptions>

      <Divider orientation="left">错误信息</Divider>
      <Paragraph>
        <Text strong>{sample.errorMessage}</Text>
      </Paragraph>

      <Divider orientation="left">堆栈跟踪</Divider>
      <div style={{ 
        background: '#f5f5f5', 
        padding: 12, 
        borderRadius: 4,
        fontFamily: 'monospace',
        fontSize: 11,
        maxHeight: 200,
        overflow: 'auto'
      }}>
        {sample.stackTrace}
      </div>

      {labelRecord && labelRecord.labels.length > 0 && (
        <>
          <Divider orientation="left">标注标签</Divider>
          <Space wrap>
            {labelRecord.labels.map(label => (
              <Tag key={label} color="blue">{labelLabels[label] || label}</Tag>
            ))}
          </Space>
          <Text type="secondary" style={{ marginLeft: 8 }}>
            标注人: {labelRecord.annotator}
          </Text>
        </>
      )}

      {matchedClusters.length > 0 && (
        <>
          <Divider orientation="left">匹配的已知簇</Divider>
          <Space wrap>
            {matchedClusters.map(cluster => (
              <Tag key={cluster.id} color="green">{cluster.title}</Tag>
            ))}
          </Space>
        </>
      )}

      {reproNote && (
        <>
          <Divider orientation="left">复现路径</Divider>
          <Descriptions column={1} size="small">
            <Descriptions.Item label="复现步骤">
              <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{reproNote.steps}</pre>
            </Descriptions.Item>
            <Descriptions.Item label="信心度">
              {reproNote.confidence}/5
            </Descriptions.Item>
          </Descriptions>
        </>
      )}

      {supportLinks.length > 0 && (
        <>
          <Divider orientation="left">客服工单</Divider>
          <Space wrap>
            {supportLinks.map(link => (
              <Tag key={link.id} color="orange">
                {link.ticketNo} - {link.summary}
              </Tag>
            ))}
          </Space>
        </>
      )}
    </Card>
  );
};

export default SampleDetail;
