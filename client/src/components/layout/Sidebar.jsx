import { useNavigate, useLocation } from 'react-router-dom';
import { Layout, Menu, Typography, Tooltip } from 'antd';
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  CalendarDays,
  Users,
  Zap,
  FlaskConical,
  GanttChart,
  BarChart3,
  Star,
  ShieldCheck,
  History,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import AppLogo from '../common/AppLogo';


const { Sider } = Layout;
const { Text } = Typography;

export default function Sidebar({ collapsed, onToggle, mobile = false, onNavigate }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, hasAppAccess } = useAuth();
  const { t } = useTranslation();

  const canAccessOptimize = Boolean(hasAppAccess ? hasAppAccess('optimize') : (user?.isOwner || user?.role === 'admin' || user?.appAdmins?.includes('optimize')));
  const canAccessResource = Boolean(user?.role !== 'member' || user?.isOwner || (hasAppAccess && hasAppAccess('resource')));

  const groupLabelStyle = { fontSize: 12, fontWeight: 500 };

  const navigateTo = (path) => {
    navigate(path);
    onNavigate?.();
  };
  const selectedKey = location.pathname === '/account' && location.search.includes('tab=skills')
    ? '/account?tab=skills'
    : location.pathname.startsWith('/projects/') ? '/projects'
      : location.pathname === '/' ? '/dashboard' : location.pathname;

  const menuItems = [
    {
      key: 'grp-overview',
      type: 'group',
      label: !collapsed ? (
        <span style={groupLabelStyle}>
          {t('nav.overview') || 'Tổng quan'}
        </span>
      ) : null,
      children: [
        { key: '/dashboard', icon: <LayoutDashboard size={16} strokeWidth={1.85} />, label: t('nav.dashboard') || 'Tổng quan điều phối' },
      ],
    },
    {
      key: 'grp-management',
      type: 'group',
      label: !collapsed ? (
        <span style={groupLabelStyle}>
          {t('nav.workspace') || 'Quản lý dự án'}
        </span>
      ) : null,
      children: [
        { key: '/projects', icon: <FolderKanban size={16} strokeWidth={1.85} />, label: t('nav.projects') },
        { key: '/tasks', icon: <CheckSquare size={16} strokeWidth={1.85} />, label: t('nav.tasks') },
        { key: '/calendar', icon: <CalendarDays size={16} strokeWidth={1.85} />, label: t('nav.calendar') || 'Lịch công việc' },
        ...(canAccessResource
          ? [{ key: '/resources', icon: <Users size={16} strokeWidth={1.85} />, label: t('nav.resources') }]
          : []),
      ],
    },
    {
      key: 'grp-analytics',
      type: 'group',
      label: !collapsed ? (
        <span style={groupLabelStyle}>
          {t('nav.analytics') || 'Tối ưu & Phân tích'}
        </span>
      ) : null,
      children: [
        ...(canAccessOptimize
          ? [
              { key: '/optimization', icon: <Zap size={16} strokeWidth={1.85} />, label: t('nav.optimization') },
              { key: '/benchmark', icon: <FlaskConical size={16} strokeWidth={1.85} />, label: 'Benchmark Studio' },
            ]
          : []),
        { key: '/gantt', icon: <GanttChart size={16} strokeWidth={1.85} />, label: t('nav.gantt') },
        { key: '/reports', icon: <BarChart3 size={16} strokeWidth={1.85} />, label: t('nav.reports') },
      ],
    },
    {
      key: 'grp-system',
      type: 'group',
      label: !collapsed ? (
        <span style={groupLabelStyle}>
          {t('nav.system') || 'Hệ thống'}
        </span>
      ) : null,
      children: [
        { key: '/account?tab=skills', icon: <Star size={16} strokeWidth={1.85} />, label: t('nav.skillSelfAssessment') },
        { key: '/account', icon: <ShieldCheck size={16} strokeWidth={1.85} />, label: t('nav.accountAndPermissions') },
        { key: '/activity-logs', icon: <History size={16} strokeWidth={1.85} />, label: t('nav.activityLogs') },
      ],
    },
  ];

  return (
    <Sider
      className="workspace-sidebar"
      collapsible
      collapsed={collapsed}
      trigger={null}
      width={mobile ? '100%' : 240}
      collapsedWidth={72}
      style={{
        position: mobile ? 'relative' : 'fixed',
        height: mobile ? '100%' : '100vh',
        left: 0,
        top: 0,
        bottom: 0,
        zIndex: 200,
        boxShadow: 'none',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        transition: 'background-color 160ms var(--ease-out), color 160ms var(--ease-out)',
      }}
      theme="dark"
    >
      {/* Brand Header */}
      <div>
        <button
          type="button"
          aria-label={t('nav.backToDashboard')}
          onClick={() => navigateTo('/')}
          style={{
            display: 'flex',
            width: '100%',
            border: 0,
            font: 'inherit',
            color: 'inherit',
            textAlign: 'left',
            alignItems: 'center',
            justifyContent: collapsed ? 'center' : 'flex-start',
            gap: 12,
            padding: collapsed ? '16px 0' : '16px 20px',
            height: 64,
            cursor: 'pointer',
            borderBottom: '1px solid #ffffff1c',
            background: 'transparent',
          }}
        >
          <AppLogo
            size={collapsed ? 34 : 36}
            showText={!collapsed}
          />
        </button>

        {/* Menu Navigation */}
        <nav aria-label={t('nav.mainNavigation')} style={{ maxHeight: mobile ? undefined : 'calc(100vh - 128px)', overflowY: 'auto', padding: '8px 0' }}>
          <Menu
            theme="dark"
            mode="inline"
            inlineIndent={16}
            selectedKeys={[selectedKey]}
            items={menuItems}
            onClick={({ key }) => navigateTo(key)}
            style={{
              border: 'none',
              background: 'transparent',
              fontWeight: 500,
            }}
          />
        </nav>
      </div>

      {/* Footer Collapse Toggle */}
      {!mobile && <button
        type="button"
        aria-label={collapsed ? t('nav.expand') : t('nav.collapse')}
        aria-expanded={!collapsed}
        style={{
          position: 'absolute',
          width: '100%',
          border: 0,
          font: 'inherit',
          bottom: 0,
          left: 0,
          right: 0,
          height: 52,
          display: 'flex',
          alignItems: 'center',
          justifyContent: collapsed ? 'center' : 'space-between',
          padding: '0 16px',
          borderTop: '1px solid #ffffff1c',
          background: 'transparent',
          cursor: 'pointer',
        }}
        onClick={onToggle}
      >
        {!collapsed && (
          <Text style={{ fontSize: 13, fontWeight: 500, color: "#c7d1eb" }}>
            {t('common.collapseSidebar') || 'Thu gọn menu'}
          </Text>
        )}
        <Tooltip title={collapsed ? t('nav.expand2') : t('overview.collapse')} placement="right">
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#c7d1eb',
              border: '1px solid #ffffff1c',
            }}
          >
            {collapsed ? <PanelLeftOpen size={16} strokeWidth={1.85} /> : <PanelLeftClose size={16} strokeWidth={1.85} />}
          </div>
        </Tooltip>
      </button>}
    </Sider>
  );
}
