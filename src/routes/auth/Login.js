import React from 'react';
import { Redirect } from 'react-router-dom';
import { Button, Card, Col, Form, Input, Row, Typography, message } from 'antd';
import { LockOutlined, UserOutlined } from '@ant-design/icons';
import { useAuth } from '../../context/AuthContext';
import { adminLogin } from '../../api/auth';

const { Title, Text } = Typography;

export default function Login() {
  const { authUser, login } = useAuth();
  const [loading, setLoading] = React.useState(false);

  if (authUser) {
    return <Redirect to="/app/home" />;
  }

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const data = await adminLogin(values.email, values.password);
      const roles = data.user?.roles || [];
      if (!roles.includes('super')) {
        message.error('Only accounts with the super role can access the admin panel.');
        return;
      }
      login({ token: data.token, user: data.user });
    } catch (e) {
      message.error(e?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Row style={{ minHeight: '100vh' }} align="middle" justify="center">
      <Col xs={22} sm={16} md={10} lg={8}>
        <Card>
          <Title level={3} style={{ textAlign: 'center', marginBottom: 24 }}>
            TrongCon Admin
          </Title>
          <Text type="secondary" style={{ display: 'block', textAlign: 'center', marginBottom: 24 }}>
            Sign in with a super administrator account
          </Text>
          <Form layout="vertical" onFinish={onFinish} requiredMark={false}>
            <Form.Item name="email" rules={[{ required: true, message: 'Email is required' }, { type: 'email' }]}>
              <Input prefix={<UserOutlined />} placeholder="Email" size="large" autoComplete="username" />
            </Form.Item>
            <Form.Item name="password" rules={[{ required: true, message: 'Password is required' }]}>
              <Input.Password prefix={<LockOutlined />} placeholder="Password" size="large" autoComplete="current-password" />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit" block size="large" loading={loading}>
                Sign in
              </Button>
            </Form.Item>
          </Form>
        </Card>
      </Col>
    </Row>
  );
}
