import React, { useCallback, useEffect, useState } from 'react';
import { Button, Card, Input, Space, Table, Tag, Typography, message } from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import * as plansApi from '../../api/subscriptionPlans';
import { formatVND } from '../../utils/money';
import PlanForm from './PlanForm';

const { Title } = Typography;

export default function SubscriptionPlans() {
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [q, setQ] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const res = await plansApi.listPlans({ page, limit, q });
      setRows(res.data || []);
      setTotal(Number(res.total) || 0);
    } catch (e) {
      message.error(e?.message || 'Không tải được plans');
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [page, limit, q]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  const onDelete = (record) => {
    if (!window.confirm(`Delete plan "${record.plan_name}"?`)) return;
    plansApi
      .deletePlan(record.id)
      .then(() => {
        message.success('Đã xóa');
        fetchList();
      })
      .catch((e) => message.error(e?.message || 'Xóa thất bại'));
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 70 },
    { title: 'Tên', dataIndex: 'plan_name' },
    { title: 'Mã', dataIndex: 'code', width: 140 },
    {
      title: 'Giá',
      key: 'price',
      width: 140,
      render: (_, r) => formatVND(r.price),
    },
    { title: 'Số tháng', dataIndex: 'duration_months', width: 90 },
    {
      title: 'Đang mở',
      dataIndex: 'is_active',
      width: 90,
      render: (v) => (v ? <Tag color="green">Có</Tag> : <Tag>Không</Tag>),
    },
    {
      title: 'Cập nhật',
      dataIndex: 'updated_at',
      width: 150,
      render: (v) => (v ? dayjs(v).format('DD/MM/YYYY HH:mm') : '—'),
    },
    {
      title: '',
      key: 'actions',
      width: 120,
      render: (_, record) => (
        <Space>
          <Button
            size="small"
            icon={<EditOutlined />}
            onClick={() => {
              setEditing(record);
              setFormOpen(true);
            }}
          />
          <Button size="small" danger icon={<DeleteOutlined />} onClick={() => onDelete(record)} />
        </Space>
      ),
    },
  ];

  return (
    <Card>
      <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 16 }} wrap>
        <Title level={4} style={{ margin: 0 }}>
          Gói Premium
        </Title>
        <Space>
          <Input.Search
            allowClear
            placeholder="Search"
            onSearch={(v) => {
              setPage(1);
              setQ(v);
            }}
            style={{ width: 220 }}
          />
          <Button icon={<ReloadOutlined />} onClick={fetchList} />
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            Thêm gói
          </Button>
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
      <PlanForm
        open={formOpen}
        record={editing}
        onClose={() => setFormOpen(false)}
        onSaved={fetchList}
      />
    </Card>
  );
}
