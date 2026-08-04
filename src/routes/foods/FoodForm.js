import React, { useEffect, useState } from 'react';
import { Button, Form, Grid, Input, InputNumber, Modal, message } from 'antd';
import * as foodsApi from '../../api/foods';

function toNumber(v, fallback = 0) {
  if (v === null || v === undefined || v === '') return fallback;
  if (typeof v === 'number') return Number.isFinite(v) ? v : fallback;
  const n = Number.parseFloat(String(v).replace(',', '.'));
  return Number.isFinite(n) ? n : fallback;
}

export default function FoodForm({ open, record, onClose, onSaved }) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const screens = Grid.useBreakpoint();
  const isEdit = Boolean(record?.id);

  useEffect(() => {
    if (!open) return;
    if (record?.id) {
      form.setFieldsValue({
        name: record.name,
        protein: record.protein ?? 0,
        carb: record.carb ?? 0,
        fat: record.fat ?? 0,
        calories: record.calories ?? 0,
        serving_size_g: record.serving_size_g ?? 100,
      });
    } else {
      form.resetFields();
      form.setFieldsValue({
        protein: 0,
        carb: 0,
        fat: 0,
        calories: 0,
        serving_size_g: 100,
      });
    }
  }, [open, record, form]);

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      const payload = {
        name: values.name,
        protein: toNumber(values.protein, 0),
        carb: toNumber(values.carb, 0),
        fat: toNumber(values.fat, 0),
        calories: toNumber(values.calories, 0),
        serving_size_g: toNumber(values.serving_size_g, 100),
      };
      if (isEdit) {
        await foodsApi.updateFood(record.id, payload);
        message.success('Food updated');
      } else {
        await foodsApi.createFood(payload);
        message.success('Food created');
      }
      onSaved?.();
      onClose?.();
    } catch (e) {
      message.error(e?.message || 'Thao tác thất bại');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    onClose?.();
  };

  return (
    <Modal
      title={isEdit ? 'Edit food' : 'Thêm thực phẩm'}
      open={open}
      maskClosable
      onCancel={handleCancel}
      width={screens.md ? 560 : '95%'}
      destroyOnClose
      footer={[
        <Button key="cancel" onClick={handleCancel}>
          Cancel
        </Button>,
        <Button key="submit" type="primary" loading={loading} onClick={() => form.submit()}>
          {isEdit ? 'Save' : 'Create'}
        </Button>,
      ]}
    >
      <Form form={form} layout="vertical" onFinish={handleSubmit} style={{ marginTop: 8 }}>
        <Form.Item label="Name" name="name" rules={[{ required: true, message: 'Required' }]}>
          <Input maxLength={200} showCount />
        </Form.Item>

        <Form.Item
          label="Serving size (g)"
          name="serving_size_g"
          extra="1 serving = this many grams. Macros below are per 1 serving (not always 100g)."
        >
          <InputNumber
            min={0}
            precision={2}
            parser={(value) => (value ? value.replace(',', '.') : '')}
            style={{ width: '100%' }}
          />
        </Form.Item>
        <Form.Item label="Protein (g)" name="protein">
          <InputNumber
            min={0}
            precision={2}
            parser={(value) => (value ? value.replace(',', '.') : '')}
            style={{ width: '100%' }}
          />
        </Form.Item>
        <Form.Item label="Carb (g)" name="carb">
          <InputNumber
            min={0}
            precision={2}
            parser={(value) => (value ? value.replace(',', '.') : '')}
            style={{ width: '100%' }}
          />
        </Form.Item>
        <Form.Item label="Fat (g)" name="fat">
          <InputNumber
            min={0}
            precision={2}
            parser={(value) => (value ? value.replace(',', '.') : '')}
            style={{ width: '100%' }}
          />
        </Form.Item>
        <Form.Item
          label="Calories (kcal)"
          name="calories"
          extra="Leave empty or 0 to auto-calculate: protein×4 + carb×4 + fat×9"
        >
          <InputNumber
            min={0}
            precision={2}
            parser={(value) => (value ? value.replace(',', '.') : '')}
            style={{ width: '100%' }}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
}
