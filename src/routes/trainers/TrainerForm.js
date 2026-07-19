import React, { useEffect, useState } from 'react';
import { Button, Form, Grid, Input, InputNumber, Modal, Select, Switch, message } from 'antd';
import * as gymApi from '../../api/gym';
import * as usersApi from '../../api/users';

export default function TrainerForm({ open, record, branches, onClose, onSaved }) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState([]);
  const screens = Grid.useBreakpoint();
  const isEdit = Boolean(record?.id);

  useEffect(() => {
    if (!open) return;
    usersApi
      .listUsers({ page: 1, limit: 100, order_by: 'id', order_dir: 'DESC' })
      .then((res) => setUsers(res.data || []))
      .catch(() => setUsers([]));
    if (record?.id) {
      form.setFieldsValue({
        user_id: record.user_id,
        branch_id: record.branch_id || undefined,
        display_name: record.display_name,
        title: record.title,
        bio: record.bio,
        specialties: record.specialties,
        certifications: record.certifications,
        years_experience: record.years_experience || 0,
        is_public: record.is_public !== false,
      });
    } else {
      form.resetFields();
      form.setFieldsValue({ is_public: true, years_experience: 0 });
    }
  }, [open, record, form]);

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      if (isEdit) {
        const payload = {
          display_name: values.display_name,
          title: values.title || '',
          bio: values.bio || '',
          specialties: values.specialties || '',
          certifications: values.certifications || '',
          years_experience: Number(values.years_experience) || 0,
          is_public: values.is_public,
        };
        if (values.branch_id) {
          payload.branch_id = values.branch_id;
        } else {
          payload.clear_branch = true;
        }
        await gymApi.updateTrainer(record.id, payload);
        message.success('Trainer updated');
      } else {
        await gymApi.createTrainer({
          user_id: values.user_id,
          branch_id: values.branch_id || null,
          display_name: values.display_name,
          title: values.title || '',
          bio: values.bio || '',
          specialties: values.specialties || '',
          certifications: values.certifications || '',
          years_experience: Number(values.years_experience) || 0,
          is_public: values.is_public,
        });
        message.success('Trainer created (role pt assigned)');
      }
      onSaved?.();
      onClose?.();
    } catch (e) {
      message.error(e?.message || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title={isEdit ? 'Edit trainer' : 'New trainer'}
      open={open}
      onCancel={onClose}
      width={screens.md ? 640 : '95%'}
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
      <Form form={form} layout="vertical" onFinish={handleSubmit} style={{ marginTop: 8 }}>
        {!isEdit ? (
          <Form.Item label="User account" name="user_id" rules={[{ required: true, message: 'Required' }]}>
            <Select
              showSearch
              optionFilterProp="label"
              options={users.map((u) => ({
                value: u.id,
                label: `${u.email}${u.name ? ` · ${u.name}` : ''}`,
              }))}
            />
          </Form.Item>
        ) : (
          <Form.Item label="User">
            <Input value={`${record.email || ''} (#${record.user_id})`} disabled />
          </Form.Item>
        )}
        <Form.Item label="Branch" name="branch_id">
          <Select
            allowClear
            options={(branches || []).map((b) => ({ value: b.id, label: b.name }))}
            placeholder="Assign club"
          />
        </Form.Item>
        <Form.Item label="Display name" name="display_name" rules={[{ required: true, message: 'Required' }]}>
          <Input maxLength={200} />
        </Form.Item>
        <Form.Item label="Title" name="title">
          <Input placeholder="Strength coach" />
        </Form.Item>
        <Form.Item label="Specialties" name="specialties">
          <Input placeholder="hypertrophy, powerlifting, rehab" />
        </Form.Item>
        <Form.Item label="Certifications" name="certifications">
          <Input />
        </Form.Item>
        <Form.Item label="Years experience" name="years_experience">
          <InputNumber min={0} max={50} style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item label="Bio" name="bio">
          <Input.TextArea rows={4} />
        </Form.Item>
        <Form.Item label="Public profile" name="is_public" valuePropName="checked">
          <Switch />
        </Form.Item>
      </Form>
    </Modal>
  );
}
