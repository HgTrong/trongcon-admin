import React, { useCallback, useEffect, useState } from 'react';
import {
  Button,
  Card,
  Image,
  Input,
  Modal,
  Select,
  Space,
  Table,
  Tag,
  Typography,
  message,
} from 'antd';
import { DeleteOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import * as exercisesApi from '../../api/exercises';
import * as equipmentsApi from '../../api/equipments';
import { createTableChangeHandler } from '../../utils/tablePagination';
import ExerciseForm from './ExerciseForm';
import logoTrongCon from '../../assets/img/logo-trongcon.png';

const { Title, Link } = Typography;
const DEFAULT_IMAGE = logoTrongCon;

const DIFFICULTY_COLORS = { novice: 'green', intermediate: 'orange', advanced: 'red' };

function dateFmt(v) {
  return v ? dayjs(v).format('DD/MM/YYYY HH:mm') : '—';
}

function cap(v) {
  if (!v) return '—';
  return v.charAt(0).toUpperCase() + v.slice(1);
}

export default function Exercises() {
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [q, setQ] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [force, setForce] = useState('');
  const [mechanic, setMechanic] = useState('');
  const [status, setStatus] = useState('');
  const [equipmentId, setEquipmentId] = useState('');
  const [equipments, setEquipments] = useState([]);
  const [orderBy, setOrderBy] = useState('id');
  const [orderDir, setOrderDir] = useState('DESC');
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await equipmentsApi.listEquipments({ page: 1, limit: 200, order_by: 'name', order_dir: 'ASC' });
        setEquipments(res.data || []);
      } catch {
        setEquipments([]);
      }
    })();
  }, []);

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const res = await exercisesApi.listExercises({
        page,
        limit,
        q,
        difficulty,
        force,
        mechanic,
        status,
        equipment_id: equipmentId || undefined,
        order_by: orderBy,
        order_dir: orderDir,
      });
      setRows(res.data || []);
      setTotal(Number(res.total) || 0);
    } catch (e) {
      message.error(e?.message || 'Failed to load exercises');
      setRows([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [page, limit, q, difficulty, force, mechanic, status, equipmentId, orderBy, orderDir]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  const openCreate = () => {
    setEditingRecord(null);
    setFormOpen(true);
  };

  const openEdit = async (record) => {
    try {
      const detail = await exercisesApi.getExercise(record.id);
      setEditingRecord(detail);
      setFormOpen(true);
    } catch (e) {
      message.error(e?.message || 'Failed to load detail');
    }
  };

  const onDeleteSelected = () => {
    const ids = selectedRowKeys;
    Modal.confirm({
      title: 'Delete selected exercises?',
      content: `Selected: ${ids.length}`,
      okText: 'Delete',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk: async () => {
        try {
          await Promise.all(ids.map((id) => exercisesApi.deleteExercise(id)));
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
      title: 'Thumb',
      dataIndex: 'thumbnail',
      width: 72,
      render: (_, record) => {
        if (record.thumbnail) {
          return <Image src={record.thumbnail} alt="" width={48} height={48} style={{ objectFit: 'cover' }} />;
        }
        if (record.demo_video_1) {
          return (
            <video
              src={record.demo_video_1}
              width={48}
              height={48}
              muted
              playsInline
              style={{ objectFit: 'cover', borderRadius: 4 }}
            />
          );
        }
        return <Image src={DEFAULT_IMAGE} alt="" width={48} height={48} style={{ objectFit: 'cover' }} />;
      },
    },
    {
      title: 'Name',
      dataIndex: 'name',
      ellipsis: true,
      render: (text, record) => (
        <Link
          href="#"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            openEdit(record);
          }}
        >
          {text}
        </Link>
      ),
    },
    {
      title: 'Difficulty',
      dataIndex: 'difficulty',
      width: 110,
      render: (v) => <Tag color={DIFFICULTY_COLORS[v] || 'default'}>{cap(v)}</Tag>,
    },
    { title: 'Force', dataIndex: 'force', width: 80, render: cap },
    { title: 'Mechanic', dataIndex: 'mechanic', width: 100, render: cap },
    { title: 'Equipment', dataIndex: 'equipment_name', width: 140, ellipsis: true, render: (v) => v || '—' },
    {
      title: 'Status',
      dataIndex: 'status',
      width: 90,
      render: (v) => <Tag color={v === 'active' ? 'green' : 'default'}>{cap(v)}</Tag>,
    },
    {
      title: 'Views',
      dataIndex: 'views',
      width: 90,
      sorter: true,
      sortDirections: ['descend', 'ascend', 'descend'],
      sortOrder: orderBy === 'views' ? (orderDir === 'ASC' ? 'ascend' : 'descend') : null,
      render: (v) => Number(v || 0).toLocaleString(),
    },
    { title: 'Updated', dataIndex: 'updated_at', width: 140, render: dateFmt },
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
            Exercises
          </Title>
          <Space wrap>
            <Input.Search
              placeholder="Search name..."
              allowClear
              style={{ width: 200 }}
              onSearch={(value) => {
                setPage(1);
                setQ(value.trim());
              }}
            />
            <Select
              allowClear
              placeholder="Difficulty"
              style={{ width: 130 }}
              value={difficulty || undefined}
              onChange={(v) => {
                setPage(1);
                setDifficulty(v || '');
              }}
              options={[
                { value: 'novice', label: 'Novice' },
                { value: 'intermediate', label: 'Intermediate' },
                { value: 'advanced', label: 'Advanced' },
              ]}
            />
            <Select
              allowClear
              placeholder="Force"
              style={{ width: 100 }}
              value={force || undefined}
              onChange={(v) => {
                setPage(1);
                setForce(v || '');
              }}
              options={[
                { value: 'pull', label: 'Pull' },
                { value: 'push', label: 'Push' },
                { value: 'static', label: 'Static' },
              ]}
            />
            <Select
              allowClear
              placeholder="Mechanic"
              style={{ width: 120 }}
              value={mechanic || undefined}
              onChange={(v) => {
                setPage(1);
                setMechanic(v || '');
              }}
              options={[
                { value: 'compound', label: 'Compound' },
                { value: 'isolation', label: 'Isolation' },
              ]}
            />
            <Select
              allowClear
              showSearch
              optionFilterProp="label"
              placeholder="Equipment"
              style={{ width: 160 }}
              value={equipmentId || undefined}
              onChange={(v) => {
                setPage(1);
                setEquipmentId(v || '');
              }}
              options={equipments.map((e) => ({ value: e.id, label: e.name }))}
            />
            <Select
              style={{ width: 110 }}
              value={status}
              onChange={(v) => {
                setPage(1);
                setStatus(v);
              }}
              options={[
                { value: '', label: 'All status' },
                { value: 'active', label: 'Active' },
                { value: 'inactive', label: 'Inactive' },
              ]}
            />
            <Button icon={<ReloadOutlined />} onClick={fetchList}>
              Refresh
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
              New exercise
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
          scroll={{ x: 1200 }}
          rowSelection={{
            selectedRowKeys,
            onChange: (keys) => setSelectedRowKeys(keys),
          }}
          onChange={createTableChangeHandler({
            setPage,
            setLimit,
            setOrderBy,
            setOrderDir,
            allowedSortFields: ['id', 'views'],
            simpleSort: true,
          })}
          pagination={{
            current: page,
            pageSize: limit,
            total,
            showSizeChanger: true,
            pageSizeOptions: ['10', '20', '50', '100'],
          }}
        />
      </Space>

      <ExerciseForm
        open={formOpen}
        record={editingRecord}
        onClose={() => {
          setFormOpen(false);
          setEditingRecord(null);
        }}
        onSaved={fetchList}
      />
    </Card>
  );
}
