import React, { useEffect, useMemo, useState } from 'react';
import { Button, Form, Grid, Input, Modal, Select, message } from 'antd';
import * as musclesApi from '../../api/muscles';
import { slugPreview } from '../../utils/slugPreview';

const REGION_OPTS = [
  { value: 'chest', label: 'Chest' },
  { value: 'back', label: 'Back' },
  { value: 'shoulders', label: 'Shoulders' },
  { value: 'arms', label: 'Arms' },
  { value: 'legs', label: 'Legs' },
  { value: 'core', label: 'Core' },
  { value: 'other', label: 'Other' },
];

export default function MuscleForm({ open, record, onClose, onSaved }) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const screens = Grid.useBreakpoint();
  const isEdit = Boolean(record?.id);
  const nameWatch = Form.useWatch('name', form);

  const slugHint = useMemo(() => slugPreview(nameWatch || record?.name || ''), [nameWatch, record?.name]);

  useEffect(() => {
    if (!open) return;
    if (record?.id) {
      form.setFieldsValue({
        name: record.name,
        region: record.region || 'other',
      });
    } else {
      form.resetFields();
      form.setFieldsValue({ region: 'other' });
    }
  }, [open, record, form]);

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      const payload = {
        name: values.name,
        region: values.region || 'other',
      };
      if (isEdit) {
        await musclesApi.updateMuscle(record.id, payload);
        message.success('Muscle updated');
      } else {
        await musclesApi.createMuscle(payload);
        message.success('Muscle created');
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
      title={isEdit ? 'Edit muscle' : 'Thêm nhóm cơ'}
      open={open}
      maskClosable
      onCancel={handleCancel}
      width={screens.md ? 520 : '95%'}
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
        <Form.Item label="Region" name="region" rules={[{ required: true, message: 'Required' }]}>
          <Select options={REGION_OPTS} />
        </Form.Item>
        {!isEdit && slugHint ? (
          <Form.Item label="Slug preview">
            <Input value={slugHint} disabled />
          </Form.Item>
        ) : null}
        {isEdit && record?.slug ? (
          <Form.Item label="Slug">
            <Input value={record.slug} disabled />
          </Form.Item>
        ) : null}
      </Form>
    </Modal>
  );
}
