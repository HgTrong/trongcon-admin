import React, { useEffect, useState } from 'react';
import { Button, Form, Grid, Input, Modal, message } from 'antd';
import * as musclesApi from '../../api/muscles';

export default function MuscleForm({ open, record, onClose, onSaved }) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const screens = Grid.useBreakpoint();
  const isEdit = Boolean(record?.id);

  useEffect(() => {
    if (!open) return;
    if (record?.id) {
      form.setFieldsValue({ name: record.name });
    } else {
      form.resetFields();
    }
  }, [open, record, form]);

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      if (isEdit) {
        await musclesApi.updateMuscle(record.id, { name: values.name });
        message.success('Muscle updated');
      } else {
        await musclesApi.createMuscle({ name: values.name });
        message.success('Muscle created');
      }
      onSaved?.();
      onClose?.();
    } catch (e) {
      message.error(e?.message || 'Operation failed');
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
      title={isEdit ? 'Edit muscle' : 'New muscle'}
      open={open}
      maskClosable
      onCancel={handleCancel}
      width={screens.md ? 480 : '95%'}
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
      </Form>
    </Modal>
  );
}
