import React, { useState, useEffect } from 'react';
import { Layout, Row, Col, Card, Typography, Table, Tag, Button, Space, Modal, Form, Input, Select, message, Statistic, Empty } from 'antd';
import { FileSearchOutlined, CheckCircleOutlined, ClockCircleOutlined, ExclamationCircleOutlined, PlusOutlined } from '@ant-design/icons';
import { useSamples, useClusters } from '../../stores';
import { SampleCard, AnnotationProgressBar } from '../../components';
import { CrashSample, ReviewBatch, BatchStatus, SampleStatus } from '../../types';
import { storageService } from '../../services/storage';
import { getSampleStats } from '../../utils';
import dayjs from 'dayjs';

const { Title } = Typography;
const { Option } = Select;

export const ReviewPage: React.FC = () => {
  const { samples, refresh } = useSamples();
  const { clusters } = useClusters();
  const [batches, setBatches] = useState<ReviewBatch[]>([]);
  const [selectedBatch, setSelectedBatch] = useState<ReviewBatch | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newBatchName, setNewBatchName] = useState('');
  const [newBatchDesc, setNewBatchDesc] = useState('');

  useEffect(() => {
    setBatches(storageService.getBatches());
  }, [samples]);

  const stats = getSampleStats(samples);

  const handleCreateBatch = () => {
    if (!newBatchName.trim()) {
      message.warning('请输入批次名称');
      return;
    }

    const batch = storageService.addBatch({
      name: newBatchName.trim(),
      description: newBatchDesc.trim(),
      sampleIds: [],
      totalCount: 0,
      annotatedCount: 0,
      confirmedCount: 0,
      progress: 0,
      status: 'draft',
    });

    setBatches(storageService.getBatches());
    setShowCreateModal(false);
    setNewBatchName('');
    setNewBatchDesc('');
    message.success('批次创建成功');
  };

  const handleAddToBatch = (batchId: string) => {
    if (!selectedBatch) return;
    
    const pendingSamples = samples.filter(s => 
      s.status === 'pending' && !selectedBatch.sampleIds.includes(s.id)
    );
    
    if (pendingSamples.length === 0) {
      message.warning('没有待处理的样本可添加');
      return;
    }

    const newSampleIds = [...selectedBatch.sampleIds, ...pendingSamples.slice(0, 10).map(s => s.id)];
    const annotatedCount = pendingSamples.slice(0, 10).filter(s => 
      newSampleIds.includes(s.id) && (s.status === 'annotated' || s.status === 'confirmed')
    ).length;

    storageService.updateBatch(batchId, {
      sampleIds: newSampleIds,
      totalCount: newSampleIds.length,
      annotatedCount,
      progress: Math.round((annotatedCount / newSampleIds.length) * 100),
    });

    setBatches(storageService.getBatches());
    setSelectedBatch(storageService.getBatches().find(b => b.id === batchId) || null);
    message.success('样本已添加到批次');
  };

  const handleDeleteBatch = (batchId: string) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除这个批次吗？',
      onOk: () => {
        const updatedBatches = batches.filter(b => b.id !== batchId);
        localStorage.setItem('review_batches', JSON.stringify(updatedBatches));
        setBatches(updatedBatches);
        if (selectedBatch?.id === batchId) {
          setSelectedBatch(null);
        }
        message.success('批次已删除');
      },
    });
  };

  const batchColumns = [
    {
      title: '批次名称',
      dataIndex: 'name',
      key: 'name',
      render: (name: string, record: ReviewBatch) => (
        <a onClick={() => setSelectedBatch(record)}>{name}</a>
      ),
    },
    {
      title: '样本数',
      dataIndex: 'totalCount',
      key: 'totalCount',
    },
    {
      title: '已标注',
      dataIndex: 'annotatedCount',
      key: 'annotatedCount',
    },
    {
      title: '已确认',
      dataIndex: 'confirmedCount',
      key: 'confirmedCount',
    },
    {
      title: '进度',
      dataIndex: 'progress',
      key: 'progress',
      render: (progress: number) => (
        <span>{progress}%</span>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: BatchStatus) => {
        const colors: Record<BatchStatus, string> = {
          draft: 'default',
          in_progress: 'processing',
          completed: 'success',
          archived: 'default',
        };
        const labels: Record<BatchStatus, string> = {
          draft: '草稿',
          in_progress: '进行中',
          completed: '已完成',
          archived: '已归档',
        };
        return <Tag color={colors[status]}>{labels[status]}</Tag>;
      },
    },
    {
      title: '操作',
      key: 'action',
      render: (_: unknown, record: ReviewBatch) => (
        <Space>
          <Button size="small" onClick={() => handleAddToBatch(record.id)}>
            添加样本
          </Button>
          <Button size="small" danger onClick={() => handleDeleteBatch(record.id)}>
            删除
          </Button>
        </Space>
      ),
    },
  ];

  const getBatchSamples = (batch: ReviewBatch): CrashSample[] => {
    return samples.filter(s => batch.sampleIds.includes(s.id));
  };

  return (
    <div>
      <Title level={3} style={{ marginBottom: 24 }}>
        <FileSearchOutlined /> 复核批次管理
      </Title>

      <Row gutter={16}>
        <Col xs={24} md={8}>
          <Card
            title="批次列表"
            extra={
              <Button 
                type="primary" 
                size="small" 
                icon={<PlusOutlined />}
                onClick={() => setShowCreateModal(true)}
              >
                新建批次
              </Button>
            }
          >
            <Table
              dataSource={batches}
              columns={batchColumns}
              rowKey="id"
              size="small"
              pagination={{ pageSize: 5 }}
            />
          </Card>
        </Col>

        <Col xs={24} md={16}>
          {selectedBatch ? (
            <Card
              title={`批次详情: ${selectedBatch.name}`}
              extra={
                <Space>
                  <Tag>{selectedBatch.sampleIds.length} 个样本</Tag>
                </Space>
              }
            >
              <AnnotationProgressBar
                total={selectedBatch.totalCount}
                annotated={selectedBatch.annotatedCount}
                confirmed={selectedBatch.confirmedCount}
              />

              <div style={{ marginTop: 16, maxHeight: 'calc(100vh - 500px)', overflowY: 'auto' }}>
                {getBatchSamples(selectedBatch).map(sample => (
                  <SampleCard
                    key={sample.id}
                    sample={sample}
                  />
                ))}
              </div>
            </Card>
          ) : (
            <Card>
              <Empty description="选择一个批次查看详情" />
            </Card>
          )}
        </Col>
      </Row>

      <Modal
        title="创建复核批次"
        open={showCreateModal}
        onOk={handleCreateBatch}
        onCancel={() => setShowCreateModal(false)}
      >
        <Form layout="vertical">
          <Form.Item label="批次名称" required>
            <Input
              value={newBatchName}
              onChange={(e) => setNewBatchName(e.target.value)}
              placeholder="例如: V8.6.0 版本崩溃复核"
            />
          </Form.Item>
          <Form.Item label="批次描述">
            <Input.TextArea
              value={newBatchDesc}
              onChange={(e) => setNewBatchDesc(e.target.value)}
              placeholder="描述这个批次的用途"
              rows={2}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ReviewPage;
