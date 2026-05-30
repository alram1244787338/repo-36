import React from 'react';
import { Card, Row, Col, Typography, Space, Tag } from 'antd';
import { CheckCircleOutlined, CloseCircleOutlined, WarningOutlined, InfoCircleOutlined } from '@ant-design/icons';

const { Text, Title } = Typography;

interface RuleCardProps {
  title: string;
  description: string;
  type: 'error' | 'warning' | 'info' | 'success';
}

const RuleCard: React.FC<RuleCardProps> = ({ title, description, type }) => {
  const icons = {
    error: <CloseCircleOutlined style={{ color: '#ff4d4f' }} />,
    warning: <WarningOutlined style={{ color: '#faad14' }} />,
    info: <InfoCircleOutlined style={{ color: '#1890ff' }} />,
    success: <CheckCircleOutlined style={{ color: '#52c41a' }} />,
  };

  return (
    <Card size="small" style={{ marginBottom: 8 }}>
      <Space>
        {icons[type]}
        <Text strong>{title}</Text>
      </Space>
      <div style={{ marginTop: 4 }}>
        <Text type="secondary">{description}</Text>
      </div>
    </Card>
  );
};

export const AnnotationRules: React.FC = () => {
  return (
    <Card title="标注规则说明" size="small">
      <Row gutter={[16, 16]}>
        <Col xs={24} md={12}>
          <Title level={5}>冲突规则</Title>
          <RuleCard
            title="已知簇 vs 新簇候选"
            description="同一样本不能同时标注为'已知簇'和'新簇候选'"
            type="error"
          />
          <RuleCard
            title="可复现状态冲突"
            description="复现状态标注与历史记录冲突时会产生警告"
            type="warning"
          />
          <RuleCard
            title="修复候选状态"
            description="复现信心低于阈值(3)时不能进入修复候选"
            type="error"
          />
        </Col>
        <Col xs={24} md={12}>
          <Title level={5}>状态规则</Title>
          <RuleCard
            title="信息缺口"
            description="缺少版本或机型的样本自动进入信息缺口组"
            type="info"
          />
          <RuleCard
            title="批量标注"
            description="批量标注会保留之前的标注记录，不会覆盖"
            type="success"
          />
          <RuleCard
            title="确认样本"
            description="确认后将状态变更为已确认，表示标注完成"
            type="success"
          />
        </Col>
      </Row>

      <div style={{ marginTop: 16 }}>
        <Title level={5}>标签说明</Title>
        <Space wrap>
          <Tag color="green">可复现</Tag>
          <Tag color="red">不可复现</Tag>
          <Tag color="purple">客服相关</Tag>
          <Tag color="blue">已知簇</Tag>
          <Tag color="orange">新簇候选</Tag>
          <Tag color="cyan">修复候选</Tag>
          <Tag>低优先级</Tag>
          <Tag>重复</Tag>
        </Space>
      </div>
    </Card>
  );
};

export default AnnotationRules;
