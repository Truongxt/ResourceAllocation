import { t as translate } from 'i18next';
/**
 * ============================================================================
 * TRUNG TÂM PHÂN QUYỀN THAO TÁC BASE ACCOUNT (Base.vn Official Standard)
 * Tham chiếu bài viết: https://help.base.vn/support/solutions/articles/63000273376
 * ============================================================================
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  Table,
  Tag,
  Input,
  Radio,
  Select,
  Button,
  Typography,
  Card,
  Row,
  Col,
  Space,
  Badge,
  Tabs,
  Modal,
  Form,
  message,
  Tooltip,
  Divider,
} from 'antd';
import {
  SafetyCertificateOutlined,
  KeyOutlined,
  CheckCircleFilled,
  CloseCircleFilled,
  SearchOutlined,
  UserOutlined,
  TeamOutlined,
  AppstoreOutlined,
  LockOutlined,
  SettingOutlined,
  ProjectOutlined,
  CalendarOutlined,
  ThunderboltOutlined,
  BarChartOutlined,
  PlusOutlined,
  IdcardOutlined,
  InfoCircleOutlined,
  ApartmentOutlined,
  GlobalOutlined,
  ControlOutlined,
} from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import authService from '../../services/authService';
import companySettingService from '../../services/companySettingService';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;

// Ba phân hệ requireAppPermission thực thi thật ở server (xem
// middleware/auth.js). `calendar` và `optimization` cũng có trong
// User.appPermissions nhưng không đưa vào đây: calendar dùng chung dữ liệu
// task chứ không có route riêng, còn optimization đã bị authorizeApp('optimize')
// (dựa trên appAdmins) khóa toàn bộ cho non-admin rồi — thêm một lớp appPermissions
// nữa ở đây sẽ chồng chéo ngữ nghĩa với cơ chế đang chạy tốt đó.
const MODULE_PERMISSION_LABELS = {
  get projects() { return translate('common.project'); },
  get tasks() { return translate('optimizationReview.task'); },
  get reports() { return translate('nav.reports'); },
};

export default function AppPermissionsTab() {
  const { t } = useTranslation();
  const { isDark } = useTheme();
  const { user: currentUser, refreshUser } = useAuth();

  // State
  const [activeSubTab, setActiveSubTab] = useState('matrix');
  const [loading, setLoading] = useState(false);
  const [matrixData, setMatrixData] = useState([]);
  const [appsCatalog, setAppsCatalog] = useState([]);
  const [selectedModule, setSelectedModule] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  // App Admin delegation state
  const [users, setUsers] = useState([]);
  const [appAdminModalOpen, setAppAdminModalOpen] = useState(false);
  const [selectedUserForAppAdmin, setSelectedUserForAppAdmin] = useState(null);
  const [selectedApps, setSelectedApps] = useState([]);
  const [savingAppAdmin, setSavingAppAdmin] = useState(false);

  // Guest accounts state
  const [guests, setGuests] = useState([]);
  const [guestModalOpen, setGuestModalOpen] = useState(false);
  const [guestForm] = Form.useForm();
  const [creatingGuest, setCreatingGuest] = useState(false);

  // Base Wework Company Settings state (help.base.vn/articles/63000270226)
  const [companySettings, setCompanySettings] = useState({
    createProjectPermission: 'only_admin',
    createDepartmentPermission: 'only_admin',
  });
  const [loadingSettings, setLoadingSettings] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);

  // Load Base Wework settings
  const loadCompanySettings = async () => {
    setLoadingSettings(true);
    try {
      const res = await companySettingService.getSettings();
      if (res.data?.data?.settings) {
        setCompanySettings(res.data.data.settings);
      }
    } catch (err) {
      console.error('Lỗi khi tải cài đặt công ty:', err);
    } finally {
      setLoadingSettings(false);
    }
  };

  const handleSaveCompanySettings = async () => {
    setSavingSettings(true);
    try {
      const res = await companySettingService.updateSettings(companySettings);
      message.success(translate('settings.permissionsSaved'));
      if (res.data?.data?.settings) {
        setCompanySettings(res.data.data.settings);
      }
    } catch (err) {
      message.error(err.response?.data?.message || translate('settings.unableToSaveSettings'));
    } finally {
      setSavingSettings(false);
    }
  };

  // Load matrix & catalog
  const loadMatrix = async () => {
    setLoading(true);
    try {
      const res = await authService.getPermissionsMatrix();
      if (res.data) {
        setMatrixData(res.data.matrix || []);
        setAppsCatalog(res.data.catalog || []);
      }
    } catch (err) {
      console.error('Lỗi khi tải ma trận phân quyền:', err);
    } finally {
      setLoading(false);
    }
  };

  // Load users for App Admin assignment
  const loadUsersAndGuests = async () => {
    try {
      const [uRes, gRes] = await Promise.all([
        authService.getUsers({ limit: 100 }).catch(() => ({ data: { users: [] } })),
        authService.getGuests().catch(() => ({ data: { guests: [] } })),
      ]);
      setUsers(uRes.data?.users || []);
      setGuests(gRes.data?.guests || []);
    } catch (err) {
      console.error('Lỗi tải dữ liệu người dùng:', err);
    }
  };

  useEffect(() => {
    loadMatrix();
    loadUsersAndGuests();
    loadCompanySettings();
  }, []);

  // Filter matrix data
  const filteredMatrix = useMemo(() => {
    return matrixData.filter((item) => {
      const matchModule = selectedModule === 'all' || item.module === selectedModule;
      const matchSearch =
        !searchTerm ||
        item.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.moduleName.toLowerCase().includes(searchTerm.toLowerCase());
      return matchModule && matchSearch;
    });
  }, [matrixData, selectedModule, searchTerm]);

  // Render badge helper for permission status
  const renderPermissionBadge = (val) => {
    if (val === 'yes') {
      return (
        <Tag
          style={{
            background: 'rgba(16, 185, 129, 0.12)',
            color: '#10b981',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            borderRadius: 6,
            fontWeight: 600,
            fontSize: 12,
            padding: '2px 8px',
          }}
        >
          <CheckCircleFilled style={{ marginRight: 4 }} />
          {translate('settings.allowed')}
        </Tag>
      );
    }
    if (val === 'no') {
      return (
        <Tag
          style={{
            background: 'rgba(239, 68, 68, 0.08)',
            color: '#ef4444',
            border: '1px solid rgba(239, 68, 68, 0.25)',
            borderRadius: 6,
            fontWeight: 500,
            fontSize: 12,
            padding: '2px 8px',
          }}
        >
          <CloseCircleFilled style={{ marginRight: 4 }} />
          {translate('common.no')}
        </Tag>
      );
    }
    if (val === 'key') {
      return (
        <Tooltip title={translate('settings.requiresASpecialGrantFromTheOwner2')}>
          <Tag
            style={{
              background: 'rgba(245, 158, 11, 0.15)',
              color: '#d97706',
              border: '1px solid rgba(245, 158, 11, 0.4)',
              borderRadius: 6,
              fontWeight: 700,
              fontSize: 12,
              padding: '2px 8px',
              cursor: 'help',
            }}
          >
            <KeyOutlined style={{ marginRight: 4 }} />
            {translate('settings.specialPermissions2')}
          </Tag>
        </Tooltip>
      );
    }
    if (val === 'self') {
      return (
        <Tag
          style={{
            background: 'rgba(59, 130, 246, 0.12)',
            color: '#3b82f6',
            border: '1px solid rgba(59, 130, 246, 0.3)',
            borderRadius: 6,
            fontWeight: 600,
            fontSize: 12,
            padding: '2px 8px',
          }}
        >
          {translate('settings.selfOnly')}
        </Tag>
      );
    }
    if (val === 'group_owner') {
      return (
        <Tag
          style={{
            background: 'rgba(6, 182, 212, 0.12)',
            color: '#06b6d4',
            border: '1px solid rgba(6, 182, 212, 0.3)',
            borderRadius: 6,
            fontWeight: 600,
            fontSize: 12,
            padding: '2px 8px',
          }}
        >
          {translate('settings.groupOwner')}
        </Tag>
      );
    }
    return <Text type="secondary">-</Text>;
  };

  // Matrix table columns
  const columns = [
    {
      title: translate('settings.action'),
      dataIndex: 'action',
      key: 'action',
      width: 280,
      render: (text, record) => (
        <div>
          <div style={{ fontWeight: 600, fontSize: 13.5, color: isDark ? '#f8fafc' : '#0f172a' }}>
            {text}
          </div>
          <Text type="secondary" style={{ fontSize: 12, display: 'block', marginTop: 2 }}>
            {record.description}
          </Text>
          <Tag color="default" style={{ fontSize: 10.5, marginTop: 4, borderRadius: 4 }}>
            {record.moduleName}
          </Tag>
        </div>
      ),
    },
    {
      title: (
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontWeight: 700, color: '#0284c7' }}>{translate('settings.owner')}</div>
          <Text type="secondary" style={{ fontSize: 11 }}>(Owner)</Text>
        </div>
      ),
      dataIndex: 'owner',
      key: 'owner',
      width: 140,
      align: 'center',
      render: renderPermissionBadge,
    },
    {
      title: (
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontWeight: 700, color: '#2563eb' }}>{translate('settings.appAdministrator2')}</div>
          <Text type="secondary" style={{ fontSize: 11 }}>(App Admin)</Text>
        </div>
      ),
      dataIndex: 'appAdmin',
      key: 'appAdmin',
      width: 150,
      align: 'center',
      render: renderPermissionBadge,
    },
    {
      title: (
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontWeight: 700, color: '#0891b2' }}>{translate('projectDetail.manager')}</div>
          <Text type="secondary" style={{ fontSize: 11 }}>(Admin / PM)</Text>
        </div>
      ),
      dataIndex: 'admin',
      key: 'admin',
      width: 160,
      align: 'center',
      render: renderPermissionBadge,
    },
    {
      title: (
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontWeight: 700, color: '#64748b' }}>{translate('enums.role.member')}</div>
          <Text type="secondary" style={{ fontSize: 11 }}>(Member)</Text>
        </div>
      ),
      dataIndex: 'member',
      key: 'member',
      width: 130,
      align: 'center',
      render: renderPermissionBadge,
    },
  ];

  // Open App Admin Modal for a specific user
  const handleOpenAppAdminModal = (user) => {
    setSelectedUserForAppAdmin(user);
    setSelectedApps(user.appAdmins || []);
    setAppAdminModalOpen(true);
  };

  // Save App Admin changes
  const handleSaveAppAdmin = async () => {
    if (!selectedUserForAppAdmin) return;
    setSavingAppAdmin(true);
    try {
      await authService.updateUserAppAdmin(selectedUserForAppAdmin._id, selectedApps);
      message.success(translate('settings.appAdministratorPermissionsUpdatedFor', { value1: selectedUserForAppAdmin.name }));
      if (selectedUserForAppAdmin._id === currentUser?._id && refreshUser) {
        refreshUser();
      }
      setAppAdminModalOpen(false);
      loadUsersAndGuests();
    } catch (err) {
      message.error(err.response?.data?.message || translate('settings.unableToUpdateAppAdministratorPermissions'));
    } finally {
      setSavingAppAdmin(false);
    }
  };

  // Đổi mức quyền một phân hệ nghiệp vụ (User.appPermissions). Server thực thi
  // thật ở middleware requireAppPermission trên các route /projects, /tasks,
  // /analytics — không phải chỉ để hiển thị.
  const handleChangeAppPermission = async (user, moduleKey, level) => {
    const nextPermissions = { ...(user.appPermissions || {}), [moduleKey]: level };
    try {
      await authService.updateAppPermissions(user._id, nextPermissions);
      message.success(translate('settings.changedFor', { value1: MODULE_PERMISSION_LABELS[moduleKey], value2: user.name }));
      if (user._id === currentUser?._id && refreshUser) refreshUser();
      loadUsersAndGuests();
    } catch (err) {
      message.error(err.response?.data?.message || translate('settings.unableToUpdateModuleAccess'));
    }
  };

  // Toggle special grant (🔑)
  const handleToggleSpecialGrant = async (user, grantKey) => {
    const currentGrants = user.specialGrants || [];
    const hasGrant = currentGrants.includes(grantKey);
    const newGrants = hasGrant
      ? currentGrants.filter((g) => g !== grantKey)
      : [...currentGrants, grantKey];
    try {
      await authService.updateUserSpecialGrants(user._id, newGrants);
      message.success(translate('settings.specialPermissionsFor', { value1: hasGrant ? translate('settings.revoked') : translate('settings.granted'), value2: user.name }));
      loadUsersAndGuests();
    } catch (err) {
      message.error(err.response?.data?.message || translate('settings.unableToUpdatePermissions'));
    }
  };

  // Create Guest Account
  const handleCreateGuest = async (values) => {
    setCreatingGuest(true);
    try {
      await authService.createGuest(values);
      message.success(translate('settings.guestAccountCreated'));
      guestForm.resetFields();
      setGuestModalOpen(false);
      loadUsersAndGuests();
    } catch (err) {
      message.error(err.response?.data?.message || translate('settings.unableToCreateGuestAccount'));
    } finally {
      setCreatingGuest(false);
    }
  };

  return (
    <div style={{ padding: '8px 0' }}>
      {/* Overview Banner: 4 Cấp độ Vai trò Chuẩn Base.vn */}
      <div
        className="saas-card"
        style={{
          padding: '20px 24px',
          marginBottom: 20,
          background: isDark
            ? 'var(--surface-card)'
            : 'var(--surface-card)',
          border: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #bae6fd',
          borderRadius: 14,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
          <div>
            <Title level={4} style={{ margin: 0, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
              <SafetyCertificateOutlined style={{ color: '#2563eb' }} />
              {translate('settings.accountPermissions')}
            </Title>
            <Text type="secondary" style={{ fontSize: 13 }}>
              {translate('settings.accessIsBasedOnRolesAndExplicit')}
            </Text>
          </div>
          <Tag color="blue" style={{ borderRadius: 12, padding: '3px 12px', fontWeight: 600, margin: 0 }}>
            {translate('settings.documentationHelpBaseVnArticles63000273376')}
          </Tag>
        </div>

        {/* 4 Cột Định nghĩa Vai trò */}
        <Row gutter={[12, 12]}>
          <Col xs={24} sm={12} lg={6}>
            <div
              style={{
                padding: '12px 14px',
                borderRadius: 10,
                background: isDark ? 'rgba(147, 51, 234, 0.1)' : '#faf5ff',
                border: isDark ? '1px solid rgba(147, 51, 234, 0.25)' : '1px solid #e9d5ff',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                <Badge color="#0284c7" />
                <Text strong style={{ color: '#0284c7', fontSize: 13 }}>
                  {translate('settings.1Owner')}
                </Text>
              </div>
              <Text type="secondary" style={{ fontSize: 11.5 }}>
                {translate('settings.fullAccessAcrossAllAppsAndAccount')}
              </Text>
            </div>
          </Col>

          <Col xs={24} sm={12} lg={6}>
            <div
              style={{
                padding: '12px 14px',
                borderRadius: 10,
                background: isDark ? 'rgba(37, 99, 235, 0.1)' : '#eff6ff',
                border: isDark ? '1px solid rgba(37, 99, 235, 0.25)' : '1px solid #bfdbfe',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                <Badge color="#2563eb" />
                <Text strong style={{ color: '#2563eb', fontSize: 13 }}>
                  {translate('settings.2AppAdministrator')}
                </Text>
              </div>
              <Text type="secondary" style={{ fontSize: 11.5 }}>
                {translate('settings.manageAssignedAppsAndTheirSettings')}
              </Text>
            </div>
          </Col>

          <Col xs={24} sm={12} lg={6}>
            <div
              style={{
                padding: '12px 14px',
                borderRadius: 10,
                background: isDark ? 'rgba(8, 145, 178, 0.1)' : '#ecfeff',
                border: isDark ? '1px solid rgba(8, 145, 178, 0.25)' : '1px solid #a5f3fc',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                <Badge color="#0891b2" />
                <Text strong style={{ color: '#0891b2', fontSize: 13 }}>
                  {translate('settings.3AdministratorProjectManager')}
                </Text>
              </div>
              <Text type="secondary" style={{ fontSize: 11.5 }}>
                {translate('settings.createAccountsAndManageAssignedGroupsAnd')}
              </Text>
            </div>
          </Col>

          <Col xs={24} sm={12} lg={6}>
            <div
              style={{
                padding: '12px 14px',
                borderRadius: 10,
                background: isDark ? 'rgba(100, 116, 139, 0.1)' : '#f8fafc',
                border: isDark ? '1px solid rgba(100, 116, 139, 0.25)' : '1px solid #e2e8f0',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                <Badge color="#64748b" />
                <Text strong style={{ color: '#64748b', fontSize: 13 }}>
                  {translate('settings.4Member')}
                </Text>
              </div>
              <Text type="secondary" style={{ fontSize: 11.5 }}>
                {translate('settings.completeAssignedTasksAndManagePersonalInformation')}
              </Text>
            </div>
          </Col>
        </Row>
      </div>

      {/* Sub-Tabs điều hướng phân quyền */}
      <Tabs
        activeKey={activeSubTab}
        onChange={setActiveSubTab}
        type="card"
        items={[
          {
            key: 'matrix',
            label: (
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                <AppstoreOutlined />
                <span>{translate('settings.actionPermissions41Actions')}</span>
              </span>
            ),
            children: (
              <div>
                {/* Thanh công cụ: Bộ lọc theo phân hệ & Ô tìm kiếm */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 12,
                    marginBottom: 16,
                  }}
                >
                  <Space wrap size={8}>
                    <Text strong style={{ fontSize: 13, marginRight: 4 }}>
                      {translate('settings.module')}
                    </Text>
                    <Radio.Group
                      value={selectedModule}
                      onChange={(e) => setSelectedModule(e.target.value)}
                      buttonStyle="solid"
                      size="small"
                    >
                      <Radio.Button value="all">{translate('settings.all41')}</Radio.Button>
                      <Radio.Button value="account">{translate('settings.accounts15')}</Radio.Button>
                      <Radio.Button value="groups">{translate('settings.groups8')}</Radio.Button>
                      <Radio.Button value="guest">{translate('settings.guests7')}</Radio.Button>
                      <Radio.Button value="apps">{translate('settings.apps2')}</Radio.Button>
                      <Radio.Button value="advanced">{translate('settings.custom6')}</Radio.Button>
                      <Radio.Button value="security">{translate('settings.security7')}</Radio.Button>
                    </Radio.Group>
                  </Space>

                  <Input
                    placeholder={translate('settings.searchActions')}
                    prefix={<SearchOutlined style={{ color: '#94a3b8' }} />}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    allowClear
                    style={{ width: 260 }}
                  />
                </div>

                {/* Bảng Ma trận 41 Thao tác */}
                <Table
                  columns={columns}
                  dataSource={filteredMatrix}
                  rowKey="id"
                  loading={loading}
                  pagination={{ pageSize: 15, showSizeChanger: true }}
                  size="middle"
                  bordered
                />

                {/* Chú giải chuẩn Base.vn (Legend) */}
                <div
                  style={{
                    marginTop: 16,
                    padding: '14px 18px',
                    borderRadius: 10,
                    background: isDark ? 'rgba(15, 23, 42, 0.6)' : '#f8fafc',
                    border: isDark ? '1px solid #1e293b' : '1px solid #e2e8f0',
                  }}
                >
                  <Text strong style={{ fontSize: 13, display: 'block', marginBottom: 8 }}>
                    {translate('settings.permissionLegend')}
                  </Text>
                  <Space size={20} wrap>
                    <Space size={6}>
                      <Tag style={{ background: 'rgba(16, 185, 129, 0.12)', color: '#10b981', border: '1px solid #10b981', fontWeight: 600 }}>
                        <CheckCircleFilled style={{ marginRight: 4 }} /> {translate('settings.allowed')}
                      </Tag>
                      <Text type="secondary" style={{ fontSize: 12 }}>{translate('settings.allowedByDefault')}</Text>
                    </Space>

                    <Space size={6}>
                      <Tag style={{ background: 'rgba(239, 68, 68, 0.08)', color: '#ef4444', border: '1px solid #ef4444', fontWeight: 500 }}>
                        <CloseCircleFilled style={{ marginRight: 4 }} /> {translate('common.no')}
                      </Tag>
                      <Text type="secondary" style={{ fontSize: 12 }}>{translate('settings.deniedByDefault')}</Text>
                    </Space>

                    <Space size={6}>
                      <Tag style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#d97706', border: '1px solid #d97706', fontWeight: 700 }}>
                        <KeyOutlined style={{ marginRight: 4 }} /> {translate('settings.specialPermissions2')}
                      </Tag>
                      <Text type="secondary" style={{ fontSize: 12 }}>{translate('settings.requiresASpecialGrantFromTheOwner')}</Text>
                    </Space>

                    <Space size={6}>
                      <Tag style={{ background: 'rgba(59, 130, 246, 0.12)', color: '#3b82f6', border: '1px solid #3b82f6', fontWeight: 600 }}>
                        {translate('settings.selfOnly')}
                      </Tag>
                      <Text type="secondary" style={{ fontSize: 12 }}>{translate('settings.ownAccountOnly')}</Text>
                    </Space>

                    <Space size={6}>
                      <Tag style={{ background: 'rgba(6, 182, 212, 0.12)', color: '#06b6d4', border: '1px solid #06b6d4', fontWeight: 600 }}>
                        {translate('settings.groupOwner')}
                      </Tag>
                      <Text type="secondary" style={{ fontSize: 12 }}>{translate('settings.onlyForGroupsYouManage')}</Text>
                    </Space>
                  </Space>
                </div>
              </div>
            ),
          },
          {
            key: 'app_admin',
            label: (
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                <TeamOutlined />
                <span>{translate('settings.appAdministrators')}</span>
              </span>
            ),
            children: (
              <div>
                <div style={{ marginBottom: 16 }}>
                  <Title level={5} style={{ margin: '0 0 4px 0', fontWeight: 700 }}>
                    {translate('settings.appAdministratorList')}
                  </Title>
                  <Text type="secondary" style={{ fontSize: 13 }}>
                    {translate('settings.assignAnAdministratorForEachApp')}
                  </Text>
                </div>

                <Row gutter={[16, 16]}>
                  {appsCatalog.map((app) => {
                    const assignedUsers = users.filter((u) => u.appAdmins?.includes(app.key));
                    return (
                      <Col xs={24} md={12} lg={8} key={app.key}>
                        <Card
                          size="small"
                          style={{
                            borderRadius: 12,
                            background: isDark ? 'rgba(15, 23, 42, 0.7)' : '#ffffff',
                            border: isDark ? '1px solid #1e293b' : '1px solid #e2e8f0',
                            height: '100%',
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                            <div
                              style={{
                                width: 36,
                                height: 36,
                                borderRadius: 8,
                                background: `${app.color}15`,
                                border: `1px solid ${app.color}35`,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: app.color,
                                fontSize: 18,
                              }}
                            >
                              {app.key === 'work' && <ProjectOutlined />}
                              {app.key === 'schedule' && <CalendarOutlined />}
                              {app.key === 'optimize' && <ThunderboltOutlined />}
                              {app.key === 'analytics' && <BarChartOutlined />}
                              {app.key === 'resource' && <TeamOutlined />}
                            </div>
                            <div>
                              <Text strong style={{ fontSize: 14 }}>
                                {app.name}
                              </Text>
                              <div style={{ fontSize: 11, color: '#64748b' }}>{app.code}</div>
                            </div>
                          </div>

                          <Paragraph
                            type="secondary"
                            style={{ fontSize: 12, minHeight: 36, marginBottom: 12 }}
                          >
                            {app.tagline}
                          </Paragraph>

                          <Divider style={{ margin: '8px 0' }} />

                          <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                              <Text strong style={{ fontSize: 12 }}>
                                App Admins ({assignedUsers.length}):
                              </Text>
                            </div>

                            {assignedUsers.length === 0 ? (
                              <Text type="secondary" style={{ fontSize: 11.5, fontStyle: 'italic', display: 'block', marginBottom: 12 }}>
                                {translate('settings.noAppAdministratorAssignedManagedByThe')}
                              </Text>
                            ) : (
                              <Space wrap size={4} style={{ marginBottom: 12 }}>
                                {assignedUsers.map((u) => (
                                  <Tag
                                    key={u._id}
                                    color="blue"
                                    style={{ borderRadius: 6, fontSize: 11, cursor: 'pointer' }}
                                    onClick={() => handleOpenAppAdminModal(u)}
                                  >
                                    <UserOutlined style={{ marginRight: 4 }} />
                                    {u.name}
                                  </Tag>
                                ))}
                              </Space>
                            )}
                          </div>
                        </Card>
                      </Col>
                    );
                  })}
                </Row>

                {/* Bảng danh sách tài khoản & gán quyền App Admin */}
                <div style={{ marginTop: 24 }}>
                  <Title level={5} style={{ margin: '0 0 12px 0', fontWeight: 700 }}>
                    {translate('settings.assignAppsByAccount')}
                  </Title>
                  <Table
                    size="small"
                    rowKey="_id"
                    dataSource={users}
                    pagination={{ pageSize: 8 }}
                    columns={[
                      {
                        title: translate('settings.employeeAccount'),
                        dataIndex: 'name',
                        key: 'name',
                        render: (name, record) => (
                          <div>
                            <Text strong style={{ fontSize: 13 }}>{name}</Text>
                            <Text type="secondary" style={{ fontSize: 11.5, display: 'block' }}>
                              {record.email} • {record.jobTitle || record.department || translate('optimizationReview.person')}
                            </Text>
                          </div>
                        ),
                      },
                      {
                        title: translate('settings.systemRole'),
                        dataIndex: 'role',
                        key: 'role',
                        width: 140,
                        render: (role) => (
                          <Tag color={role === 'admin' ? 'purple' : role === 'project_manager' ? 'blue' : 'default'}>
                            {role === 'admin' ? 'Owner / Admin' : role === 'project_manager' ? translate('settings.projectManager') : translate('enums.role.member')}
                          </Tag>
                        ),
                      },
                      {
                        title: translate('settings.managedApps'),
                        dataIndex: 'appAdmins',
                        key: 'appAdmins',
                        render: (appAdmins = []) => {
                          if (!appAdmins || appAdmins.length === 0) {
                            return <Text type="secondary" style={{ fontSize: 12 }}>-</Text>;
                          }
                          return (
                            <Space wrap size={4}>
                              {appAdmins.map((k) => (
                                <Tag key={k} color="cyan" style={{ borderRadius: 4, fontSize: 11 }}>
                                  {appsCatalog.find((a) => a.key === k)?.name || k}
                                </Tag>
                              ))}
                            </Space>
                          );
                        },
                      },
                      {
                        title: translate('settings.specialPermissions'),
                        dataIndex: 'specialGrants',
                        key: 'specialGrants',
                        width: 180,
                        render: (grants = [], record) => {
                          const hasEmailKey = grants.includes('can_change_email');
                          return (
                            <Button
                              size="small"
                              type={hasEmailKey ? 'primary' : 'default'}
                              icon={<KeyOutlined />}
                              // Server chỉ cho Owner cấp quyền đặc biệt.
                              disabled={!currentUser?.isOwner}
                              title={currentUser?.isOwner ? undefined : translate('settings.onlyOwnersCanGrantSpecialPermissions')}
                              style={{
                                fontSize: 11.5,
                                background: hasEmailKey ? '#d97706' : undefined,
                                borderColor: hasEmailKey ? '#d97706' : undefined,
                              }}
                              onClick={() => handleToggleSpecialGrant(record, 'can_change_email')}
                            >
                              {hasEmailKey ? translate('settings.canChangeEmail') : translate('settings.allowEmailChanges')}
                            </Button>
                          );
                        },
                      },
                      {
                        title: translate('settings.actions'),
                        key: 'action',
                        width: 130,
                        align: 'center',
                        render: (_, record) => (
                          <Button
                            size="small"
                            type="link"
                            icon={<SettingOutlined />}
                            onClick={() => handleOpenAppAdminModal(record)}
                          >
                            {translate('settings.permissions')}
                          </Button>
                        ),
                      },
                    ]}
                  />
                </div>
              </div>
            ),
          },
          {
            key: 'modules',
            label: (
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                <ControlOutlined />
                <span>{translate('settings.modulePermissionsProjectsTasksAndReports')}</span>
              </span>
            ),
            children: (
              <div>
                <div style={{ marginBottom: 16 }}>
                  <Title level={5} style={{ margin: '0 0 4px 0', fontWeight: 700 }}>
                    {translate('settings.viewAndManageAccessByModule')}
                  </Title>
                  <Text type="secondary" style={{ fontSize: 13 }}>
                    {translate('settings.setAccessToViewOnlyOrNo')}
                  </Text>
                </div>

                <Table
                  size="small"
                  rowKey="_id"
                  dataSource={users}
                  pagination={{ pageSize: 8 }}
                  columns={[
                    {
                      title: translate('settings.employeeAccount'),
                      dataIndex: 'name',
                      key: 'name',
                      render: (name, record) => (
                        <div>
                          <Text strong style={{ fontSize: 13 }}>{name}</Text>
                          <Text type="secondary" style={{ fontSize: 11.5, display: 'block' }}>
                            {record.email}
                          </Text>
                        </div>
                      ),
                    },
                    ...Object.keys(MODULE_PERMISSION_LABELS).map((moduleKey) => ({
                      title: MODULE_PERMISSION_LABELS[moduleKey],
                      key: moduleKey,
                      width: 160,
                      render: (_, record) => (
                        <Select
                          size="small"
                          style={{ width: 140 }}
                          aria-label={translate('settings.accessFor', { value1: MODULE_PERMISSION_LABELS[moduleKey], value2: record.name })}
                          value={record.appPermissions?.[moduleKey] || 'manage'}
                          disabled={record.isOwner}
                          onChange={(level) => handleChangeAppPermission(record, moduleKey, level)}
                        >
                          <Option value="manage">{translate('projectDetail.manager')}</Option>
                          <Option value="view">{translate('settings.viewOnly')}</Option>
                          <Option value="none">{translate('settings.noAccess')}</Option>
                        </Select>
                      ),
                    })),
                  ]}
                />
              </div>
            ),
          },
          {
            key: 'guests',
            label: (
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                <IdcardOutlined />
                <span>{translate('settings.guestAccounts')}</span>
                <Badge count={guests.length} style={{ backgroundColor: '#10b981', fontSize: 10 }} />
              </span>
            ),
            children: (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <div>
                    <Title level={5} style={{ margin: '0 0 4px 0', fontWeight: 700 }}>
                      {translate('settings.manageGuestAccounts')}
                    </Title>
                    <Text type="secondary" style={{ fontSize: 13 }}>
                      {translate('settings.accountsForClientsAndExternalPartnersWith')}
                    </Text>
                  </div>
                  <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    style={{ background: '#2563eb' }}
                    onClick={() => setGuestModalOpen(true)}
                  >
                    {translate('settings.createGuestAccount2')}
                  </Button>
                </div>

                <Table
                  size="small"
                  rowKey="_id"
                  dataSource={guests}
                  columns={[
                    {
                      title: translate('settings.nameAndEmail'),
                      dataIndex: 'name',
                      key: 'name',
                      render: (name, record) => (
                        <div>
                          <Text strong style={{ fontSize: 13 }}>{name}</Text>
                          <Tag color="cyan" style={{ marginLeft: 8, fontSize: 10 }}>Guest</Tag>
                          <Text type="secondary" style={{ fontSize: 12, display: 'block' }}>
                            {record.email}
                          </Text>
                        </div>
                      ),
                    },
                    {
                      title: translate('settings.companyOrOrganization'),
                      // `guestCompany` chứ không phải `companyName`: field kia là
                      // công ty chủ quản (khóa phân lập), giống nhau ở mọi dòng.
                      dataIndex: 'guestCompany',
                      key: 'guestCompany',
                      render: (val) => val || translate('settings.externalPartner'),
                    },
                    {
                      title: translate('common.status'),
                      dataIndex: 'isActive',
                      key: 'isActive',
                      render: (isActive) => (
                        <Tag color={isActive ? 'success' : 'error'}>
                          {isActive ? translate('settings.active') : translate('settings.disabled')}
                        </Tag>
                      ),
                    },
                    {
                      title: translate('settings.access'),
                      key: 'perm',
                      render: () => (
                        <Tag color="blue">{translate('settings.projectAccess')}</Tag>
                      ),
                    },
                  ]}
                  locale={{ emptyText: translate('settings.noGuestAccountsYetCreateOneTo') }}
                />
              </div>
            ),
          },
          {
            key: 'wework_custom',
            label: (
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                <SettingOutlined />
                <span>{translate('settings.otherSettings')}</span>
              </span>
            ),
            children: (
              <div>
                <div
                  style={{
                    padding: '24px 28px',
                    borderRadius: 14,
                    background: isDark ? 'rgba(15, 23, 42, 0.6)' : '#ffffff',
                    border: isDark ? '1px solid #1e293b' : '1px solid #e2e8f0',
                    boxShadow: '0 2px 10px rgba(0,0,0,0.03)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
                    <div>
                      <Title level={5} style={{ margin: '0 0 4px 0', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
                        <ApartmentOutlined style={{ color: '#0284c7' }} />
                        {translate('settings.projectAndDepartmentCreation')}
                      </Title>
                      <Text type="secondary" style={{ fontSize: 13 }}>
                        {translate('settings.chooseWhoCanCreateProjectsAndDepartments')}
                      </Text>
                    </div>
                    <Tag color="purple" style={{ borderRadius: 12, padding: '3px 12px', fontWeight: 600 }}>
                      {translate('settings.systemOwnersOnly')}
                    </Tag>
                  </div>

                  <Divider style={{ margin: '12px 0 20px 0' }} />

                  {/* Mục 1: Quyền tạo dự án mới */}
                  <div style={{ marginBottom: 28 }}>
                    <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 6 }}>
                      {translate('settings.1CreateProjects')}
                    </Text>
                    <Text type="secondary" style={{ fontSize: 12.5, display: 'block', marginBottom: 12 }}>
                      {translate('settings.chooseWhoCanCreateProjectsForThe')}
                    </Text>

                    <Radio.Group
                      value={companySettings.createProjectPermission}
                      onChange={(e) =>
                        setCompanySettings((prev) => ({ ...prev, createProjectPermission: e.target.value }))
                      }
                      style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
                    >
                      <Radio value="only_admin">
                        <Space orientation="vertical" size={1}>
                          <Text strong style={{ fontSize: 13 }}>{translate('settings.administratorsAndAppAdministratorsOnly')}</Text>
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            {translate('settings.byDefaultCreationIsRestrictedToOwners2')}
                          </Text>
                        </Space>
                      </Radio>
                      <Radio value="all_members">
                        <Space orientation="vertical" size={1}>
                          <Text strong style={{ fontSize: 13 }}>{translate('settings.allMembers')}</Text>
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            {translate('settings.allowEveryoneInTheCompanyToCreate')}
                          </Text>
                        </Space>
                      </Radio>
                    </Radio.Group>
                  </div>

                  <Divider style={{ margin: '20px 0' }} />

                  {/* Mục 2: Quyền tạo phòng ban mới */}
                  <div style={{ marginBottom: 28 }}>
                    <Text strong style={{ fontSize: 14, display: 'block', marginBottom: 6 }}>
                      {translate('settings.2CreateDepartments')}
                    </Text>
                    <Text type="secondary" style={{ fontSize: 12.5, display: 'block', marginBottom: 12 }}>
                      {translate('settings.chooseWhoCanCreateDepartments')}
                    </Text>

                    <Radio.Group
                      value={companySettings.createDepartmentPermission}
                      onChange={(e) =>
                        setCompanySettings((prev) => ({ ...prev, createDepartmentPermission: e.target.value }))
                      }
                      style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
                    >
                      <Radio value="only_admin">
                        <Space orientation="vertical" size={1}>
                          <Text strong style={{ fontSize: 13 }}>{translate('settings.administratorsAndAppAdministratorsOnly')}</Text>
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            {translate('settings.byDefaultCreationIsRestrictedToOwners')}
                          </Text>
                        </Space>
                      </Radio>
                      <Radio value="all_members">
                        <Space orientation="vertical" size={1}>
                          <Text strong style={{ fontSize: 13 }}>{translate('settings.allMembers')}</Text>
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            {translate('settings.allowAllCompanyMembersToCreateDepartments')}
                          </Text>
                        </Space>
                      </Radio>
                    </Radio.Group>
                  </div>

                  {/* Note từ Base.vn */}
                  <div
                    style={{
                      padding: '14px 18px',
                      borderRadius: 10,
                      background: isDark ? 'rgba(30, 41, 59, 0.5)' : '#eff6ff',
                      border: isDark ? '1px solid #1e293b' : '1px solid #bfdbfe',
                      marginBottom: 24,
                    }}
                  >
                    <Text strong style={{ color: '#2563eb', fontSize: 13, display: 'block', marginBottom: 4 }}>
                      {translate('settings.note')}
                    </Text>
                    <Text style={{ fontSize: 12.5, color: isDark ? '#cbd5e1' : '#334155' }}>
                      {translate('settings.systemOwnersAndAuthorizedAdministratorsRetainTheir')}
                    </Text>
                  </div>

                  {/* Nút lưu cài đặt */}
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
                    <Button onClick={loadCompanySettings} disabled={savingSettings}>
                      {translate('common.reset')}
                    </Button>
                    <Button
                      type="primary"
                      onClick={handleSaveCompanySettings}
                      loading={savingSettings}
                      style={{
                        background: 'var(--brand-primary)',
                        boxShadow: '0 2px 8px rgba(37, 99, 235, 0.35)',
                        fontWeight: 600,
                        padding: '0 24px',
                      }}
                    >
                      {translate('settings.saveSettings')}
                    </Button>
                  </div>
                </div>
              </div>
            ),
          },
        ]}
      />

      {/* Modal: Chỉ định App Admin cho Người dùng */}
      <Modal
        title={translate('settings.assignAppAdministratorPermissionsTo', { value1: selectedUserForAppAdmin?.name || '' })}
        open={appAdminModalOpen}
        onCancel={() => setAppAdminModalOpen(false)}
        onOk={handleSaveAppAdmin}
        confirmLoading={savingAppAdmin}
        okText={translate('settings.savePermissions')}
        cancelText={translate('optimizationReview.cancel')}
        width={560}
      >
        <Paragraph type="secondary" style={{ fontSize: 13 }}>
          {translate('settings.chooseTheAppsWhere')} <strong>{selectedUserForAppAdmin?.name}</strong> {translate('settings.willBeAn')} <strong>{translate('settings.appAdministrator')}</strong>:
        </Paragraph>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 16 }}>
          {appsCatalog.map((app) => {
            const isChecked = selectedApps.includes(app.key);
            return (
              <div
                key={app.key}
                onClick={() => {
                  if (isChecked) {
                    setSelectedApps(selectedApps.filter((k) => k !== app.key));
                  } else {
                    setSelectedApps([...selectedApps, app.key]);
                  }
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  borderRadius: 10,
                  cursor: 'pointer',
                  border: isChecked
                    ? `1.5px solid ${app.color}`
                    : isDark
                    ? '1px solid #334155'
                    : '1px solid #e2e8f0',
                  background: isChecked
                    ? `${app.color}10`
                    : isDark
                    ? 'rgba(15, 23, 42, 0.5)'
                    : '#ffffff',
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13.5, color: isChecked ? app.color : undefined }}>
                    {app.name}
                  </div>
                  <Text type="secondary" style={{ fontSize: 12 }}>{app.tagline}</Text>
                </div>

                {isChecked ? (
                  <Tag color="success" style={{ fontWeight: 600 }}>{translate('settings.selected')}</Tag>
                ) : (
                  <Tag style={{ opacity: 0.6 }}>{translate('settings.notAssigned')}</Tag>
                )}
              </div>
            );
          })}
        </div>
      </Modal>

      {/* Modal: Tạo tài khoản khách (Guest Account) */}
      <Modal
        title={translate('settings.newGuestAccount')}
        open={guestModalOpen}
        onCancel={() => setGuestModalOpen(false)}
        footer={null}
        width={500}
      >
        <Form form={guestForm} layout="vertical" onFinish={handleCreateGuest} style={{ marginTop: 16 }}>
          <Form.Item
            name="name"
            label={translate('settings.guestOrPartnerName')}
            rules={[{ required: true, message: translate('auth.required.name') }]}
          >
            <Input prefix={<UserOutlined style={{ color: '#94a3b8' }} />} placeholder={translate('settings.exampleAlexNguyen')} />
          </Form.Item>

          <Form.Item
            name="email"
            label={translate('settings.loginEmail')}
            rules={[
              { required: true, message: translate('auth.required.email') },
              { type: 'email', message: translate('auth.required.emailInvalid') },
            ]}
          >
            <Input prefix={<GlobalOutlined style={{ color: '#94a3b8' }} />} placeholder="guest@partner.com" />
          </Form.Item>

          <Form.Item
            name="guestCompany"
            label={translate('settings.partnerOrganization')}
            rules={[{ required: true, message: translate('auth.register.companyNameReq') }]}
          >
            <Input prefix={<ApartmentOutlined style={{ color: '#94a3b8' }} />} placeholder={translate('settings.exampleAlphaPartners')} />
          </Form.Item>

          <Form.Item
            name="password"
            label={translate('auth.register.password')}
            rules={[{ required: true, message: translate('settings.enterAtLeastSixCharacters'), min: 6 }]}
          >
            <Input.Password placeholder={translate('auth.required.passwordMin')} />
          </Form.Item>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 24 }}>
            <Button onClick={() => setGuestModalOpen(false)}>{translate('optimizationReview.cancel')}</Button>
            <Button type="primary" htmlType="submit" loading={creatingGuest} style={{ background: '#2563eb' }}>
              {translate('settings.createGuestAccount')}
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
}
