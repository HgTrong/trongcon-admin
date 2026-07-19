import React, { useMemo, useState } from 'react';
import {
  Button,
  Card,
  Col,
  Form,
  InputNumber,
  Radio,
  Row,
  Space,
  Typography,
  message,
} from 'antd';
import { CalculatorOutlined, WarningOutlined } from '@ant-design/icons';
import * as toolsApi from '../../../api/tools';

const { Title, Text, Paragraph } = Typography;

const TRAINING_PERCENTS = [50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100];

const percentCardStyle = {
  textAlign: 'center',
  padding: '12px 8px',
  height: '100%',
};

const percentValueStyle = {
  fontSize: 22,
  fontWeight: 700,
  color: '#1677ff',
  lineHeight: 1.2,
};

export default function OneRepMaxCalculator() {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const units = Form.useWatch('units', form) || 'kg';
  const unitLabel = units === 'lbs' ? 'LBS' : 'KG';

  const initialValues = useMemo(
    () => ({
      units: 'kg',
      reps: 5,
      weight: 45.36,
    }),
    []
  );

  const handleCalculate = async (values) => {
    setLoading(true);
    try {
      const data = await toolsApi.calculateOneRepMax({
        units: values.units,
        reps: values.reps,
        weight: values.weight,
      });
      setResult(data);
    } catch (e) {
      message.error(e?.message || 'Calculation failed');
    } finally {
      setLoading(false);
    }
  };

  const displayOneRM = result?.one_rep_max ?? null;
  const displayPercentages =
    result?.training_percentages ??
    TRAINING_PERCENTS.map((pct) => ({ percent: pct, weight: null }));

  return (
    <Card>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <div>
          <Title level={3} style={{ marginBottom: 4 }}>
            One Rep Max Calculator
          </Title>
          <Paragraph type="secondary" style={{ marginBottom: 8, maxWidth: 720 }}>
            Calculate your one rep max based on your current lifting performance.
          </Paragraph>
          <Text type="danger">
            <WarningOutlined /> Always warm up properly and use a spotter when attempting heavy lifts.
          </Text>
          <div>
            <Text type="secondary" italic>
              *Uses the Brzycki formula for accurate 1RM estimation.
            </Text>
          </div>
        </div>

        <Form form={form} layout="vertical" initialValues={initialValues} onFinish={handleCalculate}>
          <Row gutter={[24, 8]}>
            <Col xs={24} md={8}>
              <Form.Item label="Units" name="units">
                <Radio.Group>
                  <Radio.Button value="kg">KG</Radio.Button>
                  <Radio.Button value="lbs">LBS</Radio.Button>
                </Radio.Group>
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item
                label="Reps Performed"
                name="reps"
                rules={[{ required: true, message: 'Enter reps' }]}
              >
                <InputNumber min={1} max={12} style={{ width: '100%' }} addonAfter="reps" />
              </Form.Item>
            </Col>
            <Col xs={24} md={8}>
              <Form.Item
                label="Weight Lifted"
                name="weight"
                rules={[{ required: true, message: 'Enter weight' }]}
              >
                <InputNumber min={0.1} step={0.1} style={{ width: '100%' }} addonAfter={unitLabel} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item>
            <Button type="primary" size="large" htmlType="submit" loading={loading} icon={<CalculatorOutlined />}>
              Calculate
            </Button>
          </Form.Item>
        </Form>

        {displayOneRM != null && (
          <Card type="inner" className="trongcon-tool-result" style={{ textAlign: 'center' }}>
            <Text type="secondary">YOUR ESTIMATED 1RM</Text>
            <Title level={1} style={{ margin: '8px 0', color: '#1677ff' }}>
              {displayOneRM} {unitLabel}
            </Title>
          </Card>
        )}

        <div>
          <Title level={5} style={{ marginBottom: 16 }}>
            Training Percentages
          </Title>
          <Row gutter={[12, 12]}>
            {displayPercentages.map((item) => (
              <Col key={item.percent} xs={12} sm={8} md={6} lg={4}>
                <Card size="small" style={percentCardStyle}>
                  <div style={percentValueStyle}>{item.percent}%</div>
                  <div style={{ fontWeight: 600, marginTop: 4 }}>
                    {item.weight != null ? `${item.weight} ${unitLabel}` : '—'}
                  </div>
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    of 1RM
                  </Text>
                </Card>
              </Col>
            ))}
          </Row>
        </div>
      </Space>
    </Card>
  );
}
