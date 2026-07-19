import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Layout, Row, Grid } from 'antd';
import AppHeader from './AppHeader';
import AppSidebar from './AppSidebar';
import AppDrawer from './AppDrawer';

const { Content, Footer, Sider } = Layout;

export default function AppLayout({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const screens = Grid.useBreakpoint();

  return (
    <>
    <Layout style={{ minHeight: '100vh' }}>
      {screens.lg && (
        <Sider collapsible collapsed={collapsed} onCollapse={setCollapsed} className="trongcon-admin-sider">
          <Row className="logo" justify="center">
            <Link to="/app/home">
              {collapsed ? (
                <img
                  style={{ height: 48, width: 'auto', maxWidth: '100%', objectFit: 'contain' }}
                  src={require('../assets/img/logo-trongcon.png')}
                  alt=""
                />
              ) : (
                <img
                  style={{ height: 64, width: 'auto', maxWidth: '100%', objectFit: 'contain' }}
                  src={require('../assets/img/logo-trongcon.png')}
                  alt="TrongCon"
                />
              )}
            </Link>
          </Row>
          <AppSidebar />
        </Sider>
      )}

      <Layout className="site-layout">
        <AppHeader onOpenDrawer={() => setDrawerOpen(true)} />
        <Content style={{ margin: '16px 16px', overflow: 'auto' }}>
          <div className="site-layout-background trongcon-content-wrap">
            {children}
          </div>
        </Content>
        <Footer className="trongcon-page-footer">
          <strong>TrongCon</strong> Admin · Performance Systems
        </Footer>
      </Layout>
    </Layout>
    <AppDrawer visible={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </>
  );
}
