import React from 'react';
import { Redirect } from 'react-router-dom';
import { Button, Checkbox, ConfigProvider, Form, Input, Typography, message, theme } from 'antd';
import { LockOutlined, SafetyOutlined, ThunderboltOutlined, UserOutlined } from '@ant-design/icons';
import { useAuth } from '../../context/AuthContext';
import { adminLogin } from '../../api/auth';
import logoTrongCon from '../../assets/img/logo-trongcon.png';
import './Login.css';

const { Title } = Typography;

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
    <ConfigProvider
      theme={{
        algorithm: theme.darkAlgorithm,
        token: {
          colorPrimary: '#da1f27',
          colorBgContainer: 'transparent',
        },
      }}
    >
      <div className="login-page">
        <div className="login-page__content">
          <div className="login-card">
            <header className="login-card__brand">
              <img src={logoTrongCon} alt="TrongCon" className="login-card__logo" />
              <Title level={1} className="login-card__title">
                TRONGCON
              </Title>
              <span className="login-card__subtitle">Admin Portal</span>
            </header>

            <Form
              className="login-form"
              layout="vertical"
              onFinish={onFinish}
              requiredMark={false}
              autoComplete="on"
            >
              <Form.Item
                name="email"
                label="Operator Identity"
                rules={[
                  { required: true, message: 'Email is required' },
                  { type: 'email', message: 'Invalid email' },
                ]}
              >
                <Input
                  variant="borderless"
                  prefix={<UserOutlined />}
                  placeholder="Username or Email"
                  size="large"
                  autoComplete="username"
                />
              </Form.Item>

              <Form.Item
                name="password"
                label="Access Code"
                rules={[{ required: true, message: 'Password is required' }]}
              >
                <Input.Password
                  variant="borderless"
                  prefix={<LockOutlined />}
                  placeholder="••••••••"
                  size="large"
                  autoComplete="current-password"
                />
              </Form.Item>

              <div className="login-form__options">
                <Checkbox>Persistent Session</Checkbox>
                <span className="login-form__forgot">Forgot Key?</span>
              </div>

              <Form.Item style={{ marginBottom: 0 }}>
                <Button
                  className="login-form__submit"
                  type="primary"
                  htmlType="submit"
                  block
                  size="large"
                  loading={loading}
                  icon={<ThunderboltOutlined />}
                  iconPosition="end"
                >
                  Log in to Dashboard
                </Button>
              </Form.Item>
            </Form>

            <div className="login-card__secure">
              <SafetyOutlined />
              Encrypted AES-256 Secure Session
            </div>

            <div className="login-card__status">
              <span>V4.2.0-Production</span>
              <span>
                System Status: <span className="login-card__status-optimal">Optimal</span>
              </span>
            </div>
          </div>
        </div>

        <footer className="login-page__copyright">
          © 2026 TrongCon Performance Systems. No Excuses.
        </footer>
      </div>
    </ConfigProvider>
  );
}
