import React, { useCallback, useEffect, useState } from 'react';
import { Button, Card, Input, Modal, Select, Space, Table, Tag, Typography, message } from 'antd';
import { CopyOutlined, DeleteOutlined, EditOutlined, EyeOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import * as workoutsApi from '../../api/workouts';
import { createTableChangeHandler } from '../../utils/tablePagination';
import WorkoutForm from './WorkoutForm';
import WorkoutDetailDrawer from './WorkoutDetailDrawer';

const { Title, Link } = Typography;

const DIFFICULTY_COLORS = { novice: 'green', intermediate: 'orange', advanced: 'red' };
const DIFFICULTY_OPTIONS = [
  { value: '', label: 'All difficulties' },
  { value: 'novice', label: 'Novice' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
];

const GOAL_OPTIONS = [
  { value: '', label: 'All goals' },
  { value: 'gain_muscle', label: 'Gain muscle' },
  { value: 'gain_strength', label: 'Gain strength' },
  { value: 'lose_weight', label: 'Lose weight' },
];

const GOAL_LABELS = {
  gain_muscle: 'Gain muscle',
  gain_strength: 'Gain strength',
  lose_weight: 'Lose weight',
};

function dateFmt(v) {
  return v ? dayjs(v).format('DD/MM/YYYY HH:mm') : '—';
}

function cap(v) {
  if (!v) return '—';
  return v.charAt(0).toUpperCase() + v.slice(1);
}

export default function Workouts() {
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [q, setQ] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [goal, setGoal] = useState('');
  const [orderBy, setOrderBy] = useState('id');
  const [orderDir, setOrderDir] = useState('DESC');
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailRecord, setDetailRecord] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const res = await workoutsApi.listWorkouts({
        page,
        limit,
        q,
        difficulty,
        goal,
        order_by: orderBy,
        order_dir: orderDir,
      });
      setRows(res.data || []);
      setTotal(Number(res.total) || 0);
    } catch (e) {
      message.error(e?.message || 'Failed to load workouts');
      setRows([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [page, limit, q, difficulty, goal, orderBy, orderDir]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  const openView = async (record) => {
    setDetailOpen(true);
    setDetailRecord(null);
    setDetailLoading(true);
    try {
      const detail = await workoutsApi.getWorkout(record.id);
      setDetailRecord(detail);
    } catch (e) {
      message.error(e?.message || 'Failed to load detail');
    } finally {
      setDetailLoading(false);
    }
  };

  const openEdit = async (record) => {
    try {
      const detail = await workoutsApi.getWorkout(record.id);
      setEditingRecord(detail);
      setFormOpen(true);
      setDetailOpen(false);
    } catch (e) {
      message.error(e?.message || 'Failed to load detail');
    }
  };

  const openDuplicate = async (record) => {
    try {
      const detail = await workoutsApi.getWorkout(record.id);
      const { id: _id, created_at: _c, updated_at: _u, exercise_count: _ec, total_sets: _ts, ...rest } = detail;
      setEditingRecord({
        ...rest,
        title: `Copy of ${detail.title}`,
        items: (detail.items || []).map((it) => ({
          exercise_id: it.exercise_id,
          sets: it.sets,
          reps: it.reps,
        })),
      });
      setFormOpen(true);
      setDetailOpen(false);
      message.info('Adjust the copy and save to create a new workout');
    } catch (e) {
      message.error(e?.message || 'Failed to duplicate');
    }
  };

  const onDeleteSelected = () => {
    Modal.confirm({
      title: 'Delete selected workouts?',
      content: `Selected: ${selectedRowKeys.length}`,
      okText: 'Delete',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk: async () => {
        try {
          await Promise.all(selectedRowKeys.map((id) => workoutsApi.deleteWorkout(id)));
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
            openView(record);
          }}
        >
          {text}
        </Link>
      ),
    },
    {
      title: 'Difficulty',
      dataIndex: 'difficulty',
      width: 120,
      render: (v) => <Tag color={DIFFICULTY_COLORS[v] || 'default'}>{cap(v)}</Tag>,
    },
    {
      title: 'Goal',
      dataIndex: 'goal',
      width: 130,
      render: (v) => GOAL_LABELS[v] || cap(v?.replace(/_/g, ' ')),
    },
    {
      title: 'Posted by',
      dataIndex: 'user_email',
      width: 160,
      ellipsis: true,
      render: (v, record) => v || (record.user_id ? `#${record.user_id}` : '—'),
    },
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
      sortOrder: orderBy === 'id' ? (orderDir === 'ASC' ? 'ascend' : 'descend') : null,
    },
  ];

  return (
    <Card>
      <Space direction="vertical" size="middle" style={{ width: '100%' }}>
        <Space style={{ width: '100%', justifyContent: 'space-between' }} wrap>
          <Title level={4} style={{ margin: 0 }}>
            Workouts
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
              style={{ width: 160 }}
              value={difficulty}
              onChange={(value) => {
                setPage(1);
                setDifficulty(value);
              }}
              options={DIFFICULTY_OPTIONS}
            />
            <Select
              style={{ width: 160 }}
              value={goal}
              onChange={(value) => {
                setPage(1);
                setGoal(value);
              }}
              options={GOAL_OPTIONS}
            />
            <Button icon={<ReloadOutlined />} onClick={fetchList}>
              Refresh
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditingRecord(null); setFormOpen(true); }}>
              New workout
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
          scroll={{ x: 900 }}
          rowSelection={{ selectedRowKeys, onChange: setSelectedRowKeys }}
          onChange={createTableChangeHandler({ setPage, setLimit, setOrderBy, setOrderDir, simpleSort: true })}
          pagination={{
            current: page,
            pageSize: limit,
            total,
            showSizeChanger: true,
            pageSizeOptions: ['10', '20', '50', '100'],
          }}
        />
      </Space>

      <WorkoutForm
        open={formOpen}
        record={editingRecord}
        onClose={() => {
          setFormOpen(false);
          setEditingRecord(null);
        }}
        onSaved={fetchList}
      />

      <WorkoutDetailDrawer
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
