import React, { useEffect, useState } from 'react';
import { Button, Form, Grid, Input, Modal, Space, Upload, message } from 'antd';
import { InboxOutlined } from '@ant-design/icons';
import * as equipmentsApi from '../../api/equipments';
import * as uploadApi from '../../api/upload';

export default function EquipmentForm({ open, record, onClose, onSaved }) {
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
      });
    } else {
      form.resetFields();
    }
  }, [open, record, form]);

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      if (isEdit) {
        await equipmentsApi.updateEquipment(record.id, {
          name: values.name,
          icon: values.icon || '',
        });
        message.success('Equipment updated');
      } else {
        await equipmentsApi.createEquipment({
          name: values.name,
          icon: values.icon || '',
        });
        message.success('Equipment created');
      }
      onSaved?.();
      onClose?.();
    } catch (e) {
      message.error(e?.message || 'Thao tác thất bại');
    } finally {
      setLoading(false);
    }
  };

  const uploadIcon = async (file) => {
    try {
      const url = await uploadApi.uploadFile(file, 'common');
      form.setFieldsValue({ icon: url });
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
      title={isEdit ? 'Edit equipment' : 'Thêm dụng cụ'}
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

        <Form.Item label="Icon URL">
          <Space.Compact style={{ width: '100%' }}>
            <Form.Item name="icon" noStyle>
              <Input placeholder="URL or upload" />
            </Form.Item>
            <Upload
              showUploadList={false}
              beforeUpload={(f) => {
                uploadIcon(f);
                return false;
              }}
              accept="image/*"
            >
              <Button icon={<InboxOutlined />}>Upload</Button>
            </Upload>
          </Space.Compact>
        </Form.Item>
      </Form>
    </Modal>
  );
}
