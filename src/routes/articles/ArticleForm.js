import React, { useCallback, useEffect, useState } from 'react';
import { Button, Form, Grid, Image, Input, Modal, Select, Space, Switch, Tabs, Typography, Upload, message } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import * as articlesApi from '../../api/articles';
import * as usersApi from '../../api/users';
import * as categoriesApi from '../../api/categories';
import * as uploadApi from '../../api/upload';
import { slugPreview } from '../../utils/slugPreview';

const { Text } = Typography;

const draggerStyle = { padding: '20px 16px', minHeight: 100 };

// ReactQuill toolbar với chọn size, font, màu chữ, màu nền, căn lề...
const quillModules = {
  toolbar: [
    [{ header: [1, 2, 3, 4, 5, false] }],
    [{ font: [] }],
    [{ size: ['small', false, 'large', 'huge'] }],
    ['bold', 'italic', 'underline', 'strike'],
    [{ color: [] }, { background: [] }],
    [{ script: 'sub' }, { script: 'super' }],
    [{ align: [] }],
    [{ list: 'ordered' }, { list: 'bullet' }],
    ['blockquote', 'code-block'],
    ['link'],
    ['clean'],
  ],
};

const quillFormats = [
  'header',
  'font',
  'size',
  'bold',
  'italic',
  'underline',
  'strike',
  'color',
  'background',
  'script',
  'align',
  'list',
  'bullet',
  'blockquote',
  'code-block',
  'link',
];

export default function ArticleForm({ open, record, onClose, onSaved }) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [userOptions, setUserOptions] = useState([]);
  const [categoryOptions, setCategoryOptions] = useState([]);
  const [savedSlug, setSavedSlug] = useState('');
  const screens = Grid.useBreakpoint();
  const isEdit = Boolean(record?.id);
  const titleWatch = Form.useWatch('title', form);
  const thumbnailWatch = Form.useWatch('thumbnail', form);
  const [slugHint, setSlugHint] = useState('');

  useEffect(() => {
    setSlugHint(slugPreview(titleWatch || ''));
  }, [titleWatch]);

  const loadRefs = useCallback(async () => {
    try {
      const [usersRes, catRes] = await Promise.all([
        usersApi.listUsers({ page: 1, limit: 500 }),
        categoriesApi.listCategories({ page: 1, limit: 500 }),
      ]);
      const users = usersRes.data || [];
      const cats = catRes.data || [];
      setUserOptions(users.map((u) => ({ value: u.id, label: `${u.email} (#${u.id})` })));
      setCategoryOptions(cats.map((c) => ({ value: c.id, label: `${c.name} (#${c.id})` })));
    } catch (e) {
      message.error(e?.message || 'Không tải được users/categories');
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    loadRefs();
  }, [open, loadRefs]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    (async () => {
      if (record?.id) {
        setLoadingDetail(true);
        try {
          const full = await articlesApi.getArticle(record.id);
          if (cancelled) return;
          setSavedSlug(full.slug || '');
          form.setFieldsValue({
            title: full.title,
            subtitle: full.subtitle || '',
            thumbnail: full.thumbnail || '',
            video: full.video || '',
            content: full.content || '',
            user_id: full.user_id,
            category_id: full.category_id,
            featured: Boolean(full.featured),
          });
        } catch (e) {
          message.error(e?.message || 'Không tải được article');
        } finally {
          if (!cancelled) setLoadingDetail(false);
        }
      } else {
        setSavedSlug('');
        form.resetFields();
        form.setFieldsValue({
          subtitle: '',
          content: '',
          thumbnail: '',
          video: '',
          featured: false,
        });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open, record, form]);

  const doUpload = async (file, folder, field) => {
    try {
      const url = await uploadApi.uploadFile(file, folder);
      form.setFieldsValue({ [field]: url });
      message.success('Uploaded');
    } catch (e) {
      message.error(e?.message || 'Upload failed');
    }
  };

  const handleSubmit = async (submittedValues) => {
    setLoading(true);
    try {
      const values = { ...form.getFieldsValue(true), ...submittedValues };
      const body = {
        title: values.title,
        subtitle: values.subtitle || '',
        thumbnail: values.thumbnail || '',
        video: values.video || '',
        content: values.content || '',
        user_id: values.user_id,
        category_id: values.category_id,
        featured: Boolean(values.featured),
      };
      if (isEdit) {
        await articlesApi.updateArticle(record.id, body);
        message.success('Article updated');
      } else {
        await articlesApi.createArticle(body);
        message.success('Article created');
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
    setSavedSlug('');
    onClose?.();
  };

  const postTab = (
    <>
      <Form.Item label="Title" name="title" rules={[{ required: true, message: 'Required' }]}>
        <Input maxLength={500} showCount placeholder="Title" />
      </Form.Item>
      <Form.Item label="Slug">
        <Input
          readOnly
          placeholder="Auto from title"
          value={isEdit ? savedSlug : slugHint}
        />
        <Text type="secondary" style={{ fontSize: 12 }}>
          Generated on save; suffix added if duplicate.
        </Text>
      </Form.Item>
      <Form.Item label="Sub title" name="subtitle">
        <Input maxLength={1000} showCount placeholder="Optional" />
      </Form.Item>
      <Form.Item label="Category" name="category_id" rules={[{ required: true, message: 'Required' }]}>
        <Select showSearch optionFilterProp="label" placeholder="Select category" options={categoryOptions} />
      </Form.Item>
      <Form.Item label="User" name="user_id" rules={[{ required: true, message: 'Required' }]}>
        <Select showSearch optionFilterProp="label" placeholder="Select user" options={userOptions} />
      </Form.Item>
      <Form.Item
        label="Featured on homepage slider"
        name="featured"
        valuePropName="checked"
        tooltip="Show this article in the featured slider on the articles page"
      >
        <Switch />
      </Form.Item>
      <Form.Item label="Image">
        <Space direction="vertical" size="small" style={{ width: '100%' }}>
          <Upload.Dragger
            style={draggerStyle}
            showUploadList={false}
            accept="image/*"
            beforeUpload={(file) => {
              doUpload(file, 'articles', 'thumbnail');
              return false;
            }}
          >
            {thumbnailWatch ? (
              <Image
                src={thumbnailWatch}
                alt="Thumbnail preview"
                preview={false}
                style={{ maxHeight: 180, objectFit: 'cover' }}
              />
            ) : (
              <>
                <p className="ant-upload-drag-icon" style={{ marginBottom: 4 }}>
                  <PlusOutlined />
                </p>
                <p style={{ margin: 0, fontSize: 13 }}>Choose image</p>
              </>
            )}
          </Upload.Dragger>
          <Form.Item name="thumbnail" noStyle>
            <Input placeholder="Or paste image URL" />
          </Form.Item>
        </Space>
      </Form.Item>
      <Form.Item label="Video">
        <Form.Item name="video" rules={[{ required: false }]}>
          <Input placeholder="Video URL (optional)" />
        </Form.Item>
      </Form.Item>
    </>
  );

  const contentTab = (
    <Form.Item
      label="Content"
      name="content"
      rules={[{ required: true, message: 'Required' }]}
      style={{ marginBottom: 0 }}
    >
      <ReactQuill
        theme="snow"
        modules={quillModules}
        formats={quillFormats}
        value={Form.useWatch('content', form) || ''}
        onChange={(val) => form.setFieldsValue({ content: val })}
        style={{ minHeight: 260 }}
      />
    </Form.Item>
  );

  return (
    <Modal
      title={isEdit ? 'Edit article' : 'Add new'}
      open={open}
      maskClosable
      onCancel={handleCancel}
      width={screens.xl ? 920 : screens.lg ? 840 : screens.md ? 720 : '98%'}
      style={{ top: 32 }}
      destroyOnClose
      footer={[
        <Button key="cancel" onClick={handleCancel}>
          Cancel
        </Button>,
        <Button key="submit" type="primary" loading={loading || loadingDetail} onClick={() => form.submit()}>
          Save
        </Button>,
      ]}
    >
      <Form form={form} layout="vertical" preserve onFinish={handleSubmit} style={{ marginTop: 4 }}>
        <Tabs
          defaultActiveKey="post"
          size="small"
          destroyInactiveTabPane={false}
          items={[
            { key: 'post', label: 'Post', children: postTab, forceRender: true },
            { key: 'content', label: 'Full text', children: contentTab, forceRender: true },
          ]}
        />
      </Form>
    </Modal>
  );
}
