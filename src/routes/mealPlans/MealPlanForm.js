import React, { useEffect, useMemo, useState } from 'react';
import { Button, Form, Grid, Input, InputNumber, Modal, Select, Space, Switch, Typography, message } from 'antd';
import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import * as mealPlansApi from '../../api/mealPlans';
import * as usersApi from '../../api/users';
import * as foodsApi from '../../api/foods';
import { mergeMealPlanItems } from './mergeMealPlanItems';

const { Text } = Typography;

function num(v) {
  return Number(v || 0).toFixed(1);
}

export default function MealPlanForm({ open, record, onClose, onSaved }) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState([]);
  const [foodOptions, setFoodOptions] = useState([]);
  const screens = Grid.useBreakpoint();
  const isEdit = Boolean(record?.id);
  const items = Form.useWatch('items', form) || [];

  useEffect(() => {
    if (!open) return;
    (async () => {
      try {
        const [userRes, foodRes] = await Promise.all([
          usersApi.listUsers({ page: 1, limit: 200, order_by: 'id', order_dir: 'DESC' }),
          foodsApi.listFoods({ page: 1, limit: 200, order_by: 'name', order_dir: 'ASC' }),
        ]);
        setUsers(userRes.data || []);
        const options = (foodRes.data || []).map((f) => ({
          value: f.id,
          label: f.name,
          meta: f,
        }));
        setFoodOptions(options);
      } catch (e) {
        message.error(e?.message || 'Failed to load options');
      }
    })();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    if (record?.id) {
      form.setFieldsValue({
        title: record.title,
        description: record.description || '',
        user_id: record.user_id,
        is_public: Boolean(record.is_public),
        items: (record.items || []).map((it) => ({
          food_id: it.food_id,
          quantity: it.quantity || 1,
        })),
      });

      const extraFoods = (record.items || [])
        .filter((it) => it.food_id)
        .map((it) => {
          const qty = it.quantity > 0 ? it.quantity : 1;
          return {
            value: it.food_id,
            label: it.food_name || `Food #${it.food_id}`,
            meta: {
              id: it.food_id,
              name: it.food_name || `Food #${it.food_id}`,
              protein: (it.protein || 0) / qty,
              carb: (it.carb || 0) / qty,
              fat: (it.fat || 0) / qty,
              calories: (it.calories || 0) / qty,
            },
          };
        });
      setFoodOptions((prev) => {
        const map = new Map(prev.map((o) => [o.value, o]));
        extraFoods.forEach((o) => map.set(o.value, o));
        return Array.from(map.values());
      });
    } else {
      form.resetFields();
      form.setFieldsValue({
        is_public: false,
        items: [],
      });
    }
  }, [open, record, form]);

  const foodMap = useMemo(() => {
    const map = new Map();
    foodOptions.forEach((o) => map.set(o.value, o.meta));
    return map;
  }, [foodOptions]);

  const totals = useMemo(() => {
    const acc = { protein: 0, carb: 0, fat: 0, calories: 0 };
    items.forEach((it) => {
      const food = foodMap.get(it?.food_id);
      if (!food) return;
      const q = Number(it?.quantity || 1);
      acc.protein += Number(food.protein || 0) * q;
      acc.carb += Number(food.carb || 0) * q;
      acc.fat += Number(food.fat || 0) * q;
      acc.calories += Number(food.calories || 0) * q;
    });
    return acc;
  }, [items, foodMap]);

  const mergeDuplicatesInForm = () => {
    const current = form.getFieldValue('items') || [];
    const merged = mergeMealPlanItems(current);
    if (merged.length === current.filter((it) => it?.food_id).length) {
      message.info('No duplicate foods to merge');
      return;
    }
    form.setFieldsValue({ items: merged });
    message.success('Merged duplicate foods');
  };

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      const mergedItems = mergeMealPlanItems(
        (values.items || []).map((it) => ({
          food_id: it?.food_id,
          quantity: Number(it.quantity || 1),
        }))
      );
      const payload = {
        title: values.title,
        description: values.description || '',
        user_id: values.user_id,
        is_public: Boolean(values.is_public),
        items: mergedItems.map((it) => ({
          food_id: Number(it.food_id),
          quantity: Number(it.quantity || 1),
        })),
      };
      if (isEdit) {
        await mealPlansApi.updateMealPlan(record.id, payload);
        message.success('Meal plan updated');
      } else {
        await mealPlansApi.createMealPlan(payload);
        message.success('Meal plan created');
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
      title={isEdit ? 'Edit meal plan' : 'New meal plan'}
      open={open}
      onCancel={onClose}
      width={screens.lg ? 860 : '95%'}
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
      <Form form={form} layout="vertical" onFinish={handleSubmit}>
        <Form.Item label="Title" name="title" rules={[{ required: true, message: 'Required' }]}>
          <Input maxLength={200} showCount />
        </Form.Item>
        <Form.Item label="Description" name="description">
          <Input.TextArea rows={2} />
        </Form.Item>
        <Space style={{ width: '100%' }} size="large" align="start">
          <Form.Item label="User" name="user_id" style={{ minWidth: 280 }} rules={[{ required: true, message: 'Required' }]}>
            <Select
              showSearch
              optionFilterProp="label"
              options={users.map((u) => ({ value: u.id, label: `${u.email}${u.name ? ` - ${u.name}` : ''}` }))}
            />
          </Form.Item>
          <Form.Item label="Public" name="is_public" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Space>

        <Form.List name="items">
          {(fields, { add, remove }) => (
            <>
              <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 8 }} wrap>
                <Text strong>Foods in plan</Text>
                <Space>
                  <Button onClick={mergeDuplicatesInForm}>Merge duplicates</Button>
                  <Button icon={<PlusOutlined />} onClick={() => add({ quantity: 1 })}>
                    Add item
                  </Button>
                </Space>
              </Space>
              {fields.map((field) => (
                <Space key={field.key} style={{ display: 'flex', marginBottom: 8 }} align="start">
                  <Form.Item
                    {...field}
                    label="Food"
                    name={[field.name, 'food_id']}
                    rules={[{ required: true, message: 'Required' }]}
                    style={{ minWidth: 320 }}
                  >
                    <Select
                      showSearch
                      optionFilterProp="label"
                      options={foodOptions.map((o) => ({ value: o.value, label: o.label }))}
                    />
                  </Form.Item>
                  <Form.Item {...field} label="Quantity" name={[field.name, 'quantity']} initialValue={1}>
                    <InputNumber min={0.1} precision={2} style={{ width: 120 }} />
                  </Form.Item>
                  <Button danger icon={<DeleteOutlined />} style={{ marginTop: 30 }} onClick={() => remove(field.name)} />
                </Space>
              ))}
            </>
          )}
        </Form.List>

        <Space style={{ marginTop: 8 }} size="large">
          <Text>Protein: {num(totals.protein)}g</Text>
          <Text>Carb: {num(totals.carb)}g</Text>
          <Text>Fat: {num(totals.fat)}g</Text>
          <Text>Kcal: {num(totals.calories)}</Text>
        </Space>
      </Form>
    </Modal>
  );
}
