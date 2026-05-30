import React from 'react';
import { Card, Typography, Space, Divider } from 'antd';
import { 
  FileSearchOutlined, 
  TagOutlined, 
  ExportOutlined, 
  CheckCircleOutlined,
  WarningOutlined,
  SettingOutlined 
} from '@ant-design/icons';

const { Text, Title, Paragraph } = Typography;

export const QuickGuide: React.FC = () => {
  return (
    <Card title="快速入门指南" size="small">
      <Space direction="vertical" style={{ width: '100%' }} size="middle">
        <div>
          <Space>
            <FileSearchOutlined style={{ fontSize: 18, color: '#1890ff' }} />
            <Text strong>1. 导入样本</Text>
          </Space>
          <Paragraph type="secondary" style={{ marginTop: 8, marginBottom: 0 }}>
            在仪表盘点击"导入样本"，上传 JSON 或 CSV 格式的崩溃数据。系统会自动识别信息缺口样本。
          </Paragraph>
        </div>

        <Divider style={{ margin: '8px 0' }} />

        <div>
          <Space>
            <TagOutlined style={{ fontSize: 18, color: '#52c41a' }} />
            <Text strong>2. 标注样本</Text>
          </Space>
          <Paragraph type="secondary" style={{ marginTop: 8, marginBottom: 0 }}>
            进入"样本标注"页面，点击样本选择标签。可选择：可复现、不可复现、客服相关、已知簇、新簇候选、修复候选等。
          </Paragraph>
        </div>

        <Divider style={{ margin: '8px 0' }} />

        <div>
          <Space>
            <CheckCircleOutlined style={{ fontSize: 18, color: '#722ed1' }} />
            <Text strong>3. 确认样本</Text>
          </Space>
          <Paragraph type="secondary" style={{ marginTop: 8, marginBottom: 0 }}>
            标注完成后点击"确认样本"按钮，将样本状态变更为已确认。
          </Paragraph>
        </div>

        <Divider style={{ margin: '8px 0' }} />

        <div>
          <Space>
            <ExportOutlined style={{ fontSize: 18, color: '#faad14' }} />
            <Text strong>4. 导出数据</Text>
          </Space>
          <Paragraph type="secondary" style={{ marginTop: 8, marginBottom: 0 }}>
            在仪表盘点击"导出数据"，选择格式和字段，导出标注结果。
          </Paragraph>
        </div>

        <Divider style={{ margin: '8px 0' }} />

        <div>
          <Space>
            <WarningOutlined style={{ fontSize: 18, color: '#ff4d4f' }} />
            <Text strong>注意事项</Text>
          </Space>
          <ul style={{ marginTop: 8, paddingLeft: 20, color: '#8c8c8c' }}>
            <li>同一样本不能同时标注为"已知簇"和"新簇候选"</li>
            <li>复现信心低于3时不能进入修复候选</li>
            <li>缺少版本或机型的样本会自动进入信息缺口组</li>
            <li>批量标注会保留历史记录</li>
          </ul>
        </div>
      </Space>
    </Card>
  );
};

export default QuickGuide;
