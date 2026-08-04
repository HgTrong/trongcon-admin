import React, { useCallback, useEffect, useState } from 'react';
import {
  Button,
  Card,
  DatePicker,
  Form,
  Input,
  InputNumber,
  Modal,
  Select,
  Space,
  Switch,
  Table,
  Tag,
  Typography,
  message,
} from 'antd';
import { DeleteOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import * as gymCommerceApi from '../../api/gymCommerce';
import * as gymApi from '../../api/gym';

const { Title, Text } = Typography;

export default function GroupClasses() {
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [branches, setBranches] = useState([]);
  const [classOpen, setClassOpen] = useState(false);
  const [sessionOpen, setSessionOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [classForm] = Form.useForm();
  const [sessionForm] = Form.useForm();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [c, s] = await Promise.all([
        gymCommerceApi.listGroupClasses({ limit: 100 }),
        gymCommerceApi.listClassSessions({ limit: 100 }),
      ]);
      setRows(c.data || []);
      setSessions(s.data || []);
    } catch (e) {
      message.error(e?.message || 'Không tải được classes');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    gymApi
      .listBranches({ page: 1, limit: 100 })
      .then((r) => setBranches(r.data || []))
      .catch(() => {});
  }, [load]);

  const saveClass = async () => {
    try {
      const values = await classForm.validateFields();
      setSaving(true);
      await gymCommerceApi.createGroupClass(values);
      message.success('Class created');
      setClassOpen(false);
      classForm.resetFields();
      load();
    } catch (e) {
      if (e?.errorFields) return;
      message.error(e?.message || 'Lưu thất bại');
    } finally {
      setSaving(false);
    }
  };

  const saveSession = async () => {
    try {
      const values = await sessionForm.validateFields();
      setSaving(true);
      const starts = values.starts_at;
      const duration = Number(values.duration_min || 60);
      await gymCommerceApi.createClassSession({
        group_class_id: values.group_class_id,
        starts_at: starts.toISOString(),
        ends_at: starts.add(duration, 'minute').toISOString(),
        capacity: values.capacity,
      });
      message.success('Session scheduled');
      setSessionOpen(false);
      sessionForm.resetFields();
      load();
    } catch (e) {
      if (e?.errorFields) return;
      message.error(e?.message || 'Lưu thất bại');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <Card>
        <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 16 }} wrap>
          <div>
            <Title level={4} style={{ margin: 0 }}>
              Lớp nhóm
            </Title>
            <Text type="secondary">Yoga, Zumba, HIIT… — included with gym membership.</Text>
          </div>
          <Space>
            <Button icon={<ReloadOutlined />} onClick={load} />
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => {
                classForm.setFieldsValue({ duration_min: 60, capacity: 20, is_active: true, category: 'yoga' });
                setClassOpen(true);
              }}
            >
              Thêm lớp
            </Button>
          </Space>
        </Space>
        <Table
          rowKey="id"
          loading={loading}
          dataSource={rows}
          pagination={false}
          columns={[
            { title: 'ID', dataIndex: 'id', width: 70 },
            { title: 'Tên', dataIndex: 'name' },
            { title: 'Danh mục', dataIndex: 'category', width: 110 },
            {
              title: 'Chi nhánh',
              key: 'branch',
              render: (_, r) => r.branch_name || r.branch?.name || `#${r.branch_id}`,
            },
            { title: 'Min', dataIndex: 'duration_min', width: 70 },
            { title: 'Cap', dataIndex: 'capacity', width: 70 },
            {
              title: 'Đang mở',
              dataIndex: 'is_active',
              width: 90,
              render: (v) => (v ? <Tag color="green">Có</Tag> : <Tag>Không</Tag>),
            },
            {
              title: '',
              width: 80,
              render: (_, r) => (
                <Button
                  size="small"
                  danger
                  icon={<DeleteOutlined />}
                  onClick={() => {
                    if (!window.confirm('Delete class?')) return;
                    gymCommerceApi
                      .deleteGroupClass(r.id)
                      .then(() => {
                        message.success('Đã xóa');
                        load();
                      })
                      .catch((e) => message.error(e?.message || 'Xóa thất bại'));
                  }}
                />
              ),
            },
          ]}
        />
      </Card>

      <Card>
        <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 16 }} wrap>
          <Title level={4} style={{ margin: 0 }}>
            Buổi sắp tới
          </Title>
          <Button
            icon={<PlusOutlined />}
            onClick={() => {
              sessionForm.setFieldsValue({ capacity: 20, duration_min: 60 });
              setSessionOpen(true);
            }}
          >
            Lên lịch buổi
          </Button>
        </Space>
        <Table
          rowKey="id"
          loading={loading}
          dataSource={sessions}
          pagination={{ pageSize: 10 }}
          columns={[
            { title: 'ID', dataIndex: 'id', width: 70 },
            {
              title: 'Class',
              key: 'class',
              render: (_, r) => r.class_name || r.group_class?.name || `#${r.group_class_id}`,
            },
            {
              title: 'Starts',
              dataIndex: 'starts_at',
              render: (v) => (v ? dayjs(v).format('DD/MM/YYYY HH:mm') : '—'),
            },
            {
              title: 'Booked',
              key: 'booked',
              width: 100,
              render: (_, r) => `${r.booked_count || 0}/${r.capacity || 0}`,
            },
            {
              title: '',
              width: 80,
              render: (_, r) => (
                <Button
                  size="small"
                  danger
                  icon={<DeleteOutlined />}
                  onClick={() => {
                    if (!window.confirm('Delete session?')) return;
                    gymCommerceApi
                      .deleteClassSession(r.id)
                      .then(() => {
                        message.success('Đã xóa');
                        load();
                      })
                      .catch((e) => message.error(e?.message || 'Xóa thất bại'));
                  }}
                />
              ),
            },
          ]}
        />
      </Card>

      <Modal title="New group class" open={classOpen} onCancel={() => setClassOpen(false)} onOk={saveClass} confirmLoading={saving}>
        <Form form={classForm} layout="vertical">
          <Form.Item name="name" label="Name" rules={[{ required: true }]}>
            <Input placeholder="Morning Yoga" />
          </Form.Item>
          <Form.Item name="category" label="Category" rules={[{ required: true }]}>
            <Select
              options={[
                { value: 'yoga', label: 'Yoga' },
                { value: 'zumba', label: 'Zumba' },
                { value: 'hiit', label: 'HIIT' },
                { value: 'spin', label: 'Spin' },
                { value: 'other', label: 'Other' },
              ]}
            />
          </Form.Item>
          <Form.Item name="branch_id" label="Branch" rules={[{ required: true }]}>
            <Select options={branches.map((b) => ({ value: b.id, label: b.name }))} />
          </Form.Item>
          <Form.Item name="description" label="Description">
            <Input.TextArea rows={2} />
          </Form.Item>
          <Space>
            <Form.Item name="duration_min" label="Minutes">
              <InputNumber min={15} />
            </Form.Item>
            <Form.Item name="capacity" label="Capacity">
              <InputNumber min={1} />
            </Form.Item>
            <Form.Item name="is_active" label="Active" valuePropName="checked">
              <Switch />
            </Form.Item>
          </Space>
        </Form>
      </Modal>

      <Modal title="Lên lịch buổi" open={sessionOpen} onCancel={() => setSessionOpen(false)} onOk={saveSession} confirmLoading={saving}>
        <Form form={sessionForm} layout="vertical">
          <Form.Item name="group_class_id" label="Class" rules={[{ required: true }]}>
            <Select options={rows.map((c) => ({ value: c.id, label: `${c.name} (#${c.id})` }))} />
          </Form.Item>
          <Form.Item name="starts_at" label="Starts at" rules={[{ required: true }]}>
            <DatePicker showTime style={{ width: '100%' }} />
          </Form.Item>
          <Space>
            <Form.Item name="duration_min" label="Duration (min)">
              <InputNumber min={15} />
            </Form.Item>
            <Form.Item name="capacity" label="Capacity">
              <InputNumber min={1} />
            </Form.Item>
          </Space>
        </Form>
      </Modal>
    </div>
  );
}
