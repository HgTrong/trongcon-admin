import React, { useCallback, useEffect, useState } from 'react';
import { Button, Card, Input, Modal, Space, Table, Typography, message } from 'antd';
import { DeleteOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import * as foodsApi from '../../api/foods';
import FoodForm from './FoodForm';

const { Title, Link } = Typography;

function dateFmt(v) {
  return v ? dayjs(v).format('DD/MM/YYYY HH:mm') : '—';
}

function num(v) {
  return Number(v || 0).toFixed(1);
}

export default function Foods() {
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
  const [q, setQ] = useState('');

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const res = await foodsApi.listFoods({ page, limit, q, order_by: orderBy, order_dir: orderDir });
      setRows(res.data || []);
      setTotal(Number(res.total) || 0);
    } catch (e) {
      message.error(e?.message || 'Failed to load foods');
      setRows([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [page, limit, q, orderBy, orderDir]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  const openCreate = () => {
    setEditingRecord(null);
    setFormOpen(true);
  };

  const openEdit = (record) => {
    setEditingRecord(record);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingRecord(null);
  };

  const onDeleteSelected = () => {
    const ids = selectedRowKeys;
    Modal.confirm({
      title: 'Delete selected foods?',
      content: `Selected: ${ids.length}`,
      okText: 'Delete',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk: async () => {
        try {
          await Promise.all(ids.map((id) => foodsApi.deleteFood(id)));
          message.success('Deleted');
          setSelectedRowKeys([]);
          fetchList();
        } catch (e) {
          message.error(e?.message || 'Delete failed');
        }
      },
    });
  };

  const columns = [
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
    { title: 'Protein', dataIndex: 'protein', width: 90, render: (v) => num(v) },
    { title: 'Carb', dataIndex: 'carb', width: 90, render: (v) => num(v) },
    { title: 'Fat', dataIndex: 'fat', width: 90, render: (v) => num(v) },
    { title: 'Kcal', dataIndex: 'calories', width: 90, render: (v) => num(v) },
    { title: 'Serving(g)', dataIndex: 'serving_size_g', width: 110, render: (v) => num(v) },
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
            Foods
          </Title>
          <Space>
            <Input.Search
              placeholder="Search title..."
              allowClear
              style={{ width: 220 }}
              onSearch={(value) => {
                setPage(1);
                setQ(value.trim());
              }}
            />
            <Button icon={<ReloadOutlined />} onClick={fetchList}>
              Refresh
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
              New food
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
          scroll={{ x: 980 }}
          rowSelection={{
            selectedRowKeys,
            onChange: (keys) => setSelectedRowKeys(keys),
          }}
          onChange={(pagination, _filters, sorter) => {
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

      <FoodForm open={formOpen} record={editingRecord} onClose={closeForm} onSaved={fetchList} />
    </Card>
  );
}
