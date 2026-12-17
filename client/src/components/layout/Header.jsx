import { t as translate } from 'i18next';
import React, { Suspense, lazy, useState, useEffect, useCallback, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { message, Layout, Badge, Dropdown, Avatar, Switch, List, Typography, Button, Space, Tooltip, Empty, Breadcrumb, Tag } from 'antd';
import {
  BellOutlined,
  MenuOutlined,
  UserOutlined,
  LogoutOutlined,
  SettingOutlined,
  SunOutlined,
  MoonOutlined,
  ProjectOutlined,
  CloseOutlined,
  GlobalOutlined,
  PlusOutlined,
  SearchOutlined,
  FileTextOutlined,
  ThunderboltOutlined,
  TeamOutlined,
  CheckOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { LANGUAGES, changeLanguage } from '../../i18n';
import { formatTimeAgo } from '../../i18n/format';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useSocket } from '../../context/SocketContext';
import taskService from '../../services/taskService';

const { Header: AntHeader } = Layout;
const { Text, Title } = Typography;

// Bốn lớp phủ dưới đây chỉ hiện khi người dùng bấm vào, nhưng Header nằm trong
// chunk chính: import tĩnh thì DatePicker, Form, Select và cả khối chi tiết công
// việc bị kéo vào lần tải đầu tiên của mọi trang, kể cả trang đăng nhập. Tách ra
// thì chúng chỉ được tải khi mở lần đầu.
//
// Chunk có thể không tải được — phổ biến nhất là tab mở từ trước một lần deploy,
// tên file cũ không còn trên máy chủ. Không có ranh giới lỗi nào phía trên, nên để
// lỗi đó ném ra là trắng cả màn hình. Thay vào đó đóng lớp phủ và báo tải lại trang.
function OverlayLoadFailed({ open, onClose }) {
  useEffect(() => {
    if (!open) return;
    message.error(translate('nav.unableToLoadThisSectionPleaseReload'));
    onClose?.();
  }, [open, onClose]);
  return null;
}

const lazyOverlay = (load) => lazy(() => load().catch(() => ({ default: OverlayLoadFailed })));

const GlobalSearchModal = lazyOverlay(() => import('../common/GlobalSearchModal'));
const QuickCreateModal = lazyOverlay(() => import('../common/QuickCreateModal'));
const RemindersDrawer = lazyOverlay(() => import('../tasks/RemindersDrawer'));
const TaskDetailDrawer = lazyOverlay(() => import('../tasks/TaskDetailDrawer'));

/**
 * Dựng lớp phủ từ lần mở đầu tiên, rồi giữ nguyên: gỡ ra ngay khi đóng thì hiệu
 * ứng đóng của Modal/Drawer không kịp chạy.
 */
function Deferred({ open, children }) {
  const everOpened = useRef(false);
  if (open) everOpened.current = true;
  return everOpened.current ? <Suspense fallback={null}>{children}</Suspense> : null;
}

function getNotifIcon(type) {
  if (type?.includes('task')) return <FileTextOutlined style={{ color: 'var(--brand-primary)', fontSize: 15 }} />;
  if (type?.includes('optimization')) return <ThunderboltOutlined style={{ color: 'var(--brand-primary)', fontSize: 15 }} />;
  if (type?.includes('project')) return <ProjectOutlined style={{ color: 'var(--brand-primary)', fontSize: 15 }} />;
  return <BellOutlined style={{ color: 'var(--text-tertiary)', fontSize: 15 }} />;
}

export default function Header({ collapsed, isMobile = false, menuOpen = false, onOpenMenu }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    toastNotification,
    dismissToast,
  } = useSocket();

  const { t, i18n } = useTranslation();
  const currentTitle = t(`pageTitle.${location.pathname}`, { defaultValue: location.pathname.startsWith('/projects/') ? t('nav.projects') : t('workspace.overview') });
  const nextLanguage = LANGUAGES.find((l) => l.code !== i18n.language) || LANGUAGES[0];

  const [searchOpen, setSearchOpen] = useState(false);
  const [quickCreateOpen, setQuickCreateOpen] = useState(false);
  const [quickCreateType, setQuickCreateType] = useState('task');

  // Base Wework: Reminders State
  const [remindersOpen, setRemindersOpen] = useState(false);
  const [remindersBadgeCount, setRemindersBadgeCount] = useState(0);
  const [selectedDetailTaskId, setSelectedDetailTaskId] = useState(null);
  const [detailDrawerOpen, setDetailDrawerOpen] = useState(false);

  // Tham chiếu ổn định: `OverlayLoadFailed` gọi onClose trong effect, hàm mới mỗi
  // lần render sẽ làm effect đó chạy lại.
  const closeSearch = useCallback(() => setSearchOpen(false), []);
  const closeQuickCreate = useCallback(() => setQuickCreateOpen(false), []);
  const closeReminders = useCallback(() => setRemindersOpen(false), []);
  const closeDetail = useCallback(() => {
    setDetailDrawerOpen(false);
    setSelectedDetailTaskId(null);
  }, []);

  const fetchRemindersCount = useCallback(async () => {
    if (!user) return;
    try {
      const res = await taskService.getReminders();
      if (res.data?.success && res.data?.data?.counts) {
        // Chuẩn Base Wework: Số hiển thị trên badge bằng đúng số lượng mục Quan trọng (counts.badgeCount)
        setRemindersBadgeCount(res.data.data.counts.badgeCount ?? res.data.data.counts.important ?? 0);
      }
    } catch {
      // Bỏ qua lỗi khi polling
    }
  }, [user]);

  useEffect(() => {
    fetchRemindersCount();
    window.addEventListener('reminders:updated', fetchRemindersCount);
    const interval = setInterval(fetchRemindersCount, 60000);
    return () => {
      window.removeEventListener('reminders:updated', fetchRemindersCount);
      clearInterval(interval);
    };
  }, [fetchRemindersCount]);

  // Keyboard shortcut listener (Ctrl+K or Cmd+K)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isInternalPath = (link) => typeof link === 'string' && /^\/(?![/\\])/.test(link);

  const handleNotifClick = (notif) => {
    if (!notif.readAt) markAsRead(notif._id);
    if (isInternalPath(notif.link)) navigate(notif.link);
  };

  const userMenuItems = [
    {
      key: 'info',
      label: (
        <div style={{ padding: '8px 6px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Text strong style={{ fontSize: 14 }}>{user?.name}</Text>
            <span
              style={{
                fontSize: 10,
                fontWeight: 700,
                padding: '1px 6px',
                borderRadius: 4,
                background: 'var(--surface-sunken)',
                color: 'var(--text-secondary)',
              }}
            >
              {user?.role ? t(`enums.role.${user.role}`) : 'MEMBER'}
            </span>
          </div>
          <Text type="secondary" style={{ fontSize: 12, display: 'block', marginTop: 2 }}>{user?.email}</Text>
        </div>
      ),
      disabled: true,
    },
    { type: 'divider' },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: t('nav.accountSettings'),
      onClick: () => navigate('/account'),
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: t('header.logout') || 'Đăng xuất',
      danger: true,
      onClick: handleLogout,
    },
  ];

  const notifContent = (
    <div
      style={{
        width: 'min(380px, calc(100vw - 24px))',
        background: isDark ? '#101726' : '#ffffff',
        border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid #e2e8f0',
        borderRadius: 14,
        boxShadow: isDark ? '0 20px 40px rgba(0,0,0,0.6)' : '0 12px 32px rgba(0,0,0,0.1)',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '14px 18px',
          borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #f1f5f9',
          background: isDark ? '#0c121e' : '#f8fafc',
        }}
      >
        <Space>
          <Text strong style={{ fontSize: 14 }}>{t('header.notifications') || 'Thông báo'}</Text>
          {unreadCount > 0 && (
            <Badge count={unreadCount} style={{ backgroundColor: '#0284c7' }} />
          )}
        </Space>
        {unreadCount > 0 && (
          <Button type="link" size="small" icon={<CheckOutlined />} onClick={markAllAsRead} style={{ color: '#0284c7', padding: 0 }}>
            {t('header.markAllRead') || 'Đọc tất cả'}
          </Button>
        )}
      </div>
      <div style={{ maxHeight: 380, overflowY: 'auto' }}>
        {notifications.length === 0 ? (
          <Empty description={t('header.empty') || 'Không có thông báo mới'} image={Empty.PRESENTED_IMAGE_SIMPLE} style={{ padding: '32px 0' }} />
        ) : (
          <List
            dataSource={notifications}
            renderItem={(n) => (
              <List.Item
                onClick={() => handleNotifClick(n)}
                style={{
                  cursor: 'pointer',
                  padding: '12px 18px',
                  background: n.readAt ? 'transparent' : (isDark ? 'rgba(0, 0, 0, 0.08)' : 'rgba(0, 0, 0, 0.08)'),
                  borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.05)' : '1px solid #f8fafc',
                  transition: 'background 0.15s ease',
                }}
              >
                <List.Item.Meta
                  avatar={<div style={{ marginTop: 2 }}>{getNotifIcon(n.type)}</div>}
                  title={<Text strong style={{ fontSize: 13, color: isDark ? '#f8fafc' : '#0f172a' }}>{n.title}</Text>}
                  description={
                    <>
                      <Text style={{ fontSize: 12, color: isDark ? '#cbd5e1' : '#475569', display: 'block', lineHeight: 1.4 }}>{n.message}</Text>
                      <Text type="secondary" style={{ fontSize: 11, marginTop: 4, display: 'block' }}>{formatTimeAgo(n.createdAt, t)}</Text>
                    </>
                  }
                />
                {!n.readAt && (
                  <div
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      background: '#0284c7',
                      boxShadow: 'none',
                      flexShrink: 0,
                    }}
                  />
                )}
              </List.Item>
            )}
          />
        )}
      </div>
    </div>
  );

  return (
    <>
      <AntHeader
          className="workspace-header"
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          left: isMobile ? 0 : collapsed ? 72 : 240,
          zIndex: 100,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 28px',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          background: isDark ? 'rgba(9, 13, 22, 0.85)' : 'rgba(255, 255, 255, 0.9)',
          borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #e2e8f0',
          boxShadow: isDark ? 'none' : '0 1px 3px rgba(0, 0, 0, 0.03)',
          transition: 'left 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {/* Left: Page Title & Location */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
          {isMobile && <Button
            type="text"
            className="header-menu-toggle"
            icon={<MenuOutlined />}
            aria-label={t('nav.openNavigationMenu')}
            aria-expanded={menuOpen}
            onClick={onOpenMenu}
          />}
          <Title level={4} style={{ margin: 0, fontWeight: 700, letterSpacing: '-0.02em' }}>
            {currentTitle}
          </Title>
        </div>

        {/* Center: Compact Command Palette Trigger */}
        {/* <button> chứ không phải <div onClick>: một div bắt click thì
            không tab tới được, Enter/Space không kích hoạt, và trình đọc
            màn hình không đọc ra đây là thứ bấm được. */}
        <button
          type="button"
          onClick={() => setSearchOpen(true)}
          aria-label={t('header.searchPlaceholder', { defaultValue: 'Tìm kiếm...' })}
          aria-keyshortcuts="Meta+K Control+K"
          style={{
            font: 'inherit',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            height: 36,
            width: 'clamp(200px, 22vw, 360px)',
            padding: '0 10px',
            borderRadius: 8,
            background: isDark ? 'rgba(255, 255, 255, 0.05)' : '#f1f5f9',
            border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #e2e8f0',
            cursor: 'pointer',
            transition: 'border-color 160ms var(--ease-out), background-color 160ms var(--ease-out)',
            userSelect: 'none',
          }}
          className="header-search-trigger"
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-tertiary)', fontSize: 14 }}>
            <SearchOutlined style={{ fontSize: 13, color: '#0284c7' }} />
            <span>{t('header.searchPlaceholder', { defaultValue: 'Tìm kiếm...' })}</span>
          </span>
          <kbd
            style={{
              fontSize: 10,
              fontWeight: 700,
              padding: '1px 5px',
              borderRadius: 4,
              background: isDark ? 'rgba(255, 255, 255, 0.1)' : '#e2e8f0',
              color: isDark ? '#cbd5e1' : '#64748b',
              border: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid #cbd5e1',
              lineHeight: 1.2,
            }}
          >
            {/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K'}
          </kbd>
        </button>

        {/* Right: Quick Controls, Quick Create & Profile */}
        <Space className="header-controls" size={8} align="center">
          {/* Quick Create Button */}
          <Dropdown
            menu={{
              items: [
                {
                  key: 'task',
                  icon: <FileTextOutlined style={{ color: 'var(--text-secondary)' }} />,
                  label: t('header.quickTask', { defaultValue: '+ Công việc mới (Task)' }),
                  onClick: () => {
                    setQuickCreateType('task');
                    setQuickCreateOpen(true);
                  },
                },
                {
                  key: 'project',
                  icon: <ProjectOutlined style={{ color: 'var(--text-secondary)' }} />,
                  label: t('header.quickProject', { defaultValue: '+ Dự án mới (Project)' }),
                  onClick: () => {
                    setQuickCreateType('project');
                    setQuickCreateOpen(true);
                  },
                },
                ...(user?.role !== 'member'
                  ? [
                      {
                        key: 'resource',
                        icon: <TeamOutlined style={{ color: 'var(--text-secondary)' }} />,
                        label: t('header.quickResource', { defaultValue: '+ Nhân sự mới (Resource)' }),
                        onClick: () => {
                          setQuickCreateType('resource');
                          setQuickCreateOpen(true);
                        },
                      },
                    ]
                  : []),
              ],
            }}
            trigger={['click']}
            placement="bottomRight"
          >
            <Button
              className="header-quick-create"
              type="primary"
              size="middle"
              icon={<PlusOutlined style={{ fontSize: 12 }} />}
              style={{
                height: 32,
                padding: '0 12px',
                fontSize: 13,
                background: 'var(--brand-primary)',
                fontWeight: 600,
                borderRadius: 8,
                boxShadow: '0 2px 6px rgba(0, 0, 0, 0.08)',
              }}
            >
              {t('header.quickCreate', { defaultValue: 'Tạo mới' })}
            </Button>
          </Dropdown>

          {/* Language Switch */}
          <Tooltip title={t('header.switchLanguage')}>
            <Button
              type="text"
              size="small"
              aria-label={nextLanguage.short}
              onClick={() => changeLanguage(nextLanguage.code)}
              style={{
                fontWeight: 600,
                fontSize: 12,
                borderRadius: 8,
                padding: '4px 10px',
                border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #e2e8f0',
              }}
            >
              {nextLanguage.short}
            </Button>
          </Tooltip>

          {/* Theme Toggle */}
          <Tooltip title={t('header.toggleTheme') || 'Chuyển giao diện'}>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={t('header.toggleTheme') || 'Chuyển giao diện'}
              style={{
                width: 34,
                height: 34,
                borderRadius: 8,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                background: isDark ? 'rgba(255, 255, 255, 0.04)' : '#f8fafc',
                border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #e2e8f0',
                color: isDark ? '#fbbf24' : 'var(--text-primary)',
                transition: 'background-color 160ms var(--ease-out), border-color 160ms var(--ease-out)',
                padding: 0,
              }}
            >
              {isDark ? <SunOutlined style={{ fontSize: 16 }} /> : <MoonOutlined style={{ fontSize: 16 }} />}
            </button>
          </Tooltip>

          {/* Base Wework: Reminders Clock Button */}
          <Tooltip title={t('nav.taskReminders2')}>
            <button
              type="button"
              onClick={() => setRemindersOpen(true)}
              aria-label={t('nav.taskReminders')}
              style={{
                width: 34,
                height: 34,
                borderRadius: 8,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                background: isDark ? 'rgba(255, 255, 255, 0.04)' : '#f8fafc',
                border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #e2e8f0',
                color: remindersBadgeCount > 0 ? '#f43f5e' : (isDark ? '#cbd5e1' : '#334155'),
                position: 'relative',
                padding: 0,
                transition: 'background-color 160ms var(--ease-out), border-color 160ms var(--ease-out)',
              }}
            >
              <Badge
                count={remindersBadgeCount}
                overflowCount={99}
                size="small"
                offset={[2, -2]}
                style={{ backgroundColor: '#f43f5e' }}
              >
                <ClockCircleOutlined style={{ fontSize: 16 }} />
              </Badge>
            </button>
          </Tooltip>

          {/* Notification Bell */}
          <Dropdown
            popupRender={() => notifContent}
            trigger={['click']}
            placement="bottomRight"
          >
            <button
              type="button"
              aria-label="Notifications"
              style={{
                width: 34,
                height: 34,
                borderRadius: 8,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                background: isDark ? 'rgba(255, 255, 255, 0.04)' : '#f8fafc',
                border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #e2e8f0',
                color: isDark ? '#cbd5e1' : '#334155',
                position: 'relative',
                padding: 0,
              }}
            >
              <Badge count={unreadCount} size="small" offset={[2, -2]}>
                <BellOutlined style={{ fontSize: 16 }} />
              </Badge>
            </button>
          </Dropdown>

          {/* User Menu Chip */}
          <Dropdown menu={{ items: userMenuItems }} trigger={['click']} placement="bottomRight">
            <button
              type="button"
              aria-label={t('nav.accountMenu')}
              className="header-account-menu"
              style={{
                font: 'inherit',
                color: 'inherit',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                cursor: 'pointer',
                padding: '4px 10px 4px 6px',
                borderRadius: 20,
                background: isDark ? 'rgba(255, 255, 255, 0.04)' : '#f8fafc',
                border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #e2e8f0',
                transition: 'background-color 160ms var(--ease-out), border-color 160ms var(--ease-out)',
              }}
            >
              <Avatar
                size={26}
                icon={<UserOutlined />}
                style={{
                  background: 'var(--brand-primary)',
                  fontWeight: 600,
                  fontSize: 12,
                }}
              />
              <div className="header-user-copy" style={{ lineHeight: 1.2 }}>
                <Text strong style={{ fontSize: 13, display: 'block', maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {user?.name || 'User'}
                </Text>
                <Text type="secondary" style={{ fontSize: 11, fontWeight: 500, display: 'block' }}>
                  {user?.role ? t(`enums.role.${user.role}`) : ''}
                </Text>
              </div>
              <div
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  background: '#10b981',
                  boxShadow: 'none',
                }}
              />
            </button>
          </Dropdown>
        </Space>
      </AntHeader>

      {/* Real-time Toast Notification */}
      {toastNotification && (
        <div
          onClick={() => {
            handleNotifClick(toastNotification);
            dismissToast();
          }}
          style={{
            position: 'fixed',
            top: 76,
            right: 24,
            zIndex: 1000,
            background: isDark ? '#101726' : '#ffffff',
            border: '1px solid var(--border-subtle)',
            borderRadius: 14,
            padding: '14px 18px',
            display: 'flex',
            alignItems: 'flex-start',
            gap: 12,
            width: 360,
            maxWidth: 'calc(100vw - 32px)',
            cursor: 'pointer',
            boxShadow: isDark
              ? '0 10px 30px rgba(0,0,0,0.6), 0 0 20px rgba(0, 0, 0, 0.08)'
              : '0 10px 30px rgba(0,0,0,0.12), 0 0 20px rgba(0, 0, 0, 0.08)',
            animation: 'slideInDown 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
            backdropFilter: 'blur(16px)',
          }}
        >
          <div style={{ fontSize: 20, marginTop: 2 }}>{getNotifIcon(toastNotification.type)}</div>
          <div style={{ flex: 1 }}>
            <Text strong style={{ display: 'block', fontSize: 13 }}>{toastNotification.title}</Text>
            <Text style={{ fontSize: 12, color: isDark ? '#cbd5e1' : '#475569' }}>
              {toastNotification.message}
            </Text>
          </div>
          <Button
            type="text"
            size="small"
            icon={<CloseOutlined />}
            onClick={(e) => {
              e.stopPropagation();
              dismissToast();
            }}
          />
        </div>
      )}

      {/* Global Command Palette / Search Modal */}
      <Deferred open={searchOpen}>
        <GlobalSearchModal
          open={searchOpen}
          onClose={closeSearch}
        />
      </Deferred>

      {/* Global Quick Create Modal */}
      <Deferred open={quickCreateOpen}>
        <QuickCreateModal
          open={quickCreateOpen}
          onClose={closeQuickCreate}
          defaultType={quickCreateType}
          onSuccess={() => {
            // If on tasks or projects or resources page, refresh or reload
            window.location.reload();
          }}
        />
      </Deferred>

      {/* Base Wework: Reminders Drawer */}
      <Deferred open={remindersOpen}>
        <RemindersDrawer
          open={remindersOpen}
          onClose={closeReminders}
          onSelectTask={(id) => {
            setSelectedDetailTaskId(id);
            setDetailDrawerOpen(true);
          }}
          onTaskUpdated={() => {
            fetchRemindersCount();
          }}
        />
      </Deferred>

      {/* Base Wework: Task Detail Drawer khi click xem chi tiết từ Reminders */}
      <Deferred open={detailDrawerOpen}>
        <TaskDetailDrawer
          open={detailDrawerOpen}
          taskId={selectedDetailTaskId}
          onClose={closeDetail}
          currentUser={user}
          onTaskUpdated={() => {
            fetchRemindersCount();
            window.dispatchEvent(new CustomEvent('reminders:updated'));
          }}
        />
      </Deferred>
    </>
  );
}
