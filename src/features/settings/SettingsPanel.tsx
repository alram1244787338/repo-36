import React from 'react';
import { Form, Input, Button, Space, message } from 'antd';
import { SaveOutlined } from '@ant-design/icons';
import { storageService } from '../../services/storage';
import { AppSettings } from '../../types';

const { TextArea } = Input;

interface SettingsPanelProps {
  onSave?: () => void;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({ onSave }) => {
  const [form] = Form.useForm();

  const handleSubmit = (values: Partial<AppSettings>) => {
    storageService.updateSettings(values);
    message.success('设置已保存');
    onSave?.();
  };

  const currentSettings = storageService.getSettings();

  return (
    <Form
      form={form}
      layout="vertical"
      initialValues={currentSettings}
      onFinish={handleSubmit}
    >
      <Form.Item
        name="reproConfidenceThreshold"
        label="复现信心度阈值"
        help="复现信心度低于此值时不能进入修复候选"
      >
        <Input type="number" min={1} max={5} />
      </Form.Item>

      <Form.Item
        name="autoSaveInterval"
        label="自动保存间隔 (毫秒)"
        help="自动保存标注的间隔时间"
      >
        <Input type="number" min={10000} step={10000} />
      </Form.Item>

      <Form.Item
        name="defaultAnnotator"
        label="默认标注人"
      >
        <Input placeholder="请输入默认标注人名称" />
      </Form.Item>

      <Form.Item
        name="theme"
        label="主题"
      >
        <Space>
          <Button 
            type={currentSettings.theme === 'light' ? 'primary' : 'default'}
            onClick={() => {
              form.setFieldsValue({ theme: 'light' });
            }}
          >
            浅色
          </Button>
          <Button 
            type={currentSettings.theme === 'dark' ? 'primary' : 'default'}
            onClick={() => {
              form.setFieldsValue({ theme: 'dark' });
            }}
          >
            深色
          </Button>
        </Space>
      </Form.Item>

      <Form.Item>
        <Button type="primary" htmlType="submit" icon={<SaveOutlined />}>
          保存设置
        </Button>
      </Form.Item>
    </Form>
  );
};

export default SettingsPanel;
