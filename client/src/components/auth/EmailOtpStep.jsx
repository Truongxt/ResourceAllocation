import { t as translate } from 'i18next';
import { useEffect, useState } from 'react';
import { Alert, Button, Input, Typography, message } from 'antd';
import { MailOutlined, ReloadOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

export default function EmailOtpStep({
  purpose = 'login',
  email = '',
  error = null,
  onClearError,
  onBack,
  onVerify,
  onResend,
  loading = false,
  initialCooldown = 60,
  expiresInSeconds = 300,
}) {
  const [otpCode, setOtpCode] = useState('');
  const [cooldown, setCooldown] = useState(initialCooldown);
  const [resending, setResending] = useState(false);

  useEffect(() => {
    setCooldown(initialCooldown);
  }, [initialCooldown]);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const isRegister = purpose === 'register';
  const expiresMinutes = Math.max(1, Math.round((expiresInSeconds || 300) / 60));

  const handleSubmit = async (e) => {
    if (e?.preventDefault) e.preventDefault();
    const cleaned = String(otpCode || '').replace(/\D/g, '').trim();
    if (cleaned.length !== 6) {
      message.warning(translate('auth.enterAllSixDigits'));
      return;
    }
    await onVerify(cleaned);
  };

  const handleResend = async () => {
    if (cooldown > 0 || resending || !onResend) return;
    setResending(true);
    try {
      const res = await onResend();
      if (res?.success) {
        setOtpCode('');
        setCooldown(res.resendCooldownSeconds || 60);
      } else if (res?.retryAfterSeconds) {
        setCooldown(res.retryAfterSeconds);
      }
    } finally {
      setResending(false);
    }
  };

  return (
    <div>
      <Button type="link" onClick={onBack} style={{ padding: 0, marginBottom: 16 }}>
        {isRegister ? translate('auth.backToRegistration') : translate('auth.backToLogin2')}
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
            background: '#eff6ff',
            color: '#2563eb',
            marginBottom: 12,
          }}
        >
          <MailOutlined style={{ fontSize: 26 }} />
        </div>
        <Title level={3} style={{ margin: '0 0 6px 0', fontWeight: 700 }}>
          {isRegister ? translate('auth.verifyYourEmail') : translate('auth.verifyYourLoginCode')}
        </Title>
        <Text type="secondary" style={{ fontSize: 13, display: 'block', lineHeight: 1.5 }}>
          {translate('auth.weSentASixDigitCodeTo')} <strong>{email}</strong>{translate('auth.enterTheCodeToSignIn')}
        </Text>
      </div>

      {error && (
        <Alert
          title={error}
          type="error"
          showIcon
          closable
          onClose={onClearError}
          className="auth-error"
          style={{ marginBottom: 16 }}
        />
      )}

      <form onSubmit={handleSubmit}>
        <div style={{ margin: '24px 0' }}>
          <Text strong style={{ fontSize: 13, display: 'block', marginBottom: 10, textAlign: 'center' }}>
            {translate('auth.enterTheSixDigitCodeFromYour')}
          </Text>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
            <Input.OTP
              length={6}
              size="large"
              formatter={(str) => str.replace(/\D/g, '')}
              value={otpCode}
              onInput={(vals) => setOtpCode((vals || []).join('').replace(/\D/g, ''))}
              onChange={(val) => setOtpCode(String(val || '').replace(/\D/g, ''))}
              autoFocus
            />
          </div>
          <Text
            type="secondary"
            style={{ fontSize: 12, display: 'block', textAlign: 'center', color: '#64748b' }}
          >
            {translate('auth.theCodeExpiresIn')} {expiresMinutes} {translate('auth.minutesCheckSpamOrPromotionsIfThe')}
          </Text>
        </div>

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
            marginBottom: 12,
          }}
        >
          {translate('auth.verifyAndSignIn')}
        </Button>
      </form>

      <div style={{ textAlign: 'center', marginTop: 8 }}>
        <Button
          type="link"
          icon={<ReloadOutlined />}
          onClick={handleResend}
          loading={resending}
          disabled={cooldown > 0 || loading}
          style={{ fontSize: 13 }}
        >
          {cooldown > 0 ? translate('auth.resendCodeInS', { value1: cooldown }) : translate('auth.resendCode')}
        </Button>
      </div>
    </div>
  );
}
