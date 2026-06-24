import React, { useCallback, useEffect, useState } from 'react';
import { Button, Card, Input, Modal, Select, Space, Table, Tag, Typography, message } from 'antd';
import { CopyOutlined, DeleteOutlined, EditOutlined, EyeOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import * as routinesApi from '../../api/routines';
import * as usersApi from '../../api/users';
import RoutineForm from './RoutineForm';
import RoutineDetailDrawer from './RoutineDetailDrawer';

const { Title, Link } = Typography;

const DIFFICULTY_COLORS = { novice: 'green', intermediate: 'orange', advanced: 'red' };

function cap(v) {
  if (!v) return '—';
  return v.charAt(0).toUpperCase() + v.slice(1);
}

function dateFmt(v) {
  return v ? dayjs(v).format('DD/MM/YYYY HH:mm') : '—';
}

export default function Routines() {
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [q, setQ] = useState('');
  const [userId, setUserId] = useState('');
  const [isPublic, setIsPublic] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [orderBy, setOrderBy] = useState('id');
  const [orderDir, setOrderDir] = useState('DESC');
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [users, setUsers] = useState([]);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailRecord, setDetailRecord] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const userRes = await usersApi.listUsers({ page: 1, limit: 200, order_by: 'id', order_dir: 'DESC' });
        setUsers(userRes.data || []);
      } catch {
        setUsers([]);
      }
    })();
  }, []);

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const res = await routinesApi.listRoutines({
        page,
        limit,
        q,
        user_id: userId || undefined,
        is_public: isPublic,
        difficulty,
        order_by: orderBy,
        order_dir: orderDir,
      });
      setRows(res.data || []);
      setTotal(Number(res.total) || 0);
    } catch (e) {
      message.error(e?.message || 'Failed to load routines');
      setRows([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [page, limit, q, userId, isPublic, difficulty, orderBy, orderDir]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  const loadDetail = async (id) => {
    setDetailLoading(true);
    try {
      const detail = await routinesApi.getRoutine(id);
      setDetailRecord(detail);
      return detail;
    } catch (e) {
      message.error(e?.message || 'Failed to load detail');
      setDetailRecord(null);
      return null;
    } finally {
      setDetailLoading(false);
    }
  };

  const openCreate = () => {
    setEditingRecord(null);
    setFormOpen(true);
  };

  const openEdit = async (record) => {
    try {
      const detail = await routinesApi.getRoutine(record.id);
      setEditingRecord(detail);
      setFormOpen(true);
      setDetailOpen(false);
    } catch (e) {
      message.error(e?.message || 'Failed to load detail');
    }
  };

  const openView = async (record) => {
    setDetailOpen(true);
    setDetailRecord(null);
    await loadDetail(record.id);
  };

  const openDuplicate = async (record) => {
    try {
      const detail = await routinesApi.getRoutine(record.id);
      const { id: _id, created_at: _c, updated_at: _u, user_email: _e, workout_count: _wc, exercise_count: _ec, total_sets: _ts, ...rest } = detail;
      setEditingRecord({
        ...rest,
        title: `Copy of ${detail.title}`,
        items: (detail.items || []).map((it) => ({ workout_id: it.workout_id })),
      });
      setFormOpen(true);
      setDetailOpen(false);
      message.info('Adjust the copy and save to create a new routine');
    } catch (e) {
      message.error(e?.message || 'Failed to duplicate');
    }
  };

  const onDeleteSelected = () => {
    const ids = selectedRowKeys;
    Modal.confirm({
      title: 'Delete selected routines?',
      content: `Selected: ${ids.length}`,
      okText: 'Delete',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk: async () => {
        try {
          await Promise.all(ids.map((id) => routinesApi.deleteRoutine(id)));
          setSelectedRowKeys([]);
          message.success('Deleted');
          fetchList();
        } catch (e) {
          message.error(e?.message || 'Delete failed');
        }
      },
    });
  };

  const columns = [
    {
      title: 'Title',
      dataIndex: 'title',
      ellipsis: true,
      render: (text, record) => (
        <Link
          href="#"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            openView(record);
          }}
        >
          {text}
        </Link>
      ),
    },
    { title: 'User', dataIndex: 'user_email', width: 180, ellipsis: true, render: (v) => v || '—' },
    {
      title: 'Difficulty',
      dataIndex: 'difficulty',
      width: 110,
      render: (v) => <Tag color={DIFFICULTY_COLORS[v] || 'default'}>{cap(v)}</Tag>,
    },
    {
      title: 'Public',
      dataIndex: 'is_public',
      width: 90,
      render: (v) => <Tag color={v ? 'green' : 'default'}>{v ? 'Public' : 'Private'}</Tag>,
    },
    { title: 'Workouts', dataIndex: 'workout_count', width: 90 },
    { title: 'Exercises', dataIndex: 'exercise_count', width: 90 },
    { title: 'Sets', dataIndex: 'total_sets', width: 70 },
    { title: 'Updated', dataIndex: 'updated_at', width: 140, render: dateFmt },
    {
      title: 'Actions',
      key: 'actions',
      width: 120,
      fixed: 'right',
      render: (_, record) => (
        <Space size={0}>
          <Button type="text" size="small" icon={<EyeOutlined />} title="View" onClick={() => openView(record)} />
          <Button type="text" size="small" icon={<EditOutlined />} title="Edit" onClick={() => openEdit(record)} />
          <Button type="text" size="small" icon={<CopyOutlined />} title="Duplicate" onClick={() => openDuplicate(record)} />
        </Space>
      ),
    },
    {
      title: 'ID',
      dataIndex: 'id',
      width: 56,
      sorter: true,
      sortDirections: ['descend', 'ascend', 'descend'],
      sortOrder: orderBy === 'id' ? (orderDir === 'ASC' ? 'ascend' : 'descend') : null,
    },
  ];

  return (
    <Card>
      <Space direction="vertical" size="middle" style={{ width: '100%' }}>
        <Space style={{ width: '100%', justifyContent: 'space-between' }} wrap>
          <Title level={4} style={{ margin: 0 }}>
            Routines
          </Title>
          <Space wrap>
            <Input.Search
              placeholder="Search by title..."
              allowClear
              style={{ width: 220 }}
              onSearch={(value) => {
                setPage(1);
                setQ(value.trim());
              }}
            />
            <Select
              allowClear
              showSearch
              optionFilterProp="label"
              placeholder="Filter by user"
              style={{ width: 240 }}
              value={userId || undefined}
              onChange={(value) => {
                setPage(1);
                setUserId(value || '');
              }}
              options={users.map((u) => ({
                value: u.id,
                label: `${u.email}${u.name ? ` - ${u.name}` : ''}`,
              }))}
            />
            <Select
              style={{ width: 150 }}
              value={difficulty}
              onChange={(value) => {
                setPage(1);
                setDifficulty(value);
              }}
              options={[
                { value: '', label: 'All difficulties' },
                { value: 'novice', label: 'Novice' },
                { value: 'intermediate', label: 'Intermediate' },
                { value: 'advanced', label: 'Advanced' },
              ]}
            />
            <Select
              style={{ width: 130 }}
              value={isPublic}
              onChange={(value) => {
                setPage(1);
                setIsPublic(value);
              }}
              options={[
                { value: '', label: 'All' },
                { value: 'true', label: 'Public' },
                { value: 'false', label: 'Private' },
              ]}
            />
            <Button icon={<ReloadOutlined />} onClick={fetchList}>
              Refresh
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
              New routine
            </Button>
            <Button danger icon={<DeleteOutlined />} disabled={selectedRowKeys.length === 0} onClick={onDeleteSelected}>
              Delete
            </Button>
          </Space>
        </Space>

        <Table
          size="small"
          rowKey="id"
          loading={loading}
          columns={columns}
          dataSource={rows}
          scroll={{ x: 1100 }}
          rowSelection={{
            selectedRowKeys,
            onChange: (keys) => setSelectedRowKeys(keys),
          }}
          onChange={(_pagination, _filters, sorter) => {
            if (sorter && sorter.field === 'id') {
              if (sorter.order === 'ascend') {
                setOrderBy('id');
                setOrderDir('ASC');
              } else if (sorter.order === 'descend') {
                setOrderBy('id');
                setOrderDir('DESC');
              } else {
                setOrderBy('id');
                setOrderDir((prev) => (prev === 'DESC' ? 'ASC' : 'DESC'));
              }
              setPage(1);
            }
          }}
          pagination={{
            current: page,
            pageSize: limit,
            total,
            showSizeChanger: true,
            pageSizeOptions: ['10', '20', '50', '100'],
            onChange: (p, ps) => {
              setPage(p);
              setLimit(ps);
            },
          }}
        />
      </Space>

      <RoutineForm
        open={formOpen}
        record={editingRecord}
        onClose={() => {
          setFormOpen(false);
          setEditingRecord(null);
        }}
        onSaved={fetchList}
      />

      <RoutineDetailDrawer
        open={detailOpen}
        loading={detailLoading}
        record={detailRecord}
        onClose={() => {
          setDetailOpen(false);
          setDetailRecord(null);
        }}
        onEdit={openEdit}
        onDuplicate={openDuplicate}
      />
    </Card>
  );
}
