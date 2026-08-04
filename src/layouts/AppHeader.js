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

export default function AppHeader({ onOpenDrawer }) {
  const history = useHistory();
  const screens = Grid.useBreakpoint();
  const { authUser, logout } = useAuth();
  const [cacheOpen, setCacheOpen] = useState(false);

  const displayName = authUser?.name || authUser?.email || 'User';
  const displayEmail = authUser?.email || '';

  const onLogout = () => {
    confirm({
      title: 'Đăng xuất?',
      icon: <ExclamationCircleOutlined />,
      okText: 'Đồng ý',
      cancelText: 'Hủy',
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
        Xóa theo loại
      </Button>
      <Button
        size="small"
        danger
        onClick={() => {
          message.success('Full cache reset (demo)');
          setCacheOpen(false);
        }}
      >
        Xóa tất cả
      </Button>
    </div>
  );

  const notificationContent = (
    <div style={{ width: 280, padding: 8 }}>
      <Text type="secondary">Không có thông báo</Text>
    </div>
  );

  return (
    <Header className="site-header-background" style={{ padding: '0 16px', position: 'relative', zIndex: 1000 }}>
      <Row justify="space-between" align="middle" style={{ width: '100%', height: '100%' }}>
        <Col>
          {!screens.lg && (
            <Button
              type="link"
              className="trongcon-header-menu-btn"
              icon={<MenuFoldOutlined style={{ fontSize: 22 }} />}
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
                  title={<span style={{ fontWeight: 600, fontSize: 13 }}>Xóa cache</span>}
                >
                  <Button type="primary" shape="round">
                    Xóa cache
                  </Button>
                </Popover>
              </Col>
            )}
            {screens.lg && (
              <Col>
                <Input
                  className="trongcon-header-search"
                  placeholder="Tìm kiếm..."
                  size="large"
                  prefix={<SearchOutlined />}
                  allowClear
                />
              </Col>
            )}
            <Col>
              <Popover content={notificationContent} trigger="click" placement="bottomRight">
                <Badge count={0} color="#da1f27">
                  <Button className="trongcon-header-icon-btn" icon={<BellOutlined style={{ fontSize: 18 }} />} />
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
                      Đăng xuất
                    </Button>
                  </>
                }
              >
                <Avatar
                  src={defaultAvatar}
                  style={{ cursor: 'pointer', border: '2px solid rgba(218, 31, 39, 0.45)' }}
                  icon={<UserOutlined />}
                />
              </Popover>
            </Col>
          </Row>
        </Col>
      </Row>
    </Header>
  );
}
