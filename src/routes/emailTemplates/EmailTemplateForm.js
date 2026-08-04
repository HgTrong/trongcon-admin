import React, { useEffect, useState } from 'react';
import { Button, Form, Grid, Input, Modal, Switch, Typography, message } from 'antd';
import * as emailTemplatesApi from '../../api/emailTemplates';

const { TextArea } = Input;
const { Text } = Typography;

export default function EmailTemplateForm({ open, record, onClose, onSaved }) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewHtml, setPreviewHtml] = useState('');
  const [previewSubject, setPreviewSubject] = useState('');
  const screens = Grid.useBreakpoint();
  const isEdit = Boolean(record?.id);

  useEffect(() => {
    if (!open) return;
    if (record?.id) {
      form.setFieldsValue({
        name: record.name,
        key: record.key,
        subject: record.subject,
        body: record.body,
        description: record.description || '',
        is_active: record.is_active !== false,
      });
    } else {
      form.resetFields();
      form.setFieldsValue({ is_active: true, body: '<p>Hi {{.UserName}},</p>\n<p>...</p>' });
    }
  }, [open, record, form]);

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      const payload = {
        name: values.name,
        key: values.key,
        subject: values.subject,
        body: values.body,
        description: values.description || '',
        is_active: Boolean(values.is_active),
      };
      if (isEdit) {
        await emailTemplatesApi.updateEmailTemplate(record.id, payload);
        message.success('Template updated');
      } else {
        await emailTemplatesApi.createEmailTemplate(payload);
        message.success('Template created');
      }
      onSaved?.();
      onClose?.();
    } catch (e) {
      message.error(e?.message || 'Lưu thất bại');
    } finally {
      setLoading(false);
    }
  };

  const onPreview = async () => {
    try {
      const values = await form.validateFields(['subject', 'body', 'key']);
      let sample = {};
      try {
        sample = JSON.parse(form.getFieldValue('sample_json') || '{}');
      } catch {
        message.error('Sample JSON is invalid');
        return;
      }
      const res = await emailTemplatesApi.previewEmailTemplate({
        key: isEdit ? record.key : undefined,
        subject: values.subject,
        body: values.body,
        data: {
          UserName: 'Demo User',
          Email: 'demo@trongcon.vn',
          ...sample,
        },
      });
      setPreviewSubject(res.subject || values.subject);
      setPreviewHtml(res.html || '');
      setPreviewOpen(true);
    } catch (e) {
      if (e?.errorFields) return;
      message.error(e?.message || 'Preview failed');
    }
  };

  return (
    <>
      <Modal
        title={isEdit ? 'Edit email template' : 'New email template'}
        open={open}
        maskClosable
        onCancel={() => {
          form.resetFields();
          onClose?.();
        }}
        width={screens.md ? 820 : '95%'}
        destroyOnClose
        footer={[
          <Button key="preview" onClick={onPreview}>
            Preview
          </Button>,
          <Button
            key="cancel"
            onClick={() => {
              form.resetFields();
              onClose?.();
            }}
          >
            Cancel
          </Button>,
          <Button key="submit" type="primary" loading={loading} onClick={() => form.submit()}>
            {isEdit ? 'Save' : 'Create'}
          </Button>,
        ]}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit} style={{ marginTop: 8 }}>
          <Form.Item label="Name" name="name" rules={[{ required: true, message: 'Required' }]}>
            <Input maxLength={255} showCount placeholder="Welcome email" />
          </Form.Item>
          <Form.Item
            label="Key"
            name="key"
            rules={[{ required: true, message: 'Required' }]}
            extra="Stable slug used by code later, e.g. welcome_email / pt_session_confirmed"
          >
            <Input maxLength={255} placeholder="welcome_email" disabled={isEdit} />
          </Form.Item>
          <Form.Item label="Subject" name="subject" rules={[{ required: true, message: 'Required' }]}>
            <Input maxLength={500} placeholder="Welcome to TrongCon, {{.UserName}}" />
          </Form.Item>
          <Form.Item
            label="HTML body"
            name="body"
            rules={[{ required: true, message: 'Required' }]}
            extra="Go text/template: {{.UserName}}, {{.Email}}, …"
          >
            <TextArea rows={12} placeholder="<p>Hi {{.UserName}}</p>" />
          </Form.Item>
          <Form.Item label="Description" name="description">
            <TextArea rows={2} placeholder="When this email is sent" />
          </Form.Item>
          <Form.Item label="Sample data (JSON, for preview)" name="sample_json" initialValue={'{\n  "UserName": "Demo User"\n}'}>
            <TextArea rows={4} />
          </Form.Item>
          <Form.Item label="Active" name="is_active" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title={previewSubject || 'Preview'}
        open={previewOpen}
        onCancel={() => setPreviewOpen(false)}
        footer={[
          <Button key="close" type="primary" onClick={() => setPreviewOpen(false)}>
            Close
          </Button>,
        ]}
        width={720}
      >
        <Text type="secondary" style={{ display: 'block', marginBottom: 8 }}>
          Subject: {previewSubject || '—'}
        </Text>
        <div
          style={{
            border: '1px solid #303030',
            borderRadius: 8,
            padding: 16,
            background: '#fff',
            color: '#111',
            minHeight: 160,
          }}
          // Admin-only preview of curated templates.
          dangerouslySetInnerHTML={{ __html: previewHtml }}
        />
      </Modal>
    </>
  );
}
