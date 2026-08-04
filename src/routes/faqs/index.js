import React, { useCallback, useEffect, useState } from 'react';
import { Button, Card, Form, Input, InputNumber, Modal, Space, Switch, Table, Tag, Typography, message } from 'antd';
import { DeleteOutlined, EditOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import * as faqsApi from '../../api/faqs';

const { Title, Text } = Typography;

export default function Faqs() {
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const res = await faqsApi.listFaqs({ page, limit });
      setRows(res.data || []);
      setTotal(Number(res.total) || 0);
    } catch (e) {
      message.error(e?.message || 'Không tải được FAQ');
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [page, limit]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  const openForm = (record) => {
    setEditing(record);
    form.setFieldsValue(
      record
        ? {
            question: record.question,
            answer: record.answer,
            sort_order: record.sort_order || 0,
            is_active: record.is_active !== false,
          }
        : { sort_order: 0, is_active: true },
    );
    setFormOpen(true);
  };

  const onSave = async () => {
    try {
      const values = await form.validateFields();
      setSaving(true);
      if (editing?.id) {
        await faqsApi.updateFaq(editing.id, values);
        message.success('Đã lưu FAQ');
      } else {
        await faqsApi.createFaq(values);
        message.success('Đã tạo FAQ');
      }
      setFormOpen(false);
      fetchList();
    } catch (e) {
      if (e?.errorFields) return;
      message.error(e?.message || 'Lưu thất bại');
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 70 },
    { title: 'Câu hỏi', dataIndex: 'question', ellipsis: true },
    {
      title: 'Trả lời',
      dataIndex: 'answer',
      ellipsis: true,
      render: (v) => <Text type="secondary">{v}</Text>,
    },
    { title: 'Thứ tự', dataIndex: 'sort_order', width: 80 },
    {
      title: 'Hiện',
      dataIndex: 'is_active',
      width: 90,
      render: (v) => (v ? <Tag color="green">Có</Tag> : <Tag>Ẩn</Tag>),
    },
    {
      title: '',
      key: 'actions',
      width: 120,
      render: (_, record) => (
        <Space>
          <Button size="small" icon={<EditOutlined />} onClick={() => openForm(record)} />
          <Button
            size="small"
            danger
            icon={<DeleteOutlined />}
            onClick={() => {
              if (!window.confirm('Xóa FAQ này?')) return;
              faqsApi
                .deleteFaq(record.id)
                .then(() => {
                  message.success('Đã xóa');
                  fetchList();
                })
                .catch((e) => message.error(e?.message || 'Xóa thất bại'));
            }}
          />
        </Space>
      ),
    },
  ];

  return (
    <Card>
      <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 16 }} wrap>
        <Title level={4} style={{ margin: 0 }}>
          FAQ
        </Title>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={fetchList} />
          <Button type="primary" icon={<PlusOutlined />} onClick={() => openForm(null)}>
            Thêm FAQ
          </Button>
        </Space>
      </Space>
      <Table
        rowKey="id"
        loading={loading}
        columns={columns}
        dataSource={rows}
        pagination={{
          current: page,
          pageSize: limit,
          total,
          onChange: (p, ps) => {
            setPage(p);
            setLimit(ps);
          },
        }}
      />
      <Modal
        title={editing ? 'Sửa FAQ' : 'Thêm FAQ'}
        open={formOpen}
        onCancel={() => setFormOpen(false)}
        onOk={onSave}
        confirmLoading={saving}
        destroyOnClose
        width={640}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="question" label="Câu hỏi" rules={[{ required: true, message: 'Bắt buộc' }]}>
            <Input.TextArea rows={2} />
          </Form.Item>
          <Form.Item name="answer" label="Trả lời" rules={[{ required: true, message: 'Bắt buộc' }]}>
            <Input.TextArea rows={5} />
          </Form.Item>
          <Space>
            <Form.Item name="sort_order" label="Thứ tự">
              <InputNumber style={{ width: 100 }} />
            </Form.Item>
            <Form.Item name="is_active" label="Đang hiện" valuePropName="checked">
              <Switch />
            </Form.Item>
          </Space>
        </Form>
      </Modal>
    </Card>
  );
}
