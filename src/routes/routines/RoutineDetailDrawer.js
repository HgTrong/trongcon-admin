import React from 'react';
import { Button, Collapse, Descriptions, Drawer, Image, Space, Table, Tag, Typography } from 'antd';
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

const exerciseColumns = [
  { title: '#', dataIndex: 'sort_order', width: 40 },
  { title: 'Exercise', dataIndex: 'exercise_name', ellipsis: true },
  { title: 'Sets', dataIndex: 'sets', width: 56 },
  { title: 'Reps', dataIndex: 'reps', width: 72 },
];

export default function RoutineDetailDrawer({ open, record, loading, onClose, onEdit, onDuplicate }) {
  const items = record?.items || [];

  return (
    <Drawer
      title={record?.title || 'Routine detail'}
      width={800}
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
          {record.image_url ? (
            <Image
              src={record.image_url}
              alt={record.title}
              style={{ width: '100%', maxHeight: 220, objectFit: 'cover', borderRadius: 8 }}
            />
          ) : null}
          <Descriptions column={1} size="small" bordered>
            <Descriptions.Item label="ID">{record.id}</Descriptions.Item>
            <Descriptions.Item label="Posted by">{record.user_email || record.user_id || '—'}</Descriptions.Item>
            <Descriptions.Item label="Difficulty">
              <Tag color={DIFFICULTY_COLORS[record.difficulty] || 'default'}>{cap(record.difficulty)}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Public">
              <Tag color={record.is_public ? 'green' : 'default'}>{record.is_public ? 'Public' : 'Private'}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Description">{record.description || '—'}</Descriptions.Item>
            <Descriptions.Item label="Updated">{dateFmt(record.updated_at)}</Descriptions.Item>
          </Descriptions>

          <Collapse
            defaultActiveKey={items.map((w) => String(w.id || w.sort_order))}
            items={items.map((w) => ({
              key: String(w.id || w.sort_order),
              label: (
                <Space>
                  <Text strong>{w.workout_title}</Text>
                  {w.difficulty ? (
                    <Tag color={DIFFICULTY_COLORS[w.difficulty] || 'default'}>{cap(w.difficulty)}</Tag>
                  ) : null}
                  <Text type="secondary">
                    ({w.exercise_count ?? w.items?.length ?? 0} exercises, {w.total_sets ?? 0} sets)
                  </Text>
                </Space>
              ),
              children: (
                <Table
                  size="small"
                  rowKey={(row) => row.id || `${row.exercise_id}-${row.sort_order}`}
                  columns={exerciseColumns}
                  dataSource={w.items || []}
                  pagination={false}
                  scroll={{ x: 400 }}
                />
              ),
            }))}
          />

          <Space size="large" wrap>
            <Text>Workouts: {record.workout_count ?? items.length}</Text>
            <Text>Exercises: {record.exercise_count ?? 0}</Text>
            <Text strong>Total sets: {record.total_sets ?? 0}</Text>
          </Space>
        </Space>
      )}
    </Drawer>
  );
}
