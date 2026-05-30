import React from 'react';
import { Card, Statistic, Row, Col, Progress } from 'antd';
import { 
  FileSearchOutlined, 
  CheckCircleOutlined, 
  ClockCircleOutlined, 
  ExclamationCircleOutlined,
  WarningOutlined 
} from '@ant-design/icons';
import { CrashSample } from '../../types';
import dayjs from 'dayjs';

interface StatsOverviewProps {
  samples: CrashSample[];
}

export const StatsOverview: React.FC<StatsOverviewProps> = ({ samples }) => {
  const total = samples.length;
  const pending = samples.filter(s => s.status === 'pending').length;
  const annotated = samples.filter(s => s.status === 'annotated').length;
  const confirmed = samples.filter(s => s.status === 'confirmed').length;
  const infoGap = samples.filter(s => s.status === 'info_gap').length;
  const archived = samples.filter(s => s.status === 'archived').length;

  const progressPercent = total > 0 ? Math.round(((annotated + confirmed) / total) * 100) : 0;

  const versions = [...new Set(samples.map(s => s.version).filter(Boolean))];
  const devices = [...new Set(samples.map(s => s.device).filter(Boolean))];

  const recentCrashes = samples
    .filter(s => dayjs(s.crashTime).isAfter(dayjs().subtract(24, 'hour')))
    .length;

  return (
    <Card title="数据统计概览" size="small">
      <Row gutter={[16, 16]}>
        <Col xs={12} sm={8}>
          <Statistic
            title="总样本数"
            value={total}
            prefix={<FileSearchOutlined />}
          />
        </Col>
        <Col xs={12} sm={8}>
          <Statistic
            title="待标注"
            value={pending}
            prefix={<ClockCircleOutlined />}
            valueStyle={{ color: '#faad14' }}
          />
        </Col>
        <Col xs={12} sm={8}>
          <Statistic
            title="已确认"
            value={confirmed}
            prefix={<CheckCircleOutlined />}
            valueStyle={{ color: '#52c41a' }}
          />
        </Col>
        <Col xs={12} sm={8}>
          <Statistic
            title="信息缺口"
            value={infoGap}
            prefix={<ExclamationCircleOutlined />}
            valueStyle={{ color: '#ff4d4f' }}
          />
        </Col>
        <Col xs={12} sm={8}>
          <Statistic
            title="已归档"
            value={archived}
            prefix={<WarningOutlined />}
          />
        </Col>
        <Col xs={12} sm={8}>
          <Statistic
            title="24小时内崩溃"
            value={recentCrashes}
            valueStyle={{ color: '#ff4d4f' }}
          />
        </Col>
      </Row>

      <div style={{ marginTop: 24 }}>
        <div style={{ marginBottom: 8 }}>
          标注完成度: {progressPercent}%
        </div>
        <Progress 
          percent={progressPercent} 
          strokeColor={{
            '0%': '#108ee9',
            '100%': '#52c41a',
          }}
        />
      </div>

      <div style={{ marginTop: 24 }}>
        <Row gutter={16}>
          <Col span={12}>
            <Statistic title="涉及版本" value={versions.length} suffix="个" />
          </Col>
          <Col span={12}>
            <Statistic title="涉及设备" value={devices.length} suffix="种" />
          </Col>
        </Row>
      </div>
    </Card>
  );
};

export default StatsOverview;
