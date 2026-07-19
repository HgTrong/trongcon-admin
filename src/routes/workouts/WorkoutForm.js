import React, { useEffect, useMemo, useState } from 'react';
import { Button, Form, Image, Input, InputNumber, Modal, Select, Space, Switch, Typography, Upload, message } from 'antd';
import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import * as workoutsApi from '../../api/workouts';
import * as exercisesApi from '../../api/exercises';
import * as usersApi from '../../api/users';
import * as uploadApi from '../../api/upload';

const { Text } = Typography;

const DIFFICULTY_OPTIONS = [
  { value: 'novice', label: 'Novice' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
];

const GOAL_OPTIONS = [
  { value: 'gain_muscle', label: 'Gain muscle' },
  { value: 'gain_strength', label: 'Gain strength' },
  { value: 'lose_weight', label: 'Lose weight' },
];

const draggerStyle = { padding: '16px', minHeight: 100 };

function ExerciseRow({ field, index, exerciseOptions, onRemove }) {
  return (
    <div style={{ display: 'flex', gap: 8, marginBottom: 8, flexWrap: 'wrap', alignItems: 'flex-start' }}>
      <Text style={{ marginTop: 34, minWidth: 20 }}>{index + 1}.</Text>
      <Form.Item
        {...field}
        label="Exercise"
        name={[field.name, 'exercise_id']}
        rules={[{ required: true, message: 'Required' }]}
        style={{ minWidth: 220, flex: 1 }}
      >
        <Select showSearch optionFilterProp="label" options={exerciseOptions} />
      </Form.Item>
      <Form.Item {...field} label="Sets" name={[field.name, 'sets']} initialValue={3}>
        <InputNumber min={1} max={99} style={{ width: 72 }} />
      </Form.Item>
      <Form.Item {...field} label="Reps" name={[field.name, 'reps']} initialValue="10">
        <Input style={{ width: 88 }} placeholder="10 / 8-12" />
      </Form.Item>
      <Button danger icon={<DeleteOutlined />} style={{ marginTop: 30 }} onClick={onRemove} />
    </div>
  );
}

export default function WorkoutForm({ open, record, onClose, onSaved }) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [exerciseOptions, setExerciseOptions] = useState([]);
  const [users, setUsers] = useState([]);
  const isEdit = Boolean(record?.id);
  const items = Form.useWatch('items', form) || [];
  const imageWatch = Form.useWatch('image_url', form);

  useEffect(() => {
    if (!open) return;
    (async () => {
      try {
        const [exRes, userRes] = await Promise.all([
          exercisesApi.listExercises({
            page: 1,
            limit: 200,
            order_by: 'name',
            order_dir: 'ASC',
            status: 'active',
          }),
          usersApi.listUsers({ page: 1, limit: 200, order_by: 'id', order_dir: 'DESC' }),
        ]);
        setExerciseOptions((exRes.data || []).map((e) => ({ value: e.id, label: e.name })));
        setUsers(userRes.data || []);
      } catch (e) {
        message.error(e?.message || 'Failed to load options');
      }
    })();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    if (record) {
      form.setFieldsValue({
        title: record.title,
        difficulty: record.difficulty || 'novice',
        goal: record.goal || 'gain_muscle',
        image_url: record.image_url || '',
        user_id: record.user_id || undefined,
        is_public: Boolean(record.is_public),
        items: (record.items || []).map((it) => ({
          exercise_id: it.exercise_id,
          sets: it.sets || 3,
          reps: it.reps || '10',
        })),
      });

      const extra = [];
      (record.items || []).forEach((it) => {
        if (it.exercise_id) {
          extra.push({ value: it.exercise_id, label: it.exercise_name || `Exercise #${it.exercise_id}` });
        }
      });
      setExerciseOptions((prev) => {
        const map = new Map(prev.map((o) => [o.value, o]));
        extra.forEach((o) => map.set(o.value, o));
        return Array.from(map.values());
      });
    } else {
      form.resetFields();
      form.setFieldsValue({ difficulty: 'novice', goal: 'gain_muscle', is_public: true, image_url: '', items: [] });
    }
  }, [open, record, form]);

  const totals = useMemo(() => {
    let exercises = 0;
    let totalSets = 0;
    (items || []).forEach((it) => {
      if (it?.exercise_id) {
        exercises += 1;
        totalSets += Number(it.sets || 0);
      }
    });
    return { exercises, totalSets };
  }, [items]);

  const doUpload = async (file) => {
    try {
      const url = await uploadApi.uploadFile(file, 'workouts');
      form.setFieldsValue({ image_url: url });
      message.success('Uploaded');
    } catch (e) {
      message.error(e?.message || 'Upload failed');
    }
  };

  const buildPayload = (values) => ({
    title: values.title.trim(),
    difficulty: values.difficulty,
    goal: values.goal,
    image_url: values.image_url || '',
    user_id: values.user_id,
    is_public: Boolean(values.is_public),
    items: (values.items || [])
      .filter((it) => it?.exercise_id)
      .map((it) => ({
        exercise_id: Number(it.exercise_id),
        sets: Number(it.sets || 3),
        reps: String(it.reps || '10').trim(),
      })),
  });

  const handleSubmit = async (submittedValues) => {
    setLoading(true);
    try {
      const values = { ...form.getFieldsValue(true), ...submittedValues };
      const payload = buildPayload(values);
      if (isEdit) {
        await workoutsApi.updateWorkout(record.id, payload);
        message.success('Workout updated');
      } else {
        await workoutsApi.createWorkout(payload);
        message.success('Workout created');
      }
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
      title={isEdit ? 'Edit workout' : record ? 'Duplicate workout' : 'New workout'}
      open={open}
      onCancel={onClose}
      onOk={() => form.submit()}
      confirmLoading={loading}
      width={760}
      destroyOnClose
      okText="Save"
    >
      <Form form={form} layout="vertical" onFinish={handleSubmit} preserve>
        <Form.Item label="Title" name="title" rules={[{ required: true, message: 'Enter title' }]}>
          <Input placeholder="e.g. Push day" />
        </Form.Item>
        <Form.Item label="Difficulty" name="difficulty" rules={[{ required: true }]}>
          <Select options={DIFFICULTY_OPTIONS} />
        </Form.Item>
        <Form.Item label="Goal" name="goal" rules={[{ required: true }]}>
          <Select options={GOAL_OPTIONS} />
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

        <Space style={{ width: '100%' }} size="large" align="start" wrap>
          <Form.Item label="Posted by" name="user_id" style={{ minWidth: 280 }} rules={[{ required: true, message: 'Required' }]}>
            <Select
              showSearch
              optionFilterProp="label"
              placeholder="Select user"
              options={users.map((u) => ({ value: u.id, label: `${u.email}${u.name ? ` - ${u.name}` : ''}` }))}
            />
          </Form.Item>
          <Form.Item label="Public" name="is_public" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Space>

        <Text strong>Exercises</Text>
        <Form.List name="items">
          {(fields, { add, remove }) => (
            <>
              {fields.map((field, index) => (
                <ExerciseRow
                  key={field.key}
                  field={field}
                  index={index}
                  exerciseOptions={exerciseOptions}
                  onRemove={() => remove(field.name)}
                />
              ))}
              <Button
                type="dashed"
                block
                icon={<PlusOutlined />}
                onClick={() => add({ sets: 3, reps: '10' })}
                style={{ marginTop: 8 }}
              >
                Add exercise
              </Button>
            </>
          )}
        </Form.List>

        <Space style={{ marginTop: 16 }} wrap>
          <Text>Exercises: {totals.exercises}</Text>
          <Text strong>Total sets: {totals.totalSets}</Text>
        </Space>
      </Form>
    </Modal>
  );
}
