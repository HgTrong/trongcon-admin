import React, { useCallback, useEffect, useState } from 'react';
import { Button, Card, Image, Select, Space, Table, Tag, Typography, message } from 'antd';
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

function SessionExpand({ packageId }) {
  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await gymCommerceApi.listUserPTPackageSessions(packageId);
        if (!cancelled) setRows(res.data || []);
      } catch (e) {
        if (!cancelled) {
          message.error(e?.message || 'Không tải được sessions');
          setRows([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [packageId]);

  const columns = [
    { title: '#', dataIndex: 'session_index', width: 60 },
    {
      title: 'Đã dạy lúc',
      dataIndex: 'taught_at',
      width: 160,
      render: (v) => (v ? dayjs(v).format('DD/MM/YYYY HH:mm') : '—'),
    },
    { title: 'Ghi chú', dataIndex: 'note', ellipsis: true, render: (v) => v || '—' },
    {
      title: 'Minh chứng',
      dataIndex: 'proof_image_url',
      width: 100,
      render: (url) =>
        url ? (
          <Image src={url} width={56} height={56} style={{ objectFit: 'cover', borderRadius: 6 }} />
        ) : (
          '—'
        ),
    },
  ];

  return (
    <Table
      size="small"
      rowKey="id"
      loading={loading}
      columns={columns}
      dataSource={rows}
      pagination={false}
      locale={{ emptyText: 'Chưa có buổi tập nào được ghi nhận' }}
    />
  );
}

export default function UserPTPackages() {
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [status, setStatus] = useState('');
  const { preset, range, onChange, from, to } = useDateRangeFilter('month');

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const res = await gymCommerceApi.listUserPTPackages({ page, limit, status, from, to });
      setRows(res.data || []);
      setTotal(Number(res.total) || 0);
    } catch (e) {
      message.error(e?.message || 'Không tải được PT packages');
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [page, limit, status, from, to]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 70 },
    {
      title: 'Học viên',
      key: 'student',
      render: (_, r) => (
        <div>
          <div>{r.student_name || `User #${r.user_id}`}</div>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {r.student_email || ''}
          </Text>
        </div>
      ),
    },
    {
      title: 'Gói',
      key: 'package',
      render: (_, r) => r.package_title || `#${r.pt_package_id}`,
    },
    {
      title: 'PT',
      key: 'trainer',
      render: (_, r) => r.trainer_name || `#${r.trainer_profile_id}`,
    },
    { title: 'Trạng thái', dataIndex: 'status', width: 110, render: statusTag },
    {
      title: 'Buổi',
      key: 'sessions',
      width: 110,
      render: (_, r) => `${r.session_used ?? 0}/${r.session_total ?? 0}`,
    },
    {
      title: 'Đã trả',
      key: 'price',
      width: 120,
      render: (_, r) => formatVND(r.price ?? 0),
    },
    {
      title: 'Hết hạn',
      dataIndex: 'expires_at',
      width: 120,
      render: (v) => (v ? dayjs(v).format('DD/MM/YYYY') : '—'),
    },
    {
      title: 'Mã giao dịch',
      dataIndex: 'vnp_txn_ref',
      ellipsis: true,
      render: (v) => v || '—',
    },
  ];

  return (
    <Card>
      <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 16 }} wrap>
        <div>
          <Title level={4} style={{ margin: 0 }}>
            Gói PT đã bán
          </Title>
          <Text type="secondary">Ai đã mua gói PT nào — mở rộng dòng để xem các buổi đã dạy kèm ảnh minh chứng.</Text>
        </div>
        <Space wrap>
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
          <Button icon={<ReloadOutlined />} onClick={fetchList}>
            Làm mới
          </Button>
        </Space>
      </Space>
      <Table
        rowKey="id"
        loading={loading}
        columns={columns}
        dataSource={rows}
        expandable={{
          expandedRowRender: (r) => <SessionExpand packageId={r.id} />,
        }}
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
