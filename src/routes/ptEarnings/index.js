import React, { useCallback, useEffect, useState } from 'react';
import { Button, Card, Space, Switch, Table, Typography, message } from 'antd';
import { ReloadOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import * as gymCommerceApi from '../../api/gymCommerce';
import { formatVND } from '../../utils/money';

const { Title, Text } = Typography;

export default function PTEarnings() {
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [togglingId, setTogglingId] = useState(null);

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const res = await gymCommerceApi.listPTEarnings({ page, limit });
      setRows(res.data || []);
      setTotal(Number(res.total) || 0);
    } catch (e) {
      message.error(e?.message || 'Không tải được earnings');
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [page, limit]);

  const handleTogglePaid = async (row, checked) => {
    setTogglingId(row.id);
    try {
      await gymCommerceApi.setPTEarningPaidOut(row.id, checked);
      setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, paid_out: checked } : r)));
    } catch (e) {
      message.error(e?.message || 'Cập nhật thất bại');
    } finally {
      setTogglingId(null);
    }
  };

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 70 },
    {
      title: 'HLV',
      key: 'trainer',
      render: (_, r) => r.trainer_name || r.display_name || `#${r.trainer_profile_id}`,
    },
    {
      title: 'Học viên',
      key: 'student',
      render: (_, r) => (
        <div>
          <div>{r.student_name || '—'}</div>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {r.student_email || ''}
          </Text>
        </div>
      ),
    },
    {
      title: 'Gói',
      key: 'package',
      render: (_, r) => r.package_title || `#${r.user_pt_package_id}`,
    },
    {
      title: 'Gross',
      dataIndex: 'gross_amount',
      render: (v) => formatVND(v),
    },
    {
      title: 'PT %',
      dataIndex: 'pt_percent',
      width: 80,
      render: (v) => `${v ?? 0}%`,
    },
    {
      title: 'PT amount',
      dataIndex: 'pt_amount',
      render: (v) => <Text strong>{formatVND(v)}</Text>,
    },
    {
      title: 'Gym amount',
      dataIndex: 'gym_amount',
      render: (v) => formatVND(v),
    },
    {
      title: 'Thời điểm',
      dataIndex: 'created_at',
      width: 160,
      render: (v) => (v ? dayjs(v).format('DD/MM/YYYY HH:mm') : '—'),
    },
    {
      title: 'Đã trả PT',
      key: 'paid_out',
      width: 110,
      render: (_, r) => (
        <Switch
          checked={!!r.paid_out}
          loading={togglingId === r.id}
          onChange={(checked) => handleTogglePaid(r, checked)}
        />
      ),
    },
  ];

  return (
    <Card>
      <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 16 }} wrap>
        <div>
          <Title level={4} style={{ margin: 0 }}>
            Thu nhập PT
          </Title>
          <Text type="secondary">Ledger from PT package purchases (for club reconciliation).</Text>
        </div>
        <Button icon={<ReloadOutlined />} onClick={fetchList} />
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
