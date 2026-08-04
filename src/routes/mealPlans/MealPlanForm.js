import React, { useEffect, useMemo, useState } from 'react';
import { Button, Card, Divider, Form, Grid, Input, InputNumber, Modal, Select, Space, Switch, Typography, message } from 'antd';
import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import * as mealPlansApi from '../../api/mealPlans';
import * as usersApi from '../../api/users';
import * as foodsApi from '../../api/foods';
import { mergeMealPlanItems } from './mergeMealPlanItems';

const { Text } = Typography;

function num(v) {
  return Number(v || 0).toFixed(1);
}

function defaultMeals() {
  return [
    { name: 'Meal 1', items: [] },
    { name: 'Meal 2', items: [] },
    { name: 'Meal 3', items: [] },
  ];
}

function MealPlanItemRow({ mealField, itemField, foodMap, foodOptions, removeItem }) {
  const foodId = Form.useWatch(['meals', mealField.name, 'items', itemField.name, 'food_id']);
  const qty = Form.useWatch(['meals', mealField.name, 'items', itemField.name, 'quantity']) ?? 1;
  const food = foodMap.get(foodId);
  const servingG = food?.serving_size_g ?? 100;
  const totalG = servingG * Number(qty || 1);

  return (
    <Space style={{ display: 'flex', marginBottom: 8 }} align="start">
      <Form.Item
        {...itemField}
        label="Food"
        name={[itemField.name, 'food_id']}
        rules={[{ required: true, message: 'Required' }]}
        style={{ minWidth: 300 }}
      >
        <Select
          showSearch
          optionFilterProp="label"
          options={foodOptions.map((o) => ({
            value: o.value,
            label: `${o.label} — ${o.meta?.serving_size_g ?? 100}g/serving`,
          }))}
        />
      </Form.Item>
      <Form.Item
        {...itemField}
        label="Servings"
        name={[itemField.name, 'quantity']}
        initialValue={1}
        extra={food ? `1 serving = ${servingG}g · ${num(totalG)}g total` : 'Multiplier on serving size'}
        style={{ minWidth: 140 }}
      >
        <InputNumber min={0.1} precision={2} style={{ width: 110 }} />
      </Form.Item>
      <Button danger icon={<DeleteOutlined />} style={{ marginTop: 30 }} onClick={() => removeItem(itemField.name)} />
    </Space>
  );
}

function recordToMeals(record) {
  if (record?.meals?.length) {
    return record.meals.map((m) => ({
      name: m.name,
      items: (m.items || []).map((it) => ({
        food_id: it.food_id,
        quantity: it.quantity || 1,
      })),
    }));
  }
  if (record?.items?.length) {
    return [{ name: 'Meal 1', items: record.items.map((it) => ({ food_id: it.food_id, quantity: it.quantity || 1 })) }];
  }
  return defaultMeals();
}

export default function MealPlanForm({ open, record, onClose, onSaved }) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState([]);
  const [foodOptions, setFoodOptions] = useState([]);
  const screens = Grid.useBreakpoint();
  const isEdit = Boolean(record?.id);
  const meals = Form.useWatch('meals', form) || [];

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
          meta: { ...f, serving_size_g: f.serving_size_g ?? 100 },
        }));
        setFoodOptions(options);
      } catch (e) {
        message.error(e?.message || 'Không tải được options');
      }
    })();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    if (record?.id || record?.title) {
      const mealsData = recordToMeals(record);
      form.setFieldsValue({
        title: record.title,
        description: record.description || '',
        user_id: record.user_id,
        is_public: Boolean(record.is_public),
        meals: mealsData,
      });

      const extraFoods = mealsData
        .flatMap((m) => m.items || [])
        .filter((it) => it.food_id)
        .map((it) => {
          const fromRecord =
            record.meals?.flatMap((m) => m.items || []).find((x) => x.food_id === it.food_id) ||
            record.items?.find((x) => x.food_id === it.food_id);
          const qty = it.quantity > 0 ? it.quantity : 1;
          return {
            value: it.food_id,
            label: fromRecord?.food_name || `Food #${it.food_id}`,
            meta: fromRecord
              ? {
                  id: it.food_id,
                  name: fromRecord.food_name,
                  protein: (fromRecord.protein || 0) / qty,
                  carb: (fromRecord.carb || 0) / qty,
                  fat: (fromRecord.fat || 0) / qty,
                  calories: (fromRecord.calories || 0) / qty,
                }
              : { id: it.food_id, name: `Food #${it.food_id}` },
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
        meals: defaultMeals(),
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
    meals.forEach((meal) => {
      (meal?.items || []).forEach((it) => {
        const food = foodMap.get(it?.food_id);
        if (!food) return;
        const q = Number(it?.quantity || 1);
        acc.protein += Number(food.protein || 0) * q;
        acc.carb += Number(food.carb || 0) * q;
        acc.fat += Number(food.fat || 0) * q;
        acc.calories += Number(food.calories || 0) * q;
      });
    });
    return acc;
  }, [meals, foodMap]);

  const mergeDuplicatesInMeal = (mealIndex) => {
    const currentMeals = form.getFieldValue('meals') || [];
    const meal = currentMeals[mealIndex];
    if (!meal) return;
    const merged = mergeMealPlanItems(meal.items || []);
    const next = [...currentMeals];
    next[mealIndex] = { ...meal, items: merged };
    form.setFieldsValue({ meals: next });
    message.success(`Merged duplicates in ${meal.name || 'meal'}`);
  };

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      const mealsPayload = (values.meals || []).map((meal, idx) => ({
        name: (meal?.name || `Meal ${idx + 1}`).trim(),
        items: mergeMealPlanItems(
          (meal?.items || []).map((it) => ({
            food_id: it?.food_id,
            quantity: Number(it.quantity || 1),
          })),
        ).map((it) => ({
          food_id: Number(it.food_id),
          quantity: Number(it.quantity || 1),
        })),
      }));

      const payload = {
        title: values.title,
        description: values.description || '',
        user_id: values.user_id,
        is_public: Boolean(values.is_public),
        meals: mealsPayload,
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
      message.error(e?.message || 'Thao tác thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title={isEdit ? 'Edit daily meal plan' : 'New daily meal plan'}
      open={open}
      onCancel={onClose}
      width={screens.lg ? 920 : '95%'}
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
          <Input maxLength={200} showCount placeholder="e.g. 2500 Kcal 30/40/30" />
        </Form.Item>
        <Form.Item label="Description" name="description">
          <Input.TextArea rows={2} placeholder="Who is this plan for? Training day notes…" />
        </Form.Item>
        <Space style={{ width: '100%' }} size="large" align="start">
          <Form.Item label="Posted by" name="user_id" style={{ minWidth: 280 }} rules={[{ required: true, message: 'Required' }]}>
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

        <Form.List name="meals">
          {(mealFields, { add: addMeal, remove: removeMeal }) => (
            <>
              <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 8 }} wrap>
                <Text strong>Meals in day</Text>
                <Button icon={<PlusOutlined />} onClick={() => addMeal({ name: `Meal ${mealFields.length + 1}`, items: [] })}>
                  Add meal
                </Button>
              </Space>

              {mealFields.map((mealField, mealIndex) => (
                <Card
                  key={mealField.key}
                  size="small"
                  style={{ marginBottom: 12, background: '#141414', borderColor: '#303030' }}
                  title={
                    <Form.Item
                      {...mealField}
                      name={[mealField.name, 'name']}
                      style={{ marginBottom: 0 }}
                      rules={[{ required: true, message: 'Meal name required' }]}
                    >
                      <Input placeholder="Meal name" style={{ maxWidth: 280 }} />
                    </Form.Item>
                  }
                  extra={
                    mealFields.length > 1 ? (
                      <Button danger type="text" icon={<DeleteOutlined />} onClick={() => removeMeal(mealField.name)} />
                    ) : null
                  }
                >
                  <Form.List name={[mealField.name, 'items']}>
                    {(itemFields, { add: addItem, remove: removeItem }) => (
                      <>
                        <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 8 }} wrap>
                          <Text type="secondary">Thực phẩm</Text>
                          <Space>
                            <Button size="small" onClick={() => mergeDuplicatesInMeal(mealIndex)}>
                              Merge duplicates
                            </Button>
                            <Button size="small" icon={<PlusOutlined />} onClick={() => addItem({ quantity: 1 })}>
                              Add food
                            </Button>
                          </Space>
                        </Space>
                        {itemFields.length === 0 ? (
                          <Text type="secondary">No foods in this meal yet.</Text>
                        ) : null}
                        {itemFields.map((itemField) => (
                          <MealPlanItemRow
                            key={itemField.key}
                            mealField={mealField}
                            itemField={itemField}
                            foodMap={foodMap}
                            foodOptions={foodOptions}
                            removeItem={removeItem}
                          />
                        ))}
                      </>
                    )}
                  </Form.List>
                </Card>
              ))}
            </>
          )}
        </Form.List>

        <Divider style={{ margin: '12px 0' }} />
        <Space size="large" wrap>
          <Text>Day total — Protein: {num(totals.protein)}g</Text>
          <Text>Carb: {num(totals.carb)}g</Text>
          <Text>Fat: {num(totals.fat)}g</Text>
          <Text strong>Kcal: {num(totals.calories)}</Text>
        </Space>
      </Form>
    </Modal>
  );
}
