import { theme } from 'antd';

export const BRAND_RED = '#da1f27';
export const BRAND_RED_HOVER = '#e8353d';
export const BRAND_BLACK = '#0a0a0a';

export const adminTheme = {
  algorithm: theme.darkAlgorithm,
  token: {
    colorPrimary: BRAND_RED,
    colorInfo: BRAND_RED,
    colorLink: '#f2555d',
    colorLinkHover: '#ff7a80',
    colorBgLayout: BRAND_BLACK,
    colorBgContainer: '#141414',
    colorBgElevated: '#1a1a1a',
    colorBorder: 'rgba(255, 255, 255, 0.1)',
    colorBorderSecondary: 'rgba(255, 255, 255, 0.06)',
    borderRadius: 6,
    fontFamily: "'Heebo', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    controlHeight: 36,
  },
  components: {
    Layout: {
      siderBg: '#0d0d0d',
      headerBg: '#111111',
      bodyBg: BRAND_BLACK,
      footerBg: '#0d0d0d',
      triggerBg: '#1a1a1a',
      triggerColor: 'rgba(255, 255, 255, 0.65)',
    },
    Menu: {
      darkItemBg: '#0d0d0d',
      darkSubMenuItemBg: '#0a0a0a',
      darkItemSelectedBg: 'rgba(218, 31, 39, 0.18)',
      darkItemSelectedColor: BRAND_RED,
      darkItemHoverBg: 'rgba(218, 31, 39, 0.1)',
      darkItemColor: 'rgba(255, 255, 255, 0.72)',
    },
    Card: {
      colorBgContainer: '#141414',
      boxShadowTertiary: '0 4px 20px rgba(0, 0, 0, 0.35)',
    },
    Table: {
      headerBg: '#1a1a1a',
      rowHoverBg: 'rgba(218, 31, 39, 0.06)',
      borderColor: 'rgba(255, 255, 255, 0.08)',
    },
    Button: {
      primaryShadow: '0 4px 14px rgba(218, 31, 39, 0.35)',
    },
    Input: {
      colorBgContainer: '#1a1a1a',
      activeBorderColor: BRAND_RED,
      hoverBorderColor: 'rgba(218, 31, 39, 0.55)',
    },
    Select: {
      colorBgContainer: '#1a1a1a',
      optionSelectedBg: 'rgba(218, 31, 39, 0.2)',
    },
    Switch: {
      colorPrimary: BRAND_RED,
    },
    Modal: {
      contentBg: '#1a1a1a',
      headerBg: '#1a1a1a',
    },
    Drawer: {
      colorBgElevated: '#111111',
    },
    Statistic: {
      contentFontSize: 28,
    },
  },
};
