import React, { useCallback, useEffect, useState } from 'react';
import { Button, Card, Input, Space, Table, Tag, Typography, message } from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import * as plansApi from '../../api/subscriptionPlans';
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
      message.error(e?.message || 'Failed to load plans');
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
        message.success('Deleted');
        fetchList();
      })
      .catch((e) => message.error(e?.message || 'Delete failed'));
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 70 },
    { title: 'Name', dataIndex: 'plan_name' },
    { title: 'Code', dataIndex: 'code', width: 140 },
    {
      title: 'Price',
      key: 'price',
      width: 120,
      render: (_, r) => `${r.price} ${r.currency}`,
    },
    { title: 'Months', dataIndex: 'duration_months', width: 90 },
    {
      title: 'Active',
      dataIndex: 'is_active',
      width: 90,
      render: (v) => (v ? <Tag color="green">Yes</Tag> : <Tag>No</Tag>),
    },
    {
      title: 'Updated',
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
          Premium plans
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
            New plan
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
