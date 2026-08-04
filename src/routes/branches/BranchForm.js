import React, { useEffect, useState } from 'react';
import {
  Button,
  Col,
  Form,
  Grid,
  Image,
  Input,
  InputNumber,
  Modal,
  Row,
  Space,
  Switch,
  Upload,
  message,
} from 'antd';
import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import * as gymApi from '../../api/gym';
import * as uploadApi from '../../api/upload';

export default function BranchForm({ open, record, onClose, onSaved }) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [gallery, setGallery] = useState([]);
  const [uploading, setUploading] = useState(false);
  const screens = Grid.useBreakpoint();
  const isEdit = Boolean(record?.id);

  useEffect(() => {
    if (!open) return;
    if (record?.id) {
      const g =
        Array.isArray(record.gallery) && record.gallery.length
          ? record.gallery
          : record.image_url
            ? [record.image_url]
            : [];
      setGallery(g);
      form.setFieldsValue({
        name: record.name,
        address: record.address,
        district: record.district,
        city: record.city,
        phone: record.phone,
        email: record.email,
        hours: record.hours,
        description: record.description,
        latitude: record.latitude ?? undefined,
        longitude: record.longitude ?? undefined,
        is_active: record.is_active !== false,
        sort_order: record.sort_order || 0,
      });
    } else {
      form.resetFields();
      setGallery([]);
      form.setFieldsValue({ is_active: true, sort_order: 0 });
    }
  }, [open, record, form]);

  const addGalleryFiles = async (fileList) => {
    setUploading(true);
    try {
      const urls = [];
      for (const file of fileList) {
        const url = await uploadApi.uploadFile(file, 'branches');
        urls.push(url);
      }
      setGallery((prev) => [...prev, ...urls]);
      message.success(`Đã thêm ${urls.length} ảnh`);
    } catch (e) {
      message.error(e?.message || 'Tải ảnh thất bại');
    } finally {
      setUploading(false);
    }
  };

  const removeAt = (idx) => {
    setGallery((prev) => prev.filter((_, i) => i !== idx));
  };

  const setAsCover = (idx) => {
    setGallery((prev) => {
      if (idx <= 0 || idx >= prev.length) return prev;
      const next = [...prev];
      const [picked] = next.splice(idx, 1);
      next.unshift(picked);
      return next;
    });
  };

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      const cover = gallery[0] || '';
      const payload = {
        name: values.name,
        address: values.address,
        district: values.district || '',
        city: values.city || '',
        phone: values.phone || '',
        email: values.email || '',
        hours: values.hours || '',
        description: values.description || '',
        image_url: cover,
        gallery,
        latitude: values.latitude != null && values.latitude !== '' ? Number(values.latitude) : null,
        longitude: values.longitude != null && values.longitude !== '' ? Number(values.longitude) : null,
        clear_coords: values.latitude == null && values.longitude == null && isEdit,
        is_active: values.is_active,
        sort_order: Number(values.sort_order) || 0,
      };
      if (isEdit) {
        await gymApi.updateBranch(record.id, payload);
        message.success('Đã cập nhật chi nhánh');
      } else {
        await gymApi.createBranch(payload);
        message.success('Đã tạo chi nhánh');
      }
      onSaved?.();
      onClose?.();
    } catch (e) {
      message.error(e?.message || 'Thao tác thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title={isEdit ? 'Sửa chi nhánh' : 'Thêm chi nhánh'}
      open={open}
      onCancel={() => {
        form.resetFields();
        onClose?.();
      }}
      width={screens.md ? 760 : '95%'}
      destroyOnClose
      footer={[
        <Button key="cancel" onClick={onClose}>
          Hủy
        </Button>,
        <Button key="submit" type="primary" loading={loading} onClick={() => form.submit()}>
          {isEdit ? 'Lưu' : 'Tạo'}
        </Button>,
      ]}
    >
      <Form form={form} layout="vertical" onFinish={handleSubmit} style={{ marginTop: 8 }}>
        <Form.Item label="Tên chi nhánh" name="name" rules={[{ required: true, message: 'Bắt buộc' }]}>
          <Input maxLength={200} placeholder="TrongCon Quận 1" />
        </Form.Item>
        <Form.Item
          label="Địa chỉ"
          name="address"
          rules={[{ required: true, message: 'Bắt buộc' }]}
          extra="Địa chỉ đầy đủ — dùng cho Google Maps"
        >
          <Input.TextArea rows={2} maxLength={500} placeholder="123 Nguyễn Huệ, Phường Bến Nghé…" />
        </Form.Item>
        <Row gutter={12}>
          <Col xs={24} sm={12}>
            <Form.Item label="Quận / Huyện" name="district">
              <Input maxLength={120} placeholder="Quận 1" />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item label="Thành phố" name="city">
              <Input maxLength={120} placeholder="TP. Hồ Chí Minh" />
            </Form.Item>
          </Col>
        </Row>
        <Row gutter={12}>
          <Col xs={24} sm={12}>
            <Form.Item label="Vĩ độ" name="latitude">
              <InputNumber style={{ width: '100%' }} step={0.000001} placeholder="10.776889" />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item label="Kinh độ" name="longitude">
              <InputNumber style={{ width: '100%' }} step={0.000001} placeholder="106.700806" />
            </Form.Item>
          </Col>
        </Row>
        <Row gutter={12}>
          <Col xs={24} sm={12}>
            <Form.Item label="Điện thoại" name="phone">
              <Input maxLength={64} />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item label="Email" name="email">
              <Input maxLength={255} />
            </Form.Item>
          </Col>
        </Row>
        <Form.Item label="Giờ mở cửa" name="hours">
          <Input placeholder="T2–T6 5:30–21:30 · T7–CN 5:30–20:30" />
        </Form.Item>
        <Form.Item label="Mô tả" name="description">
          <Input.TextArea rows={4} placeholder="Không gian, tiện ích, điểm nổi bật…" />
        </Form.Item>

        <Form.Item
          label="Thư viện ảnh (gallery)"
          extra="Ảnh đầu tiên là ảnh đại diện. Có thể tải nhiều ảnh."
        >
          <Space direction="vertical" style={{ width: '100%' }} size="middle">
            <Upload
              multiple
              showUploadList={false}
              accept="image/*"
              beforeUpload={(file, fileList) => {
                if (file === fileList[fileList.length - 1]) {
                  addGalleryFiles(fileList);
                }
                return false;
              }}
            >
              <Button icon={<PlusOutlined />} loading={uploading}>
                Thêm ảnh
              </Button>
            </Upload>
            {gallery.length === 0 ? (
              <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: 13 }}>Chưa có ảnh</div>
            ) : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                {gallery.map((url, idx) => (
                  <div
                    key={`${url}-${idx}`}
                    style={{
                      width: 120,
                      border: idx === 0 ? '2px solid #da1f27' : '1px solid rgba(255,255,255,0.12)',
                      borderRadius: 8,
                      overflow: 'hidden',
                      background: '#141414',
                    }}
                  >
                    <Image src={url} alt="" width={120} height={80} style={{ objectFit: 'cover' }} />
                    <div style={{ padding: 6, display: 'flex', flexDirection: 'column', gap: 4 }}>
                      <span style={{ fontSize: 11, color: idx === 0 ? '#da1f27' : 'rgba(255,255,255,0.45)' }}>
                        {idx === 0 ? 'Ảnh đại diện' : `Ảnh ${idx + 1}`}
                      </span>
                      <Space size={4}>
                        {idx > 0 ? (
                          <Button type="link" size="small" style={{ padding: 0 }} onClick={() => setAsCover(idx)}>
                            Đặt đại diện
                          </Button>
                        ) : null}
                        <Button
                          type="link"
                          size="small"
                          danger
                          style={{ padding: 0 }}
                          icon={<DeleteOutlined />}
                          onClick={() => removeAt(idx)}
                        />
                      </Space>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Space>
        </Form.Item>

        <Row gutter={12}>
          <Col xs={12}>
            <Form.Item label="Thứ tự" name="sort_order">
              <InputNumber style={{ width: '100%' }} />
            </Form.Item>
          </Col>
          <Col xs={12}>
            <Form.Item label="Đang mở" name="is_active" valuePropName="checked">
              <Switch />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  );
}
