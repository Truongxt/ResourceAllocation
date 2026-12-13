import { t as translate } from 'i18next';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LockOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import { useAuth } from '../../context/AuthContext';

/**
 * ProtectedRoute - Chặn truy cập khi chưa đăng nhập hoặc chưa được cấp quyền
 * Redirect đến /login nếu chưa authenticated
 *
 * Hai màn hình từ chối bên dưới (thiếu quyền ứng dụng / sai vai trò) đều chặn
 * **tại chỗ** chứ không đá về /login: bị đá ra trông như phiên hết hạn, người
 * dùng sẽ đăng nhập lại rồi gặp đúng màn hình đó lần nữa.
 *
 * Nhưng chặn tại chỗ thì phải có lối ra. Màn hình thiếu quyền ứng dụng vốn đã có
 * nút quay về Dashboard, còn màn hình sai vai trò trước đây không có gì cả —
 * người dùng gõ nhầm URL là kẹt, chỉ còn nút Back của trình duyệt.
 */
export default function ProtectedRoute({ children, roles, app, module }) {
  const { isAuthenticated, loading, user, hasAppAccess, canViewModule } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation();

  /** Màn hình từ chối dùng chung cho cả chặn theo vai trò lẫn theo phân hệ. */
  const forbiddenScreen = (title, text) => (
    <div className="app-empty-state" style={{ minHeight: '60vh' }}>
      <div className="app-empty-state-icon" style={{ color: '#ef4444', background: 'rgba(239, 68, 68, 0.1)', borderColor: 'rgba(239, 68, 68, 0.25)' }}>
        <LockOutlined />
      </div>
      <h3 className="empty-state-title" style={{ fontSize: 18, fontWeight: 700, margin: '0 0 8px 0' }}>
        {title}
      </h3>
      <p className="empty-state-text" style={{ color: 'var(--text-secondary)', maxWidth: 420 }}>
        {text}
      </p>
      <Button
        type="primary"
        size="large"
        onClick={() => navigate('/dashboard')}
        style={{ marginTop: 20, borderRadius: 8, height: 42, padding: '0 24px', fontWeight: 600 }}
      >
        {t('protectedRoute.backToDashboard')}
      </Button>
    </div>
  );

  // Show loading while checking auth
  if (loading) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        background: 'var(--bg-primary)',
      }}>
        <div className="spinner"></div>
      </div>
    );
  }

  // Not authenticated → redirect to login
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Check app admin authorization (Owner, Admin hoặc người dùng được cấp App Admin cho phân hệ này)
  if (app && !hasAppAccess(app)) {
    const appNames = {
      optimize: translate('common.optimizeResourceAllocation'),
      analytics: translate('common.analyticsReportsAndAnalytics'),
      resource: translate('common.resourceResourceProfiles'),
      work: translate('common.workProjectsAndTasks'),
      schedule: translate('common.scheduleCalendar'),
    };
    const appLabel = appNames[app] || translate('common.app', { value1: app });

    return (
      <div className="app-empty-state" style={{ minHeight: '65vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '40px 20px' }}>
        <div
          className="app-empty-state-icon"
          style={{
            color: 'var(--brand-primary)',
            background: 'var(--surface-hover)',
            borderColor: 'var(--border-subtle)',
            width: 72,
            height: 72,
            borderRadius: '50%',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 32,
            marginBottom: 20,
          }}
        >
          <LockOutlined />
        </div>
        <h3 className="empty-state-title" style={{ fontSize: 20, fontWeight: 700, margin: '0 0 10px 0', color: 'var(--text-primary, #0f172a)' }}>
          {translate('common.appAdministratorAccessRequired')}
        </h3>
        <p className="empty-state-text" style={{ color: 'var(--text-secondary, #64748b)', maxWidth: 500, margin: '0 auto 24px auto', fontSize: 14, lineHeight: 1.6 }}>
          {translate('common.youDoNotHaveAppAdministratorRights')} <strong>{appLabel}</strong>{translate('common.contactTheOwnerToRequestAccess')}
        </p>
        {/* `navigate` chứ không phải `window.location.href`: đây là SPA, gán
            location bắt trình duyệt tải lại toàn bộ bundle và dựng lại phiên. */}
        <Button
          type="primary"
          size="large"
          onClick={() => navigate('/dashboard')}
          style={{ background: '#2563eb', borderRadius: 8, height: 42, padding: '0 24px', fontWeight: 600 }}
        >
          {t('protectedRoute.backToDashboard')}
        </Button>
      </div>
    );
  }

  // Quyền theo phân hệ: mức 'none' thì chặn ngay tại đây. Không chặn thì trang
  // vẫn dựng ra rồi mọi request trong đó nhận 403 — người dùng thấy một màn hình
  // trống rỗng đầy lỗi thay vì một câu giải thích.
  if (module && !canViewModule(module)) {
    return forbiddenScreen(
      t('protectedRoute.moduleForbiddenTitle'),
      t('protectedRoute.moduleForbiddenText')
    );
  }

  // Check role authorization
  if (roles && !roles.includes(user.role) && !user.isOwner) {
    return forbiddenScreen(t('protectedRoute.forbiddenTitle'), t('protectedRoute.forbiddenText'));
  }

  return children;
}
