import React, { useCallback, useEffect, useState } from 'react';
import { Button, Card, Input, Modal, Space, Table, Tag, Typography, message } from 'antd';
import { CalendarOutlined, DeleteOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import * as gymApi from '../../api/gym';
import { createTableChangeHandler } from '../../utils/tablePagination';
import TrainerForm from './TrainerForm';
import TrainerOpsDrawer from './TrainerOpsDrawer';

const { Title, Link } = Typography;

function dateFmt(v) {
  return v ? dayjs(v).format('DD/MM/YYYY HH:mm') : '—';
}

export default function Trainers() {
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [formOpen, setFormOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [orderBy, setOrderBy] = useState('id');
  const [orderDir, setOrderDir] = useState('DESC');
  const [branches, setBranches] = useState([]);
  const [opsOpen, setOpsOpen] = useState(false);
  const [opsTrainer, setOpsTrainer] = useState(null);
  const [opsHints, setOpsHints] = useState({}); // id -> { active_clients, accepting, paused, rating }
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const res = await gymApi.listTrainers({ page, limit, order_by: orderBy, order_dir: orderDir, q: search });
      const data = res.data || [];
      setRows(data);
      setTotal(Number(res.total) || 0);

      // Lightweight triage hints for visible rows (best-effort).
      const hints = {};
      await Promise.all(
        data.map(async (t) => {
          try {
            const [ov, q] = await Promise.all([
              gymApi.getTrainerOpsOverview(t.id),
              gymApi.getTrainerQuality(t.id),
            ]);
            hints[t.id] = {
              active_clients: ov.active_clients,
              accepting: ov.accepting_new_clients,
              paused: ov.booking_paused,
              rating: q.rating,
              reviews: q.reviews,
            };
          } catch {
            /* ignore per-row */
          }
        }),
      );
      setOpsHints(hints);
    } catch (e) {
      message.error(e?.message || 'Không tải được trainers');
      setRows([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [page, limit, orderBy, orderDir, search]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  const onSearch = (value) => {
    setPage(1);
    setSearch(value.trim());
  };

  useEffect(() => {
    gymApi
      .listBranches({ page: 1, limit: 100 })
      .then((res) => setBranches(res.data || []))
      .catch(() => setBranches([]));
  }, []);

  const openOps = (record) => {
    setOpsTrainer(record);
    setOpsOpen(true);
  };

  const columns = [
    {
      title: 'Tên',
      dataIndex: 'display_name',
      ellipsis: true,
      render: (text, record) => (
        <Link
          href="#"
          onClick={(e) => {
            e.preventDefault();
            setEditingRecord(record);
            setFormOpen(true);
          }}
        >
          {text}
        </Link>
      ),
    },
    { title: 'Tiêu đề', dataIndex: 'title', ellipsis: true },
    { title: 'Chi nhánh', dataIndex: 'branch_name', width: 120, render: (v) => v || '—' },
    {
      title: 'Trạng thái',
      key: 'ops_status',
      width: 150,
      render: (_, r) => {
        const h = opsHints[r.id];
        if (!h) return <Tag>…</Tag>;
        if (h.paused) return <Tag color="red">Tạm dừng</Tag>;
        if (!h.accepting) return <Tag color="orange">Ngừng nhận mới</Tag>;
        return <Tag color="green">Nhận HV mới</Tag>;
      },
    },
    {
      title: 'HV đang học',
      key: 'active_clients',
      width: 100,
      render: (_, r) => opsHints[r.id]?.active_clients ?? '—',
    },
    {
      title: 'Đánh giá',
      key: 'rating',
      width: 100,
      render: (_, r) => {
        const h = opsHints[r.id];
        if (!h) return '—';
        return `${Number(h.rating || 0).toFixed(1)} (${h.reviews || 0})`;
      },
    },
    {
      title: 'Công khai',
      dataIndex: 'is_public',
      width: 80,
      render: (v) => (v ? <Tag color="green">Có</Tag> : <Tag>Không</Tag>),
    },
    {
      title: 'Theo dõi',
      key: 'ops',
      width: 110,
      render: (_, record) => (
        <Button size="small" type="primary" ghost icon={<CalendarOutlined />} onClick={() => openOps(record)}>
          Mở
        </Button>
      ),
    },
    { title: 'Cập nhật', dataIndex: 'updated_at', width: 130, render: (v) => dateFmt(v) },
    { title: 'ID', dataIndex: 'id', width: 56 },
  ];

  return (
    <Card>
      <Space direction="vertical" size="middle" style={{ width: '100%' }}>
        <Space style={{ width: '100%', justifyContent: 'space-between' }} wrap>
          <Title level={4} style={{ margin: 0 }}>
            HLV (PT)
          </Title>
          <Space>
            <Button icon={<ReloadOutlined />} onClick={fetchList}>
              Làm mới
            </Button>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => {
                setEditingRecord(null);
                setFormOpen(true);
              }}
            >
              Thêm HLV
            </Button>
            <Button
              danger
              icon={<DeleteOutlined />}
              disabled={selectedRowKeys.length === 0}
              onClick={() => {
                Modal.confirm({
                  title: 'Xóa các hồ sơ HLV đã chọn?',
                  okText: 'Xóa',
                  cancelText: 'Hủy',
                  okType: 'danger',
                  onOk: async () => {
                    await Promise.all(selectedRowKeys.map((id) => gymApi.deleteTrainer(id)));
                    message.success('Đã xóa');
                    setSelectedRowKeys([]);
                    fetchList();
                  },
                });
              }}
            >
              Xóa
            </Button>
          </Space>
        </Space>
        <Input.Search
          allowClear
          placeholder="Tìm theo tên HLV…"
          value={searchInput}
          onChange={(e) => {
            const value = e.target.value;
            setSearchInput(value);
            if (!value) onSearch('');
          }}
          onSearch={onSearch}
          style={{ maxWidth: 320 }}
        />
        <Table
          size="small"
          rowKey="id"
          loading={loading}
          columns={columns}
          dataSource={rows}
          rowSelection={{ selectedRowKeys, onChange: setSelectedRowKeys }}
          onChange={createTableChangeHandler({ setPage, setLimit, setOrderBy, setOrderDir })}
          pagination={{ current: page, pageSize: limit, total, showSizeChanger: true }}
          scroll={{ x: 1100 }}
        />
      </Space>
      <TrainerForm
        open={formOpen}
        record={editingRecord}
        branches={branches}
        onClose={() => {
          setFormOpen(false);
          setEditingRecord(null);
        }}
        onSaved={fetchList}
      />
      <TrainerOpsDrawer open={opsOpen} trainer={opsTrainer} onClose={() => setOpsOpen(false)} />
    </Card>
  );
}
