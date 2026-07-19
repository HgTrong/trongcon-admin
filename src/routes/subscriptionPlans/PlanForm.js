import React, { useEffect, useState } from 'react';
import { Button, Form, Input, InputNumber, Modal, Select, Switch, message } from 'antd';
import * as plansApi from '../../api/subscriptionPlans';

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
        currency: record.currency || 'USD',
        duration_months: record.duration_months || 1,
        is_active: record.is_active !== false,
        sort_order: record.sort_order || 0,
        kind: record.kind || 'premium',
      });
    } else {
      form.resetFields();
      form.setFieldsValue({
        currency: 'USD',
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
        currency: values.currency || 'USD',
        duration_months: Number(values.duration_months) || 1,
        is_active: values.is_active !== false,
        sort_order: Number(values.sort_order) || 0,
        kind: values.kind || 'premium',
      };
      if (isEdit) await plansApi.updatePlan(record.id, payload);
      else await plansApi.createPlan(payload);
      message.success(isEdit ? 'Plan updated' : 'Plan created');
      onSaved?.();
      onClose?.();
    } catch (e) {
      message.error(e?.message || 'Save failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title={isEdit ? 'Edit premium plan' : 'New premium plan'}
      open={open}
      onCancel={onClose}
      footer={null}
      destroyOnClose
      width={640}
    >
      <Form form={form} layout="vertical" onFinish={onFinish}>
        <Form.Item name="plan_name" label="Plan name" rules={[{ required: true }]}>
          <Input placeholder="Premium Monthly" />
        </Form.Item>
        <Form.Item name="title" label="Title">
          <Input placeholder="Unlock AI coach & full catalog" />
        </Form.Item>
        <Form.Item name="code" label="Code">
          <Input placeholder="auto from name if empty" />
        </Form.Item>
        <Form.Item name="description" label="Description (one bullet per line)">
          <Input.TextArea rows={4} placeholder="AI coach&#10;Workout details&#10;Food diary" />
        </Form.Item>
        <Form.Item name="price" label="Price" rules={[{ required: true }]}>
          <InputNumber min={0} step={0.01} style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item name="currency" label="Currency">
          <Select options={[{ value: 'USD' }, { value: 'VND' }, { value: 'EUR' }]} />
        </Form.Item>
        <Form.Item name="duration_months" label="Duration (months)" rules={[{ required: true }]}>
          <InputNumber min={1} style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item name="sort_order" label="Sort order">
          <InputNumber style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item name="kind" label="Kind">
          <Select options={[{ value: 'premium', label: 'Premium (digital)' }]} />
        </Form.Item>
        <Form.Item name="is_active" label="Active" valuePropName="checked">
          <Switch />
        </Form.Item>
        <Button type="primary" htmlType="submit" loading={loading} block>
          {isEdit ? 'Save' : 'Create'}
        </Button>
      </Form>
    </Modal>
  );
}
