import React, { useCallback, useEffect, useState } from 'react';
import { Button, Card, Image, Popconfirm, Space, Table, Tag, Typography, message } from 'antd';
import { CheckOutlined, CloseOutlined, ReloadOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import * as gymCommerceApi from '../../api/gymCommerce';

const { Title, Text } = Typography;

export default function SessionReviews() {
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [actingId, setActingId] = useState(null);

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const res = await gymCommerceApi.listPendingSessionReviews({ page, limit });
      setRows(res.data || []);
      setTotal(Number(res.total) || 0);
    } catch (e) {
      message.error(e?.message || 'Không tải được danh sách chờ duyệt');
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [page, limit]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  const handleApprove = async (id) => {
    setActingId(id);
    try {
      await gymCommerceApi.approveSessionOffer(id);
      message.success('Đã duyệt buổi tập');
      fetchList();
    } catch (e) {
      message.error(e?.message || 'Duyệt thất bại');
    } finally {
      setActingId(null);
    }
  };

  const handleReject = async (id) => {
    setActingId(id);
    try {
      await gymCommerceApi.rejectSessionOffer(id);
      message.success('Đã từ chối — HLV cần gửi lại bằng chứng');
      fetchList();
    } catch (e) {
      message.error(e?.message || 'Từ chối thất bại');
    } finally {
      setActingId(null);
    }
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 60 },
    {
      title: 'HLV',
      dataIndex: 'trainer_name',
      render: (v) => v || '—',
    },
    {
      title: 'Học viên',
      key: 'student',
      render: (_, r) => (
        <div>
          <div>{r.student_name || `User #${r.student_user_id}`}</div>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {r.student_email || ''}
          </Text>
        </div>
      ),
    },
    { title: 'Gói', dataIndex: 'package_title', render: (v) => v || '—' },
    {
      title: 'Buổi lúc',
      dataIndex: 'starts_at',
      width: 150,
      render: (v) => (v ? dayjs(v).format('DD/MM/YYYY HH:mm') : '—'),
    },
    {
      title: 'Check-in cùng ngày',
      dataIndex: 'student_checked_in_that_day',
      width: 150,
      render: (v) =>
        v ? (
          <Tag color="green">Có check-in phòng gym</Tag>
        ) : (
          <Tag color="orange">Không thấy check-in</Tag>
        ),
    },
    {
      title: 'Bằng chứng',
      dataIndex: 'proof_image_url',
      width: 90,
      render: (v) =>
        v ? (
          <Image src={v} width={56} height={56} style={{ objectFit: 'cover', borderRadius: 6 }} />
        ) : (
          '—'
        ),
    },
    {
      title: 'Thao tác',
      key: 'actions',
      width: 180,
      render: (_, r) => (
        <Space>
          <Popconfirm title="Duyệt buổi tập này?" onConfirm={() => handleApprove(r.id)}>
            <Button size="small" type="primary" icon={<CheckOutlined />} loading={actingId === r.id}>
              Duyệt
            </Button>
          </Popconfirm>
          <Popconfirm
            title="Từ chối? HLV sẽ phải gửi lại bằng chứng cho buổi này."
            onConfirm={() => handleReject(r.id)}
          >
            <Button size="small" danger icon={<CloseOutlined />} loading={actingId === r.id}>
              Từ chối
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Card>
      <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 16 }} wrap>
        <div>
          <Title level={4} style={{ margin: 0 }}>
            Buổi tập chờ duyệt
          </Title>
          <Text type="secondary">
            Buổi PT chưa được học viên xác nhận trong app — đối chiếu với lịch sử check-in QR trước khi duyệt.
          </Text>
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
