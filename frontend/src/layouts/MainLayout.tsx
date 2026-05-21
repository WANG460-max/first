import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Layout, Menu, theme, ConfigProvider, Switch, Avatar } from 'antd';
import {
  DashboardOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  UserOutlined,
  TeamOutlined,
  SolutionOutlined,
  FileTextOutlined,
  SafetyCertificateOutlined,
  BulbOutlined,
  BellOutlined,
  FolderOpenOutlined,
  AuditOutlined,
  AudioOutlined,
} from '@ant-design/icons';

const { Header, Sider, Content } = Layout;

const MainLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { token } = theme.useToken();

  const menuItems = [
    {
      key: '/bigscreen',
      icon: <DashboardOutlined />,
      label: '智评优教监控大屏',
    },
    {
      key: '/teacher-manage',
      icon: <UserOutlined />,
      label: '教师管理',
    },
    {
      key: '/class',
      icon: <TeamOutlined />,
      label: '班级管理',
    },
    {
      key: '/voice-emotion',
      icon: <AudioOutlined />,
      label: '语音情感分析',
    },
    {
      key: 'supervisor-manage-group',
      icon: <AuditOutlined />,
      label: '督导管理',
      children: [
        { key: '/supervision/manage', icon: <FileTextOutlined />, label: '督导简报管理' },
        { key: '/supervision/case-library', icon: <FolderOpenOutlined />, label: '案例库' },
      ],
    },
    {
      key: 'user-manage-group',
      icon: <TeamOutlined />,
      label: '用户管理',
      children: [
        { key: '/supervisor-expert', icon: <SafetyCertificateOutlined />, label: '督导专家' },
        { key: '/info-reporter', icon: <SolutionOutlined />, label: '教学信息员' },
        { key: '/user/observation', icon: <UserOutlined />, label: '教师' },
        { key: '/user/mentor', icon: <UserOutlined />, label: '新教师导师' },
      ],
    },
  ];

  return (
    <ConfigProvider theme={{ algorithm: darkMode ? theme.darkAlgorithm : theme.defaultAlgorithm }}>
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        width={220}
        className="light-sidebar"
        style={{
          overflow: 'auto',
        }}
      >
        <div style={{
          height: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderBottom: '1px solid #d4e8dc',
          gap: 10,
          padding: '0 16px',
        }}>
          <div style={{
            width: collapsed ? 36 : 32,
            height: collapsed ? 36 : 32,
            borderRadius: 8,
            background: '#3f7054',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#fff',
            fontSize: collapsed ? 16 : 14,
            fontWeight: 700,
            boxShadow: '0 2px 8px rgba(63,112,84,0.4)',
            flexShrink: 0,
          }}>
            智
          </div>
          {!collapsed && (
            <div>
              <div style={{ color: '#1a3628', fontSize: 15, fontWeight: 600, lineHeight: 1.2, whiteSpace: 'nowrap' }}>
                智评优教
              </div>
              <div style={{ color: 'rgba(0,0,0,0.4)', fontSize: 10, whiteSpace: 'nowrap' }}>
                Smart Teaching Monitor
              </div>
            </div>
          )}
        </div>
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          defaultOpenKeys={['user-manage-group', 'supervisor-manage-group']}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
          style={{ marginTop: 8, border: 'none' }}
        />
        {!collapsed && (
          <div style={{
            position: 'absolute', bottom: 0, left: 0, right: 0,
            padding: '12px 16px',
            borderTop: '1px solid #d4e8dc',
            display: 'flex', alignItems: 'center', gap: 10,
          }}>
            <Avatar size={32} style={{ background: '#3f7054', fontSize: 13 }}>管</Avatar>
            <div>
              <div style={{ color: '#1a3628', fontSize: 12, fontWeight: 500 }}>管理员</div>
              <div style={{ color: 'rgba(0,0,0,0.4)', fontSize: 10 }}>admin@edu.cn</div>
            </div>
          </div>
        )}
      </Sider>
      <Layout style={{ background: '#f2f7f3' }}>
        <Header style={{
          padding: '0 24px',
          background: '#ffffff',
          display: 'flex',
          alignItems: 'center',
          boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
          borderBottom: '1px solid #d4e8dc',
          height: 56,
          lineHeight: '56px',
        }}>
          {React.createElement(collapsed ? MenuUnfoldOutlined : MenuFoldOutlined, {
            style: { fontSize: 16, cursor: 'pointer', color: 'rgba(0,0,0,0.55)' },
            onClick: () => setCollapsed(!collapsed),
          })}
          <span style={{ marginLeft: 16, fontSize: 15, fontWeight: 500, flex: 1, color: '#1a3628' }}>
            智评优教监控平台
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <BellOutlined style={{ fontSize: 16, color: 'rgba(0,0,0,0.45)', cursor: 'pointer' }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <BulbOutlined style={{ color: darkMode ? '#faad14' : 'rgba(0,0,0,0.35)', fontSize: 14 }} />
              <Switch
                checked={darkMode}
                onChange={setDarkMode}
                checkedChildren="🌙"
                unCheckedChildren="☀️"
                size="small"
              />
            </div>
          </div>
        </Header>
        <Content style={{
          margin: 16,
          padding: 20,
          background: '#ffffff',
          borderRadius: 12,
          minHeight: 280,
          boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
          border: '1px solid #d4e8dc',
        }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
    </ConfigProvider>
  );
};

export default MainLayout;
