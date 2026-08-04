import React, { useEffect, useMemo, useState } from 'react';
import { useHistory, useLocation } from 'react-router-dom';
import { Drawer, Menu } from 'antd';
import { getMenuItems, getOpenKeysForPath } from './menuConfig';

export default function AppDrawer({ visible, onClose }) {
  const history = useHistory();
  const { pathname } = useLocation();
  const items = useMemo(() => getMenuItems(), []);
  const [openKeys, setOpenKeys] = useState(() => getOpenKeysForPath(pathname));

  useEffect(() => {
    const required = getOpenKeysForPath(pathname);
    setOpenKeys((prev) => Array.from(new Set([...prev, ...required])));
  }, [pathname]);

  return (
    <Drawer
      placement="left"
      closable={false}
      onClose={onClose}
      open={visible}
      zIndex={99999}
      className="trongcon-admin-drawer"
      bodyStyle={{ padding: 0 }}
    >
      <div style={{ display: 'flex', justifyContent: 'center', margin: '24px 16px' }}>
        <img
          style={{ height: 56, width: 'auto', maxWidth: '100%', objectFit: 'contain' }}
          src={require('../assets/img/logo-trongcon.png')}
          alt="TrongCon"
        />
      </div>
      <Menu
        theme="dark"
        mode="inline"
        selectedKeys={[pathname]}
        openKeys={openKeys}
        onOpenChange={setOpenKeys}
        className="trongcon-admin-menu"
        style={{ height: 'calc(100% - 88px)', borderRight: 0, overflowY: 'auto' }}
        items={items}
        onClick={({ key }) => {
          if (typeof key === 'string' && key.startsWith('/')) {
            history.push(key);
          }
          onClose();
        }}
      />
    </Drawer>
  );
}
