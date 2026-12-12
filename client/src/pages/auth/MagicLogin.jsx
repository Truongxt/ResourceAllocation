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
      setErrorMessage('Liên kết đăng nhập thiếu mã xác thực. Vui lòng đăng nhập bằng email và mật khẩu.');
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
        message.success(result.message || 'Đăng nhập nhanh thành công!');
        navigate('/', { replace: true });
      } else {
        setStatus('error');
        setErrorMessage(
          result?.message || 'Liên kết đăng nhập không hợp lệ, đã được sử dụng hoặc đã hết hạn.'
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
          <h1>Đăng nhập nhanh vào không gian làm việc</h1>
          <p>Xác thực liên kết mời từ email để truy cập thẳng vào trang chủ hệ thống.</p>
        </div>
        <span className="auth-context-footer">OptiWork Platform</span>
      </aside>

      <section className="auth-form-area">
        <div className="base-auth-card" style={{ textAlign: 'center' }}>
          {status === 'verifying' ? (
            <div style={{ padding: '24px 0' }}>
              <Spin size="large" />
              <Title level={3} style={{ marginTop: 20, marginBottom: 8 }}>
                Đang xác thực liên kết đăng nhập...
              </Title>
              <Text type="secondary">
                Hệ thống đang tự động đăng nhập tài khoản của bạn và chuyển vào trang chủ.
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
                Không thể đăng nhập bằng liên kết này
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
                Đi tới trang đăng nhập
              </Button>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
