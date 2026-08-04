import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Avatar,
  Card,
  Col,
  Row,
  Select,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
  message,
  Button,
  Segmented,
} from 'antd';
import {
  ArrowDownOutlined,
  ArrowUpOutlined,
  DollarOutlined,
  FundOutlined,
  ReloadOutlined,
  TeamOutlined,
  TrophyOutlined,
} from '@ant-design/icons';
import { Link } from 'react-router-dom';
import dayjs from 'dayjs';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import * as revenueApi from '../../api/revenue';
import { formatVND } from '../../utils/money';

const { Title, Text } = Typography;

function money(v) {
  return formatVND(v);
}

function ChangeTag({ value }) {
  const n = Number(value || 0);
  if (n === 0) return <Tag>0% so với hôm qua</Tag>;
  const up = n > 0;
  return (
    <Tag color={up ? 'success' : 'error'} icon={up ? <ArrowUpOutlined /> : <ArrowDownOutlined />}>
      {up ? '+' : ''}
      {n}% so với hôm qua
    </Tag>
  );
}

export default function RevenuePage() {
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState(null);
  const [payments, setPayments] = useState([]);
  const [payTotal, setPayTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [source, setSource] = useState('');
  const [payLoading, setPayLoading] = useState(false);
  const [board, setBoard] = useState([]);
  const [sortBy, setSortBy] = useState('pt_share');
  const [boardLoading, setBoardLoading] = useState(false);
  const [chartRange, setChartRange] = useState(30);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const data = await revenueApi.getRevenueOverview({ leaderboard_limit: 10 });
      setOverview(data);
    } catch (e) {
      message.error(e.message || 'Không tải được revenue');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadPayments = useCallback(async () => {
    setPayLoading(true);
    try {
      const res = await revenueApi.listRevenuePayments({ page, limit, source });
      setPayments(res.data || []);
      setPayTotal(Number(res.total) || 0);
    } catch (e) {
      message.error(e.message || 'Không tải được payments');
      setPayments([]);
    } finally {
      setPayLoading(false);
    }
  }, [page, limit, source]);

  const loadBoard = useCallback(async () => {
    setBoardLoading(true);
    try {
      const res = await revenueApi.getPTRevenueLeaderboard({ limit: 20, sort_by: sortBy });
      setBoard(res.data || []);
    } catch (e) {
      message.error(e.message || 'Không tải được PT leaderboard');
      setBoard([]);
    } finally {
      setBoardLoading(false);
    }
  }, [sortBy]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  useEffect(() => {
    loadBoard();
  }, [loadBoard]);

  const currency = 'VND';
  const today = overview?.today || {};
  const change = overview?.change_pct || {};

  const chartData = useMemo(() => {
    const series = Array.isArray(overview?.daily_series) ? overview.daily_series : [];
    const sliced = chartRange === 7 ? series.slice(-7) : series;
    return sliced.map((p) => ({
      ...p,
      label: dayjs(p.date).format(chartRange === 7 ? 'ddd D' : 'MMM D'),
    }));
  }, [overview, chartRange]);

  const kpis = useMemo(
    () => [
      {
        title: 'Doanh thu hôm nay',
        value: today.gross,
        change: change.gross,
        tip: 'Tất cả đơn đã thanh toán hôm nay',
      },
      {
        title: 'Platform hôm nay',
        value: today.platform,
        change: change.platform,
        tip: 'Premium + gym + phần gym từ PT',
      },
      {
        title: 'Phần PT hôm nay',
        value: today.pt_share,
        change: change.pt_share,
        tip: 'Công nợ PT (ledger)',
      },
      {
        title: 'Số đơn hôm nay',
        value: today.orders,
        change: change.orders,
        isCount: true,
        tip: 'Giao dịch đã thanh toán',
      },
    ],
    [today, change],
  );

  const paymentColumns = [
    {
      title: 'Thời điểm',
      dataIndex: 'created_at',
      width: 160,
      render: (v) => dayjs(v).format('YYYY-MM-DD HH:mm'),
    },
    {
      title: 'Nguồn',
      dataIndex: 'source',
      width: 130,
      render: (v) => {
        const map = {
          premium: 'Premium',
          gym_membership: 'Gym pass',
          pt_package: 'PT package',
        };
        return <Tag>{map[v] || v}</Tag>;
      },
    },
    {
      title: 'Item',
      dataIndex: 'label',
      ellipsis: true,
    },
    {
      title: 'Khách hàng',
      key: 'user',
      render: (_, r) => (
        <div>
          <div>{r.user_name || '—'}</div>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {r.user_email || `#${r.user_id}`}
          </Text>
        </div>
      ),
    },
    {
      title: 'HLV',
      dataIndex: 'trainer_name',
      width: 140,
      render: (v) => v || '—',
    },
    {
      title: 'Gross',
      dataIndex: 'amount',
      width: 120,
      render: (v, r) => money(v, r.currency || currency),
    },
    {
      title: 'Platform',
      dataIndex: 'platform',
      width: 110,
      render: (v, r) => money(v, r.currency || currency),
    },
    {
      title: 'PT share',
      dataIndex: 'pt_share',
      width: 110,
      render: (v, r) => (v ? money(v, r.currency || currency) : '—'),
    },
    {
      title: 'Cổng TT',
      dataIndex: 'provider',
      width: 90,
      render: (v) => v || '—',
    },
  ];

  const boardColumns = [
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
              <Link to="/app/trainers">{r.display_name}</Link>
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
      title: 'Gross',
      dataIndex: 'gross',
      sorter: (a, b) => a.gross - b.gross,
      render: (v) => money(v, currency),
    },
    {
      title: 'PT owed',
      dataIndex: 'pt_share',
      sorter: (a, b) => a.pt_share - b.pt_share,
      defaultSortOrder: sortBy === 'pt_share' ? 'descend' : undefined,
      render: (v) => (
        <Text strong type="danger">
          {money(v, currency)}
        </Text>
      ),
    },
    {
      title: 'Platform',
      dataIndex: 'platform_share',
      sorter: (a, b) => a.platform_share - b.platform_share,
      render: (v) => money(v, currency),
    },
    {
      title: 'Đơn',
      dataIndex: 'orders',
      sorter: (a, b) => a.orders - b.orders,
      width: 90,
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, marginBottom: 16 }}>
        <div>
          <Title level={4} style={{ margin: 0 }}>
            Doanh thu
          </Title>
          <Text type="secondary">
            Sổ cái VND — phần nền tảng, công nợ PT, thanh toán &amp; xếp hạng. Không phải tool quyết toán.
          </Text>
        </div>
        <Button
          icon={<ReloadOutlined />}
          onClick={() => {
            loadOverview();
            loadPayments();
            loadBoard();
          }}
        >
          Refresh
        </Button>
      </div>

      <Row gutter={[16, 16]}>
        {kpis.map((k) => (
          <Col key={k.title} xs={24} sm={12} lg={6}>
            <Card loading={loading} size="small">
              <Statistic
                title={k.title}
                value={k.isCount ? Number(k.value || 0) : Number(k.value || 0)}
                precision={k.isCount ? 0 : 0}
                prefix={k.isCount ? undefined : <DollarOutlined />}
                suffix={k.isCount ? undefined : '₫'}
                formatter={k.isCount ? undefined : (val) => Number(val || 0).toLocaleString('vi-VN')}
              />
              <div style={{ marginTop: 8 }}>
                <ChangeTag value={k.change} />
              </div>
              <Text type="secondary" style={{ fontSize: 12 }}>
                {k.tip}
              </Text>
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} md={8}>
          <Card loading={loading} title="All-time platform take" size="small">
            <Statistic
              value={overview?.platform_take ?? 0}
              precision={0}
              suffix="₫"
              prefix={<FundOutlined />}
              formatter={(val) => Number(val || 0).toLocaleString('vi-VN')}
            />
            <Text type="secondary">Premium + thẻ gym + phần gym từ bán gói PT</Text>
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card loading={loading} title="Công nợ PT (all-time)" size="small">
            <Statistic
              value={overview?.owed_to_pt ?? 0}
              precision={0}
              suffix="₫"
              prefix={<TeamOutlined />}
              valueStyle={{ color: '#da1f27' }}
              formatter={(val) => Number(val || 0).toLocaleString('vi-VN')}
            />
            <Text type="secondary">Tổng phần PT trên ledger (quyết toán offline tại CLB)</Text>
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card loading={loading} title="Doanh thu 30 ngày" size="small">
            <Statistic
              value={overview?.last_30_days?.gross ?? 0}
              precision={0}
              suffix="₫"
              formatter={(val) => Number(val || 0).toLocaleString('vi-VN')}
            />
            <Text type="secondary">
              7 ngày: {money(overview?.last_7_days?.gross)} · Tất cả:{' '}
              {money(overview?.all_time?.gross)}
            </Text>
          </Card>
        </Col>
      </Row>

      <Card
        style={{ marginTop: 16 }}
        loading={loading}
        size="small"
        title="Xu hướng doanh thu"
        extra={
          <Segmented
            size="small"
            value={chartRange}
            onChange={setChartRange}
            options={[
              { label: '7 days', value: 7 },
              { label: '30 days', value: 30 },
            ]}
          />
        }
      >
        <div style={{ width: '100%', height: 280 }}>
          {chartData.length === 0 ? (
            <div style={{ padding: 48, textAlign: 'center' }}>
              <Text type="secondary">No daily series yet</Text>
            </div>
          ) : (
            <ResponsiveContainer>
              <AreaChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="grossFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#da1f27" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#da1f27" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="platformFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#1677ff" stopOpacity={0.28} />
                    <stop offset="100%" stopColor="#1677ff" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} width={48} />
                <Tooltip
                  formatter={(value, name) => [formatVND(value), name]}
                  labelFormatter={(_, payload) => payload?.[0]?.payload?.date || ''}
                />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="gross"
                  name="Gross"
                  stroke="#da1f27"
                  fill="url(#grossFill)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="platform"
                  name="Platform"
                  stroke="#1677ff"
                  fill="url(#platformFill)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="pt_share"
                  name="PT share"
                  stroke="#faad14"
                  fill="transparent"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </Card>

      <Card title="Doanh thu theo nguồn (tất cả)" style={{ marginTop: 16 }} loading={loading} size="small">
        <Table
          rowKey="source"
          pagination={false}
          size="middle"
          dataSource={overview?.by_source || []}
          columns={[
            { title: 'Nguồn', dataIndex: 'label' },
            { title: 'Gross', dataIndex: 'gross', render: (v) => money(v, currency) },
            { title: 'Platform', dataIndex: 'platform', render: (v) => money(v, currency) },
            {
              title: 'PT share',
              dataIndex: 'pt_share',
              render: (v) => (v ? money(v, currency) : '—'),
            },
            { title: 'Đơn', dataIndex: 'orders', width: 100 },
          ]}
        />
      </Card>

      <Card
        style={{ marginTop: 16 }}
        title={
          <span>
            <TrophyOutlined style={{ marginRight: 8, color: '#da1f27' }} />
            PT ranking by revenue
          </span>
        }
        extra={
          <Space>
            <Text type="secondary">Sort</Text>
            <Select
              value={sortBy}
              style={{ width: 160 }}
              onChange={setSortBy}
              options={[
                { value: 'pt_share', label: 'PT owed' },
                { value: 'gross', label: 'Gross' },
                { value: 'platform_share', label: 'Platform' },
                { value: 'orders', label: 'Orders' },
              ]}
            />
          </Space>
        }
      >
        <Table
          rowKey="trainer_profile_id"
          loading={boardLoading}
          columns={boardColumns}
          dataSource={board}
          pagination={false}
          size="middle"
          locale={{ emptyText: 'Chưa có doanh thu gói PT' }}
        />
      </Card>

      <Card
        style={{ marginTop: 16 }}
        title="Lịch sử thanh toán"
        extra={
          <Select
            allowClear
            placeholder="Tất cả nguồn"
            style={{ width: 180 }}
            value={source || undefined}
            onChange={(v) => {
              setSource(v || '');
              setPage(1);
            }}
            options={[
              { value: 'premium', label: 'Premium' },
              { value: 'gym_membership', label: 'Thẻ hội viên' },
              { value: 'pt_package', label: 'Gói PT' },
            ]}
          />
        }
      >
        <Table
          rowKey="id"
          loading={payLoading}
          columns={paymentColumns}
          dataSource={payments}
          size="middle"
          pagination={{
            current: page,
            pageSize: limit,
            total: payTotal,
            showSizeChanger: true,
            onChange: (p, ps) => {
              setPage(p);
              setLimit(ps);
            },
          }}
        />
      </Card>
    </div>
  );
}
