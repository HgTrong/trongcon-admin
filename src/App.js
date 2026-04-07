import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import enUS from 'antd/locale/en_US';
import { AuthProvider } from './context/AuthContext';
import MainApp from './container/MainApp';

export default function App() {
  return (
    <ConfigProvider
      locale={enUS}
      theme={{
        token: {
          colorPrimary: '#0A3150',
          borderRadius: 2,
        },
        components: {
          Switch: {
            colorPrimary: '#00b96b',
          },
        },
      }}
    >
      <BrowserRouter>
        <AuthProvider>
          <MainApp />
        </AuthProvider>
      </BrowserRouter>
    </ConfigProvider>
  );
}
