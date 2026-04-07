import React, { useState } from 'react';
import { useHistory } from 'react-router-dom';
import {
  Layout,
  Row,
  Col,
  Button,
  Input,
  Popover,
  Badge,
  Avatar,
  Modal,
  Typography,
  Divider,
  Grid,
  message,
} from 'antd';
import {
  MenuFoldOutlined,
  SearchOutlined,
  BellOutlined,
  UserOutlined,
  ExclamationCircleOutlined,
} from '@ant-design/icons';
import { useAuth } from '../context/AuthContext';
import defaultAvatar from '../assets/img/avatar.jpg';

const { Header } = Layout;
const { Text } = Typography;
const { confirm } = Modal;

const primaryRed = '#da1f27';

export default function AppHeader({ onOpenDrawer }) {
  const history = useHistory();
  const screens = Grid.useBreakpoint();
  const { authUser, logout } = useAuth();
  const [cacheOpen, setCacheOpen] = useState(false);

  const displayName = authUser?.name || authUser?.email || 'User';
  const displayEmail = authUser?.email || '';

  const onLogout = () => {
    confirm({
      title: 'Sign out?',
      icon: <ExclamationCircleOutlined />,
      okText: 'OK',
      cancelText: 'Cancel',
      onOk: () => {
        logout();
        history.push('/login');
      },
    });
  };

  const cacheMenu = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 160 }}>
      <Button
        size="small"
        onClick={() => {
          message.success('Cache reset (demo)');
          setCacheOpen(false);
        }}
      >
        Reset by type
      </Button>
      <Button
        size="small"
        danger
        onClick={() => {
          message.success('Full cache reset (demo)');
          setCacheOpen(false);
        }}
      >
        Reset all
      </Button>
    </div>
  );

  const notificationContent = (
    <div style={{ width: 280, padding: 8 }}>
      <Text type="secondary">No notifications</Text>
    </div>
  );

  return (
    <Header className="site-header-background" style={{ padding: '0 16px', position: 'relative', zIndex: 1000 }}>
      <Row justify="space-between" align="middle" style={{ width: '100%', height: '100%' }}>
        <Col>
          {!screens.lg && (
            <Button
              type="link"
              icon={<MenuFoldOutlined style={{ fontSize: 22, color: '#333' }} />}
              onClick={onOpenDrawer}
            />
          )}
        </Col>
        <Col flex="auto">
          <Row align="middle" justify="end" gutter={[16, 0]}>
            {screens.lg && (
              <Col>
                <Popover
                  content={cacheMenu}
                  trigger="click"
                  placement="bottomRight"
                  open={cacheOpen}
                  onOpenChange={setCacheOpen}
                  title={<span style={{ fontWeight: 600, fontSize: 13 }}>Reset Cache</span>}
                >
                  <Button type="primary" shape="round" style={{ backgroundColor: primaryRed, boxShadow: 'none', borderColor: primaryRed }}>
                    Cache reset
                  </Button>
                </Popover>
              </Col>
            )}
            {screens.lg && (
              <Col>
                <Input placeholder="Search..." size="large" prefix={<SearchOutlined style={{ color: '#1890ff' }} />} allowClear />
              </Col>
            )}
            <Col>
              <Popover content={notificationContent} trigger="click" placement="bottomRight">
                <Badge count={0}>
                  <Button style={{ backgroundColor: '#808080', color: '#fff', border: 'none' }} icon={<BellOutlined style={{ fontSize: 20, color: '#fff' }} />} />
                </Badge>
              </Popover>
            </Col>
            <Col>
              <Popover
                trigger="click"
                placement="bottomRight"
                content={
                  <>
                    <Row gutter={[16, 16]}>
                      <Col>
                        <Avatar src={defaultAvatar} icon={<UserOutlined />} />
                      </Col>
                      <Col>
                        <Text strong>{displayName}</Text>
                        <br />
                        <Text type="secondary" style={{ fontSize: 12 }}>
                          {displayEmail}
                        </Text>
                      </Col>
                    </Row>
                    <Divider style={{ margin: '12px 0' }} />
                    <Button type="link" block onClick={onLogout}>
                      Sign out
                    </Button>
                  </>
                }
              >
                <Avatar src={defaultAvatar} style={{ cursor: 'pointer' }} icon={<UserOutlined />} />
              </Popover>
            </Col>
          </Row>
        </Col>
      </Row>
    </Header>
  );
}
