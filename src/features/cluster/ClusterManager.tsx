import React, { useState, useEffect } from 'react';
import { Card, Table, Tag, Button, Space, Modal, Form, Input, Select, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons';
import { KnownCluster, ClusterStatus } from '../../types';
import { storageService } from '../../services/storage';
import dayjs from 'dayjs';

const { Option } = Select;

export const ClusterManager: React.FC = () => {
  const [clusters, setClusters] = useState<KnownCluster[]>([]);
  const [searchText, setSearchText] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingCluster, setEditingCluster] = useState<KnownCluster | null>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    loadClusters();
  }, []);

  const loadClusters = () => {
    setClusters(storageService.getClusters());
  };

  const handleAdd = () => {
    setEditingCluster(null);
    form.resetFields();
    setShowModal(true);
  };

  const handleEdit = (cluster: KnownCluster) => {
    setEditingCluster(cluster);
    form.setFieldsValue(cluster);
    setShowModal(true);
  };

  const handleDelete = (id: string) => {
    storageService.deleteCluster(id);
    loadClusters();
    message.success('簇已删除');
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      
      if (editingCluster) {
        storageService.updateCluster(editingCluster.id, values);
        message.success('簇已更新');
      } else {
        storageService.addCluster(values);
        message.success('簇已创建');
      }
      
      setShowModal(false);
      loadClusters();
    } catch (error) {
      message.error('操作失败');
    }
  };

  const filteredClusters = clusters.filter(c => 
    c.title.toLowerCase().includes(searchText.toLowerCase()) ||
    c.signature.toLowerCase().includes(searchText.toLowerCase())
  );

  const columns = [
    {
      title: '签名',
      dataIndex: 'signature',
      key: 'signature',
      render: (text: string) => <a>{text}</a>,
    },
    {
      title: '标题',
      dataIndex: 'title',
      key: 'title',
    },
    {
      title: '影响版本',
      dataIndex: 'affectedVersions',
      key: 'affectedVersions',
      render: (versions: string[]) => versions?.map(v => <Tag key={v}>{v}</Tag>),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (status: ClusterStatus) => {
        const colors: Record<ClusterStatus, string> = {
          active: 'red',
          fixed: 'green',
          wont_fix: 'default',
          investigating: 'orange',
        };
        const labels: Record<ClusterStatus, string> = {
          active: '活跃',
          fixed: '已修复',
          wont_fix: '不修复',
          investigating: '调查中',
        };
        return <Tag color={colors[status]}>{labels[status]}</Tag>;
      },
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => dayjs(date).format('YYYY-MM-DD'),
    },
    {
      title: '操作',
      key: 'action',
      render: (_: unknown, record: KnownCluster) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => handleEdit(record)} />
          <Popconfirm
            title="确认删除?"
            onConfirm={() => handleDelete(record.id)}
          >
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Card
      title="已知簇管理"
      extra={
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
          添加簇
        </Button>
      }
    >
      <Input
        placeholder="搜索签名或标题"
        prefix={<SearchOutlined />}
        value={searchText}
        onChange={(e) => setSearchText(e.target.value)}
        style={{ marginBottom: 16 }}
      />

      <Table
        dataSource={filteredClusters}
        columns={columns}
        rowKey="id"
        pagination={{ pageSize: 10 }}
      />

      <Modal
        title={editingCluster ? '编辑簇' : '添加簇'}
        open={showModal}
        onOk={handleSubmit}
        onCancel={() => setShowModal(false)}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="signature" label="签名" rules={[{ required: true }]}>
            <Input placeholder="例如: NullPointerException at NetworkUtils" />
          </Form.Item>
          <Form.Item name="title" label="标题" rules={[{ required: true }]}>
            <Input placeholder="例如: 网络工具空指针崩溃" />
          </Form.Item>
          <Form.Item name="description" label="描述">
            <Input.TextArea rows={2} />
          </Form.Item>
          <Form.Item name="affectedVersions" label="影响版本" rules={[{ required: true }]}>
            <Select mode="tags" placeholder="输入版本号">
              <Option value="8.5.0">8.5.0</Option>
              <Option value="8.5.1">8.5.1</Option>
              <Option value="8.5.2">8.5.2</Option>
            </Select>
          </Form.Item>
          <Form.Item name="affectedDevices" label="影响设备">
            <Select mode="tags" placeholder="输入设备型号">
              <Option value="iPhone 14">iPhone 14</Option>
              <Option value="iPhone 13">iPhone 13</Option>
              <Option value="Samsung Galaxy S23">Samsung Galaxy S23</Option>
            </Select>
          </Form.Item>
          <Form.Item name="status" label="状态" initialValue="active">
            <Select>
              <Option value="active">活跃</Option>
              <Option value="investigating">调查中</Option>
              <Option value="fixed">已修复</Option>
              <Option value="wont_fix">不修复</Option>
            </Select>
          </Form.Item>
          <Form.Item name="fixVersion" label="修复版本">
            <Input placeholder="例如: 8.6.0" />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};

export default ClusterManager;
