import React, { useCallback, useEffect, useState } from 'react';
import { Button, Card, Image, Modal, Space, Table, Tag, Typography, message } from 'antd';
import { DeleteOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import * as gymApi from '../../api/gym';
import { createTableChangeHandler } from '../../utils/tablePagination';
import BranchForm from './BranchForm';

const { Title, Link, Text } = Typography;

function dateFmt(v) {
  return v ? dayjs(v).format('DD/MM/YYYY HH:mm') : '—';
}

export default function Branches() {
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [formOpen, setFormOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [orderBy, setOrderBy] = useState('sort_order');
  const [orderDir, setOrderDir] = useState('ASC');

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const res = await gymApi.listBranches({ page, limit, order_by: orderBy, order_dir: orderDir });
      setRows(res.data || []);
      setTotal(Number(res.total) || 0);
    } catch (e) {
      message.error(e?.message || 'Không tải được chi nhánh');
      setRows([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [page, limit, orderBy, orderDir]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  const columns = [
    {
      title: 'Ảnh',
      dataIndex: 'image_url',
      width: 72,
      render: (url, r) => {
        const src = url || r.gallery?.[0];
        return src ? (
          <Image src={src} alt="" width={48} height={36} style={{ objectFit: 'cover', borderRadius: 4 }} preview={false} />
        ) : (
          <span style={{ color: 'rgba(255,255,255,0.25)', fontSize: 12 }}>—</span>
        );
      },
    },
    {
      title: 'Gallery',
      key: 'gallery',
      width: 90,
      render: (_, r) => {
        const n = Array.isArray(r.gallery) ? r.gallery.length : r.image_url ? 1 : 0;
        return n ? <Tag color="blue">{n} ảnh</Tag> : <Text type="secondary">0</Text>;
      },
    },
    {
      title: 'Tên',
      dataIndex: 'name',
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
    { title: 'Thành phố', dataIndex: 'city', width: 120 },
    { title: 'Địa chỉ', dataIndex: 'address', ellipsis: true },
    { title: 'Điện thoại', dataIndex: 'phone', width: 120 },
    {
      title: 'Đang mở',
      dataIndex: 'is_active',
      width: 90,
      render: (v) => (v ? <Tag color="green">Có</Tag> : <Tag>Không</Tag>),
    },
    { title: 'Cập nhật', dataIndex: 'updated_at', width: 140, render: dateFmt },
    { title: 'ID', dataIndex: 'id', width: 56 },
  ];

  return (
    <Card>
      <Space direction="vertical" size="middle" style={{ width: '100%' }}>
        <Space style={{ width: '100%', justifyContent: 'space-between' }} wrap>
          <Title level={4} style={{ margin: 0 }}>
            Chi nhánh
          </Title>
          <Space>
            <Button icon={<ReloadOutlined />} onClick={fetchList}>
              Tải lại
            </Button>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => {
                setEditingRecord(null);
                setFormOpen(true);
              }}
            >
              Thêm chi nhánh
            </Button>
            <Button
              danger
              icon={<DeleteOutlined />}
              disabled={selectedRowKeys.length === 0}
              onClick={() => {
                Modal.confirm({
                  title: 'Xóa các chi nhánh đã chọn?',
                  okText: 'Xóa',
                  cancelText: 'Hủy',
                  okType: 'danger',
                  onOk: async () => {
                    await Promise.all(selectedRowKeys.map((id) => gymApi.deleteBranch(id)));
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
      <BranchForm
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
