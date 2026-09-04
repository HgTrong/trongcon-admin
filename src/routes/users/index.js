import React, { useCallback, useEffect, useState } from 'react';
import { Button, Card, Input, Modal, Space, Table, Typography, message } from 'antd';
import { DeleteOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import * as usersApi from '../../api/users';
import { createTableChangeHandler } from '../../utils/tablePagination';
import UsersForm from './UsersForm';

const { Title, Link } = Typography;

function formatGenderShort(v) {
  switch (v) {
    case 'male':
      return 'M';
    case 'female':
      return 'F';
    case 'other':
      return 'O';
    case 'prefer_not_to_say':
      return '—';
    default:
      return '—';
  }
}

function formatAccountShort(v) {
  if (v === 'premium') return 'Premium';
  if (v === 'free') return 'Free';
  return v || '—';
}

function displayNameCell(record) {
  const parts = [record.first_name, record.last_name].filter(Boolean).join(' ').trim();
  return record.name || parts || '—';
}

export default function Users() {
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [formOpen, setFormOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [orderBy, setOrderBy] = useState('id');
  const [orderDir, setOrderDir] = useState('DESC');
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const res = await usersApi.listUsers({ page, limit, order_by: orderBy, order_dir: orderDir, q: search });
      setRows(res.data || []);
      setTotal(res.total ?? 0);
    } catch (e) {
      message.error(e?.message || 'Không tải được users');
      setRows([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [page, limit, orderBy, orderDir, search]);

  const onSearch = (value) => {
    setPage(1);
    setSearch(value.trim());
  };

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
      title: 'Xóa các user đã chọn?',
      content: `Đã chọn: ${ids.length}`,
      okText: 'Xóa',
      okType: 'danger',
      cancelText: 'Hủy',
      onOk: async () => {
        try {
          await Promise.all(ids.map((id) => usersApi.deleteUser(id)));
          message.success('Đã xóa');
          setSelectedRowKeys([]);
          fetchList();
        } catch (e) {
          message.error(e?.message || 'Xóa thất bại');
        }
      },
    });
  };

  const dateFmt = (v) => (v ? dayjs(v).format('DD/MM/YY HH:mm') : '—');

  const columns = [
    {
      title: 'Email',
      dataIndex: 'email',
      ellipsis: true,
      width: 168,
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
      title: 'Tên',
      key: 'display_name',
      ellipsis: true,
      width: 112,
      render: (_, record) => displayNameCell(record),
    },
    {
      title: 'Gen.',
      dataIndex: 'gender',
      width: 44,
      align: 'center',
      render: (v) => formatGenderShort(v),
    },
    { title: 'Lang', dataIndex: 'language', width: 44, align: 'center' },
    {
      title: 'Member',
      dataIndex: 'member_since',
      width: 108,
      render: (v) => dateFmt(v),
    },
    {
      title: 'Login',
      dataIndex: 'last_login',
      width: 108,
      render: (v) => dateFmt(v),
    },
    {
      title: 'Loại',
      dataIndex: 'account_type',
      width: 72,
      render: (v) => formatAccountShort(v),
    },
    {
      title: 'Roles',
      dataIndex: 'roles',
      width: 72,
      ellipsis: true,
      render: (roles) => (Array.isArray(roles) ? roles.join(',') : '—'),
    },
    {
      title: 'ID',
      dataIndex: 'id',
      width: 48,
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
            Người dùng
          </Title>
          <Space>
            <Button icon={<ReloadOutlined />} onClick={fetchList}>
              Làm mới
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
              Thêm user
            </Button>
            <Button
              danger
              icon={<DeleteOutlined />}
              disabled={selectedRowKeys.length === 0}
              onClick={onDeleteSelected}
            >
              Xóa
            </Button>
          </Space>
        </Space>

        <Input.Search
          allowClear
          placeholder="Tìm theo email hoặc tên…"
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
          rowSelection={{
            selectedRowKeys,
            onChange: (keys) => setSelectedRowKeys(keys),
          }}
          onChange={createTableChangeHandler({ setPage, setLimit, setOrderBy, setOrderDir })}
          pagination={{
            current: page,
            pageSize: limit,
            total,
            showSizeChanger: true,
            pageSizeOptions: ['10', '20', '50'],
          }}
        />
      </Space>

      <UsersForm
        open={formOpen}
        record={editingRecord}
        onClose={closeForm}
        onSaved={fetchList}
      />
    </Card>
  );
}
