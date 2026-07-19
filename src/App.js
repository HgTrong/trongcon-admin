import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import enUS from 'antd/locale/en_US';
import { AuthProvider } from './context/AuthContext';
import { adminTheme } from './theme/adminTheme';
import MainApp from './container/MainApp';

export default function App() {
  return (
    <ConfigProvider locale={enUS} theme={adminTheme}>
      <BrowserRouter>
        <AuthProvider>
          <MainApp />
        </AuthProvider>
      </BrowserRouter>
    </ConfigProvider>
  );
}
