import React, { useEffect, useState } from 'react';
import { Button, Form, Grid, Input, InputNumber, Modal, Switch, message } from 'antd';
import * as gymApi from '../../api/gym';

export default function BranchForm({ open, record, onClose, onSaved }) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const screens = Grid.useBreakpoint();
  const isEdit = Boolean(record?.id);

  useEffect(() => {
    if (!open) return;
    if (record?.id) {
      form.setFieldsValue({
        name: record.name,
        address: record.address,
        city: record.city,
        phone: record.phone,
        email: record.email,
        hours: record.hours,
        description: record.description,
        image_url: record.image_url,
        is_active: record.is_active !== false,
        sort_order: record.sort_order || 0,
      });
    } else {
      form.resetFields();
      form.setFieldsValue({ is_active: true, sort_order: 0 });
    }
  }, [open, record, form]);

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      const payload = {
        name: values.name,
        address: values.address,
        city: values.city || '',
        phone: values.phone || '',
        email: values.email || '',
        hours: values.hours || '',
        description: values.description || '',
        image_url: values.image_url || '',
        is_active: values.is_active,
        sort_order: Number(values.sort_order) || 0,
      };
      if (isEdit) {
        await gymApi.updateBranch(record.id, payload);
        message.success('Branch updated');
      } else {
        await gymApi.createBranch(payload);
        message.success('Branch created');
      }
      onSaved?.();
      onClose?.();
    } catch (e) {
      message.error(e?.message || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title={isEdit ? 'Edit branch' : 'New branch'}
      open={open}
      onCancel={() => {
        form.resetFields();
        onClose?.();
      }}
      width={screens.md ? 640 : '95%'}
      destroyOnClose
      footer={[
        <Button key="cancel" onClick={onClose}>
          Cancel
        </Button>,
        <Button key="submit" type="primary" loading={loading} onClick={() => form.submit()}>
          {isEdit ? 'Save' : 'Create'}
        </Button>,
      ]}
    >
      <Form form={form} layout="vertical" onFinish={handleSubmit} style={{ marginTop: 8 }}>
        <Form.Item label="Name" name="name" rules={[{ required: true, message: 'Required' }]}>
          <Input maxLength={200} />
        </Form.Item>
        <Form.Item label="Address" name="address" rules={[{ required: true, message: 'Required' }]}>
          <Input maxLength={500} />
        </Form.Item>
        <Form.Item label="City" name="city">
          <Input maxLength={120} />
        </Form.Item>
        <Form.Item label="Phone" name="phone">
          <Input maxLength={64} />
        </Form.Item>
        <Form.Item label="Email" name="email">
          <Input maxLength={255} />
        </Form.Item>
        <Form.Item label="Hours" name="hours">
          <Input placeholder="Mon–Fri 5:30–21:30 · Sat–Sun 5:30–20:30" />
        </Form.Item>
        <Form.Item label="Description" name="description">
          <Input.TextArea rows={3} />
        </Form.Item>
        <Form.Item label="Image URL" name="image_url">
          <Input />
        </Form.Item>
        <Form.Item label="Sort order" name="sort_order">
          <InputNumber style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item label="Active" name="is_active" valuePropName="checked">
          <Switch />
        </Form.Item>
      </Form>
    </Modal>
  );
}
