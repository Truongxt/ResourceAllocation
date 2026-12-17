import { t as translate } from 'i18next';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Form, Input, Button, Typography, Alert, Space, message } from 'antd';
import {
  LockOutlined,
  MailOutlined,
  ArrowRightOutlined,
  SafetyCertificateOutlined,
  KeyOutlined,
  MobileOutlined,
} from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context/AuthContext';
import AppLogo from '../../components/common/AppLogo';
import EmailOtpStep from '../../components/auth/EmailOtpStep';
import './Auth.css';

const { Title, Text } = Typography;

export default function Login() {
  const navigate = useNavigate();
  const { login, verify2FALogin, verifyEmailOTP, resendEmailOTP, error, clearError } = useAuth();
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  // 2FA & Email OTP state
  const [is2FAStep, setIs2FAStep] = useState(false);
  const [isEmailOtpStep, setIsEmailOtpStep] = useState(false);
  const [tempToken, setTempToken] = useState('');
  const [accountEmail, setAccountEmail] = useState('');
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [isBackupMode, setIsBackupMode] = useState(false);
  const [otpMeta, setOtpMeta] = useState({
    expiresInSeconds: 300,
    resendCooldownSeconds: 60,
  });

  const onFinish = async (values) => {
    setLoading(true);
    clearError();
    const result = await login(values);
    setLoading(false);

    if (result.success) {
      if (result.requires2FA) {
        setIs2FAStep(true);
        setIsEmailOtpStep(false);
        setTempToken(result.tempToken);
        setAccountEmail(result.email || values.email);
        setTwoFactorCode('');
        setIsBackupMode(false);
      } else if (result.requiresEmailOTP) {
        setIsEmailOtpStep(true);
        setIs2FAStep(false);
        setTempToken(result.tempToken);
        setAccountEmail(result.email || values.email);
        setOtpMeta({
          expiresInSeconds: result.expiresInSeconds ?? 300,
          resendCooldownSeconds: result.resendCooldownSeconds ?? 60,
        });
        if (result.message) {
          message.info(result.message);
        }
      } else {
        navigate('/');
      }
    }
  };

  const handleVerify2FA = async () => {
    if (!twoFactorCode || !twoFactorCode.trim()) {
      message.warning(isBackupMode ? translate('auth.enterABackupCode') : translate('auth.enterTheSixDigitCode'));
      return;
    }

    setLoading(true);
    clearError();
    const result = await verify2FALogin(tempToken, twoFactorCode.trim());
    setLoading(false);

    if (result.success) {
      if (result.usedBackupCode) {
        message.info(result.message || translate('auth.signedInWithABackupCode'));
      } else {
        message.success(translate('auth.identityVerified'));
      }
      navigate('/');
    }
  };

  const handleVerifyEmailOtp = async (code) => {
    setLoading(true);
    clearError();
    const result = await verifyEmailOTP(tempToken, code);
    setLoading(false);

    if (result.success) {
      message.success(result.message || translate('auth.codeVerified'));
      navigate('/');
    }
  };

  const handleResendEmailOtp = async () => {
    clearError();
    const result = await resendEmailOTP(tempToken);
    if (result.success) {
      if (result.tempToken) {
        setTempToken(result.tempToken);
      }
      message.success(result.message || translate('auth.aNewCodeWasSentToYour'));
    }
    return result;
  };

  const handleBackToLogin = () => {
    setIs2FAStep(false);
    setIsEmailOtpStep(false);
    setTempToken('');
    setTwoFactorCode('');
    setIsBackupMode(false);
    clearError();
  };

  const handleQuickLogin = (email, password) => {
    form.setFieldsValue({ email, password });
    onFinish({ email, password });
  };

  return (
    <main className="auth-workspace">
      <aside className="auth-context">
        <Link to="/home" className="auth-brand">
          <AppLogo size={36} subtitle="" />
        </Link>
        <div>
          <h1>{t('workspace.authHeadline')}</h1>
          <p>{t('workspace.authHint')}</p>
          <ul>
            <li>{t('nav.projects')}</li>
            <li>{t('nav.tasks')}</li>
            <li>{t('nav.resources')}</li>
          </ul>
        </div>
        <span className="auth-context-footer">OptiWork Platform</span>
      </aside>

      <section className="auth-form-area">
        <div className="base-auth-card">
          {isEmailOtpStep ? (
            <EmailOtpStep
              purpose="login"
              email={accountEmail}
              error={error}
              onClearError={clearError}
              onBack={handleBackToLogin}
              onVerify={handleVerifyEmailOtp}
              onResend={handleResendEmailOtp}
              loading={loading}
              initialCooldown={otpMeta.resendCooldownSeconds}
              expiresInSeconds={otpMeta.expiresInSeconds}
            />
          ) : !is2FAStep ? (
            <>
              <Link to="/home" className="auth-back">
                ← {t('workspace.backHome')}
              </Link>
              <Title level={2}>{t('auth.loginTitle')}</Title>
              <p className="auth-form-hint">{t('workspace.loginHint')}</p>
              <details className="auth-demo">
                <summary>{t('workspace.demoAccount')}</summary>
                <Button block onClick={() => handleQuickLogin('truongprolavua2004@gmail.com', '123123')}>
                  {t('workspace.openDemo')}
                </Button>
              </details>

              {error && <Alert message={error} type="error" showIcon closable onClose={clearError} className="auth-error" style={{ marginBottom: 16 }} />}

              <Form
                form={form}
                layout="vertical"
                onFinish={onFinish}
                size="large"
                requiredMark={false}
                initialValues={{ email: 'truongprolavua2004@gmail.com', password: '' }}
              >
                <Form.Item
                  name="email"
                  label={<span style={{ fontWeight: 600, fontSize: 13 }}>{t('auth.email') || 'Email'}</span>}
                  rules={[
                    { required: true, message: t('auth.required.email') || 'Vui lòng nhập email' },
                    { type: 'email', message: t('auth.required.emailInvalid') || 'Email không hợp lệ' },
                  ]}
                >
                  <Input
                    prefix={<MailOutlined style={{ color: '#64748b' }} />}
                    placeholder="truongprolavua2004@gmail.com"
                    style={{ borderRadius: 8 }}
                  />
                </Form.Item>

                <Form.Item
                  name="password"
                  label={<span style={{ fontWeight: 600, fontSize: 13 }}>{t('auth.password') || 'Mật khẩu'}</span>}
                  rules={[{ required: true, message: t('auth.required.password') || 'Vui lòng nhập mật khẩu' }]}
                >
                  <Input.Password
                    prefix={<LockOutlined style={{ color: '#64748b' }} />}
                    placeholder="••••••••"
                    style={{ borderRadius: 8 }}
                  />
                </Form.Item>

                <Form.Item style={{ marginTop: 24, marginBottom: 16 }}>
                  <Button
                    type="primary"
                    htmlType="submit"
                    loading={loading}
                    block
                    style={{
                      height: 44,
                      fontWeight: 600,
                      fontSize: 14,
                      borderRadius: 8,
                      background: 'var(--brand-primary)',
                      boxShadow: 'none',
                    }}
                  >
                    {t('auth.login') || 'Đăng nhập'} <ArrowRightOutlined />
                  </Button>
                </Form.Item>
              </Form>

              <div className="auth-switch">
                <Text type="secondary">{t('auth.noAccount')} </Text>
                <Link to="/register">{t('auth.registerTitle')}</Link>
              </div>
            </>
          ) : (
            /* Màn hình Xác thực 2 bước (2FA) */
            <div>
              <Button type="link" onClick={handleBackToLogin} style={{ padding: 0, marginBottom: 16 }}>
                {translate('auth.backToLogin2')}
              </Button>

              <div style={{ textAlign: 'center', marginBottom: 20 }}>
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 56,
                    height: 56,
                    borderRadius: '50%',
                    background: '#ecfdf5',
                    color: '#10b981',
                    marginBottom: 12,
                  }}
                >
                  <SafetyCertificateOutlined style={{ fontSize: 28 }} />
                </div>
                <Title level={3} style={{ margin: '0 0 6px 0', fontWeight: 700 }}>
                  {translate('auth.twoFactorAuthentication')}
                </Title>
                <Text type="secondary" style={{ fontSize: 13, display: 'block' }}>
                  {translate('auth.account')} <strong>{accountEmail}</strong> {translate('auth.usesTwoFactorAuthentication')}
                </Text>
              </div>

              {error && <Alert message={error} type="error" showIcon closable onClose={clearError} className="auth-error" style={{ marginBottom: 16 }} />}

              {!isBackupMode ? (
                /* Nhập mã OTP từ ứng dụng */
                <div style={{ margin: '24px 0' }}>
                  <Text strong style={{ fontSize: 13, display: 'block', marginBottom: 8, textAlign: 'center' }}>
                    {translate('auth.enterTheSixDigitCodeFromYour2')}
                  </Text>
                  <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
                    <Input.OTP
                      length={6}
                      size="large"
                      value={twoFactorCode}
                      onChange={(val) => setTwoFactorCode(val)}
                      onPressEnter={handleVerify2FA}
                      autoFocus
                    />
                  </div>
                  <Text type="secondary" style={{ fontSize: 12, display: 'block', textAlign: 'center', color: '#64748b' }}>
                    {translate('auth.openGoogleAuthenticatorMicrosoftAuthenticatorOrAuthy')}
                  </Text>
                </div>
              ) : (
                /* Nhập mã dự phòng Backup Code */
                <div style={{ margin: '24px 0' }}>
                  <Text strong style={{ fontSize: 13, display: 'block', marginBottom: 8 }}>
                    {translate('auth.enterOneOfYourSavedEightCharacter')}
                  </Text>
                  <Input
                    size="large"
                    prefix={<KeyOutlined style={{ color: '#94a3b8' }} />}
                    placeholder={translate('auth.exampleA1b2C3d4')}
                    value={twoFactorCode}
                    onChange={(e) => setTwoFactorCode(e.target.value.toUpperCase())}
                    onPressEnter={handleVerify2FA}
                    autoFocus
                    style={{ borderRadius: 8, textAlign: 'center', letterSpacing: 2, fontWeight: 700 }}
                  />
                  <Text type="secondary" style={{ fontSize: 12, display: 'block', marginTop: 8, color: '#f59e0b' }}>
                    {translate('auth.eachBackupCodeCanOnlyBeUsed')}
                  </Text>
                </div>
              )}

              <Button
                type="primary"
                onClick={handleVerify2FA}
                loading={loading}
                block
                style={{
                  height: 44,
                  fontWeight: 600,
                  fontSize: 14,
                  borderRadius: 8,
                  background: 'var(--brand-primary)',
                  marginBottom: 16,
                }}
              >
                {translate('auth.verifyAndSignIn2')}
              </Button>

              <div style={{ textAlign: 'center', marginTop: 12 }}>
                {!isBackupMode ? (
                  <Button
                    type="link"
                    icon={<KeyOutlined />}
                    onClick={() => {
                      setIsBackupMode(true);
                      setTwoFactorCode('');
                      clearError();
                    }}
                    style={{ fontSize: 13 }}
                  >
                    {translate('auth.noPhoneUseABackupCode')}
                  </Button>
                ) : (
                  <Button
                    type="link"
                    icon={<MobileOutlined />}
                    onClick={() => {
                      setIsBackupMode(false);
                      setTwoFactorCode('');
                      clearError();
                    }}
                    style={{ fontSize: 13 }}
                  >
                    {translate('auth.useAnAuthenticatorCodeInstead')}
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
