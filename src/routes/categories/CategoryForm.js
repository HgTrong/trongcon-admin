import React, { useEffect, useState } from 'react';
import { Button, Form, Grid, Input, Modal, Radio, Select, Space, Upload, message } from 'antd';
import { InboxOutlined } from '@ant-design/icons';
import * as categoriesApi from '../../api/categories';
import * as uploadApi from '../../api/upload';

export default function CategoryForm({ open, record, onClose, onSaved }) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const screens = Grid.useBreakpoint();
  const isEdit = Boolean(record?.id);

  useEffect(() => {
    if (!open) return;
    if (record?.id) {
      form.setFieldsValue({
        name: record.name,
        icon: record.icon || '',
        image: record.image || '',
        status: record.status || 'active',
        type: (record.type || 'article').toLowerCase(),
      });
    } else {
      form.resetFields();
      form.setFieldsValue({
        status: 'active',
        type: 'article',
      });
    }
  }, [open, record, form]);

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      if (isEdit) {
        await categoriesApi.updateCategory(record.id, {
          name: values.name,
          icon: values.icon || '',
          image: values.image || '',
          status: values.status,
          type: values.type || 'article',
        });
        message.success('Category updated');
      } else {
        await categoriesApi.createCategory({
          name: values.name,
          icon: values.icon || '',
          image: values.image || '',
          status: values.status || 'active',
          type: values.type || 'article',
        });
        message.success('Category created');
      }
      onSaved?.();
      onClose?.();
    } catch (e) {
      message.error(e?.message || 'Thao tác thất bại');
    } finally {
      setLoading(false);
    }
  };

  const uploadTo = (field, folder) => async (file) => {
    try {
      const url = await uploadApi.uploadFile(file, folder);
      form.setFieldsValue({ [field]: url });
      message.success('Uploaded');
    } catch (e) {
      message.error(e?.message || 'Upload failed');
    }
  };

  const handleCancel = () => {
    form.resetFields();
    onClose?.();
  };

  return (
    <Modal
      title={isEdit ? 'Edit category' : 'New category'}
      open={open}
      maskClosable
      onCancel={handleCancel}
      width={screens.md ? 560 : '95%'}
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

        <Form.Item label="Icon URL">
          <Space.Compact style={{ width: '100%' }}>
            <Form.Item name="icon" noStyle>
              <Input placeholder="URL or upload" />
            </Form.Item>
            <Upload showUploadList={false} beforeUpload={(f) => { uploadTo('icon', 'categories')(f); return false; }} accept="image/*">
              <Button icon={<InboxOutlined />}>Upload</Button>
            </Upload>
          </Space.Compact>
        </Form.Item>

        <Form.Item label="Cover image URL">
          <Space.Compact style={{ width: '100%' }}>
            <Form.Item name="image" noStyle>
              <Input placeholder="URL or upload" />
            </Form.Item>
            <Upload showUploadList={false} beforeUpload={(f) => { uploadTo('image', 'categories')(f); return false; }} accept="image/*">
              <Button icon={<InboxOutlined />}>Upload</Button>
            </Upload>
          </Space.Compact>
        </Form.Item>

        <Form.Item label="Status" name="status" rules={[{ required: true }]}>
          <Radio.Group>
            <Radio value="active">Active</Radio>
            <Radio value="inactive">Inactive</Radio>
          </Radio.Group>
        </Form.Item>

        <Form.Item label="Type" name="type" rules={[{ required: true, message: 'Required' }]}>
          <Select
            options={[
              { value: 'article', label: 'Article' },
              { value: 'post', label: 'Post' },
            ]}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
}
