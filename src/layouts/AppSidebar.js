import React, { useEffect, useMemo, useState } from 'react';
import { useHistory, useLocation } from 'react-router-dom';
import { Menu } from 'antd';
import { getMenuItems, getOpenKeysForPath } from './menuConfig';

export default function AppSidebar() {
  const history = useHistory();
  const { pathname } = useLocation();
  const items = useMemo(() => getMenuItems(), []);
  const [openKeys, setOpenKeys] = useState(() => getOpenKeysForPath(pathname));

  useEffect(() => {
    const required = getOpenKeysForPath(pathname);
    // Keep parents of the active route open; preserve other groups the user opened.
    setOpenKeys((prev) => Array.from(new Set([...prev, ...required])));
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
