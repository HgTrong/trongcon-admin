import React, { useEffect, useState } from 'react';
import { Button, Form, Input, InputNumber, Modal, Select, Switch, message } from 'antd';
import * as plansApi from '../../api/subscriptionPlans';
import { DEFAULT_CURRENCY } from '../../utils/money';

export default function PlanForm({ open, record, onClose, onSaved }) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const isEdit = Boolean(record?.id);

  useEffect(() => {
    if (!open) return;
    if (record?.id) {
      form.setFieldsValue({
        code: record.code,
        plan_name: record.plan_name,
        title: record.title,
        description: (record.description || []).join('\n'),
        price: record.price,
        currency: DEFAULT_CURRENCY,
        duration_months: record.duration_months || 1,
        is_active: record.is_active !== false,
        sort_order: record.sort_order || 0,
        kind: record.kind || 'premium',
      });
    } else {
      form.resetFields();
      form.setFieldsValue({
        currency: DEFAULT_CURRENCY,
        duration_months: 1,
        is_active: true,
        sort_order: 0,
        kind: 'premium',
      });
    }
  }, [open, record, form]);

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const bullets = String(values.description || '')
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      const payload = {
        code: values.code || '',
        plan_name: values.plan_name,
        title: values.title || '',
        description: bullets,
        price: Number(values.price),
        currency: DEFAULT_CURRENCY,
        duration_months: Number(values.duration_months) || 1,
        is_active: values.is_active !== false,
        sort_order: Number(values.sort_order) || 0,
        kind: values.kind || 'premium',
      };
      if (isEdit) await plansApi.updatePlan(record.id, payload);
      else await plansApi.createPlan(payload);
      message.success(isEdit ? 'Đã lưu gói' : 'Đã tạo gói');
      onSaved?.();
      onClose?.();
    } catch (e) {
      message.error(e?.message || 'Lưu thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title={isEdit ? 'Sửa gói Premium' : 'Thêm gói Premium'}
      open={open}
      onCancel={onClose}
      footer={null}
      destroyOnClose
      width={640}
    >
      <Form form={form} layout="vertical" onFinish={onFinish}>
        <Form.Item name="plan_name" label="Tên gói" rules={[{ required: true, message: 'Bắt buộc' }]}>
          <Input placeholder="Premium 1 tháng" />
        </Form.Item>
        <Form.Item name="title" label="Tiêu đề">
          <Input placeholder="Mở khóa AI coach & toàn bộ nội dung" />
        </Form.Item>
        <Form.Item name="code" label="Mã">
          <Input placeholder="Để trống sẽ tự tạo từ tên" />
        </Form.Item>
        <Form.Item name="description" label="Mô tả (mỗi dòng một ý)">
          <Input.TextArea rows={4} placeholder="AI coach&#10;Chi tiết bài tập&#10;Nhật ký ăn uống" />
        </Form.Item>
        <Form.Item name="price" label="Giá (VND)" rules={[{ required: true, message: 'Bắt buộc' }]}>
          <InputNumber min={0} step={1000} style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item name="currency" hidden initialValue={DEFAULT_CURRENCY}>
          <Input />
        </Form.Item>
        <Form.Item name="duration_months" label="Thời hạn (tháng)" rules={[{ required: true }]}>
          <InputNumber min={1} style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item name="sort_order" label="Thứ tự">
          <InputNumber style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item name="kind" label="Loại">
          <Select options={[{ value: 'premium', label: 'Premium (số)' }]} />
        </Form.Item>
        <Form.Item name="is_active" label="Đang bán" valuePropName="checked">
          <Switch />
        </Form.Item>
        <Button type="primary" htmlType="submit" loading={loading} block>
          {isEdit ? 'Lưu' : 'Tạo'}
        </Button>
      </Form>
    </Modal>
  );
}
