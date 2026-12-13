import { theme } from 'antd';

/**
 * Ant Design v6 Theme Configuration
 * Disciplined Slate + Cobalt Enterprise System
 */
export const getAntdTheme = (isDark = false) => {
  return {
    algorithm: isDark ? theme.darkAlgorithm : theme.defaultAlgorithm,
    token: {
      colorPrimary: isDark ? '#3b82f6' : '#234fe4',
      colorInfo: isDark ? '#3b82f6' : '#234fe4',
      colorSuccess: isDark ? '#10b981' : '#059669',
      colorWarning: isDark ? '#f59e0b' : '#d97706',
      colorError: isDark ? '#ef4444' : '#dc2626',

      colorBgBase: isDark ? '#090d16' : '#ffffff',
      colorBgLayout: isDark ? '#090d16' : '#f5f6f8',
      colorBgContainer: isDark ? '#111827' : '#ffffff',
      colorBgElevated: isDark ? '#172033' : '#ffffff',
      colorBgSpotlight: isDark ? '#1e293b' : '#171b26',

      colorText: isDark ? '#f9fafb' : '#171b26',
      colorTextSecondary: isDark ? '#cbd5e1' : '#414858',
      colorTextTertiary: isDark ? '#94a3b8' : '#646c7c',
      colorTextQuaternary: isDark ? '#646c7c' : '#94a3b8',

      colorBorder: isDark ? 'rgba(255, 255, 255, 0.1)' : '#dfe2e8',
      colorBorderSecondary: isDark ? 'rgba(255, 255, 255, 0.07)' : '#e5e7ec',

      fontFamily:
        "'Geist Variable', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
      fontSize: 14,
      borderRadius: 8,
      borderRadiusLG: 12,
      borderRadiusSM: 6,
      wireframe: false,
    },
    components: {
      Layout: {
        headerBg: isDark ? 'rgba(9, 13, 22, 0.92)' : 'rgba(255, 255, 255, 0.95)',
        siderBg: isDark ? '#090d16' : '#ffffff',
        bodyBg: isDark ? '#090d16' : '#f5f6f8',
      },
      Card: {
        colorBgContainer: isDark ? '#111827' : '#ffffff',
        colorBorderSecondary: isDark ? 'rgba(255, 255, 255, 0.09)' : '#dfe2e8',
        borderRadiusLG: 12,
        paddingLG: 20,
      },
      Table: {
        colorBgContainer: isDark ? '#111827' : '#ffffff',
        headerBg: isDark ? '#172033' : '#f9fafb',
        headerColor: isDark ? '#cbd5e1' : '#414858',
        rowHoverBg: isDark ? 'rgba(255, 255, 255, 0.03)' : '#f9fafb',
        borderColor: isDark ? 'rgba(255, 255, 255, 0.07)' : '#e5e7ec',
        headerSplitColor: 'transparent',
        cellPaddingBlock: 12,
        cellPaddingInline: 14,
      },
      Menu: {
        darkItemBg: 'transparent',
        darkSubMenuItemBg: 'transparent',
        darkItemColor: '#d4deee',
        darkItemSelectedBg: '#2d56e1',
        darkItemSelectedColor: '#ffffff',
        darkItemHoverBg: '#ffffff12',
        itemBg: 'transparent',
        itemSelectedBg: '#edf1ff',
        itemSelectedColor: '#234fe4',
        itemHoverBg: '#f5f6f8',
        itemBorderRadius: 7,
        itemMarginInline: 10,
        itemHeight: 40,
      },
      Button: {
        fontWeight: 600,
        controlHeight: 36,
        controlHeightLG: 40,
        controlHeightSM: 28,
        primaryShadow: 'none',
        defaultShadow: 'none',
        dangerShadow: 'none',
      },
      Input: {
        colorBgContainer: isDark ? '#0f1623' : '#ffffff',
        activeBorderColor: isDark ? '#3b82f6' : '#234fe4',
        hoverBorderColor: isDark ? '#60a5fa' : '#94a3b8',
        controlHeight: 36,
      },
      Select: {
        colorBgContainer: isDark ? '#0f1623' : '#ffffff',
        colorBgElevated: isDark ? '#172033' : '#ffffff',
        controlHeight: 36,
      },
      Modal: {
        contentBg: isDark ? '#111827' : '#ffffff',
        headerBg: isDark ? '#111827' : '#ffffff',
        borderRadiusLG: 12,
      },
      Tabs: {
        itemSelectedColor: isDark ? '#60a5fa' : '#234fe4',
        inkBarColor: isDark ? '#3b82f6' : '#234fe4',
        itemHoverColor: isDark ? '#93c5fd' : '#2563eb',
        titleFontSize: 13.5,
      },
      Tag: {
        borderRadiusSM: 5,
      },
      Segmented: {
        trackBg: isDark ? '#0f1623' : '#f5f6f8',
        itemSelectedBg: isDark ? '#1e293b' : '#ffffff',
        itemSelectedColor: isDark ? '#f9fafb' : '#171b26',
        itemColor: isDark ? '#94a3b8' : '#475569',
      },
    },
  };
};

export const lightTheme = getAntdTheme(false);
export const darkTheme = getAntdTheme(true);
export default getAntdTheme;
