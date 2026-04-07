import React from 'react';
import {
  HomeOutlined,
  UserOutlined,
  FileTextOutlined,
  SettingOutlined,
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
          label: 'Articles',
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
          label: 'Categories',
        },
      ],
    },
  ];
}
