import React from 'react';
import { Button, Descriptions, Drawer, Space, Table, Tag, Typography } from 'antd';
import { CopyOutlined, EditOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

const { Text } = Typography;

function num(v) {
  return Number(v || 0).toFixed(1);
}

function dateFmt(v) {
  return v ? dayjs(v).format('DD/MM/YYYY HH:mm') : '—';
}

export default function MealPlanDetailDrawer({ open, record, loading, onClose, onEdit, onDuplicate }) {
  const items = record?.items || [];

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
      width={720}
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
            <Descriptions.Item label="User">{record.user_email || record.user_id || '—'}</Descriptions.Item>
            <Descriptions.Item label="Public">
              <Tag color={record.is_public ? 'green' : 'default'}>{record.is_public ? 'Public' : 'Private'}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Description">{record.description || '—'}</Descriptions.Item>
            <Descriptions.Item label="Updated">{dateFmt(record.updated_at)}</Descriptions.Item>
          </Descriptions>

          <div>
            <Text strong>Foods ({items.length})</Text>
            <Table
              size="small"
              rowKey={(row) => row.id || `${row.food_id}-${row.quantity}`}
              style={{ marginTop: 8 }}
              columns={itemColumns}
              dataSource={items}
              pagination={false}
              scroll={{ x: 520 }}
            />
          </div>

          <Space size="large" wrap>
            <Text>Total protein: {num(record.total_protein)}g</Text>
            <Text>Total carb: {num(record.total_carb)}g</Text>
            <Text>Total fat: {num(record.total_fat)}g</Text>
            <Text strong>Total kcal: {num(record.total_calories)}</Text>
          </Space>
        </Space>
      )}
    </Drawer>
  );
}
