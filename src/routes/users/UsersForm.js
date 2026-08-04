import React, { useEffect, useMemo, useState } from 'react';
import { Avatar, Button, Col, Form, Grid, Input, Modal, Radio, Row, Select, Upload, message } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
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
  const [avatarUrl, setAvatarUrl] = useState('');
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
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
      setAvatarUrl(record.profile_picture || '');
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
      setAvatarUrl('');
      form.resetFields();
      form.setFieldsValue({
        language: 'en',
        account_type: 'free',
      });
    }
  }, [open, record, form]);

  const uploadAvatar = async (file) => {
    if (!record?.id) {
      message.warning('Save the user first, then upload a photo.');
      return false;
    }
    setUploadingAvatar(true);
    try {
      const res = await usersApi.uploadUserAvatar(record.id, file);
      const url = res?.user?.profile_picture || '';
      setAvatarUrl(url);
      message.success('Photo updated');
      onSaved?.();
    } catch (e) {
      message.error(e?.message || 'Upload failed');
    } finally {
      setUploadingAvatar(false);
    }
    return false;
  };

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
          profile_picture: avatarUrl || '',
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
      message.error(e?.message || 'Thao tác thất bại');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    setAvatarUrl('');
    onClose?.();
  };

  const initials = [record?.first_name, record?.last_name]
    .filter(Boolean)
    .map((s) => s[0])
    .join('')
    .toUpperCase() || (record?.email?.[0] || '?').toUpperCase();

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
        {isEdit ? (
          <Form.Item label="Photo" wrapperCol={{ span: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <Avatar src={avatarUrl || undefined} size={72}>
                {!avatarUrl ? initials : null}
              </Avatar>
              <Upload
                showUploadList={false}
                accept="image/*"
                beforeUpload={uploadAvatar}
                disabled={uploadingAvatar}
              >
                <Button icon={<PlusOutlined />} loading={uploadingAvatar}>
                  {avatarUrl ? 'Change photo' : 'Upload photo'}
                </Button>
              </Upload>
            </div>
          </Form.Item>
        ) : null}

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
