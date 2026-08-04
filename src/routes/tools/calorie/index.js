import React, { useMemo, useState } from 'react';
import {
  Button,
  Card,
  Col,
  Form,
  InputNumber,
  Row,
  Segmented,
  Select,
  Slider,
  Space,
  Typography,
  message,
} from 'antd';
import { CalculatorOutlined } from '@ant-design/icons';
import * as toolsApi from '../../../api/tools';

const { Title, Text, Paragraph } = Typography;

const ACTIVITY_OPTIONS = [
  { value: 'sedentary', label: 'Ít vận động (ngồi nhiều, ít tập)' },
  { value: 'light', label: 'Nhẹ (tập/sport 1–3 ngày/tuần)' },
  { value: 'moderate', label: 'Trung bình (tập 3–5 ngày/tuần)' },
  { value: 'active', label: 'Năng động (tập nặng 6–7 ngày/tuần)' },
  { value: 'very_active', label: 'Rất năng động (tập rất nặng + công việc chân tay)' },
];

const GOAL_OPTIONS = [
  { value: 'extreme_weight_loss', label: 'Giảm cân mạnh (≈1 kg/tuần)' },
  { value: 'weight_loss', label: 'Giảm cân (≈0.5 kg/tuần)' },
  { value: 'mild_weight_loss', label: 'Giảm nhẹ (≈0.25 kg/tuần)' },
  { value: 'maintain', label: 'Duy trì cân nặng' },
  { value: 'mild_weight_gain', label: 'Tăng nhẹ (≈0.25 kg/tuần)' },
  { value: 'weight_gain', label: 'Tăng cân (≈0.5 kg/tuần)' },
  { value: 'extreme_weight_gain', label: 'Tăng mạnh (≈1 kg/tuần)' },
];

function num(v) {
  return Number(v || 0).toFixed(0);
}

function SliderInput({ value, onChange, min, max, inputWidth = 120 }) {
  return (
    <>
      <InputNumber value={value} onChange={onChange} min={min} max={max} style={{ width: inputWidth, marginBottom: 8 }} />
      <Slider value={value} onChange={onChange} min={min} max={max} />
    </>
  );
}

export default function CalorieCalculator() {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const units = Form.useWatch('units', form) || 'metric';

  const initialValues = useMemo(
    () => ({
      gender: 'male',
      units: 'metric',
      age: 18,
      height: 150,
      weight: 70,
      height_ft: 5,
      height_in: 7,
      weight_lbs: 154,
      activity_level: 'sedentary',
      goal: 'maintain',
    }),
    [],
  );

  const buildPayload = (values) => {
    if (values.units === 'metric') {
      return {
        gender: values.gender,
        units: 'metric',
        age: values.age,
        height: values.height,
        weight: values.weight,
        activity_level: values.activity_level,
        goal: values.goal,
      };
    }
    return {
      gender: values.gender,
      units: 'imperial',
      age: values.age,
      height: values.height_ft,
      height_inches: values.height_in,
      weight: values.weight_lbs,
      activity_level: values.activity_level,
      goal: values.goal,
    };
  };

  const handleCalculate = async (values) => {
    setLoading(true);
    try {
      const data = await toolsApi.calculateTDEE(buildPayload(values));
      setResult(data);
    } catch (e) {
      message.error(e?.message || 'Tính toán thất bại');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <div>
          <Title level={3} style={{ marginBottom: 4 }}>
            Máy tính calo
          </Title>
          <Paragraph type="secondary" style={{ marginBottom: 0, maxWidth: 720 }}>
            Ước lượng nhu cầu calo mỗi ngày theo giới tính, số đo cơ thể, mức độ hoạt động và mục tiêu. Dùng công thức
            Harris–Benedict (hiệu chỉnh) cho BMR, rồi nhân hệ số hoạt động và điều chỉnh theo mục tiêu.
          </Paragraph>
        </div>

        <Form form={form} layout="vertical" initialValues={initialValues} onFinish={handleCalculate}>
          <Row gutter={[24, 8]}>
            <Col xs={24} md={12}>
              <Form.Item label="Giới tính" name="gender">
                <Segmented
                  block
                  options={[
                    { label: 'Nam', value: 'male' },
                    { label: 'Nữ', value: 'female' },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item label="Đơn vị" name="units">
                <Segmented
                  block
                  options={[
                    { label: 'Mét (cm, kg)', value: 'metric' },
                    { label: 'Anh (ft/in, lbs)', value: 'imperial' },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item label="Tuổi (13–99)" name="age">
            <SliderInput min={13} max={99} />
          </Form.Item>

          {units === 'metric' ? (
            <Row gutter={24}>
              <Col xs={24} md={12}>
                <Form.Item label="Chiều cao (cm)" name="height" rules={[{ required: true, message: 'Bắt buộc' }]}>
                  <SliderInput min={100} max={250} inputWidth="100%" />
                </Form.Item>
              </Col>
              <Col xs={24} md={12}>
                <Form.Item label="Cân nặng (kg)" name="weight" rules={[{ required: true, message: 'Bắt buộc' }]}>
                  <SliderInput min={30} max={300} inputWidth="100%" />
                </Form.Item>
              </Col>
            </Row>
          ) : (
            <Row gutter={24}>
              <Col xs={24} md={8}>
                <Form.Item label="Chiều cao (ft)" name="height_ft" rules={[{ required: true, message: 'Bắt buộc' }]}>
                  <InputNumber min={3} max={8} style={{ width: '100%' }} />
                </Form.Item>
              </Col>
              <Col xs={24} md={8}>
                <Form.Item label="Chiều cao (in)" name="height_in" rules={[{ required: true, message: 'Bắt buộc' }]}>
                  <InputNumber min={0} max={11} style={{ width: '100%' }} />
                </Form.Item>
              </Col>
              <Col xs={24} md={8}>
                <Form.Item label="Cân nặng (lbs)" name="weight_lbs" rules={[{ required: true, message: 'Bắt buộc' }]}>
                  <InputNumber min={66} max={660} style={{ width: '100%' }} />
                </Form.Item>
              </Col>
            </Row>
          )}

          <Row gutter={24}>
            <Col xs={24} md={12}>
              <Form.Item label="Mức hoạt động" name="activity_level" rules={[{ required: true, message: 'Bắt buộc' }]}>
                <Select options={ACTIVITY_OPTIONS} />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item label="Mục tiêu" name="goal" rules={[{ required: true, message: 'Bắt buộc' }]}>
                <Select options={GOAL_OPTIONS} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item>
            <Button type="primary" size="large" htmlType="submit" loading={loading} icon={<CalculatorOutlined />}>
              Tính toán
            </Button>
          </Form.Item>
        </Form>

        {result && (
          <Card type="inner" className="trongcon-tool-result" style={{ textAlign: 'center' }}>
            <Text type="secondary">NHU CẦU CALO MỖI NGÀY</Text>
            <Title level={1} style={{ margin: '8px 0', color: '#1677ff' }}>
              {num(result.daily_calories)}
            </Title>
            <Text strong>CALO</Text>
            <div style={{ marginTop: 16 }}>
              <Space size="large" wrap>
                <Text>BMR: {num(result.bmr)}</Text>
                <Text>TDEE: {num(result.tdee)}</Text>
                <Text>Hệ số hoạt động ×{result.activity_factor}</Text>
                <Text>
                  Điều chỉnh mục tiêu: {result.goal_adjustment > 0 ? '+' : ''}
                  {result.goal_adjustment} kcal
                </Text>
              </Space>
            </div>
          </Card>
        )}
      </Space>
    </Card>
  );
}
