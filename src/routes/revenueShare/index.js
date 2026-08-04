import React, { useCallback, useEffect, useState } from 'react';
import { Button, Card, Form, Input, InputNumber, Space, Typography, message } from 'antd';
import { ReloadOutlined, SaveOutlined } from '@ant-design/icons';
import * as gymCommerceApi from '../../api/gymCommerce';

const { Title, Text, Paragraph } = Typography;

export default function RevenueShare() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const s = await gymCommerceApi.getRevenueShare();
      form.setFieldsValue({
        pt_percent: s.pt_percent ?? 40,
        gym_percent: s.gym_percent ?? 60,
        notes: s.notes || '',
      });
    } catch (e) {
      message.error(e?.message || 'Không tải được settings');
    } finally {
      setLoading(false);
    }
  }, [form]);

  useEffect(() => {
    load();
  }, [load]);

  const onSave = async () => {
    try {
      const values = await form.validateFields();
      const pt = Number(values.pt_percent);
      const gym = Number(values.gym_percent);
      if (Math.abs(pt + gym - 100) > 0.01) {
        message.error('PT % + Gym % must equal 100');
        return;
      }
      setSaving(true);
      await gymCommerceApi.updateRevenueShare(values);
      message.success('Đã lưu');
      load();
    } catch (e) {
      if (e?.errorFields) return;
      message.error(e?.message || 'Lưu thất bại');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card loading={loading}>
      <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 16 }} wrap>
        <div>
          <Title level={4} style={{ margin: 0 }}>
            Chia doanh thu
          </Title>
          <Text type="secondary">Split when a member buys a PT package (ledger only — no payouts yet).</Text>
        </div>
        <Button icon={<ReloadOutlined />} onClick={load} />
      </Space>
      <Paragraph type="secondary" style={{ maxWidth: 520 }}>
        Example: PT 40% / Gym 60%. On a $100 package, PT earns $40 in the earnings wallet.
      </Paragraph>
      <Form form={form} layout="vertical" style={{ maxWidth: 360 }}>
        <Form.Item name="pt_percent" label="PT percent" rules={[{ required: true }]}>
          <InputNumber min={0} max={100} addonAfter="%" style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item name="gym_percent" label="Gym percent" rules={[{ required: true }]}>
          <InputNumber min={0} max={100} addonAfter="%" style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item name="notes" label="Notes">
          <Input.TextArea rows={3} />
        </Form.Item>
        <Button type="primary" icon={<SaveOutlined />} loading={saving} onClick={onSave}>
          Save
        </Button>
      </Form>
    </Card>
  );
}
