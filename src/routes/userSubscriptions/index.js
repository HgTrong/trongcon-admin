import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Button, Card, Select, Space, Table, Tag, Typography, Input, message } from 'antd';
import { ReloadOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import * as subsApi from '../../api/userSubscriptions';
import { formatVND } from '../../utils/money';

const { Title, Text } = Typography;

const STATUS_OPTIONS = [
  { value: '', label: 'Tất cả trạng thái' },
  { value: 'active', label: 'Đang hoạt động' },
  { value: 'pending', label: 'Chờ thanh toán' },
  { value: 'expired', label: 'Hết hạn' },
  { value: 'canceled', label: 'Đã hủy' },
];

function statusTag(status) {
  switch (status) {
    case 'active':
      return <Tag color="green">Active</Tag>;
    case 'pending':
      return <Tag color="gold">Pending</Tag>;
    case 'expired':
      return <Tag>Expired</Tag>;
    case 'canceled':
      return <Tag color="red">Canceled</Tag>;
    default:
      return <Tag>{status || '—'}</Tag>;
  }
}

function providerLabel(p) {
  if (!p) return '—';
  if (p === 'vnpay') return 'VNPay';
  if (p === 'stripe') return 'Stripe';
  if (p === 'paypal') return 'PayPal';
  return p;
}

function daysLeftCell(record) {
  if (record.status !== 'active') {
    return <Text type="secondary">—</Text>;
  }
  const days = Number(record.days_left);
  if (Number.isNaN(days)) return '—';
  if (days <= 0) return <Tag color="orange">Ends today</Tag>;
  if (days <= 7) return <Tag color="orange">{days}d left</Tag>;
  return <Text>{days}d left</Text>;
}

export default function UserSubscriptions() {
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const [searchInput, setSearchInput] = useState('');

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const res = await subsApi.listUserSubscriptions({
        page,
        limit,
        status,
        q,
        order_by: 'id',
        order_dir: 'DESC',
      });
      setRows(res.data || []);
      setTotal(Number(res.total) || 0);
    } catch (e) {
      message.error(e?.message || 'Không tải được subscriptions');
      setRows([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [page, limit, status, q]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  const summary = useMemo(() => {
    const active = rows.filter((r) => r.status === 'active').length;
    const pending = rows.filter((r) => r.status === 'pending').length;
    return { active, pending };
  }, [rows]);

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 70 },
    {
      title: 'Người dùng',
      key: 'user',
      render: (_, r) => (
        <div>
          <div>{r.user_name || `User #${r.user_id}`}</div>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {r.user_email || `ID ${r.user_id}`}
          </Text>
        </div>
      ),
    },
    {
      title: 'Gói',
      dataIndex: 'plan_name',
      render: (v, r) => v || `Plan #${r.subscription_plan_id}`,
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      width: 110,
      render: statusTag,
    },
    {
      title: 'Bắt đầu',
      dataIndex: 'start_date',
      width: 120,
      render: (v) => (v && dayjs(v).isValid() ? dayjs(v).format('DD/MM/YYYY') : '—'),
    },
    {
      title: 'Kết thúc',
      dataIndex: 'end_date',
      width: 120,
      render: (v) => (v && dayjs(v).isValid() ? dayjs(v).format('DD/MM/YYYY') : '—'),
    },
    {
      title: 'Còn lại',
      key: 'days_left',
      width: 110,
      render: (_, r) => daysLeftCell(r),
    },
    {
      title: 'Số tháng',
      dataIndex: 'duration_months',
      width: 80,
    },
    {
      title: 'Đã trả',
      key: 'paid',
      width: 110,
      render: (_, r) => formatVND(r.final_price ?? 0),
    },
    {
      title: 'Cổng TT',
      dataIndex: 'payment_provider',
      width: 90,
      render: providerLabel,
    },
    {
      title: 'Txn',
      key: 'txn',
      width: 140,
      ellipsis: true,
      render: (_, r) => r.vnp_txn_ref || r.vnp_transaction_no || r.stripe_checkout_session_id || r.paypal_order_id || '—',
    },
    {
      title: 'Tạo lúc',
      dataIndex: 'created_at',
      width: 150,
      render: (v) => (v ? dayjs(v).format('DD/MM/YYYY HH:mm') : '—'),
    },
  ];

  return (
    <Card>
      <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 16 }} wrap>
        <div>
          <Title level={4} style={{ margin: 0 }}>
            Đăng ký Premium
          </Title>
          <Text type="secondary">
            Track who bought Premium, when it started, and when it ends.
            {rows.length > 0 ? ` · This page: ${summary.active} active, ${summary.pending} pending` : null}
          </Text>
        </div>
        <Space wrap>
          <Input.Search
            allowClear
            placeholder="Email / name / ID"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onSearch={(v) => {
              setPage(1);
              setQ(v.trim());
            }}
            style={{ width: 220 }}
          />
          <Select
            value={status}
            options={STATUS_OPTIONS}
            style={{ width: 150 }}
            onChange={(v) => {
              setPage(1);
              setStatus(v);
            }}
          />
          <Button icon={<ReloadOutlined />} onClick={fetchList} />
        </Space>
      </Space>

      <Table
        rowKey="id"
        loading={loading}
        columns={columns}
        dataSource={rows}
        scroll={{ x: 1200 }}
        pagination={{
          current: page,
          pageSize: limit,
          total,
          showSizeChanger: true,
          onChange: (p, ps) => {
            setPage(p);
            setLimit(ps);
          },
        }}
      />
    </Card>
  );
}
