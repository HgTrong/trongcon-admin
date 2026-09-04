import React, { useCallback, useEffect, useState } from 'react';
import { Button, Card, Popconfirm, Select, Space, Table, Tag, Typography, Input, message } from 'antd';
import { ReloadOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import * as gymCommerceApi from '../../api/gymCommerce';
import { formatVND } from '../../utils/money';
import DateRangeFilter, { useDateRangeFilter } from '../../components/DateRangeFilter';

const { Title, Text } = Typography;

function statusTag(status) {
  switch (status) {
    case 'active':
      return <Tag color="green">Đang hoạt động</Tag>;
    case 'pending':
      return <Tag color="gold">Chờ thanh toán</Tag>;
    case 'expired':
      return <Tag>Hết hạn</Tag>;
    case 'canceled':
      return <Tag color="red">Đã hủy</Tag>;
    default:
      return <Tag>{status || '—'}</Tag>;
  }
}

export default function UserGymMemberships() {
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const [actingId, setActingId] = useState(null);
  const { preset, range, onChange, from, to } = useDateRangeFilter('month');

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const res = await gymCommerceApi.listUserGymMemberships({ page, limit, status, q, from, to });
      setRows(res.data || []);
      setTotal(Number(res.total) || 0);
    } catch (e) {
      message.error(e?.message || 'Không tải được memberships');
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [page, limit, status, q, from, to]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  const handleActivate = async (id) => {
    setActingId(id);
    try {
      await gymCommerceApi.activateUserGymMembership(id);
      message.success('Đã kích hoạt thẻ hội viên');
      fetchList();
    } catch (e) {
      message.error(e?.message || 'Kích hoạt thất bại');
    } finally {
      setActingId(null);
    }
  };

  const handleCancel = async (id) => {
    setActingId(id);
    try {
      await gymCommerceApi.cancelUserGymMembership(id);
      message.success('Đã hủy thẻ hội viên');
      fetchList();
    } catch (e) {
      message.error(e?.message || 'Hủy thất bại');
    } finally {
      setActingId(null);
    }
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 70 },
    {
      title: 'Người dùng',
      key: 'user',
      render: (_, r) => (
        <div>
          <div>{r.user_name || `User #${r.user_id}`}</div>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {r.user_email || ''}
          </Text>
        </div>
      ),
    },
    {
      title: 'Gói',
      key: 'plan',
      render: (_, r) => r.plan_name || r.plan?.name || `#${r.gym_membership_plan_id}`,
    },
    { title: 'Trạng thái', dataIndex: 'status', width: 110, render: statusTag },
    {
      title: 'Bắt đầu',
      dataIndex: 'start_date',
      width: 120,
      render: (v) => (v ? dayjs(v).format('DD/MM/YYYY') : '—'),
    },
    {
      title: 'Kết thúc',
      dataIndex: 'end_date',
      width: 120,
      render: (v) => (v ? dayjs(v).format('DD/MM/YYYY') : '—'),
    },
    {
      title: 'Đã trả',
      key: 'price',
      width: 110,
      render: (_, r) => formatVND(r.price ?? 0),
    },
    {
      title: 'Mã giao dịch',
      dataIndex: 'vnp_txn_ref',
      ellipsis: true,
      render: (v) => v || '—',
    },
    {
      title: 'Thao tác',
      key: 'actions',
      width: 200,
      render: (_, r) => (
        <Space>
          {r.status === 'pending' && (
            <Popconfirm
              title="Kích hoạt thẻ này? Dùng khi khách đã thanh toán tiền mặt hoặc cổng thanh toán báo lỗi."
              onConfirm={() => handleActivate(r.id)}
            >
              <Button size="small" type="link" loading={actingId === r.id}>
                Kích hoạt
              </Button>
            </Popconfirm>
          )}
          {(r.status === 'active' || r.status === 'pending') && (
            <Popconfirm title="Hủy thẻ này?" onConfirm={() => handleCancel(r.id)}>
              <Button size="small" type="link" danger loading={actingId === r.id}>
                Hủy
              </Button>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  return (
    <Card>
      <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 16 }} wrap>
        <div>
          <Title level={4} style={{ margin: 0 }}>
            Hội viên gym
          </Title>
          <Text type="secondary">Thẻ hội viên gym — ai đang hoạt động và đến khi nào.</Text>
        </div>
        <Space wrap>
          <Input.Search
            allowClear
            placeholder="Email / tên"
            onSearch={(v) => {
              setPage(1);
              setQ(v.trim());
            }}
            style={{ width: 200 }}
          />
          <Select
            value={status}
            style={{ width: 140 }}
            onChange={(v) => {
              setPage(1);
              setStatus(v);
            }}
            options={[
              { value: '', label: 'Tất cả trạng thái' },
              { value: 'active', label: 'Đang hoạt động' },
              { value: 'pending', label: 'Chờ thanh toán' },
              { value: 'expired', label: 'Hết hạn' },
              { value: 'canceled', label: 'Đã hủy' },
            ]}
          />
          <DateRangeFilter preset={preset} range={range} onChange={onChange} />
          <Button icon={<ReloadOutlined />} onClick={fetchList} />
        </Space>
      </Space>
      <Table
        rowKey="id"
        loading={loading}
        columns={columns}
        dataSource={rows}
        pagination={{
          current: page,
          pageSize: limit,
          total,
          onChange: (p, ps) => {
            setPage(p);
            setLimit(ps);
          },
        }}
      />
    </Card>
  );
}
