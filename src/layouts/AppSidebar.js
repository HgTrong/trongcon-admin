import React, { useEffect, useState } from 'react';
import { useHistory, useLocation } from 'react-router-dom';
import { Menu } from 'antd';
import { getMenuItems } from './menuConfig';

export default function AppSidebar() {
  const history = useHistory();
  const { pathname } = useLocation();
  const items = getMenuItems();
  const [openKeys, setOpenKeys] = useState([]);

  useEffect(() => {
    const next = [];
    if (pathname.startsWith('/app/users')) next.push('users');
    if (pathname.startsWith('/app/branches') || pathname.startsWith('/app/trainers')) next.push('gym');
    if (pathname.startsWith('/app/articles')) next.push('contents');
    if (pathname.startsWith('/app/equipments')) next.push('contents');
    if (pathname.startsWith('/app/muscles')) next.push('contents');
    if (pathname.startsWith('/app/foods')) next.push('contents');
    if (pathname.startsWith('/app/exercises')) next.push('contents');
    if (pathname.startsWith('/app/routines')) next.push('contents');
    if (pathname.startsWith('/app/workouts')) next.push('contents');
    if (pathname.startsWith('/app/meal-plans')) next.push('contents');
    if (pathname.startsWith('/app/tools')) next.push('tools');
    if (pathname.startsWith('/app/categories')) next.push('systems');
    setOpenKeys(next);
  }, [pathname]);

  return (
    <Menu
      theme="dark"
      mode="inline"
      selectedKeys={[pathname]}
      openKeys={openKeys}
      onOpenChange={setOpenKeys}
      className="trongcon-admin-menu"
      style={{ borderRight: 0, flex: 1 }}
      items={items}
      onClick={({ key }) => {
        if (typeof key === 'string' && key.startsWith('/')) {
          history.push(key);
        }
      }}
    />
  );
}
