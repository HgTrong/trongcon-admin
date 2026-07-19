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
  { value: 'sedentary', label: 'Sedentary (little/no exercise)' },
  { value: 'light', label: 'Light (light exercise/sports 1-3 days/week)' },
  { value: 'moderate', label: 'Moderate (moderate exercise/sports 3-5 days/week)' },
  { value: 'active', label: 'Active (hard exercise/sports 6-7 days a week)' },
  { value: 'very_active', label: 'Very Active (very hard exercise/sports & physical job)' },
];

const GOAL_OPTIONS = [
  { value: 'extreme_weight_loss', label: 'Extreme Weight Loss (1 kg/week)' },
  { value: 'weight_loss', label: 'Weight Loss (0.5 kg/week)' },
  { value: 'mild_weight_loss', label: 'Mild Weight Loss (0.25 kg/week)' },
  { value: 'maintain', label: 'Maintain Weight' },
  { value: 'mild_weight_gain', label: 'Mild Weight Gain (0.25 kg/week)' },
  { value: 'weight_gain', label: 'Weight Gain (0.5 kg/week)' },
  { value: 'extreme_weight_gain', label: 'Extreme Weight Gain (1 kg/week)' },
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
    []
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
      message.error(e?.message || 'Calculation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <div>
          <Title level={3} style={{ marginBottom: 4 }}>
            Calorie Calculator
          </Title>
          <Paragraph type="secondary" style={{ marginBottom: 0, maxWidth: 720 }}>
            Calculate daily calorie needs from gender, body metrics, activity level and goal. Uses the
            Harris-Benedict (revised) equation for BMR, then applies activity factor and goal adjustment.
          </Paragraph>
        </div>

        <Form form={form} layout="vertical" initialValues={initialValues} onFinish={handleCalculate}>
          <Row gutter={[24, 8]}>
            <Col xs={24} md={12}>
              <Form.Item label="Gender" name="gender">
                <Segmented
                  block
                  options={[
                    { label: 'Male', value: 'male' },
                    { label: 'Female', value: 'female' },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item label="Units" name="units">
                <Segmented
                  block
                  options={[
                    { label: 'Metric (cm, kg)', value: 'metric' },
                    { label: 'Imperial (ft/in, lbs)', value: 'imperial' },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item label="Age (13–99)" name="age">
            <SliderInput min={13} max={99} />
          </Form.Item>

          {units === 'metric' ? (
            <Row gutter={24}>
              <Col xs={24} md={12}>
                <Form.Item label="Height (cm)" name="height" rules={[{ required: true }]}>
                  <SliderInput min={100} max={250} inputWidth="100%" />
                </Form.Item>
              </Col>
              <Col xs={24} md={12}>
                <Form.Item label="Weight (kg)" name="weight" rules={[{ required: true }]}>
                  <SliderInput min={30} max={300} inputWidth="100%" />
                </Form.Item>
              </Col>
            </Row>
          ) : (
            <Row gutter={24}>
              <Col xs={24} md={8}>
                <Form.Item label="Height (ft)" name="height_ft" rules={[{ required: true }]}>
                  <InputNumber min={3} max={8} style={{ width: '100%' }} />
                </Form.Item>
              </Col>
              <Col xs={24} md={8}>
                <Form.Item label="Height (in)" name="height_in" rules={[{ required: true }]}>
                  <InputNumber min={0} max={11} style={{ width: '100%' }} />
                </Form.Item>
              </Col>
              <Col xs={24} md={8}>
                <Form.Item label="Weight (lbs)" name="weight_lbs" rules={[{ required: true }]}>
                  <InputNumber min={66} max={660} style={{ width: '100%' }} />
                </Form.Item>
              </Col>
            </Row>
          )}

          <Row gutter={24}>
            <Col xs={24} md={12}>
              <Form.Item label="Activity level" name="activity_level" rules={[{ required: true }]}>
                <Select options={ACTIVITY_OPTIONS} />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item label="Goal" name="goal" rules={[{ required: true }]}>
                <Select options={GOAL_OPTIONS} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item>
            <Button type="primary" size="large" htmlType="submit" loading={loading} icon={<CalculatorOutlined />}>
              Calculate
            </Button>
          </Form.Item>
        </Form>

        {result && (
          <Card type="inner" className="trongcon-tool-result" style={{ textAlign: 'center' }}>
            <Text type="secondary">YOUR DAILY CALORIE NEEDS</Text>
            <Title level={1} style={{ margin: '8px 0', color: '#1677ff' }}>
              {num(result.daily_calories)}
            </Title>
            <Text strong>CALORIES</Text>
            <div style={{ marginTop: 16 }}>
              <Space size="large" wrap>
                <Text>BMR: {num(result.bmr)}</Text>
                <Text>TDEE: {num(result.tdee)}</Text>
                <Text>Activity ×{result.activity_factor}</Text>
                <Text>
                  Goal adj: {result.goal_adjustment > 0 ? '+' : ''}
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
