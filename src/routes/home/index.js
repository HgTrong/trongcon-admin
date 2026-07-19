import React, { useEffect, useState } from 'react';
import { Card, Col, Row, Statistic, Typography, message } from 'antd';
import { Link } from 'react-router-dom';
import {
  ThunderboltOutlined,
  AppstoreOutlined,
  ToolOutlined,
  FireOutlined,
  FundOutlined,
  ScheduleOutlined,
  CalendarOutlined,
  ReadOutlined,
} from '@ant-design/icons';
import * as statsApi from '../../api/stats';

const { Title, Text } = Typography;

const links = [
  { key: 'exercises', label: 'Exercises', path: '/app/exercises', icon: <ThunderboltOutlined /> },
  { key: 'muscles', label: 'Muscles', path: '/app/muscles', icon: <AppstoreOutlined /> },
  { key: 'equipments', label: 'Equipments', path: '/app/equipments', icon: <ToolOutlined /> },
  { key: 'foods', label: 'Foods', path: '/app/foods', icon: <FireOutlined /> },
  { key: 'workouts', label: 'Workouts', path: '/app/workouts', icon: <FundOutlined /> },
  { key: 'routines', label: 'Routines', path: '/app/routines', icon: <ScheduleOutlined /> },
  { key: 'meal_plans', label: 'Meal plans', path: '/app/meal-plans', icon: <CalendarOutlined /> },
  { key: 'articles', label: 'Articles', path: '/app/articles', icon: <ReadOutlined /> },
];

export default function Home() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await statsApi.getOverview();
        if (mounted) setStats(data);
      } catch (e) {
        message.error(e?.response?.data?.error || e?.message || 'Failed to load stats');
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div>
      <div className="trongcon-dashboard-hero">
        <Title level={4}>Dashboard</Title>
        <Text type="secondary">TrongCon content overview</Text>
      </div>

      <Row gutter={[16, 16]}>
        {links.map((item) => (
          <Col key={item.key} xs={12} sm={8} md={6} lg={6}>
            <Link to={item.path} style={{ color: 'inherit' }}>
              <Card hoverable loading={loading} size="small" className="trongcon-stat-card">
                <Statistic
                  title={
                    <span>
                      <span className="trongcon-stat-card__icon">{item.icon}</span>
                      {item.label}
                    </span>
                  }
                  value={stats?.[item.key] ?? 0}
                />
              </Card>
            </Link>
          </Col>
        ))}
      </Row>
    </div>
  );
}
