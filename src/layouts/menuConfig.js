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
  CrownOutlined,
} from '@ant-design/icons';

export function getMenuItems() {
  return [
    {
      key: '/app/home',
      icon: <HomeOutlined />,
      label: 'Home',
    },
    {
      key: 'users',
      icon: <UserOutlined />,
      label: 'Users',
      children: [
        {
          key: '/app/users',
          icon: <TeamOutlined />,
          label: 'Users',
        },
        {
          key: '/app/subscription-plans',
          icon: <CrownOutlined />,
          label: 'Premium plans',
        },
      ],
    },
    {
      key: 'gym',
      icon: <BankOutlined />,
      label: 'Gym',
      children: [
        {
          key: '/app/branches',
          icon: <BankOutlined />,
          label: 'Branches',
        },
        {
          key: '/app/trainers',
          icon: <IdcardOutlined />,
          label: 'Trainers (PT)',
        },
      ],
    },
    {
      key: 'contents',
      icon: <FileTextOutlined />,
      label: 'Contents',
      children: [
        {
          key: '/app/articles',
          icon: <ReadOutlined />,
          label: 'Articles',
        },
        {
          key: '/app/equipments',
          icon: <ToolOutlined />,
          label: 'Equipments',
        },
        {
          key: '/app/muscles',
          icon: <AppstoreOutlined />,
          label: 'Muscles',
        },
        {
          key: '/app/foods',
          icon: <FireOutlined />,
          label: 'Foods',
        },
        {
          key: '/app/exercises',
          icon: <ThunderboltOutlined />,
          label: 'Exercises',
        },
        {
          key: '/app/routines',
          icon: <ScheduleOutlined />,
          label: 'Routines',
        },
        {
          key: '/app/workouts',
          icon: <FundOutlined />,
          label: 'Workouts',
        },
        {
          key: '/app/meal-plans',
          icon: <CalendarOutlined />,
          label: 'Meal plans',
        },
      ],
    },
    {
      key: 'tools',
      icon: <CalculatorOutlined />,
      label: 'Tools',
      children: [
        {
          key: '/app/tools/calorie',
          icon: <CalculatorOutlined />,
          label: 'Calorie calculator',
        },
        {
          key: '/app/tools/macros',
          icon: <PieChartOutlined />,
          label: 'Macro calculator',
        },
        {
          key: '/app/tools/one-rep-max',
          icon: <LineChartOutlined />,
          label: 'One rep max',
        },
      ],
    },
    {
      key: 'systems',
      icon: <SettingOutlined />,
      label: 'Systems',
      children: [
        {
          key: '/app/categories',
          icon: <AppstoreOutlined />,
          label: 'Categories',
        },
      ],
    },
  ];
}
