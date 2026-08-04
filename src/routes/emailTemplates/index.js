import React, { useCallback, useEffect, useState } from 'react';
import { Button, Card, Input, Modal, Space, Table, Tag, Typography, message } from 'antd';
import { DeleteOutlined, MailOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import * as emailTemplatesApi from '../../api/emailTemplates';
import { createTableChangeHandler } from '../../utils/tablePagination';
import EmailTemplateForm from './EmailTemplateForm';

const { Title, Link, Text } = Typography;

function dateFmt(v) {
  return v ? dayjs(v).format('DD/MM/YYYY HH:mm') : '—';
}

export default function EmailTemplates() {
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [q, setQ] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [orderBy, setOrderBy] = useState('id');
  const [orderDir, setOrderDir] = useState('DESC');
  const [testOpen, setTestOpen] = useState(false);
  const [testTo, setTestTo] = useState('');
  const [testRecord, setTestRecord] = useState(null);
  const [testLoading, setTestLoading] = useState(false);

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const res = await emailTemplatesApi.listEmailTemplates({
        page,
        limit,
        q,
        order_by: orderBy,
        order_dir: orderDir,
      });
      setRows(res.data || []);
      setTotal(Number(res.total) || 0);
    } catch (e) {
      message.error(e?.message || 'Không tải được templates');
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

  const openTest = (record) => {
    setTestRecord(record);
    setTestTo('');
    setTestOpen(true);
  };

  const onTestSend = async () => {
    if (!testRecord?.id || !testTo.trim()) {
      message.error('Enter a recipient email');
      return;
    }
    setTestLoading(true);
    try {
      await emailTemplatesApi.testSendEmailTemplate(testRecord.id, { to: testTo.trim() });
      message.success('Test email sent');
      setTestOpen(false);
    } catch (e) {
      message.error(e?.message || 'Send failed');
    } finally {
      setTestLoading(false);
    }
  };

  const onDeleteSelected = () => {
    const ids = selectedRowKeys;
    Modal.confirm({
      title: 'Delete selected templates?',
      content: `Selected: ${ids.length}`,
      okText: 'Xóa',
      okType: 'danger',
      onOk: async () => {
        try {
          await Promise.all(ids.map((id) => emailTemplatesApi.deleteEmailTemplate(id)));
          message.success('Đã xóa');
          setSelectedRowKeys([]);
          fetchList();
        } catch (e) {
          message.error(e?.message || 'Xóa thất bại');
        }
      },
    });
  };

  const columns = [
    {
      title: 'Tên',
      dataIndex: 'name',
      sorter: true,
      ellipsis: true,
      render: (text, record) => (
        <Link
          href="#"
          onClick={(e) => {
            e.preventDefault();
            openEdit(record);
          }}
        >
          {text}
        </Link>
      ),
    },
    {
      title: 'Key',
      dataIndex: 'key',
      sorter: true,
      width: 200,
      render: (v) => <Text code>{v}</Text>,
    },
    {
      title: 'Tiêu đề mail',
      dataIndex: 'subject',
      ellipsis: true,
    },
    {
      title: 'Đang mở',
      dataIndex: 'is_active',
      width: 90,
      render: (v) => (v ? <Tag color="success">ON</Tag> : <Tag>OFF</Tag>),
    },
    {
      title: 'Cập nhật',
      dataIndex: 'updated_at',
      width: 150,
      render: dateFmt,
    },
    {
      title: '',
      key: 'actions',
      width: 110,
      render: (_, record) => (
        <Button size="small" icon={<MailOutlined />} onClick={() => openTest(record)}>
          Test
        </Button>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, marginBottom: 16 }}>
        <div>
          <Title level={4} style={{ margin: 0 }}>
            Mẫu email
          </Title>
          <Text type="secondary">
            SES SMTP templates. Use key later for events. Variables: {'{{.UserName}}'}, {'{{.Email}}'}, …
          </Text>
        </div>
        <Space wrap>
          <Button icon={<ReloadOutlined />} onClick={fetchList}>
            Refresh
          </Button>
          <Button danger disabled={!selectedRowKeys.length} icon={<DeleteOutlined />} onClick={onDeleteSelected}>
            Delete
          </Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
            Thêm mẫu
          </Button>
        </Space>
      </div>

      <Card size="small" style={{ marginBottom: 12 }}>
        <Input.Search
          allowClear
          placeholder="Search name / key / subject"
          onSearch={(value) => {
            setPage(1);
            setQ(value || '');
          }}
          style={{ maxWidth: 360 }}
        />
      </Card>

      <Card size="small">
        <Table
          rowKey="id"
          loading={loading}
          columns={columns}
          dataSource={rows}
          rowSelection={{
            selectedRowKeys,
            onChange: setSelectedRowKeys,
          }}
          pagination={{
            current: page,
            pageSize: limit,
            total,
            showSizeChanger: true,
          }}
          onChange={createTableChangeHandler({
            setPage,
            setLimit,
            setOrderBy,
            setOrderDir,
            sortField: 'id',
            allowedSortFields: ['id', 'name', 'key', 'created_at', 'updated_at'],
          })}
        />
      </Card>

      <EmailTemplateForm
        open={formOpen}
        record={editingRecord}
        onClose={() => {
          setFormOpen(false);
          setEditingRecord(null);
        }}
        onSaved={fetchList}
      />

      <Modal
        title={testRecord ? `Test send: ${testRecord.key}` : 'Test send'}
        open={testOpen}
        onCancel={() => setTestOpen(false)}
        onOk={onTestSend}
        confirmLoading={testLoading}
        okText="Send"
      >
        <Text type="secondary" style={{ display: 'block', marginBottom: 8 }}>
          Sends via SES SMTP using current template (sample UserName).
        </Text>
        <Input
          type="email"
          placeholder="you@example.com"
          value={testTo}
          onChange={(e) => setTestTo(e.target.value)}
        />
      </Modal>
    </div>
  );
}
