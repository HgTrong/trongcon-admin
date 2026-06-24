import React from 'react';
import { Button, Descriptions, Drawer, Space, Table, Tag, Typography } from 'antd';
import { CopyOutlined, EditOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

const { Text } = Typography;

const DIFFICULTY_COLORS = { novice: 'green', intermediate: 'orange', advanced: 'red' };

function dateFmt(v) {
  return v ? dayjs(v).format('DD/MM/YYYY HH:mm') : '—';
}

function cap(v) {
  if (!v) return '—';
  return v.charAt(0).toUpperCase() + v.slice(1);
}

const itemColumns = [
  { title: '#', dataIndex: 'sort_order', width: 40 },
  { title: 'Exercise', dataIndex: 'exercise_name', ellipsis: true },
  { title: 'Sets', dataIndex: 'sets', width: 56 },
  { title: 'Reps', dataIndex: 'reps', width: 80 },
];

export default function WorkoutDetailDrawer({ open, record, loading, onClose, onEdit, onDuplicate }) {
  return (
    <Drawer
      title={record?.title || 'Workout detail'}
      width={640}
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
            <Descriptions.Item label="Difficulty">
              <Tag color={DIFFICULTY_COLORS[record.difficulty] || 'default'}>{cap(record.difficulty)}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Updated">{dateFmt(record.updated_at)}</Descriptions.Item>
          </Descriptions>

          <Table
            size="small"
            rowKey={(row) => row.id || `${row.exercise_id}-${row.sort_order}`}
            columns={itemColumns}
            dataSource={record.items || []}
            pagination={false}
            scroll={{ x: 400 }}
          />

          <Space size="large" wrap>
            <Text>Exercises: {record.exercise_count ?? record.items?.length ?? 0}</Text>
            <Text strong>Total sets: {record.total_sets ?? 0}</Text>
          </Space>
        </Space>
      )}
    </Drawer>
  );
}
