import React, { useEffect, useState } from 'react';
import {
  Button,
  Form,
  Grid,
  Input,
  Modal,
  Select,
  Space,
  Tabs,
  Upload,
  message,
} from 'antd';
import { DeleteOutlined, InboxOutlined, PlusOutlined } from '@ant-design/icons';
import RichTextEditor from '../../components/RichTextEditor';
import { normalizeRichContent } from '../../utils/richText';
import * as exercisesApi from '../../api/exercises';
import * as equipmentsApi from '../../api/equipments';
import * as musclesApi from '../../api/muscles';
import * as uploadApi from '../../api/upload';

function MediaUrlField({ label, name, form, accept = 'image/*' }) {
  const upload = async (file) => {
    try {
      const url = await uploadApi.uploadFile(file, 'exercises');
      form.setFieldsValue({ [name]: url });
      message.success('Uploaded');
    } catch (e) {
      message.error(e?.message || 'Upload failed');
    }
  };

  return (
    <Form.Item label={label}>
      <Space.Compact style={{ width: '100%' }}>
        <Form.Item name={name} noStyle>
          <Input placeholder="URL or upload" />
        </Form.Item>
        <Upload
          showUploadList={false}
          accept={accept}
          beforeUpload={(f) => {
            upload(f);
            return false;
          }}
        >
          <Button icon={<InboxOutlined />}>Upload</Button>
        </Upload>
      </Space.Compact>
    </Form.Item>
  );
}

export default function ExerciseForm({ open, record, onClose, onSaved }) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [equipments, setEquipments] = useState([]);
  const [muscles, setMuscles] = useState([]);
  const screens = Grid.useBreakpoint();
  const isEdit = Boolean(record?.id);

  useEffect(() => {
    if (!open) return;
    (async () => {
      try {
        const [eqRes, muRes] = await Promise.all([
          equipmentsApi.listEquipments({ page: 1, limit: 200, order_by: 'name', order_dir: 'ASC' }),
          musclesApi.listMuscles({ page: 1, limit: 200, order_by: 'name', order_dir: 'ASC' }),
        ]);
        setEquipments(eqRes.data || []);
        setMuscles(muRes.data || []);
      } catch (e) {
        message.error(e?.message || 'Không tải được options');
      }
    })();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    if (record?.id) {
      form.setFieldsValue({
        name: record.name,
        summary: record.summary || '',
        difficulty: record.difficulty,
        force: record.force,
        grips: record.grips,
        mechanic: record.mechanic,
        demo_video_1: record.demo_video_1 || '',
        demo_video_2: record.demo_video_2 || '',
        video_url: record.video_url || '',
        thumbnail: record.thumbnail || '',
        content: normalizeRichContent(record.content || ''),
        status: record.status || 'active',
        equipment_id: record.equipment_id || undefined,
        primary_muscle_ids: record.primary_muscle_ids || [],
        secondary_muscle_ids: record.secondary_muscle_ids || [],
        tertiary_muscle_ids: record.tertiary_muscle_ids || [],
        steps: (record.steps || []).map((s) => ({ content: s.content })),
      });
    } else {
      form.resetFields();
      form.setFieldsValue({
        difficulty: 'novice',
        force: 'pull',
        grips: 'overhand',
        mechanic: 'compound',
        status: 'active',
        steps: [],
        primary_muscle_ids: [],
        secondary_muscle_ids: [],
        tertiary_muscle_ids: [],
      });
    }
  }, [open, record, form]);

  const buildPayload = (values) => ({
    name: values.name,
    summary: values.summary || '',
    difficulty: values.difficulty,
    force: values.force,
    grips: values.grips,
    mechanic: values.mechanic,
    demo_video_1: values.demo_video_1 || '',
    demo_video_2: values.demo_video_2 || '',
    video_url: values.video_url || '',
    thumbnail: values.thumbnail || '',
    content: values.content || '',
    status: values.status || 'active',
    equipment_id: values.equipment_id || null,
    primary_muscle_ids: values.primary_muscle_ids || [],
    secondary_muscle_ids: values.secondary_muscle_ids || [],
    tertiary_muscle_ids: values.tertiary_muscle_ids || [],
    steps: (values.steps || [])
      .filter((s) => s?.content?.trim())
      .map((s) => ({ content: s.content.trim() })),
  });

  const handleSubmit = async (submittedValues) => {
    setLoading(true);
    try {
      const values = { ...form.getFieldsValue(true), ...submittedValues };
      const payload = buildPayload(values);
      if (isEdit) {
        await exercisesApi.updateExercise(record.id, payload);
        message.success('Exercise updated');
      } else {
        await exercisesApi.createExercise(payload);
        message.success('Exercise created');
      }
      onSaved?.();
      onClose?.();
    } catch (e) {
      message.error(e?.message || 'Thao tác thất bại');
    } finally {
      setLoading(false);
    }
  };

  const muscleOptions = muscles.map((m) => ({ value: m.id, label: m.name }));

  const tabItems = [
    {
      key: 'basic',
      label: 'Basic',
      forceRender: true,
      children: (
        <>
          <Form.Item label="Name" name="name" rules={[{ required: true, message: 'Required' }]}>
            <Input maxLength={200} showCount />
          </Form.Item>
          <Form.Item label="Summary" name="summary">
            <Input.TextArea rows={2} maxLength={500} showCount placeholder="Short intro shown on list/card" />
          </Form.Item>
          <Space wrap size="large" style={{ width: '100%' }}>
            <Form.Item label="Difficulty" name="difficulty" rules={[{ required: true }]} style={{ minWidth: 160 }}>
              <Select
                options={[
                  { value: 'novice', label: 'Novice' },
                  { value: 'intermediate', label: 'Intermediate' },
                  { value: 'advanced', label: 'Advanced' },
                ]}
              />
            </Form.Item>
            <Form.Item label="Force" name="force" rules={[{ required: true }]} style={{ minWidth: 120 }}>
              <Select
                options={[
                  { value: 'pull', label: 'Pull' },
                  { value: 'push', label: 'Push' },
                  { value: 'static', label: 'Static' },
                ]}
              />
            </Form.Item>
            <Form.Item label="Grips" name="grips" rules={[{ required: true }]} style={{ minWidth: 140 }}>
              <Select
                options={[
                  { value: 'overhand', label: 'Overhand' },
                  { value: 'underhand', label: 'Underhand' },
                  { value: 'neutral', label: 'Neutral' },
                  { value: 'mixed', label: 'Mixed' },
                ]}
              />
            </Form.Item>
            <Form.Item label="Mechanic" name="mechanic" rules={[{ required: true }]} style={{ minWidth: 140 }}>
              <Select
                options={[
                  { value: 'compound', label: 'Compound' },
                  { value: 'isolation', label: 'Isolation' },
                ]}
              />
            </Form.Item>
          </Space>
          <Space wrap size="large" style={{ width: '100%' }}>
            <Form.Item label="Equipment" name="equipment_id" style={{ minWidth: 240 }}>
              <Select
                allowClear
                showSearch
                optionFilterProp="label"
                placeholder="Optional"
                options={equipments.map((e) => ({ value: e.id, label: e.name }))}
              />
            </Form.Item>
            <Form.Item label="Status" name="status" style={{ minWidth: 140 }}>
              <Select
                options={[
                  { value: 'active', label: 'Đang hoạt động' },
                  { value: 'inactive', label: 'Inactive' },
                ]}
              />
            </Form.Item>
          </Space>
        </>
      ),
    },
    {
      key: 'media',
      label: 'Media',
      forceRender: true,
      children: (
        <>
          <MediaUrlField
            label="Demo video 1 (MP4)"
            name="demo_video_1"
            form={form}
            accept="video/mp4,video/webm,video/*,image/gif,image/*"
          />
          <MediaUrlField
            label="Demo video 2 (MP4)"
            name="demo_video_2"
            form={form}
            accept="video/mp4,video/webm,video/*,image/gif,image/*"
          />
          <Form.Item label="Video URL (YouTube / embed)" name="video_url">
            <Input placeholder="https://www.youtube.com/watch?v=..." />
          </Form.Item>
          <MediaUrlField label="Thumbnail / poster" name="thumbnail" form={form} />
        </>
      ),
    },
    {
      key: 'steps',
      label: 'Steps',
      forceRender: true,
      children: (
        <Form.List name="steps">
          {(fields, { add, remove }) => (
            <>
              <Button type="dashed" icon={<PlusOutlined />} onClick={() => add()} style={{ marginBottom: 12 }}>
                Add step
              </Button>
              {fields.map((field, index) => (
                <div key={field.key} style={{ display: 'flex', gap: 8, marginBottom: 12, alignItems: 'flex-start' }}>
                  <span style={{ marginTop: 8, fontWeight: 600, width: 24, flexShrink: 0 }}>{index + 1}.</span>
                  <Form.Item
                    {...field}
                    name={[field.name, 'content']}
                    rules={[{ required: true, message: 'Required' }]}
                    style={{ flex: 1, marginBottom: 0, minWidth: 0 }}
                  >
                    <Input.TextArea rows={2} placeholder={`Step ${index + 1} instruction`} />
                  </Form.Item>
                  <Button
                    danger
                    icon={<DeleteOutlined />}
                    onClick={() => remove(field.name)}
                    style={{ marginTop: 4, flexShrink: 0 }}
                  />
                </div>
              ))}
            </>
          )}
        </Form.List>
      ),
    },
    {
      key: 'muscles',
      label: 'Nhóm cơ',
      forceRender: true,
      children: (
        <>
          <Form.Item label="Primary muscles" name="primary_muscle_ids">
            <Select mode="multiple" showSearch optionFilterProp="label" options={muscleOptions} placeholder="Main target" />
          </Form.Item>
          <Form.Item label="Secondary muscles" name="secondary_muscle_ids">
            <Select mode="multiple" showSearch optionFilterProp="label" options={muscleOptions} placeholder="Supporting muscles" />
          </Form.Item>
          <Form.Item label="Tertiary muscles" name="tertiary_muscle_ids">
            <Select mode="multiple" showSearch optionFilterProp="label" options={muscleOptions} placeholder="Optional" />
          </Form.Item>
        </>
      ),
    },
    {
      key: 'content',
      label: 'Long content',
      forceRender: true,
      children: (
        <Form.Item name="content" style={{ marginBottom: 0 }}>
          <RichTextEditor minHeight={280} placeholder="Setup, performing, tips..." />
        </Form.Item>
      ),
    },
  ];

  return (
    <Modal
      title={isEdit ? 'Edit exercise' : 'Thêm bài tập'}
      open={open}
      onCancel={onClose}
      width={screens.lg ? 920 : '95%'}
      destroyOnClose
      styles={{ body: { maxHeight: '70vh', overflowY: 'auto' } }}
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
        <Tabs destroyInactiveTabPane={false} items={tabItems} />
      </Form>
    </Modal>
  );
}
