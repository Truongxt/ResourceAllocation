import { t as translate } from 'i18next';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Alert, Button, Spin, Typography, message } from 'antd';
import { LoginOutlined, SafetyCertificateOutlined } from '@ant-design/icons';
import { useAuth } from '../../context/AuthContext';
import AppLogo from '../../components/common/AppLogo';
import './Auth.css';

const { Title, Text } = Typography;

export default function MagicLogin() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { loginWithMagicToken } = useAuth();
  const startedRef = useRef(false);

  const [status, setStatus] = useState('verifying'); // 'verifying' | 'error'
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    const token = (searchParams.get('token') || '').trim();
    if (!token) {
      setStatus('error');
      setErrorMessage(translate('auth.theLoginLinkIsMissingAToken'));
      return;
    }

    // Xóa token khỏi thanh địa chỉ để tránh lưu lại trong lịch sử trình duyệt
    try {
      if (typeof window !== 'undefined' && window.history?.replaceState) {
        window.history.replaceState({}, document.title, '/auth/magic-login');
      }
    } catch {
      /* ignore */
    }

    let cancelled = false;
    (async () => {
      const result = await loginWithMagicToken(token);
      if (cancelled) return;
      if (result?.success) {
        message.success(result.message || translate('auth.signedInSuccessfully'));
        navigate('/', { replace: true });
      } else {
        setStatus('error');
        setErrorMessage(
          result?.message || translate('auth.theLoginLinkIsInvalidExpiredOr')
        );
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [loginWithMagicToken, navigate, searchParams]);

  return (
    <main className="auth-workspace">
      <aside className="auth-context">
        <Link to="/home" className="auth-brand">
          <AppLogo size={36} subtitle="" />
        </Link>
        <div>
          <h1>{translate('auth.signInToYourWorkspace')}</h1>
          <p>{translate('auth.verifyTheEmailInvitationToAccessYour')}</p>
        </div>
        <span className="auth-context-footer">OptiWork Platform</span>
      </aside>

      <section className="auth-form-area">
        <div className="base-auth-card" style={{ textAlign: 'center' }}>
          {status === 'verifying' ? (
            <div style={{ padding: '24px 0' }}>
              <Spin size="large" />
              <Title level={3} style={{ marginTop: 20, marginBottom: 8 }}>
                {translate('auth.verifyingLoginLink')}
              </Title>
              <Text type="secondary">
                {translate('auth.signingYouInAndOpeningYourDashboard')}
              </Text>
            </div>
          ) : (
            <div style={{ padding: '12px 0' }}>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 56,
                  height: 56,
                  borderRadius: '50%',
                  background: '#fef2f2',
                  color: '#dc2626',
                  marginBottom: 14,
                }}
              >
                <SafetyCertificateOutlined style={{ fontSize: 26 }} />
              </div>
              <Title level={3} style={{ margin: '0 0 12px 0' }}>
                {translate('auth.unableToSignInWithThisLink')}
              </Title>
              <Alert
                title={errorMessage}
                type="error"
                showIcon
                style={{ textAlign: 'left', marginBottom: 20 }}
              />
              <Button
                type="primary"
                icon={<LoginOutlined />}
                block
                size="large"
                onClick={() => navigate('/login', { replace: true })}
                style={{
                  height: 44,
                  fontWeight: 600,
                  borderRadius: 8,
                  background: 'var(--brand-primary)',
                }}
              >
                {translate('auth.goToLogin')}
              </Button>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
