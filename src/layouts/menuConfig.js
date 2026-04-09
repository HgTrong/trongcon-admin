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
