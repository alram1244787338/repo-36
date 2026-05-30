import React, { useState, useEffect } from 'react';
import { Layout, Menu, Card, Row, Col, Statistic, Typography, Space, Button, Modal, message } from 'antd';
import { 
  DashboardOutlined, 
  EditOutlined, 
  FileSearchOutlined, 
  ImportOutlined,
  ExportOutlined,
  SettingOutlined,
  ReloadOutlined,
  DeleteOutlined,
} from '@ant-design/icons';
import { useSamples, useClusters, useSampleStats } from '../../stores';
import { AnnotationProgressBar } from '../../components/ProgressBar';
import { ImportArea } from '../../features/import/ImportArea';
import { ExportModal } from '../../features/export/ExportModal';
import { storageService } from '../../services/storage';
import { initializeSeedData, clearAndResetData } from '../../seed';

const { Header, Sider, Content } = Layout;
const { Title, Text } = Typography;

interface DashboardPageProps {
  onNavigate: (page: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate }) => {
  const { samples, refresh } = useSamples();
  const { clusters } = useClusters();
  const stats = useSampleStats(samples);
  const [showImport, setShowImport] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  useEffect(() => {
    if (samples.length === 0) {
      initializeSeedData();
      refresh();
    }
  }, []);

  const handleResetData = () => {
    clearAndResetData();
    refresh();
    message.success('数据已重置为初始状态');
    setShowResetConfirm(false);
  };

  return (
    <div>
      <Title level={3} style={{ marginBottom: 24 }}>
        <DashboardOutlined /> 仪表盘概览
      </Title>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="总样本数"
              value={stats.total}
              prefix={<FileSearchOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="待标注"
              value={stats.pending}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="已标注"
              value={stats.annotated}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="已确认"
              value={stats.confirmed}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} md={12}>
          <Card title="标注进度">
            <AnnotationProgressBar
              total={stats.total}
              annotated={stats.annotated}
              confirmed={stats.confirmed}
              infoGap={stats.infoGap}
            />
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card title="快速操作">
            <Space direction="vertical" style={{ width: '100%' }}>
              <Button 
                block 
                icon={<ImportOutlined />}
                onClick={() => setShowImport(true)}
              >
                导入样本
              </Button>
              <Button 
                block 
                icon={<ExportOutlined />}
                onClick={() => setShowExport(true)}
                disabled={samples.length === 0}
              >
                导出数据
              </Button>
              <Button 
                block 
                icon={<ReloadOutlined />}
                onClick={refresh}
              >
                刷新数据
              </Button>
              <Button 
                block 
                danger
                icon={<DeleteOutlined />}
                onClick={() => setShowResetConfirm(true)}
              >
                重置数据
              </Button>
            </Space>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} md={12}>
          <Card title="已知簇统计">
            <Statistic
              title="已知簇数量"
              value={clusters.length}
            />
            <div style={{ marginTop: 16 }}>
              <Text type="secondary">活跃簇: {clusters.filter(c => c.status === 'active').length}</Text>
              <br />
              <Text type="secondary">已修复: {clusters.filter(c => c.status === 'fixed').length}</Text>
            </div>
          </Card>
        </Col>
        <Col xs={24} md={12}>
          <Card title="存储使用情况">
            <Statistic
              title="存储使用"
              value={storageService.getStorageUsage().used}
              suffix="KB"
            />
          </Card>
        </Col>
      </Row>

      <Modal
        title="导入崩溃样本"
        open={showImport}
        onCancel={() => setShowImport(false)}
        footer={null}
        width={600}
      >
        <ImportArea 
          onImportComplete={() => {
            refresh();
            setShowImport(false);
          }}
        />
      </Modal>

      <ExportModal
        open={showExport}
        onClose={() => setShowExport(false)}
        samples={samples}
      />

      <Modal
        title="确认重置"
        open={showResetConfirm}
        onOk={handleResetData}
        onCancel={() => setShowResetConfirm(false)}
        okText="确认"
        okButtonProps={{ danger: true }}
      >
        <p>确定要重置所有数据吗？此操作将清除所有标注记录并恢复初始数据。</p>
      </Modal>
    </div>
  );
};

export default DashboardPage;
