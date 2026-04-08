import React, { useCallback, useEffect, useState } from 'react';
import { Button, Card, Image, Modal, Space, Table, Typography, message } from 'antd';
import { DeleteOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import * as equipmentsApi from '../../api/equipments';
import EquipmentForm from './EquipmentForm';
import logoTrongCon from '../../assets/img/logo-trongcon.png';

const { Title, Link } = Typography;
const DEFAULT_IMAGE = logoTrongCon;

function dateFmt(v) {
  return v ? dayjs(v).format('DD/MM/YYYY HH:mm') : '—';
}

export default function Equipments() {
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

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const res = await equipmentsApi.listEquipments({ page, limit, order_by: orderBy, order_dir: orderDir });
      setRows(res.data || []);
      setTotal(Number(res.total) || 0);
    } catch (e) {
      message.error(e?.message || 'Failed to load equipments');
      setRows([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [page, limit, orderBy, orderDir]);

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
      title: 'Delete selected equipments?',
      content: `Selected: ${ids.length}`,
      okText: 'Delete',
      okType: 'danger',
      cancelText: 'Cancel',
      onOk: async () => {
        try {
          await Promise.all(ids.map((id) => equipmentsApi.deleteEquipment(id)));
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
      title: 'Icon',
      dataIndex: 'icon',
      width: 72,
      render: (url) => {
        const src = url || DEFAULT_IMAGE;
        return <Image src={src} alt="" width={48} height={48} style={{ objectFit: 'cover' }} />;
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
            Equipments
          </Title>
          <Space>
            <Button icon={<ReloadOutlined />} onClick={fetchList}>
              Refresh
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
              New equipment
            </Button>
            <Button
              danger
              icon={<DeleteOutlined />}
              disabled={selectedRowKeys.length === 0}
              onClick={onDeleteSelected}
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
          scroll={{ x: 800 }}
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

      <EquipmentForm open={formOpen} record={editingRecord} onClose={closeForm} onSaved={fetchList} />
    </Card>
  );
}
