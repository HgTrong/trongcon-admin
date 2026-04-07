import React, { useEffect, useMemo, useState } from 'react';
import { Button, Col, Form, Grid, Input, Modal, Radio, Row, Select, message } from 'antd';
import * as usersApi from '../../api/users';

const formLayout = {
  labelCol: { xs: 24, sm: 24, md: 6, lg: 6 },
  wrapperCol: { xs: 24, sm: 24, md: 16, lg: 16 },
};

const GENDER_OPTS = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
  { value: 'prefer_not_to_say', label: 'Prefer not to say' },
];

const LANGUAGE_OPTS = [
  { value: 'en', label: 'English' },
  { value: 'vi', label: 'Vietnamese' },
];

export default function UsersForm({ open, record, onClose, onSaved }) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const screens = Grid.useBreakpoint();
  const isEdit = Boolean(record?.id);

  const languageOptions = useMemo(() => {
    const base = [...LANGUAGE_OPTS];
    const code = record?.language;
    if (code && !base.some((o) => o.value === code)) {
      base.push({ value: code, label: code });
    }
    return base;
  }, [record]);

  useEffect(() => {
    if (!open) return;
    if (record?.id) {
      form.setFieldsValue({
        email: record.email,
        name: record.name,
        first_name: record.first_name,
        last_name: record.last_name,
        gender: record.gender || undefined,
        language: record.language || 'en',
        account_type: record.account_type || 'free',
      });
    } else {
      form.resetFields();
      form.setFieldsValue({
        language: 'en',
        account_type: 'free',
      });
    }
  }, [open, record, form]);

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      if (isEdit) {
        await usersApi.updateUser(record.id, {
          email: values.email,
          name: values.name || '',
          first_name: values.first_name || '',
          last_name: values.last_name || '',
          gender: values.gender || '',
          language: values.language || '',
          account_type: values.account_type || '',
        });
        message.success('User updated');
      } else {
        await usersApi.createUser({
          email: values.email,
          password: values.password,
          name: values.name || '',
          first_name: values.first_name || '',
          last_name: values.last_name || '',
          gender: values.gender || '',
          language: values.language || 'en',
          account_type: values.account_type || 'free',
        });
        message.success('User created');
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
      title={isEdit ? 'Edit user' : 'Add user'}
      open={open}
      maskClosable
      onCancel={handleCancel}
      width={screens.md ? '60%' : '95%'}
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
      <Form
        {...formLayout}
        form={form}
        layout="horizontal"
        labelAlign="left"
        colon={false}
        onFinish={handleSubmit}
        style={{ marginTop: 8 }}
      >
        <Row gutter={[16, 0]}>
          <Col xs={24} md={12}>
            <Form.Item
              label="Last name"
              name="last_name"
              labelCol={{ span: 24 }}
              wrapperCol={{ span: 24 }}
              rules={[{ max: 128, message: 'Max 128 characters' }]}
            >
              <Input maxLength={128} />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item
              label="First name"
              name="first_name"
              labelCol={{ span: 24 }}
              wrapperCol={{ span: 24 }}
              rules={[{ max: 128, message: 'Max 128 characters' }]}
            >
              <Input maxLength={128} />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          label="Email"
          name="email"
          rules={[
            { required: true, message: 'Required' },
            { type: 'email', message: 'Invalid email' },
          ]}
        >
          <Input />
        </Form.Item>

        {!isEdit && (
          <Form.Item
            label="Password"
            name="password"
            rules={[{ required: true, min: 6, message: 'At least 6 characters' }]}
          >
            <Input.Password placeholder="••••••" autoComplete="new-password" />
          </Form.Item>
        )}

        <Form.Item label="Display name" name="name" rules={[{ max: 255 }]}>
          <Input placeholder="Optional" maxLength={255} />
        </Form.Item>

        <Form.Item label="Gender" name="gender">
          <Select allowClear placeholder="Select gender" options={GENDER_OPTS} />
        </Form.Item>

        <Form.Item label="Language" name="language">
          <Select
            showSearch
            optionFilterProp="label"
            placeholder="Select language"
            options={languageOptions}
          />
        </Form.Item>

        <Form.Item
          label="Account type"
          name="account_type"
          rules={[{ required: true, message: 'Required' }]}
        >
          <Radio.Group>
            <Radio value="free">Free account</Radio>
            <Radio value="premium">Premium account</Radio>
          </Radio.Group>
        </Form.Item>
      </Form>
    </Modal>
  );
}
