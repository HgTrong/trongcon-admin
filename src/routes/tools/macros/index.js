import React, { useMemo, useState } from 'react';
import { Button, Card, Col, Form, InputNumber, Radio, Row, Space, Typography, message } from 'antd';
import { CalculatorOutlined } from '@ant-design/icons';
import * as toolsApi from '../../../api/tools';

const { Title, Text, Paragraph } = Typography;

const PRESET_OPTIONS = [
  { value: 'balanced', label: 'Cân bằng (40/30/30)' },
  { value: 'low_carb', label: 'Ít tinh bột (20/40/40)' },
  { value: 'high_protein', label: 'Nhiều đạm (30/40/30)' },
  { value: 'ketogenic', label: 'Keto (5/25/70)' },
];

function grams(v) {
  return Number(v || 0).toFixed(0);
}

const macroBoxStyle = {
  textAlign: 'center',
  padding: '16px 8px',
};

const macroValueStyle = {
  fontSize: 28,
  fontWeight: 700,
  color: '#1677ff',
  lineHeight: 1.2,
};

export default function MacroCalculator() {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const preset = Form.useWatch('preset', form) || 'balanced';

  const initialValues = useMemo(
    () => ({
      preset: 'balanced',
      daily_calories: 2000,
      meals_per_day: 3,
    }),
    [],
  );

  const handleCalculate = async (values) => {
    setLoading(true);
    try {
      const data = await toolsApi.calculateMacros({
        preset: values.preset,
        daily_calories: values.daily_calories,
        meals_per_day: values.meals_per_day,
      });
      setResult(data);
    } catch (e) {
      message.error(e?.message || 'Tính toán thất bại');
    } finally {
      setLoading(false);
    }
  };

  const pctFromPreset = (key) => {
    const map = {
      balanced: { carb_pct: 40, protein_pct: 30, fat_pct: 30 },
      low_carb: { carb_pct: 20, protein_pct: 40, fat_pct: 40 },
      high_protein: { carb_pct: 30, protein_pct: 40, fat_pct: 30 },
      ketogenic: { carb_pct: 5, protein_pct: 25, fat_pct: 70 },
    };
    return map[preset]?.[key] ?? 0;
  };

  const displayPct = result
    ? { carb: result.carb_pct, protein: result.protein_pct, fat: result.fat_pct }
    : { carb: pctFromPreset('carb_pct'), protein: pctFromPreset('protein_pct'), fat: pctFromPreset('fat_pct') };

  return (
    <Card>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <div>
          <Title level={3} style={{ marginBottom: 4 }}>
            Máy tính macro
          </Title>
          <Paragraph type="secondary" style={{ marginBottom: 0, maxWidth: 720 }}>
            Chia calo ngày thành tinh bột, đạm và chất béo theo tỷ lệ mẫu. Kết quả gồm tổng ngày và mục tiêu mỗi bữa.
          </Paragraph>
        </div>

        <Form form={form} layout="vertical" initialValues={initialValues} onFinish={handleCalculate}>
          <Row gutter={[16, 16]}>
            <Col xs={24} lg={8}>
              <Card title="Phân bổ macro" size="small" style={{ height: '100%' }}>
                <Form.Item name="preset" style={{ marginBottom: 0 }}>
                  <Radio.Group style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {PRESET_OPTIONS.map((opt) => (
                      <Radio key={opt.value} value={opt.value}>
                        {opt.label}
                      </Radio>
                    ))}
                  </Radio.Group>
                </Form.Item>
              </Card>
            </Col>

            <Col xs={24} lg={8}>
              <Card title="Calo mỗi ngày" size="small" style={{ height: '100%' }}>
                <Form.Item label="kcal" name="daily_calories" rules={[{ required: true, message: 'Bắt buộc' }]}>
                  <InputNumber min={800} max={10000} style={{ width: '100%' }} />
                </Form.Item>
                <Form.Item label="Số bữa/ngày" name="meals_per_day" rules={[{ required: true, message: 'Bắt buộc' }]}>
                  <InputNumber min={1} max={12} style={{ width: '100%' }} />
                </Form.Item>
                <Button type="primary" block loading={loading} htmlType="submit" icon={<CalculatorOutlined />}>
                  Tính nhu cầu ngày
                </Button>
              </Card>
            </Col>

            <Col xs={24} lg={8}>
              <Card title="Tỷ lệ macro" size="small" style={{ height: '100%' }}>
                <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                  <div>
                    <Text type="secondary">Tinh bột (Carb)</Text>
                    <div>
                      <Text strong style={{ fontSize: 18 }}>
                        {displayPct.carb}%
                      </Text>
                    </div>
                  </div>
                  <div>
                    <Text type="secondary">Đạm (Protein)</Text>
                    <div>
                      <Text strong style={{ fontSize: 18 }}>
                        {displayPct.protein}%
                      </Text>
                    </div>
                  </div>
                  <div>
                    <Text type="secondary">Chất béo (Fat)</Text>
                    <div>
                      <Text strong style={{ fontSize: 18 }}>
                        {displayPct.fat}%
                      </Text>
                    </div>
                  </div>
                </Space>
              </Card>
            </Col>
          </Row>
        </Form>

        {result && (
          <>
            <Card size="small" className="trongcon-tool-result">
              <Text type="secondary" style={{ display: 'block', textAlign: 'center', marginBottom: 12 }}>
                MỖI BỮA ({result.meals_per_day} bữa/ngày)
              </Text>
              <Row gutter={16}>
                <Col span={8}>
                  <div style={macroBoxStyle}>
                    <Text type="secondary">TINH BỘT</Text>
                    <div style={macroValueStyle}>{grams(result.per_meal_carbs_g)}g</div>
                  </div>
                </Col>
                <Col span={8}>
                  <div style={macroBoxStyle}>
                    <Text type="secondary">ĐẠM</Text>
                    <div style={macroValueStyle}>{grams(result.per_meal_protein_g)}g</div>
                  </div>
                </Col>
                <Col span={8}>
                  <div style={macroBoxStyle}>
                    <Text type="secondary">BÉO</Text>
                    <div style={macroValueStyle}>{grams(result.per_meal_fat_g)}g</div>
                  </div>
                </Col>
              </Row>
            </Card>

            <Card size="small" className="trongcon-tool-highlight">
              <Row gutter={16} align="middle">
                <Col xs={24} md={8}>
                  <Text type="secondary">TỔNG NGÀY</Text>
                  <div>
                    <Text strong>Tinh bột: </Text>
                    <Text style={{ fontSize: 18, color: '#1677ff' }}>{grams(result.daily_carbs_g)}g</Text>
                  </div>
                </Col>
                <Col xs={24} md={8}>
                  <div>
                    <Text strong>Đạm: </Text>
                    <Text style={{ fontSize: 18, color: '#1677ff' }}>{grams(result.daily_protein_g)}g</Text>
                  </div>
                </Col>
                <Col xs={24} md={8}>
                  <div>
                    <Text strong>Béo: </Text>
                    <Text style={{ fontSize: 18, color: '#1677ff' }}>{grams(result.daily_fat_g)}g</Text>
                  </div>
                </Col>
              </Row>
            </Card>
          </>
        )}
      </Space>
    </Card>
  );
}
