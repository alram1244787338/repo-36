import React, { useState } from 'react';
import { Layout, Menu, Typography } from 'antd';
import { DashboardOutlined, EditOutlined, FileSearchOutlined } from '@ant-design/icons';
import { DashboardPage } from '../pages/Dashboard';
import { AnnotationPage } from '../pages/Annotation';
import { ReviewPage } from '../pages/Review';
import '../styles/global.css';

const { Header, Sider, Content } = Layout;
const { Title } = Typography;

type PageType = 'dashboard' | 'annotation' | 'review';

export const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<PageType>('dashboard');

  const handleNavigate = (page: string) => {
    setCurrentPage(page as PageType);
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <DashboardPage onNavigate={handleNavigate} />;
      case 'annotation':
        return <AnnotationPage />;
      case 'review':
        return <ReviewPage />;
      default:
        return <DashboardPage onNavigate={handleNavigate} />;
    }
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ 
        display: 'flex', 
        alignItems: 'center', 
        padding: '0 24px',
        background: '#001529',
        color: '#fff'
      }}>
        <Title level={4} style={{ color: '#fff', margin: 0, marginRight: 40 }}>
          版本崩溃样本标注复核台
        </Title>
      </Header>
      <Layout>
        <Sider width={200} style={{ background: '#fff' }}>
          <Menu
            mode="inline"
            selectedKeys={[currentPage]}
            onClick={(e) => setCurrentPage(e.key as PageType)}
            items={[
              {
                key: 'dashboard',
                icon: <DashboardOutlined />,
                label: '仪表盘',
              },
              {
                key: 'annotation',
                icon: <EditOutlined />,
                label: '样本标注',
              },
              {
                key: 'review',
                icon: <FileSearchOutlined />,
                label: '复核管理',
              },
            ]}
          />
        </Sider>
        <Layout style={{ padding: '24px', background: '#f0f2f5' }}>
          <Content style={{ 
            background: '#fff', 
            padding: 24, 
            margin: 0, 
            minHeight: 280,
            borderRadius: 8
          }}>
            {renderPage()}
          </Content>
        </Layout>
      </Layout>
    </Layout>
  );
};

export default App;
