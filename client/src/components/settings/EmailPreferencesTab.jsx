import { t as translate } from 'i18next';
import React, { useState, useEffect } from 'react';
import {
  Typography,
  Switch,
  Button,
  message,
  Row,
  Col,
  Tag,
  Alert,
  Divider,
  Card,
  Space,
} from 'antd';
import {
  MailOutlined,
  CheckCircleFilled,
  SendOutlined,
  NotificationOutlined,
  ClockCircleOutlined,
  WarningOutlined,
  ThunderboltOutlined,
  FolderOpenOutlined,
  ScheduleOutlined,
  InfoCircleOutlined,
} from '@ant-design/icons';
import { useTheme } from '../../context/ThemeContext';
import authService from '../../services/authService';

const { Title, Text, Paragraph } = Typography;

export default function EmailPreferencesTab({ user }) {
  const { isDark } = useTheme();

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [sendingTest, setSendingTest] = useState(false);

  const [prefs, setPrefs] = useState({
    task_assigned: true,
    task_review: true,
    task_failed: true,
    task_deadline: true,
    optimization_applied: true,
    project_member_added: true,
    daily_digest: false,
  });

  useEffect(() => {
    loadPreferences();
  }, []);

  const loadPreferences = async () => {
    setLoading(true);
    try {
      const res = await authService.getEmailPreferences();
      if (res.success && res.data?.emailPreferences) {
        setPrefs((prev) => ({
          ...prev,
          ...res.data.emailPreferences,
        }));
      }
    } catch (err) {
      console.error('Lỗi khi tải tùy chọn email:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = (key, checked) => {
    setPrefs((prev) => ({
      ...prev,
      [key]: checked,
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await authService.updateEmailPreferences(prefs);
      if (res.success) {
        message.success(res.message || translate('settings.emailPreferencesSaved'));
      }
    } catch (err) {
      message.error(err.response?.data?.message || translate('settings.unableToSaveEmailPreferences'));
    } finally {
      setSaving(false);
    }
  };

  const handleSendTestEmail = async () => {
    setSendingTest(true);
    try {
      const res = await authService.sendTestEmail();
      if (res.success) {
        if (res.simulated) {
          message.info(res.message);
        } else {
          message.success(res.message);
        }
      }
    } catch (err) {
      message.error(err.response?.data?.message || translate('settings.unableToSendTestEmail'));
    } finally {
      setSendingTest(false);
    }
  };

  const items = [
    {
      key: 'task_assigned',
      title: translate('settings.newTaskAssignments'),
      desc: translate('settings.notifyMeWhenIAmAssignedA'),
      icon: <NotificationOutlined style={{ color: '#2563eb', fontSize: 18 }} />,
      badge: translate('settings.recommended'),
    },
    {
      key: 'task_review',
      title: translate('settings.reviewRequestsAndDecisions'),
      desc: translate('settings.notifyMeWhenATaskNeedsMy'),
      icon: <CheckCircleFilled style={{ color: '#10b981', fontSize: 18 }} />,
      badge: translate('settings.recommended'),
    },
    {
      key: 'task_failed',
      title: translate('settings.failedTasks'),
      desc: translate('settings.sendAnUrgentAlertWhenAProject'),
      icon: <WarningOutlined style={{ color: '#ef4444', fontSize: 18 }} />,
      badge: translate('settings.important'),
    },
    {
      key: 'task_deadline',
      title: translate('settings.deadlineChanges'),
      desc: translate('settings.notifyMeWhenATaskDeadlineChanges'),
      icon: <ClockCircleOutlined style={{ color: '#8b5cf6', fontSize: 18 }} />,
    },
    {
      key: 'optimization_applied',
      title: translate('settings.allocationApplied'),
      desc: translate('settings.notifyMeWhenAGaOrCsp'),
      icon: <ThunderboltOutlined style={{ color: '#0284c7', fontSize: 18 }} />,
    },
    {
      key: 'project_member_added',
      title: translate('settings.newProjectMembership'),
      desc: translate('settings.notifyMeWhenIJoinAProject'),
      icon: <FolderOpenOutlined style={{ color: '#059669', fontSize: 18 }} />,
    },
    {
      key: 'daily_digest',
      title: translate('settings.dailyDigest'),
      desc: translate('settings.receiveAMorningSummaryOfTasksDue'),
      icon: <ScheduleOutlined style={{ color: '#d97706', fontSize: 18 }} />,
      badge: translate('settings.new'),
    },
  ];

  return (
    <div style={{ padding: '8px 0' }}>
      {/* Thẻ giới thiệu & kiểm tra SMTP */}
      <div
        className="saas-card"
        style={{
          padding: 24,
          background: isDark ? 'rgba(15, 23, 42, 0.7)' : '#ffffff',
          border: isDark ? '1px solid #1e293b' : '1px solid #e2e8f0',
          borderRadius: 14,
          marginBottom: 24,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <Title level={5} style={{ margin: '0 0 6px 0', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
              <MailOutlined style={{ color: '#2563eb' }} />
              <span>{translate('settings.personalNotifications')}</span>
            </Title>
            <Text type="secondary" style={{ fontSize: 13 }}>
              {translate('settings.emailNotificationsAreSentTo')} <strong style={{ color: isDark ? '#93c5fd' : '#1d4ed8' }}>{user?.email}</strong>
            </Text>
          </div>

          <Button
            icon={<SendOutlined />}
            onClick={handleSendTestEmail}
            loading={sendingTest}
            style={{ borderRadius: 8 }}
          >
            {translate('settings.sendTestEmail')}
          </Button>
        </div>

        <div style={{ marginTop: 16 }}>
          <Alert
            type="info"
            showIcon
            icon={<InfoCircleOutlined />}
            message={translate('settings.emailVolumeLimits')}
            description={translate('settings.minorDiscussionUpdatesAreGroupedToReduce')}
            style={{ borderRadius: 8, fontSize: 12.5 }}
          />
        </div>
      </div>

      {/* Danh sách các công tắc tùy chỉnh */}
      <div
        className="saas-card"
        style={{
          padding: 24,
          background: isDark ? 'rgba(15, 23, 42, 0.7)' : '#ffffff',
          border: isDark ? '1px solid #1e293b' : '1px solid #e2e8f0',
          borderRadius: 14,
        }}
      >
        <div style={{ marginBottom: 20 }}>
          <Title level={5} style={{ margin: '0 0 4px 0', fontWeight: 700 }}>
            {translate('settings.emailEvents')}
          </Title>
          <Text type="secondary" style={{ fontSize: 13 }}>
            {translate('settings.chooseTheEventsYouWantToHear')}
          </Text>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {items.map((item) => (
            <div
              key={item.key}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '16px 20px',
                background: isDark ? 'rgba(30, 41, 59, 0.5)' : '#f8fafc',
                borderRadius: 12,
                border: isDark ? '1px solid #334155' : '1px solid #e2e8f0',
                transition: 'all 0.2s',
              }}
            >
              <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start', maxWidth: '80%' }}>
                <div style={{ marginTop: 2 }}>{item.icon}</div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <Text strong style={{ fontSize: 14 }}>
                      {item.title}
                    </Text>
                    {item.badge && (
                      <Tag color={item.badge === translate('settings.important') ? 'error' : item.badge === translate('settings.new') ? 'gold' : 'blue'} style={{ fontSize: 11 }}>
                        {item.badge}
                      </Tag>
                    )}
                  </div>
                  <Text type="secondary" style={{ fontSize: 12.5, lineHeight: 1.5, display: 'block' }}>
                    {item.desc}
                  </Text>
                </div>
              </div>

              <Switch
                checked={Boolean(prefs[item.key])}
                onChange={(checked) => handleToggle(item.key, checked)}
                loading={loading}
              />
            </div>
          ))}
        </div>

        <Divider style={{ margin: '24px 0' }} />

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
          <Button onClick={loadPreferences} disabled={saving || loading}>
            {translate('settings.restoreDefaults')}
          </Button>
          <Button
            type="primary"
            onClick={handleSave}
            loading={saving}
            style={{
              background: '#2563eb',
              height: 40,
              padding: '0 24px',
              borderRadius: 8,
              fontWeight: 600,
            }}
          >
            {translate('settings.savePreferences')}
          </Button>
        </div>
      </div>
    </div>
  );
}

