import React, { useState } from 'react';
import { Layout, Menu, theme } from 'antd';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { DatabaseOutlined, MessageOutlined } from '@ant-design/icons';

const { Header, Content, Footer, Sider } = Layout;

const BasicLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  
  // 获取 Ant Design 的主题 token，用于设置背景色等
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  // 定义侧边栏菜单项
  const menuItems = [
    {
      key: '/qa',
      icon: <DatabaseOutlined />,
      label: '知识库管理',
    },
    {
      key: '/logs',
      icon: <MessageOutlined />,
      label: '对话日志',
    },
  ];

  // 菜单点击事件：进行路由跳转
  const handleMenuClick = ({ key }: { key: string }) => {
    navigate(key);
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      {/* 侧边栏 */}
      <Sider collapsible collapsed={collapsed} onCollapse={(value: boolean) => setCollapsed(value)}>
        <div 
          style={{ 
            height: 32, 
            margin: 16, 
            background: 'rgba(255, 255, 255, 0.2)', 
            borderRadius: 6, 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center', 
            color: '#fff', 
            fontWeight: 'bold',
            overflow: 'hidden',
            whiteSpace: 'nowrap'
          }}
        >
          {collapsed ? 'AI' : '脐橙农技 AI'}
        </div>
        <Menu 
          theme="dark" 
          selectedKeys={[location.pathname]} 
          mode="inline" 
          items={menuItems} 
          onClick={handleMenuClick}
        />
      </Sider>
      
      {/* 右侧主内容区 */}
      <Layout>
        <Header style={{ padding: 0, background: colorBgContainer }} />
        <Content style={{ margin: '16px 16px' }}>
          <div
            style={{
              padding: 24,
              minHeight: 360,
              background: colorBgContainer,
              borderRadius: borderRadiusLG,
            }}
          >
            {/* 这里是子路由页面的渲染出口，非常关键！ */}
            <Outlet />
          </div>
        </Content>
        <Footer style={{ textAlign: 'center' }}>
          脐橙农技 AI 辅助开方系统 ©{new Date().getFullYear()}
        </Footer>
      </Layout>
    </Layout>
  );
};

export default BasicLayout;
