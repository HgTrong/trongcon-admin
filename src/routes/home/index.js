import React, { useEffect, useState } from 'react';
import { Avatar, Card, Col, List, Row, Statistic, Table, Tag, Typography, message } from 'antd';
import { Link } from 'react-router-dom';
import dayjs from 'dayjs';
import {
  ThunderboltOutlined,
  AppstoreOutlined,
  ToolOutlined,
  FireOutlined,
  FundOutlined,
  ScheduleOutlined,
  CalendarOutlined,
  ReadOutlined,
  TrophyOutlined,
  DollarOutlined,
  TeamOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  UserAddOutlined,
  CrownOutlined,
} from '@ant-design/icons';
import * as statsApi from '../../api/stats';
import * as revenueApi from '../../api/revenue';
import { formatVND } from '../../utils/money';

const { Title, Text } = Typography;

const links = [
  { key: 'exercises', label: 'Bài tập', path: '/app/exercises', icon: <ThunderboltOutlined /> },
  { key: 'muscles', label: 'Nhóm cơ', path: '/app/muscles', icon: <AppstoreOutlined /> },
  { key: 'equipments', label: 'Dụng cụ', path: '/app/equipments', icon: <ToolOutlined /> },
  { key: 'foods', label: 'Thực phẩm', path: '/app/foods', icon: <FireOutlined /> },
  { key: 'workouts', label: 'Buổi tập', path: '/app/workouts', icon: <FundOutlined /> },
  { key: 'routines', label: 'Giáo án', path: '/app/routines', icon: <ScheduleOutlined /> },
  { key: 'meal_plans', label: 'Thực đơn', path: '/app/meal-plans', icon: <CalendarOutlined /> },
  { key: 'articles', label: 'Bài viết', path: '/app/articles', icon: <ReadOutlined /> },
];

function money(v) {
  return formatVND(v);
}

function ChangeTag({ value }) {
  const n = Number(value || 0);
  if (n === 0) return <Tag>0%</Tag>;
  const up = n > 0;
  return (
    <Tag color={up ? 'success' : 'error'} icon={up ? <ArrowUpOutlined /> : <ArrowDownOutlined />}>
      {up ? '+' : ''}
      {n}% so với hôm qua
    </Tag>
  );
}

export default function Home() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [topTrainers, setTopTrainers] = useState([]);
  const [topLoading, setTopLoading] = useState(true);
  const [revenue, setRevenue] = useState(null);
  const [revLoading, setRevLoading] = useState(true);
  const [today, setToday] = useState(null);
  const [todayLoading, setTodayLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await statsApi.getOverview();
        if (mounted) setStats(data);
      } catch (e) {
        message.error(e?.response?.data?.error || e?.message || 'Không tải được stats');
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    (async () => {
      try {
        const data = await statsApi.getTopTrainers({ limit: 10 });
        if (mounted) setTopTrainers(data?.data || []);
      } catch (e) {
        message.error(e?.response?.data?.error || e?.message || 'Không tải được top trainers');
      } finally {
        if (mounted) setTopLoading(false);
      }
    })();
    (async () => {
      try {
        const data = await revenueApi.getRevenueOverview({ leaderboard_limit: 5 });
        if (mounted) setRevenue(data);
      } catch (e) {
        // revenue is optional on dashboard — don't block content stats
        if (mounted) setRevenue(null);
      } finally {
        if (mounted) setRevLoading(false);
      }
    })();
    (async () => {
      try {
        const data = await revenueApi.getTodayActivity();
        if (mounted) setToday(data);
      } catch (e) {
        if (mounted) setToday(null);
      } finally {
        if (mounted) setTodayLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const trainerColumns = [
    {
      title: '#',
      width: 50,
      render: (_, __, i) => i + 1,
    },
    {
      title: 'HLV',
      key: 'trainer',
      render: (_, r) => (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
          <Avatar src={r.avatar_url || undefined}>{r.display_name?.[0]}</Avatar>
          <span>
            <div>
              <Link to="/app/trainers">{r.display_name || `PT #${r.trainer_id}`}</Link>
            </div>
            {r.title ? (
              <Text type="secondary" style={{ fontSize: 12 }}>
                {r.title}
              </Text>
            ) : null}
          </span>
        </span>
      ),
    },
    {
      title: 'Tổng xem',
      dataIndex: 'total_views',
      width: 120,
      render: (v) => <Text strong>{Number(v || 0).toLocaleString()}</Text>,
    },
    {
      title: 'Hồ sơ',
      dataIndex: 'profile_views',
      width: 90,
      render: (v) => Number(v || 0).toLocaleString(),
    },
    {
      title: 'Buổi tập',
      dataIndex: 'workout_views',
      width: 90,
      render: (v) => Number(v || 0).toLocaleString(),
    },
    {
      title: 'Giáo án',
      dataIndex: 'routine_views',
      width: 90,
      render: (v) => Number(v || 0).toLocaleString(),
    },
    {
      title: 'Thực đơn',
      dataIndex: 'meal_plan_views',
      width: 100,
      render: (v) => Number(v || 0).toLocaleString(),
    },
    {
      title: 'Bài viết',
      dataIndex: 'article_views',
      width: 90,
      render: (v) => Number(v || 0).toLocaleString(),
    },
  ];

  const ptMoneyColumns = [
    {
      title: '#',
      width: 50,
      render: (_, __, i) => i + 1,
    },
    {
      title: 'HLV',
      key: 'trainer',
      render: (_, r) => (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
          <Avatar src={r.avatar_url || undefined}>{r.display_name?.[0]}</Avatar>
          <Link to="/app/trainers">{r.display_name}</Link>
        </span>
      ),
    },
    {
      title: 'PT nhận',
      dataIndex: 'pt_share',
      render: (v) => (
        <Text strong type="danger">
          {money(v)}
        </Text>
      ),
    },
    {
      title: 'Nền tảng nhận',
      dataIndex: 'platform_share',
      render: (v) => money(v),
    },
    {
      title: 'Đơn',
      dataIndex: 'orders',
      width: 80,
    },
  ];

  function TodayListItem({ title, description, price, time }) {
    return (
      <List.Item style={{ alignItems: 'flex-start' }}>
        <List.Item.Meta
          title={<span style={{ fontSize: 13.5 }}>{title}</span>}
          description={<span style={{ fontSize: 12 }}>{description}</span>}
        />
        <div style={{ textAlign: 'right', flexShrink: 0, marginLeft: 12 }}>
          <div style={{ fontWeight: 600, fontSize: 13.5, whiteSpace: 'nowrap' }}>{price}</div>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {time}
          </Text>
        </div>
      </List.Item>
    );
  }

  return (
    <div>
      <div className="trongcon-dashboard-hero">
        <Title level={4}>Tổng quan</Title>
        <Text type="secondary">Ảnh nhanh doanh thu và nội dung</Text>
      </div>

      <Card
        loading={todayLoading}
        style={{ marginBottom: 16 }}
        title={
          <span>
            <ThunderboltOutlined style={{ marginRight: 8, color: '#da1f27' }} />
            Hoạt động hôm nay
          </span>
        }
        extra={<Text type="secondary">{today?.date ? dayjs(today.date).format('DD/MM/YYYY') : dayjs().format('DD/MM/YYYY')}</Text>}
      >
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} lg={6}>
            <Statistic
              title="Học viên mới"
              value={today?.new_users ?? 0}
              prefix={<UserAddOutlined />}
            />
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Statistic
              title="Doanh thu hôm nay"
              value={formatVND(today?.revenue?.gross ?? 0)}
              prefix={<DollarOutlined />}
            />
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Statistic
              title="Số đơn hôm nay"
              value={today?.revenue?.orders ?? 0}
              prefix={<FundOutlined />}
            />
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Statistic
              title="Gói PT bán được"
              value={today?.new_pt_packages?.length ?? 0}
              prefix={<TrophyOutlined />}
            />
          </Col>
        </Row>
        <Text type="secondary" style={{ fontSize: 12, display: 'block', marginTop: 8 }}>
          Doanh thu / số đơn hôm nay là tổng giá trị các đăng ký mới hôm nay (thẻ gym + gói PT + Premium) — chi tiết
          từng đăng ký xem ở 3 danh sách bên dưới.
        </Text>

        <Row gutter={[16, 16]} style={{ marginTop: 20 }}>
          <Col xs={24} lg={8}>
            <Card
              type="inner"
              size="small"
              title={
                <span>
                  <TeamOutlined style={{ marginRight: 6 }} />
                  Hội viên gym mới
                </span>
              }
            >
              <List
                size="small"
                dataSource={today?.new_gym_memberships || []}
                locale={{ emptyText: 'Chưa có hội viên mới hôm nay' }}
                renderItem={(r) => (
                  <TodayListItem
                    key={r.id}
                    title={r.user_name || r.user_email || '—'}
                    description={r.plan_name}
                    price={money(r.price)}
                    time={r.created_at ? dayjs(r.created_at).format('HH:mm') : '—'}
                  />
                )}
              />
            </Card>
          </Col>
          <Col xs={24} lg={8}>
            <Card
              type="inner"
              size="small"
              title={
                <span>
                  <TrophyOutlined style={{ marginRight: 6 }} />
                  Gói PT bán mới
                </span>
              }
            >
              <List
                size="small"
                dataSource={today?.new_pt_packages || []}
                locale={{ emptyText: 'Chưa có gói PT nào bán hôm nay' }}
                renderItem={(r) => (
                  <TodayListItem
                    key={r.id}
                    title={r.student_name || r.student_email || '—'}
                    description={`${r.trainer_name || 'PT'} · ${r.package_title || 'Gói PT'} · ${r.session_count ?? 0} buổi`}
                    price={money(r.price)}
                    time={r.created_at ? dayjs(r.created_at).format('HH:mm') : '—'}
                  />
                )}
              />
            </Card>
          </Col>
          <Col xs={24} lg={8}>
            <Card
              type="inner"
              size="small"
              title={
                <span>
                  <CrownOutlined style={{ marginRight: 6 }} />
                  Premium mới
                </span>
              }
            >
              <List
                size="small"
                dataSource={today?.new_premium || []}
                locale={{ emptyText: 'Chưa có ai mua Premium hôm nay' }}
                renderItem={(r) => (
                  <TodayListItem
                    key={r.id}
                    title={r.user_name || r.user_email || '—'}
                    description={r.plan_name}
                    price={money(r.price)}
                    time={r.created_at ? dayjs(r.created_at).format('HH:mm') : '—'}
                  />
                )}
              />
            </Card>
          </Col>
        </Row>
      </Card>

      <Card
        loading={revLoading}
        style={{ marginBottom: 16 }}
        title={
          <span>
            <DollarOutlined style={{ marginRight: 8, color: '#da1f27' }} />
            Doanh thu (VND)
          </span>
        }
        extra={<Link to="/app/revenue">Xem chi tiết →</Link>}
      >
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} lg={6}>
            <Statistic
              title="Tổng thu hôm nay"
              value={formatVND(revenue?.today?.gross ?? 0)}
            />
            <ChangeTag value={revenue?.change_pct?.gross} />
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Statistic
              title="Nền tảng nhận hôm nay"
              value={formatVND(revenue?.today?.platform ?? 0)}
            />
            <ChangeTag value={revenue?.change_pct?.platform} />
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Statistic
              title="Nền tảng nhận (tất cả)"
              value={formatVND(revenue?.platform_take ?? 0)}
              prefix={<FundOutlined />}
            />
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Statistic
              title="Nợ PT"
              value={formatVND(revenue?.owed_to_pt ?? 0)}
              prefix={<TeamOutlined />}
              valueStyle={{ color: '#da1f27' }}
            />
          </Col>
        </Row>
      </Card>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={14}>
          <Card
            title={
              <span>
                <TrophyOutlined style={{ marginRight: 8, color: '#da1f27' }} />
                Top PT theo doanh thu
              </span>
            }
            extra={<Link to="/app/revenue">Xem tất cả</Link>}
            loading={revLoading}
          >
            <Table
              rowKey="trainer_profile_id"
              columns={ptMoneyColumns}
              dataSource={revenue?.pt_leaderboard || []}
              pagination={false}
              size="middle"
              locale={{ emptyText: 'Chưa có doanh thu PT' }}
            />
          </Card>
        </Col>
        <Col xs={24} lg={10}>
          <Card title="Theo nguồn (tất cả)" loading={revLoading} size="small">
            <Table
              rowKey="source"
              pagination={false}
              size="small"
              dataSource={revenue?.by_source || []}
              columns={[
                { title: 'Nguồn', dataIndex: 'label' },
                {
                  title: 'Doanh thu',
                  dataIndex: 'gross',
                  render: (v) => money(v),
                },
                { title: 'Đơn', dataIndex: 'orders', width: 70 },
              ]}
            />
          </Card>
        </Col>
      </Row>

      <Title level={5} style={{ marginTop: 28 }}>
        Kho nội dung
      </Title>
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

      <Card
        style={{ marginTop: 24 }}
        title={
          <span>
            <TrophyOutlined style={{ marginRight: 8, color: '#da1f27' }} />
            Top PT theo lượt xem
          </span>
        }
        extra={<Text type="secondary">Hồ sơ + buổi tập + giáo án + thực đơn + bài viết</Text>}
      >
        <Table
          rowKey="trainer_id"
          loading={topLoading}
          columns={trainerColumns}
          dataSource={topTrainers}
          pagination={false}
          size="middle"
          locale={{ emptyText: 'Chưa có lượt xem HLV' }}
        />
      </Card>
    </div>
  );
}
