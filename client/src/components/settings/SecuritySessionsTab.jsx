import { currentLocale } from '../../i18n/format';
import { t as translate } from 'i18next';
import React, { useState, useEffect } from 'react';
import {
  Form,
  Input,
  Button,
  Row,
  Col,
  Typography,
  Table,
  Tag,
  Modal,
  message,
  Space,
  Popconfirm,
  Alert,
  Divider,
} from 'antd';
import {
  LockOutlined,
  SafetyCertificateOutlined,
  DesktopOutlined,
  LogoutOutlined,
  CheckCircleFilled,
  WarningOutlined,
  QrcodeOutlined,
  CopyOutlined,
  DownloadOutlined,
  KeyOutlined,
  CloseCircleOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import authService from '../../services/authService';

const { Title, Text, Paragraph } = Typography;

export default function SecuritySessionsTab({ changePassword, user }) {
  const { t } = useTranslation();
  const { isDark } = useTheme();
  const { logoutAll, refreshUser } = useAuth();
  const [form] = Form.useForm();
  const [changingPassword, setChangingPassword] = useState(false);

  // Sessions state
  const [sessions, setSessions] = useState([]);
  const [loadingSessions, setLoadingSessions] = useState(false);

  // 2FA state
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(Boolean(user?.twoFactorEnabled));
  const [remainingBackupCodes, setRemainingBackupCodes] = useState(0);
  const [loading2FAStatus, setLoading2FAStatus] = useState(false);

  // Setup modal state
  const [showSetupModal, setShowSetupModal] = useState(false);
  const [setupStep, setSetupStep] = useState(0); // 0: QR, 1: Verify OTP, 2: Backup Codes
  const [setupData, setSetupData] = useState({ secret: '', qrCode: '', otpauthUri: '' });
  const [setupOtp, setSetupOtp] = useState('');
  const [enabling2FA, setEnabling2FA] = useState(false);
  const [newBackupCodes, setNewBackupCodes] = useState([]);

  // Disable 2FA modal state
  const [showDisableModal, setShowDisableModal] = useState(false);
  const [disablePassword, setDisablePassword] = useState('');
  const [disableOtp, setDisableOtp] = useState('');
  const [disabling2FA, setDisabling2FA] = useState(false);

  // Regenerate backup codes modal
  const [showRegenModal, setShowRegenModal] = useState(false);
  const [regenConfirmVal, setRegenConfirmVal] = useState('');
  const [regenerating, setRegenerating] = useState(false);
  const [regenCodesList, setRegenCodesList] = useState([]);

  useEffect(() => {
    loadSessions();
    load2FAStatus();
  }, []);

  const loadSessions = async () => {
    setLoadingSessions(true);
    try {
      const res = await authService.getSessions();
      setSessions(res.data?.sessions || []);
    } catch (err) {
      console.error('Lỗi khi tải phiên đăng nhập:', err);
    } finally {
      setLoadingSessions(false);
    }
  };

  const load2FAStatus = async () => {
    setLoading2FAStatus(true);
    try {
      const res = await authService.get2FAStatus();
      if (res.success && res.data) {
        setTwoFactorEnabled(Boolean(res.data.twoFactorEnabled));
        setRemainingBackupCodes(res.data.remainingBackupCodes || 0);
      }
    } catch (err) {
      console.error('Lỗi khi tải trạng thái 2FA:', err);
    } finally {
      setLoading2FAStatus(false);
    }
  };

  const handlePasswordSubmit = async (values) => {
    setChangingPassword(true);
    try {
      const result = await changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      if (result.success) {
        message.success(result.message || translate('settings.passwordChanged2'));
        form.resetFields();
        loadSessions();
      } else {
        message.error(result.message || translate('settings.passwordFailed'));
      }
    } catch (err) {
      message.error(err.response?.data?.message || translate('settings.somethingWentWrong'));
    } finally {
      setChangingPassword(false);
    }
  };

  // Bắt đầu mở setup 2FA
  const handleStartSetup2FA = async () => {
    setEnabling2FA(true);
    try {
      const res = await authService.setup2FA();
      if (res.success && res.data) {
        setSetupData(res.data);
        setSetupStep(0);
        setSetupOtp('');
        setNewBackupCodes([]);
        setShowSetupModal(true);
      }
    } catch (err) {
      message.error(err.response?.data?.message || translate('settings.unableToStartTwoFactorSetup'));
    } finally {
      setEnabling2FA(false);
    }
  };

  // Xác nhận OTP để kích hoạt 2FA
  const handleConfirmEnable2FA = async () => {
    if (!setupOtp || setupOtp.length !== 6) {
      message.warning(translate('settings.enterAValidSixDigitCode'));
      return;
    }

    setEnabling2FA(true);
    try {
      const res = await authService.enable2FA(setupOtp);
      if (res.success && res.data) {
        setTwoFactorEnabled(true);
        setNewBackupCodes(res.data.backupCodes || []);
        setRemainingBackupCodes(res.data.backupCodes?.length || 10);
        setSetupStep(2); // Chuyển sang bước hiển thị mã dự phòng
        message.success(translate('settings.twoFactorAuthenticationEnabled'));
        if (refreshUser) refreshUser();
      }
    } catch (err) {
      message.error(err.response?.data?.message || translate('settings.invalidOrExpiredCode'));
    } finally {
      setEnabling2FA(false);
    }
  };

  // Tắt 2FA
  const handleConfirmDisable2FA = async () => {
    if (!disablePassword && !disableOtp) {
      message.warning(translate('settings.enterYourPasswordOrCurrentCode'));
      return;
    }

    setDisabling2FA(true);
    try {
      const res = await authService.disable2FA({
        password: disablePassword || undefined,
        code: disableOtp || undefined,
      });
      if (res.success) {
        setTwoFactorEnabled(false);
        setRemainingBackupCodes(0);
        setShowDisableModal(false);
        setDisablePassword('');
        setDisableOtp('');
        message.success(translate('settings.twoFactorAuthenticationDisabled'));
        if (refreshUser) refreshUser();
      }
    } catch (err) {
      message.error(err.response?.data?.message || translate('settings.unableToDisable2faCheckYourCredentials'));
    } finally {
      setDisabling2FA(false);
    }
  };

  // Tạo lại mã dự phòng
  const handleRegenerateBackupCodes = async () => {
    if (!regenConfirmVal) {
      message.warning(translate('settings.enterYourPasswordOrVerificationCode'));
      return;
    }

    setRegenerating(true);
    try {
      // Thử dùng như mã OTP nếu là 6 số, ngược lại coi là mật khẩu
      const payload = /^\d{6}$/.test(regenConfirmVal.trim())
        ? { code: regenConfirmVal.trim() }
        : { password: regenConfirmVal };

      const res = await authService.regenerateBackupCodes(payload);
      if (res.success && res.data) {
        setRegenCodesList(res.data.backupCodes || []);
        setRemainingBackupCodes(res.data.backupCodes?.length || 10);
        message.success(translate('settings.generated10NewBackupCodes2'));
      }
    } catch (err) {
      message.error(err.response?.data?.message || translate('settings.verificationFailed'));
    } finally {
      setRegenerating(false);
    }
  };

  // Tải file mã dự phòng text
  const downloadBackupCodesFile = (codes) => {
    const text = [
      translate('settings.backupCodesHeader', { email: user?.email || '', date: new Date().toLocaleString(currentLocale()) }),
      '------------------------------------------',
      ...codes.map((code, index) => (index + 1) + '. ' + code),
      '------------------------------------------',
      translate('settings.backupCodesFooter'),
    ].join('\n');

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `rao-backup-codes-${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    message.success(translate('settings.backupCodesDownloaded'));
  };

  // Sao chép danh sách mã
  const copyAllCodes = (codes) => {
    const text = codes.join('\n');
    navigator.clipboard.writeText(text);
    message.success(translate('settings.copied10BackupCodes'));
  };

  const handleRevokeSession = async (sessionId) => {
    try {
      await authService.revokeSession(sessionId);
      message.success(translate('settings.deviceSignedOut'));
      loadSessions();
    } catch (err) {
      message.error(err.response?.data?.message || translate('settings.unableToSignOutDevice'));
    }
  };

  const handleLogoutAll = async () => {
    try {
      await logoutAll();
      message.success(translate('settings.signedOutOfAllDevices'));
    } catch (err) {
      message.error(translate('settings.unableToSignOutAllDevices'));
    }
  };

  const columns = [
    {
      title: translate('settings.deviceAndBrowser'),
      dataIndex: 'userAgent',
      key: 'userAgent',
      render: (text) => (
        <Space>
          <DesktopOutlined style={{ color: '#3b82f6', fontSize: 16 }} />
          <div>
            <Text strong style={{ fontSize: 13, display: 'block' }}>
              {text?.includes('Windows') ? translate('settings.windowsComputer') : text?.includes('Mac') ? translate('settings.mac') : translate('settings.webBrowser')}
            </Text>
            <Text type="secondary" style={{ fontSize: 11 }}>
              {text?.substring(0, 50)}...
            </Text>
          </div>
        </Space>
      ),
    },
    {
      title: translate('settings.ipAddress'),
      dataIndex: 'ipAddress',
      key: 'ipAddress',
      width: 140,
      render: (ip) => <Tag color="blue">{ip}</Tag>,
    },
    {
      title: translate('settings.signedIn'),
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 170,
      render: (d) => <Text style={{ fontSize: 12 }}>{new Date(d).toLocaleString(currentLocale())}</Text>,
    },
    {
      title: translate('settings.actions'),
      key: 'action',
      width: 120,
      render: (_, record) => (
        <Popconfirm
          title={translate('settings.signOutThisDevice')}
          description={translate('settings.thisDeviceSSessionWillEnd')}
          onConfirm={() => handleRevokeSession(record._id)}
          okText={translate('header.logout')}
          cancelText={translate('optimizationReview.cancel')}
        >
          <Button type="link" danger size="small">
            {translate('header.logout')}
          </Button>
        </Popconfirm>
      ),
    },
  ];

  return (
    <div style={{ padding: '8px 0' }}>
      <Row gutter={[24, 24]}>
        {/* Đổi mật khẩu cá nhân */}
        <Col xs={24} lg={12}>
          <div
            className="saas-card"
            style={{
              padding: 24,
              height: '100%',
              background: isDark ? 'rgba(15, 23, 42, 0.7)' : '#ffffff',
              border: isDark ? '1px solid #1e293b' : '1px solid #e2e8f0',
              borderRadius: 14,
            }}
          >
            <div style={{ marginBottom: 18 }}>
              <Title level={5} style={{ margin: '0 0 4px 0', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
                <LockOutlined style={{ color: '#3b82f6' }} />
                <span>{translate('settings.changePassword2')}</span>
              </Title>
              <Text type="secondary" style={{ fontSize: 13 }}>
                {translate('settings.theNewPasswordMustContainAtLeast')}
              </Text>
            </div>

            <Form form={form} layout="vertical" onFinish={handlePasswordSubmit}>
              <Form.Item
                name="currentPassword"
                label={translate('settings.currentPassword')}
                rules={[{ required: true, message: translate('settings.currentPasswordRequired') }]}
              >
                <Input.Password prefix={<LockOutlined style={{ color: '#94a3b8' }} />} placeholder="••••••••" />
              </Form.Item>

              <Form.Item
                name="newPassword"
                label={translate('settings.newPassword')}
                rules={[
                  { required: true, message: translate('settings.newPasswordRequired') },
                  { min: 6, message: translate('auth.required.passwordMin') },
                ]}
              >
                <Input.Password prefix={<LockOutlined style={{ color: '#94a3b8' }} />} placeholder="••••••••" />
              </Form.Item>

              <Form.Item
                name="confirmPassword"
                label={translate('settings.confirmPassword')}
                dependencies={['newPassword']}
                rules={[
                  { required: true, message: translate('settings.confirmPasswordRequired') },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      if (!value || getFieldValue('newPassword') === value) return Promise.resolve();
                      return Promise.reject(new Error(translate('auth.register.confirmMismatch')));
                    },
                  }),
                ]}
              >
                <Input.Password prefix={<LockOutlined style={{ color: '#94a3b8' }} />} placeholder="••••••••" />
              </Form.Item>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={changingPassword}
                  style={{ background: '#2563eb', height: 40, padding: '0 20px', borderRadius: 8, fontWeight: 600 }}
                >
                  {translate('settings.updatePassword')}
                </Button>
              </div>
            </Form>
          </div>
        </Col>

        {/* Bảo mật 2 lớp (2FA) */}
        <Col xs={24} lg={12}>
          <div
            className="saas-card"
            style={{
              padding: 24,
              height: '100%',
              background: isDark ? 'rgba(15, 23, 42, 0.7)' : '#ffffff',
              border: isDark ? '1px solid #1e293b' : '1px solid #e2e8f0',
              borderRadius: 14,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18 }}>
                <div>
                  <Title level={5} style={{ margin: '0 0 4px 0', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <SafetyCertificateOutlined style={{ color: twoFactorEnabled ? '#10b981' : '#64748b' }} />
                    <span>{translate('settings.twoFactorAuthentication2fa')}</span>
                  </Title>
                  <Text type="secondary" style={{ fontSize: 13 }}>
                    {translate('settings.verifySignInsWithAnAuthenticatorApp')}
                  </Text>
                </div>
                {twoFactorEnabled ? (
                  <Tag color="success" icon={<CheckCircleFilled />}>
                    {translate('settings.protected')}
                  </Tag>
                ) : (
                  <Tag color="default">{translate('settings.notEnabled')}</Tag>
                )}
              </div>

              {!twoFactorEnabled ? (
                <div
                  style={{
                    padding: '20px',
                    background: isDark ? 'rgba(30, 41, 59, 0.5)' : '#f8fafc',
                    borderRadius: 12,
                    border: isDark ? '1px solid #334155' : '1px solid #e2e8f0',
                    marginBottom: 20,
                  }}
                >
                  <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                    <div
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 10,
                        background: '#eff6ff',
                        color: '#2563eb',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <QrcodeOutlined style={{ fontSize: 24 }} />
                    </div>
                    <div>
                      <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 4 }}>
                        {translate('settings.protectYourAccountWithAnAuthenticator')}
                      </Text>
                      <Text type="secondary" style={{ fontSize: 12.5, lineHeight: 1.5, display: 'block' }}>
                        {translate('settings.with2faEnabledYouNeedAVerification')}
                      </Text>
                    </div>
                  </div>
                  <div style={{ marginTop: 16, display: 'flex', justifyContent: 'flex-end' }}>
                    <Button
                      type="primary"
                      icon={<SafetyCertificateOutlined />}
                      onClick={handleStartSetup2FA}
                      loading={enabling2FA || loading2FAStatus}
                      style={{ background: '#10b981', borderColor: '#10b981', fontWeight: 600, borderRadius: 8 }}
                    >
                      {translate('settings.enable2fa')}
                    </Button>
                  </div>
                </div>
              ) : (
                <div
                  style={{
                    padding: '20px',
                    background: isDark ? 'rgba(16, 185, 129, 0.08)' : '#f0fdf4',
                    borderRadius: 12,
                    border: '1px solid rgba(16, 185, 129, 0.25)',
                    marginBottom: 20,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                    <div>
                      <Text strong style={{ fontSize: 14, display: 'block', color: isDark ? '#34d399' : '#065f46' }}>
                        {translate('settings.oneTimeCodesAreEnabled')}
                      </Text>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        {translate('settings.yourAuthenticatorAppGeneratesANewCode')}
                      </Text>
                    </div>
                    <Tag color="cyan" style={{ fontSize: 12, padding: '4px 8px' }}>
                      {translate('settings.remainingBackupCodes')} <strong>{remainingBackupCodes}</strong> / 10
                    </Tag>
                  </div>

                  <Space wrap style={{ marginTop: 8 }}>
                    <Button
                      size="small"
                      icon={<KeyOutlined />}
                      onClick={() => {
                        setRegenConfirmVal('');
                        setRegenCodesList([]);
                        setShowRegenModal(true);
                      }}
                    >
                      {translate('settings.regenerateBackupCodes')}
                    </Button>
                    <Button
                      size="small"
                      danger
                      icon={<CloseCircleOutlined />}
                      onClick={() => {
                        setDisablePassword('');
                        setDisableOtp('');
                        setShowDisableModal(true);
                      }}
                    >
                      {translate('settings.disable2fa')}
                    </Button>
                  </Space>
                </div>
              )}
            </div>

            <div
              style={{
                padding: '12px 14px',
                background: isDark ? 'rgba(59, 130, 246, 0.08)' : '#eff6ff',
                borderRadius: 10,
                border: '1px solid rgba(59, 130, 246, 0.2)',
              }}
            >
              <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                <CheckCircleFilled style={{ color: '#3b82f6', marginTop: 3 }} />
                <div style={{ fontSize: 12, color: isDark ? '#cbd5e1' : '#1e3a8a', lineHeight: 1.5 }}>
                  <strong>{translate('settings.totpStandardRfc6238')}</strong> {translate('settings.compatibleWithGoogleAuthenticatorMicrosoftAuthenticatorAnd')}
                </div>
              </div>
            </div>
          </div>
        </Col>
      </Row>

      {/* Danh sách các phiên đăng nhập đang hoạt động (Active Sessions) */}
      <div
        className="saas-card"
        style={{
          marginTop: 24,
          padding: 24,
          background: isDark ? 'rgba(15, 23, 42, 0.7)' : '#ffffff',
          border: isDark ? '1px solid #1e293b' : '1px solid #e2e8f0',
          borderRadius: 14,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
          <div>
            <Title level={5} style={{ margin: '0 0 4px 0', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
              <DesktopOutlined style={{ color: '#3b82f6' }} />
              <span>{translate('settings.devicesAndActiveSessions')}</span>
            </Title>
            <Text type="secondary" style={{ fontSize: 13 }}>
              {translate('settings.browsersAndDevicesCurrentlySignedInTo')}
            </Text>
          </div>

          <Popconfirm
            title={translate('settings.signOutOfAllDevices2')}
            description={translate('settings.allActiveSessionsWillEnd')}
            onConfirm={handleLogoutAll}
            okText={translate('settings.signOutAll')}
            cancelText={translate('optimizationReview.cancel')}
          >
            <Button icon={<LogoutOutlined />} danger>
              {translate('settings.signOutOfAllDevices')}
            </Button>
          </Popconfirm>
        </div>

        <Table
          columns={columns}
          dataSource={sessions}
          rowKey="_id"
          loading={loadingSessions}
          pagination={false}
          size="middle"
        />
      </div>

      {/* MODAL THIẾT LẬP 2FA (3 BƯỚC) */}
      <Modal
        title={
          <span style={{ fontWeight: 700, fontSize: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <SafetyCertificateOutlined style={{ color: '#10b981' }} />
            {setupStep === 0 && translate('settings.step1Of2ScanTheQr')}
            {setupStep === 1 && translate('settings.step2Of2EnterYourVerification')}
            {setupStep === 2 && translate('settings.saveYour10BackupCodes')}
          </span>
        }
        open={showSetupModal}
        onCancel={() => {
          if (setupStep === 2) {
            setShowSetupModal(false);
          } else {
            setShowSetupModal(false);
          }
        }}
        footer={null}
        width={520}
        destroyOnClose
      >
        {setupStep === 0 && (
          <div style={{ textAlign: 'center', padding: '10px 0' }}>
            <Text type="secondary" style={{ fontSize: 13, display: 'block', marginBottom: 16 }}>
              {translate('settings.open')} <strong>Google Authenticator</strong> {translate('settings.or2')} <strong>Microsoft Authenticator</strong> {translate('settings.onYourPhoneTapThePlusIcon')}<strong>+</strong>{translate('settings.andScanTheCodeBelow')}
            </Text>

            {setupData.qrCode ? (
              <div style={{ display: 'inline-block', padding: 12, background: '#ffffff', borderRadius: 12, border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.06)' }}>
                <img src={setupData.qrCode} alt="2FA QR Code" style={{ width: 220, height: 220, display: 'block' }} />
              </div>
            ) : null}

            <div style={{ marginTop: 16, background: isDark ? 'rgba(30, 41, 59, 0.6)' : '#f8fafc', padding: '12px 16px', borderRadius: 8 }}>
              <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 4 }}>
                {translate('settings.ifScanningFailsEnterThisSecretKey')}
              </Text>
              <Paragraph
                copyable={{ text: setupData.secret }}
                style={{ fontFamily: 'monospace', fontSize: 14, fontWeight: 700, color: '#2563eb', margin: 0 }}
              >
                {setupData.secret}
              </Paragraph>
            </div>

            <div style={{ marginTop: 24, display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
              <Button onClick={() => setShowSetupModal(false)}>{translate('optimizationReview.cancel')}</Button>
              <Button type="primary" onClick={() => setSetupStep(1)} style={{ background: '#2563eb' }}>
                {translate('settings.continueAfterScanning')}
              </Button>
            </div>
          </div>
        )}

        {setupStep === 1 && (
          <div style={{ padding: '10px 0' }}>
            <Text type="secondary" style={{ fontSize: 13, display: 'block', marginBottom: 20 }}>
              {translate('settings.enterTheSixDigitCodeFromYour')}
            </Text>

            <div style={{ display: 'flex', justifyContent: 'center', margin: '24px 0' }}>
              <Input.OTP
                length={6}
                size="large"
                value={setupOtp}
                onChange={(val) => setSetupOtp(val)}
                onPressEnter={handleConfirmEnable2FA}
                autoFocus
              />
            </div>

            <div style={{ marginTop: 32, display: 'flex', justifyContent: 'space-between' }}>
              <Button onClick={() => setSetupStep(0)}>{translate('settings.backToQrCode')}</Button>
              <Button
                type="primary"
                onClick={handleConfirmEnable2FA}
                loading={enabling2FA}
                style={{ background: '#10b981', borderColor: '#10b981', fontWeight: 600 }}
              >
                {translate('settings.confirmAndEnable2fa')}
              </Button>
            </div>
          </div>
        )}

        {setupStep === 2 && (
          <div style={{ padding: '10px 0' }}>
            <Alert
              type="warning"
              showIcon
              icon={<WarningOutlined />}
              message={translate('settings.saveThese10BackupCodesInA')}
              description={translate('settings.useABackupCodeIfYouLose')}
              style={{ marginBottom: 16 }}
            />

            <div
              style={{
                background: isDark ? 'rgba(15, 23, 42, 0.8)' : '#f8fafc',
                border: isDark ? '1px solid #334155' : '1px solid #cbd5e1',
                borderRadius: 10,
                padding: '16px',
                marginBottom: 20,
              }}
            >
              <Row gutter={[12, 10]}>
                {newBackupCodes.map((code, idx) => (
                  <Col span={12} key={idx}>
                    <Tag
                      style={{
                        width: '100%',
                        textAlign: 'center',
                        fontFamily: 'monospace',
                        fontSize: 14,
                        padding: '6px 0',
                        fontWeight: 700,
                        letterSpacing: 1,
                      }}
                      color="blue"
                    >
                      {code}
                    </Tag>
                  </Col>
                ))}
              </Row>
            </div>

            <Space wrap style={{ width: '100%', justifyContent: 'center', marginBottom: 20 }}>
              <Button icon={<CopyOutlined />} onClick={() => copyAllCodes(newBackupCodes)}>
                {translate('settings.copyAllCodes')}
              </Button>
              <Button icon={<DownloadOutlined />} onClick={() => downloadBackupCodesFile(newBackupCodes)}>
                {translate('settings.downloadTextFileTxt')}
              </Button>
            </Space>

            <div style={{ textAlign: 'right' }}>
              <Button
                type="primary"
                onClick={() => setShowSetupModal(false)}
                style={{ background: '#10b981', borderColor: '#10b981', fontWeight: 600, padding: '0 24px' }}
              >
                {translate('settings.iSavedMyCodesFinish')}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* MODAL TẠO LẠI MÃ DỰ PHÒNG */}
      <Modal
        title={
          <span style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
            <KeyOutlined style={{ color: '#2563eb' }} />
            {translate('settings.generateNewBackupCodes')}
          </span>
        }
        open={showRegenModal}
        onCancel={() => setShowRegenModal(false)}
        footer={null}
        width={480}
        destroyOnClose
      >
        {regenCodesList.length === 0 ? (
          <div style={{ padding: '8px 0' }}>
            <Text type="secondary" style={{ fontSize: 13, display: 'block', marginBottom: 16 }}>
              {translate('settings.generatingANewSetInvalidatesAllPrevious')}
            </Text>
            <Input.Password
              placeholder={translate('settings.enterYourPasswordOrSixDigitCode')}
              value={regenConfirmVal}
              onChange={(e) => setRegenConfirmVal(e.target.value)}
              style={{ marginBottom: 20 }}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
              <Button onClick={() => setShowRegenModal(false)}>{translate('optimizationReview.cancel')}</Button>
              <Button type="primary" onClick={handleRegenerateBackupCodes} loading={regenerating} style={{ background: '#2563eb' }}>
                {translate('settings.generateCodes')}
              </Button>
            </div>
          </div>
        ) : (
          <div style={{ padding: '8px 0' }}>
            <Alert
              type="success"
              message={translate('settings.generated10NewBackupCodes')}
              description={translate('settings.allPreviousCodesAreInvalidSaveThe')}
              style={{ marginBottom: 16 }}
            />
            <div
              style={{
                background: isDark ? 'rgba(15, 23, 42, 0.8)' : '#f8fafc',
                border: isDark ? '1px solid #334155' : '1px solid #cbd5e1',
                borderRadius: 10,
                padding: '16px',
                marginBottom: 20,
              }}
            >
              <Row gutter={[12, 10]}>
                {regenCodesList.map((code, idx) => (
                  <Col span={12} key={idx}>
                    <Tag
                      style={{
                        width: '100%',
                        textAlign: 'center',
                        fontFamily: 'monospace',
                        fontSize: 14,
                        padding: '6px 0',
                        fontWeight: 700,
                        letterSpacing: 1,
                      }}
                      color="blue"
                    >
                      {code}
                    </Tag>
                  </Col>
                ))}
              </Row>
            </div>
            <Space wrap style={{ width: '100%', justifyContent: 'center', marginBottom: 16 }}>
              <Button icon={<CopyOutlined />} onClick={() => copyAllCodes(regenCodesList)}>
                {translate('settings.copyAll')}
              </Button>
              <Button icon={<DownloadOutlined />} onClick={() => downloadBackupCodesFile(regenCodesList)}>
                {translate('settings.downloadTxt')}
              </Button>
            </Space>
            <div style={{ textAlign: 'right' }}>
              <Button type="primary" onClick={() => setShowRegenModal(false)}>
                {translate('common.close')}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* MODAL TẮT 2FA */}
      <Modal
        title={
          <span style={{ fontWeight: 700, color: '#ef4444', display: 'flex', alignItems: 'center', gap: 8 }}>
            <CloseCircleOutlined />
            {translate('settings.disableTwoFactorAuthentication')}
          </span>
        }
        open={showDisableModal}
        onCancel={() => setShowDisableModal(false)}
        footer={null}
        width={440}
        destroyOnClose
      >
        <div style={{ padding: '8px 0' }}>
          <Alert
            type="error"
            showIcon
            message={translate('settings.securityWarning')}
            description={translate('settings.turningOff2faReducesAccountProtection')}
            style={{ marginBottom: 16 }}
          />

          <Text strong style={{ fontSize: 13, display: 'block', marginBottom: 8 }}>
            {translate('settings.confirmWithYourPasswordOrCurrentVerification')}
          </Text>

          <Input.Password
            placeholder={translate('settings.accountPassword')}
            value={disablePassword}
            onChange={(e) => setDisablePassword(e.target.value)}
            style={{ marginBottom: 12 }}
          />

          <Text type="secondary" style={{ fontSize: 12, display: 'block', textAlign: 'center', margin: '4px 0 12px 0' }}>
            {translate('settings.or')}
          </Text>

          <Input
            placeholder={translate('settings.sixDigitAuthenticatorCode')}
            value={disableOtp}
            onChange={(e) => setDisableOtp(e.target.value)}
            style={{ marginBottom: 20 }}
          />

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
            <Button onClick={() => setShowDisableModal(false)}>{translate('optimizationReview.cancel')}</Button>
            <Button type="primary" danger onClick={handleConfirmDisable2FA} loading={disabling2FA}>
              {translate('settings.confirmAndDisable2fa')}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
