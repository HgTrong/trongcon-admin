import React, { useEffect, useState } from 'react';
import {
  Button,
  Card,
  Col,
  DatePicker,
  Divider,
  Form,
  Input,
  Result,
  Row,
  Select,
  Space,
  Switch,
  Typography,
  message,
} from 'antd';
import { ReloadOutlined, UserAddOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import * as usersApi from '../../api/users';
import * as gymApi from '../../api/gym';
import * as gymCommerceApi from '../../api/gymCommerce';
import { formatVND } from '../../utils/money';

const { Title, Text } = Typography;

const GENDER_OPTS = [
  { value: 'male', label: 'Nam' },
  { value: 'female', label: 'Nữ' },
  { value: 'other', label: 'Khác' },
  { value: 'prefer_not_to_say', label: 'Không muốn tiết lộ' },
];

function randomPassword() {
  // Staff-facing "throwaway" password — the member resets it later via "quên mật khẩu"
  // if they ever want to log in to the app themselves.
  return Math.random().toString(36).slice(-8) + Math.floor(Math.random() * 10);
}

export default function WalkInRegister() {
  const [form] = Form.useForm();
  const [plans, setPlans] = useState([]);
  const [plansLoading, setPlansLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [wantsPT, setWantsPT] = useState(false);
  const [trainers, setTrainers] = useState([]);
  const [trainersLoading, setTrainersLoading] = useState(false);
  const [ptPackages, setPtPackages] = useState([]);
  const [ptPackagesLoading, setPtPackagesLoading] = useState(false);
  const trainerId = Form.useWatch('trainer_id', form);

  const loadPlans = () => {
    setPlansLoading(true);
    gymCommerceApi
      .listMembershipPlans({ limit: 100 })
      .then((res) => setPlans((res.data || []).filter((p) => p.is_active)))
      .catch((e) => message.error(e?.message || 'Không tải được gói hội viên'))
      .finally(() => setPlansLoading(false));
  };

  useEffect(() => {
    loadPlans();
  }, []);

  useEffect(() => {
    if (!wantsPT) return;
    setTrainersLoading(true);
    gymApi
      .listTrainers({ limit: 100 })
      .then((res) => setTrainers(res.data || []))
      .catch((e) => message.error(e?.message || 'Không tải được danh sách HLV'))
      .finally(() => setTrainersLoading(false));
  }, [wantsPT]);

  useEffect(() => {
    if (!trainerId) {
      setPtPackages([]);
      return;
    }
    form.setFieldsValue({ pt_package_id: undefined });
    setPtPackagesLoading(true);
    gymCommerceApi
      .listPTPackagesAdmin({ limit: 100, trainer_id: trainerId })
      .then((res) => setPtPackages((res.data || []).filter((p) => p.is_active)))
      .catch((e) => message.error(e?.message || 'Không tải được gói PT'))
      .finally(() => setPtPackagesLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trainerId]);

  const fillRandomPassword = () => {
    form.setFieldsValue({ password: randomPassword() });
  };

  const startOver = () => {
    setResult(null);
    setWantsPT(false);
    setTrainers([]);
    setPtPackages([]);
    form.resetFields();
    fillRandomPassword();
  };

  const handleSubmit = async (values) => {
    setSubmitting(true);
    try {
      const created = await usersApi.createUser({
        email: values.email,
        password: values.password,
        first_name: values.first_name || '',
        last_name: values.last_name || '',
        date_of_birth: values.date_of_birth ? values.date_of_birth.format('YYYY-MM-DD') : undefined,
        gender: values.gender || '',
      });
      const user = created?.user || created;

      let membership = null;
      try {
        membership = await gymCommerceApi.createUserGymMembership({
          user_id: user.id,
          plan_id: values.plan_id,
        });
        message.success('Đã đăng ký hội viên và kích hoạt thẻ');
      } catch (membErr) {
        message.error(
          `Đã tạo tài khoản (${user.email}) nhưng gán thẻ hội viên thất bại: ${membErr?.message || 'lỗi không rõ'}. ` +
            'Vào "Hội viên gym" để gán lại cho user này.',
        );
      }

      let ptPackage = null;
      if (wantsPT && values.pt_package_id) {
        try {
          ptPackage = await gymCommerceApi.createUserPTPackage({
            user_id: user.id,
            pt_package_id: values.pt_package_id,
          });
          message.success('Đã đăng ký gói PT và kích hoạt');
        } catch (ptErr) {
          message.error(
            `Đã tạo tài khoản (${user.email}) nhưng gán gói PT thất bại: ${ptErr?.message || 'lỗi không rõ'}. ` +
              'Vào "Gói PT đã bán" để gán lại cho user này.',
          );
        }
      }

      setResult({ user, membership, ptPackage });
    } catch (e) {
      message.error(e?.message || 'Tạo tài khoản thất bại');
    } finally {
      setSubmitting(false);
    }
  };

  if (result) {
    const name =
      result.user.first_name || result.user.last_name
        ? `${result.user.last_name || ''} ${result.user.first_name || ''}`.trim()
        : result.user.email;
    return (
      <Card>
        <Result
          status={result.membership ? 'success' : 'warning'}
          title={result.membership ? 'Đăng ký hội viên thành công' : 'Đã tạo tài khoản'}
          subTitle={
            <Space direction="vertical" size={4}>
              <span>{name}</span>
              {result.membership ? (
                <span>
                  Thẻ hội viên: {result.membership.plan_name || `Gói #${result.membership.gym_membership_plan_id}`}{' '}
                  · hiệu lực đến {dayjs(result.membership.end_date).format('DD/MM/YYYY')}
                </span>
              ) : null}
              {result.ptPackage ? (
                <span>
                  Gói PT: {result.ptPackage.package_title || `Gói #${result.ptPackage.pt_package_id}`}{' '}
                  với {result.ptPackage.trainer_name || 'HLV'} · {result.ptPackage.session_total} buổi · hết hạn{' '}
                  {dayjs(result.ptPackage.expires_at).format('DD/MM/YYYY')}
                </span>
              ) : null}
            </Space>
          }
          extra={[
            <Button key="again" type="primary" icon={<UserAddOutlined />} onClick={startOver}>
              Đăng ký học viên tiếp theo
            </Button>,
          ]}
        />
      </Card>
    );
  }

  return (
    <Card>
      <Space direction="vertical" size="middle" style={{ width: '100%' }}>
        <div>
          <Title level={4} style={{ margin: 0 }}>
            Đăng ký hội viên tại quầy
          </Title>
          <Text type="secondary">
            Dùng khi học viên đến đăng ký trực tiếp — chỉ cần thông tin cơ bản và chọn gói, hệ thống tạo tài
            khoản và kích hoạt thẻ ngay, không qua cổng thanh toán. Có thể đăng ký thêm gói PT với HLV cùng lúc
            nếu học viên muốn tập cùng HLV luôn.
          </Text>
        </div>

        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{ password: randomPassword() }}
          style={{ maxWidth: 640 }}
        >
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item label="Họ" name="last_name" rules={[{ max: 128 }]}>
                <Input maxLength={128} />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item label="Tên" name="first_name" rules={[{ max: 128 }]}>
                <Input maxLength={128} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item label="Ngày sinh (không bắt buộc)" name="date_of_birth">
                <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" placeholder="Chọn ngày sinh" />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item label="Giới tính" name="gender">
                <Select allowClear placeholder="Chọn giới tính" options={GENDER_OPTS} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item
            label="Email"
            name="email"
            rules={[
              { required: true, message: 'Bắt buộc' },
              { type: 'email', message: 'Email không hợp lệ' },
            ]}
            extra="Dùng để học viên đặt lại mật khẩu sau này nếu muốn dùng app."
          >
            <Input />
          </Form.Item>

          <Form.Item
            label="Mật khẩu tạm"
            name="password"
            rules={[{ required: true, min: 6, message: 'Ít nhất 6 ký tự' }]}
            extra="Nhân viên tự đặt — học viên có thể đổi lại sau bằng chức năng quên mật khẩu."
          >
            <Space.Compact style={{ width: '100%' }}>
              <Input.Password autoComplete="new-password" />
              <Button icon={<ReloadOutlined />} onClick={fillRandomPassword}>
                Sinh ngẫu nhiên
              </Button>
            </Space.Compact>
          </Form.Item>

          <Form.Item
            label="Gói hội viên"
            name="plan_id"
            rules={[{ required: true, message: 'Chọn một gói' }]}
          >
            <Select
              loading={plansLoading}
              placeholder="Chọn gói hội viên"
              options={plans.map((p) => ({
                value: p.id,
                label: `${p.name} · ${p.duration_months} tháng · ${formatVND(p.price)}${
                  p.branch_name ? ` · ${p.branch_name}` : ''
                }`,
              }))}
              notFoundContent={plansLoading ? 'Đang tải…' : 'Chưa có gói nào'}
            />
          </Form.Item>

          <Divider style={{ margin: '8px 0 16px' }} />

          <Form.Item label="Đăng ký thêm gói PT (tùy chọn)">
            <Switch
              checked={wantsPT}
              onChange={(checked) => {
                setWantsPT(checked);
                if (!checked) {
                  form.setFieldsValue({ trainer_id: undefined, pt_package_id: undefined });
                }
              }}
            />
          </Form.Item>

          {wantsPT ? (
            <>
              <Form.Item
                label="Huấn luyện viên"
                name="trainer_id"
                rules={[{ required: wantsPT, message: 'Chọn một HLV' }]}
              >
                <Select
                  loading={trainersLoading}
                  placeholder="Chọn HLV"
                  showSearch
                  optionFilterProp="label"
                  options={trainers.map((t) => ({ value: t.id, label: t.display_name }))}
                  notFoundContent={trainersLoading ? 'Đang tải…' : 'Chưa có HLV nào'}
                />
              </Form.Item>

              <Form.Item
                label="Gói PT"
                name="pt_package_id"
                rules={[{ required: wantsPT, message: 'Chọn một gói PT' }]}
              >
                <Select
                  loading={ptPackagesLoading}
                  disabled={!trainerId}
                  placeholder={trainerId ? 'Chọn gói PT' : 'Chọn HLV trước'}
                  options={ptPackages.map((p) => ({
                    value: p.id,
                    label: `${p.title} · ${p.session_count} buổi · ${formatVND(p.price)}`,
                  }))}
                  notFoundContent={ptPackagesLoading ? 'Đang tải…' : 'HLV này chưa có gói nào'}
                />
              </Form.Item>
            </>
          ) : null}

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={submitting} icon={<UserAddOutlined />}>
              Đăng ký &amp; kích hoạt
            </Button>
          </Form.Item>
        </Form>
      </Space>
    </Card>
  );
}
