import React, { useCallback, useEffect, useState } from 'react';
import { Button, Card, Modal, Space, Table, Tag, Typography, message } from 'antd';
import { DeleteOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import * as gymApi from '../../api/gym';
import { createTableChangeHandler } from '../../utils/tablePagination';
import TrainerForm from './TrainerForm';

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

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const res = await gymApi.listTrainers({ page, limit, order_by: orderBy, order_dir: orderDir });
      setRows(res.data || []);
      setTotal(Number(res.total) || 0);
    } catch (e) {
      message.error(e?.message || 'Failed to load trainers');
      setRows([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [page, limit, orderBy, orderDir]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  useEffect(() => {
    gymApi
      .listBranches({ page: 1, limit: 100 })
      .then((res) => setBranches(res.data || []))
      .catch(() => setBranches([]));
  }, []);

  const columns = [
    {
      title: 'Name',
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
    { title: 'Title', dataIndex: 'title', ellipsis: true },
    { title: 'Branch', dataIndex: 'branch_name', width: 140, render: (v) => v || '—' },
    { title: 'Email', dataIndex: 'email', ellipsis: true },
    {
      title: 'Public',
      dataIndex: 'is_public',
      width: 80,
      render: (v) => (v ? <Tag color="green">Yes</Tag> : <Tag>No</Tag>),
    },
    { title: 'Updated', dataIndex: 'updated_at', width: 140, render: dateFmt },
    { title: 'ID', dataIndex: 'id', width: 56 },
  ];

  return (
    <Card>
      <Space direction="vertical" size="middle" style={{ width: '100%' }}>
        <Space style={{ width: '100%', justifyContent: 'space-between' }} wrap>
          <Title level={4} style={{ margin: 0 }}>
            Trainers (PT)
          </Title>
          <Space>
            <Button icon={<ReloadOutlined />} onClick={fetchList}>
              Refresh
            </Button>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => {
                setEditingRecord(null);
                setFormOpen(true);
              }}
            >
              New trainer
            </Button>
            <Button
              danger
              icon={<DeleteOutlined />}
              disabled={selectedRowKeys.length === 0}
              onClick={() => {
                Modal.confirm({
                  title: 'Delete selected trainer profiles?',
                  okType: 'danger',
                  onOk: async () => {
                    await Promise.all(selectedRowKeys.map((id) => gymApi.deleteTrainer(id)));
                    message.success('Deleted');
                    setSelectedRowKeys([]);
                    fetchList();
                  },
                });
              }}
            >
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
          rowSelection={{ selectedRowKeys, onChange: setSelectedRowKeys }}
          onChange={createTableChangeHandler({ setPage, setLimit, setOrderBy, setOrderDir })}
          pagination={{ current: page, pageSize: limit, total, showSizeChanger: true }}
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
    </Card>
  );
}
