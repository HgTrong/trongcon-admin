import React, { useEffect, useMemo, useState } from 'react';
import { Button, Form, Grid, Image, Input, Modal, Select, Space, Switch, Typography, Upload, message } from 'antd';
import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import * as routinesApi from '../../api/routines';
import * as usersApi from '../../api/users';
import * as workoutsApi from '../../api/workouts';
import * as uploadApi from '../../api/upload';

const { Text } = Typography;

const DIFFICULTY_OPTIONS = [
  { value: 'novice', label: 'Novice' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
];

const draggerStyle = { padding: '16px', minHeight: 100 };

export default function RoutineForm({ open, record, onClose, onSaved }) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState([]);
  const [workoutOptions, setWorkoutOptions] = useState([]);
  const screens = Grid.useBreakpoint();
  const isEdit = Boolean(record?.id);
  const items = Form.useWatch('items', form) || [];
  const imageWatch = Form.useWatch('image_url', form);

  useEffect(() => {
    if (!open) return;
    (async () => {
      try {
        const [userRes, workoutRes] = await Promise.all([
          usersApi.listUsers({ page: 1, limit: 200, order_by: 'id', order_dir: 'DESC' }),
          workoutsApi.listWorkouts({ page: 1, limit: 200, order_by: 'title', order_dir: 'ASC' }),
        ]);
        setUsers(userRes.data || []);
        setWorkoutOptions(
          (workoutRes.data || []).map((w) => ({
            value: w.id,
            label: `${w.title} (${w.exercise_count ?? 0} exercises)`,
          }))
        );
      } catch (e) {
        message.error(e?.message || 'Không tải được options');
      }
    })();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    if (record) {
      form.setFieldsValue({
        title: record.title,
        description: record.description || '',
        image_url: record.image_url || '',
        difficulty: record.difficulty || 'novice',
        user_id: record.user_id,
        is_public: Boolean(record.is_public),
        items: (record.items || []).map((it) => ({ workout_id: it.workout_id })),
      });

      const extra = (record.items || [])
        .filter((it) => it.workout_id)
        .map((it) => ({
          value: it.workout_id,
          label: it.workout_title || `Workout #${it.workout_id}`,
        }));
      setWorkoutOptions((prev) => {
        const map = new Map(prev.map((o) => [o.value, o]));
        extra.forEach((o) => map.set(o.value, o));
        return Array.from(map.values());
      });
    } else {
      form.resetFields();
      form.setFieldsValue({ difficulty: 'novice', is_public: false, image_url: '', items: [] });
    }
  }, [open, record, form]);

  const workoutCount = useMemo(() => items.filter((it) => it?.workout_id).length, [items]);

  const doUpload = async (file) => {
    try {
      const url = await uploadApi.uploadFile(file, 'routines');
      form.setFieldsValue({ image_url: url });
      message.success('Uploaded');
    } catch (e) {
      message.error(e?.message || 'Upload failed');
    }
  };

  const buildPayload = (values) => ({
    title: values.title,
    description: values.description || '',
    image_url: values.image_url || '',
    difficulty: values.difficulty,
    user_id: values.user_id,
    is_public: Boolean(values.is_public),
    items: (values.items || [])
      .filter((it) => it?.workout_id)
      .map((it) => ({ workout_id: Number(it.workout_id) })),
  });

  const handleSubmit = async (submittedValues) => {
    setLoading(true);
    try {
      const values = { ...form.getFieldsValue(true), ...submittedValues };
      const payload = buildPayload(values);
      if (isEdit) {
        await routinesApi.updateRoutine(record.id, payload);
        message.success('Routine updated');
      } else {
        await routinesApi.createRoutine(payload);
        message.success('Routine created');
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
      title={isEdit ? 'Edit routine' : record ? 'Duplicate routine' : 'New routine'}
      open={open}
      onCancel={onClose}
      width={screens.lg ? 720 : '95%'}
      destroyOnClose
      styles={{ body: { maxHeight: '75vh', overflowY: 'auto' } }}
      footer={[
        <Button key="cancel" onClick={onClose}>
          Cancel
        </Button>,
        <Button key="submit" type="primary" loading={loading} onClick={() => form.submit()}>
          {isEdit ? 'Save' : 'Create'}
        </Button>,
      ]}
    >
      <Form form={form} layout="vertical" preserve onFinish={handleSubmit}>
        <Form.Item label="Title" name="title" rules={[{ required: true, message: 'Required' }]}>
          <Input maxLength={200} showCount />
        </Form.Item>
        <Form.Item label="Description" name="description">
          <Input.TextArea rows={3} placeholder="Routine overview..." />
        </Form.Item>

        <Form.Item label="Cover image">
          <Space direction="vertical" size="small" style={{ width: '100%' }}>
            <Upload.Dragger
              style={draggerStyle}
              showUploadList={false}
              accept="image/*"
              beforeUpload={(file) => {
                doUpload(file);
                return false;
              }}
            >
              {imageWatch ? (
                <Image
                  src={imageWatch}
                  alt="Cover preview"
                  preview={false}
                  style={{ maxHeight: 160, objectFit: 'cover' }}
                />
              ) : (
                <>
                  <p className="ant-upload-drag-icon" style={{ marginBottom: 4 }}>
                    <PlusOutlined />
                  </p>
                  <p style={{ margin: 0, fontSize: 13 }}>Upload cover image</p>
                </>
              )}
            </Upload.Dragger>
            <Form.Item name="image_url" noStyle>
              <Input placeholder="Or paste image URL" allowClear />
            </Form.Item>
          </Space>
        </Form.Item>

        <Form.Item label="Difficulty" name="difficulty" rules={[{ required: true }]}>
          <Select options={DIFFICULTY_OPTIONS} />
        </Form.Item>
        <Space style={{ width: '100%' }} size="large" align="start" wrap>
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

        <Text strong>Buổi tập in routine</Text>
        <Form.List name="items">
          {(fields, { add, remove }) => (
            <>
              {fields.map((field, index) => (
                <div key={field.key} style={{ display: 'flex', gap: 8, marginTop: 8, alignItems: 'flex-start' }}>
                  <Text style={{ marginTop: 34 }}>{index + 1}.</Text>
                  <Form.Item
                    {...field}
                    label="Workout"
                    name={[field.name, 'workout_id']}
                    rules={[{ required: true, message: 'Select workout' }]}
                    style={{ flex: 1, marginBottom: 0 }}
                  >
                    <Select showSearch optionFilterProp="label" options={workoutOptions} placeholder="Select workout" />
                  </Form.Item>
                  <Button danger icon={<DeleteOutlined />} style={{ marginTop: 30 }} onClick={() => remove(field.name)} />
                </div>
              ))}
              <Button type="dashed" block icon={<PlusOutlined />} onClick={() => add()} style={{ marginTop: 12 }}>
                Add workout
              </Button>
            </>
          )}
        </Form.List>

        <Text type="secondary" style={{ display: 'block', marginTop: 12 }}>
          Buổi tập: {workoutCount}
        </Text>
      </Form>
    </Modal>
  );
}
