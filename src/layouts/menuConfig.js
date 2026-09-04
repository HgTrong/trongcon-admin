import React from 'react';
import {
  HomeOutlined,
  UserOutlined,
  FileTextOutlined,
  SettingOutlined,
  TeamOutlined,
  ReadOutlined,
  ToolOutlined,
  AppstoreOutlined,
  FireOutlined,
  CalendarOutlined,
  CalculatorOutlined,
  PieChartOutlined,
  ThunderboltOutlined,
  ScheduleOutlined,
  FundOutlined,
  LineChartOutlined,
  BankOutlined,
  IdcardOutlined,
  QrcodeOutlined,
  CrownOutlined,
  MailOutlined,
  QuestionCircleOutlined,
  UserAddOutlined,
  CheckCircleOutlined,
} from '@ant-design/icons';

/** Parent submenu keys that should stay open for the current route. */
export function getOpenKeysForPath(pathname, items = getMenuItems()) {
  const keys = [];
  for (const item of items) {
    if (!item?.children?.length) continue;
    const match = item.children.some(
      (child) =>
        typeof child.key === 'string' &&
        (pathname === child.key || pathname.startsWith(`${child.key}/`)),
    );
    if (match) keys.push(item.key);
  }
  return keys;
}

export function getMenuItems() {
  return [
    {
      key: '/app/home',
      icon: <HomeOutlined />,
      label: 'Trang chủ',
    },
    {
      key: '/app/revenue',
      icon: <FundOutlined />,
      label: 'Doanh thu',
    },
    {
      key: 'users',
      icon: <UserOutlined />,
      label: 'Người dùng',
      children: [
        {
          key: '/app/users',
          icon: <TeamOutlined />,
          label: 'Danh sách user',
        },
        {
          key: '/app/subscription-plans',
          icon: <CrownOutlined />,
          label: 'Gói Premium',
        },
        {
          key: '/app/user-subscriptions',
          icon: <ScheduleOutlined />,
          label: 'Đăng ký Premium',
        },
      ],
    },
    {
      key: 'gym',
      icon: <BankOutlined />,
      label: 'Phòng tập',
      children: [
        {
          key: '/app/branches',
          icon: <BankOutlined />,
          label: 'Chi nhánh',
        },
        {
          key: '/app/trainers',
          icon: <IdcardOutlined />,
          label: 'HLV (PT)',
        },
        {
          key: '/app/gym-membership-plans',
          icon: <IdcardOutlined />,
          label: 'Gói thẻ hội viên',
        },
        {
          key: '/app/walk-in-register',
          icon: <UserAddOutlined />,
          label: 'Đăng ký tại quầy',
        },
        {
          key: '/app/user-gym-memberships',
          icon: <ScheduleOutlined />,
          label: 'Hội viên gym',
        },
        {
          key: '/app/gym-check-ins',
          icon: <QrcodeOutlined />,
          label: 'QR Check-in',
        },
        {
          key: '/app/session-reviews',
          icon: <CheckCircleOutlined />,
          label: 'Buổi tập chờ duyệt',
        },
        {
          key: '/app/group-classes',
          icon: <CalendarOutlined />,
          label: 'Lớp nhóm',
        },
        {
          key: '/app/user-pt-packages',
          icon: <IdcardOutlined />,
          label: 'Gói PT đã bán',
        },
        {
          key: '/app/revenue-share',
          icon: <PieChartOutlined />,
          label: 'Chia doanh thu',
        },
        {
          key: '/app/pt-earnings',
          icon: <FundOutlined />,
          label: 'Thu nhập PT',
        },
      ],
    },
    {
      key: 'contents',
      icon: <FileTextOutlined />,
      label: 'Nội dung',
      children: [
        {
          key: '/app/articles',
          icon: <ReadOutlined />,
          label: 'Bài viết',
        },
        {
          key: '/app/equipments',
          icon: <ToolOutlined />,
          label: 'Dụng cụ',
        },
        {
          key: '/app/muscles',
          icon: <AppstoreOutlined />,
          label: 'Nhóm cơ',
        },
        {
          key: '/app/foods',
          icon: <FireOutlined />,
          label: 'Thực phẩm',
        },
        {
          key: '/app/exercises',
          icon: <ThunderboltOutlined />,
          label: 'Bài tập',
        },
        {
          key: '/app/routines',
          icon: <ScheduleOutlined />,
          label: 'Giáo án',
        },
        {
          key: '/app/workouts',
          icon: <FundOutlined />,
          label: 'Buổi tập',
        },
        {
          key: '/app/meal-plans',
          icon: <CalendarOutlined />,
          label: 'Thực đơn',
        },
      ],
    },
    {
      key: 'tools',
      icon: <CalculatorOutlined />,
      label: 'Công cụ',
      children: [
        {
          key: '/app/tools/calorie',
          icon: <CalculatorOutlined />,
          label: 'Tính calo',
        },
        {
          key: '/app/tools/macros',
          icon: <PieChartOutlined />,
          label: 'Tính macro',
        },
        {
          key: '/app/tools/one-rep-max',
          icon: <LineChartOutlined />,
          label: 'Tính 1RM',
        },
      ],
    },
    {
      key: 'systems',
      icon: <SettingOutlined />,
      label: 'Hệ thống',
      children: [
        {
          key: '/app/email-templates',
          icon: <MailOutlined />,
          label: 'Mẫu email',
        },
        {
          key: '/app/faqs',
          icon: <QuestionCircleOutlined />,
          label: 'FAQ',
        },
        {
          key: '/app/categories',
          icon: <AppstoreOutlined />,
          label: 'Danh mục',
        },
      ],
    },
  ];
}
