import React from 'react';
import { Button, Descriptions, Drawer, Space, Table, Tag, Typography } from 'antd';
import { CopyOutlined, EditOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

const { Text, Title } = Typography;

function num(v) {
  return Number(v || 0).toFixed(1);
}

function dateFmt(v) {
  return v ? dayjs(v).format('DD/MM/YYYY HH:mm') : '—';
}

export default function MealPlanDetailDrawer({ open, record, loading, onClose, onEdit, onDuplicate }) {
  const meals = record?.meals || [];

  const itemColumns = [
    { title: 'Food', dataIndex: 'food_name', ellipsis: true },
    { title: 'Qty', dataIndex: 'quantity', width: 72, render: (v) => num(v) },
    { title: 'P (g)', dataIndex: 'protein', width: 72, render: (v) => num(v) },
    { title: 'C (g)', dataIndex: 'carb', width: 72, render: (v) => num(v) },
    { title: 'F (g)', dataIndex: 'fat', width: 72, render: (v) => num(v) },
    { title: 'Kcal', dataIndex: 'calories', width: 80, render: (v) => num(v) },
  ];

  return (
    <Drawer
      title={record?.title || 'Meal plan detail'}
      width={760}
      open={open}
      onClose={onClose}
      destroyOnClose
      extra={
        record?.id ? (
          <Space>
            <Button icon={<CopyOutlined />} onClick={() => onDuplicate?.(record)}>
              Duplicate
            </Button>
            <Button type="primary" icon={<EditOutlined />} onClick={() => onEdit?.(record)}>
              Edit
            </Button>
          </Space>
        ) : null
      }
    >
      {loading ? (
        <Text type="secondary">Loading...</Text>
      ) : !record ? (
        <Text type="secondary">No data</Text>
      ) : (
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <Descriptions column={1} size="small" bordered>
            <Descriptions.Item label="ID">{record.id}</Descriptions.Item>
            <Descriptions.Item label="Posted by">{record.user_email || record.user_id || '—'}</Descriptions.Item>
            <Descriptions.Item label="Public">
              <Tag color={record.is_public ? 'green' : 'default'}>{record.is_public ? 'Public' : 'Private'}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Meals">{record.meal_count ?? meals.length}</Descriptions.Item>
            <Descriptions.Item label="Description">{record.description || '—'}</Descriptions.Item>
            <Descriptions.Item label="Updated">{dateFmt(record.updated_at)}</Descriptions.Item>
          </Descriptions>

          {meals.map((meal) => (
            <div key={meal.id || meal.name}>
              <Title level={5} style={{ marginBottom: 8 }}>
                {meal.name}{' '}
                <Text type="secondary" style={{ fontSize: 12, fontWeight: 400 }}>
                  — {num(meal.totals?.calories ?? 0)} kcal · P{num(meal.totals?.protein_g)} C{num(meal.totals?.carb_g)} F
                  {num(meal.totals?.fat_g)}
                </Text>
              </Title>
              <Table
                size="small"
                rowKey={(row) => row.id || `${meal.name}-${row.food_id}`}
                columns={itemColumns}
                dataSource={meal.items || []}
                pagination={false}
                scroll={{ x: 520 }}
              />
            </div>
          ))}

          <Space size="large" wrap>
            <Text>Day total protein: {num(record.total_protein)}g</Text>
            <Text>Day total carb: {num(record.total_carb)}g</Text>
            <Text>Day total fat: {num(record.total_fat)}g</Text>
            <Text strong>Day total kcal: {num(record.total_calories)}</Text>
          </Space>
        </Space>
      )}
    </Drawer>
  );
}
