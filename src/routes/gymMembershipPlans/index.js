import React, { useCallback, useEffect, useState } from 'react';
import {
  Button,
  Card,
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
import { DeleteOutlined, EditOutlined, PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import * as gymCommerceApi from '../../api/gymCommerce';
import * as gymApi from '../../api/gym';
import { DEFAULT_CURRENCY, formatVND } from '../../utils/money';

const { Title } = Typography;

export default function GymMembershipPlans() {
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [branches, setBranches] = useState([]);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const res = await gymCommerceApi.listMembershipPlans({ page, limit });
      setRows(res.data || []);
      setTotal(Number(res.total) || 0);
    } catch (e) {
      message.error(e?.message || 'Không tải được plans');
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [page, limit]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  useEffect(() => {
    gymApi
      .listBranches({ page: 1, limit: 100 })
      .then((r) => setBranches(r.data || []))
      .catch(() => {});
  }, []);

  const openForm = (record) => {
    setEditing(record);
    form.setFieldsValue(
      record
        ? {
            name: record.name,
            code: record.code,
            description: record.description,
            price: record.price,
            currency: DEFAULT_CURRENCY,
            duration_months: record.duration_months,
            branch_id: record.branch_id || undefined,
            includes_classes: record.includes_classes !== false,
            is_highlighted: record.is_highlighted === true,
            is_active: record.is_active !== false,
            sort_order: record.sort_order || 0,
          }
        : {
            currency: DEFAULT_CURRENCY,
            duration_months: 1,
            includes_classes: true,
            is_highlighted: false,
            is_active: true,
            sort_order: 0,
          },
    );
    setFormOpen(true);
  };

  const onSave = async () => {
    try {
      const values = await form.validateFields();
      setSaving(true);
      const payload = {
        ...values,
        currency: DEFAULT_CURRENCY,
        branch_id: values.branch_id || null,
      };
      if (editing?.id) {
        await gymCommerceApi.updateMembershipPlan(editing.id, payload);
        message.success('Đã cập nhật');
      } else {
        await gymCommerceApi.createMembershipPlan(payload);
        message.success('Đã tạo');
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
    { title: 'Tên', dataIndex: 'name' },
    { title: 'Mã', dataIndex: 'code', width: 120 },
    {
      title: 'Giá',
      key: 'price',
      width: 140,
      render: (_, r) => formatVND(r.price),
    },
    { title: 'Số tháng', dataIndex: 'duration_months', width: 90 },
    {
      title: 'Chi nhánh',
      key: 'branch',
      render: (_, r) => r.branch?.name || (r.branch_id ? `#${r.branch_id}` : 'Tất cả CLB'),
    },
    {
      title: 'Lớp nhóm',
      dataIndex: 'includes_classes',
      width: 90,
      render: (v) => (v ? <Tag color="blue">Có</Tag> : <Tag>Không</Tag>),
    },
    {
      title: 'Trang chủ',
      dataIndex: 'is_highlighted',
      width: 110,
      render: (v, record) => (
        <Switch
          checked={!!v}
          onChange={async (checked) => {
            try {
              await gymCommerceApi.setMembershipPlanHighlight(record.id, checked);
              message.success(checked ? 'Đã gắn nổi bật' : 'Đã bỏ nổi bật');
              fetchList();
            } catch (e) {
              message.error(e?.message || 'Cập nhật thất bại');
            }
          }}
        />
      ),
    },
    {
      title: 'Đang mở',
      dataIndex: 'is_active',
      width: 90,
      render: (v) => (v ? <Tag color="green">Có</Tag> : <Tag>Không</Tag>),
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
              if (!window.confirm(`Delete “${record.name}”?`)) return;
              gymCommerceApi
                .deleteMembershipPlan(record.id)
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
          Gói thẻ hội viên
        </Title>
        <Space>
          <Button icon={<ReloadOutlined />} onClick={fetchList} />
          <Button type="primary" icon={<PlusOutlined />} onClick={() => openForm(null)}>
            Thêm gói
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
        title={editing ? 'Edit plan' : 'New gym plan'}
        open={formOpen}
        onCancel={() => setFormOpen(false)}
        onOk={onSave}
        confirmLoading={saving}
        destroyOnClose
        width={560}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="Name" rules={[{ required: true }]}>
            <Input placeholder="e.g. 3-month all clubs" />
          </Form.Item>
          <Form.Item name="code" label="Code" rules={[{ required: true }]}>
            <Input placeholder="GYM3M" />
          </Form.Item>
          <Form.Item name="description" label="Description">
            <Input.TextArea rows={2} />
          </Form.Item>
          <Space wrap style={{ width: '100%' }}>
            <Form.Item name="price" label="Giá (VND)" rules={[{ required: true }]}>
              <InputNumber min={0} step={1000} style={{ width: 160 }} />
            </Form.Item>
            <Form.Item name="currency" hidden initialValue={DEFAULT_CURRENCY}>
              <Input />
            </Form.Item>
            <Form.Item name="duration_months" label="Số tháng" rules={[{ required: true }]}>
              <InputNumber min={1} max={36} style={{ width: 100 }} />
            </Form.Item>
          </Space>
          <Form.Item name="branch_id" label="Branch (empty = all clubs)">
            <Select
              allowClear
              placeholder="Tất cả CLB"
              options={branches.map((b) => ({ value: b.id, label: b.name }))}
            />
          </Form.Item>
          <Space>
            <Form.Item name="includes_classes" label="Includes group classes" valuePropName="checked">
              <Switch />
            </Form.Item>
            <Form.Item name="is_highlighted" label="Hiện trang chủ" valuePropName="checked">
              <Switch />
            </Form.Item>
            <Form.Item name="is_active" label="Active" valuePropName="checked">
              <Switch />
            </Form.Item>
            <Form.Item name="sort_order" label="Sort">
              <InputNumber style={{ width: 80 }} />
            </Form.Item>
          </Space>
        </Form>
      </Modal>
    </Card>
  );
}
