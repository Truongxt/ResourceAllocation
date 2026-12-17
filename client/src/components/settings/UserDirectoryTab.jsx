import { t as translate } from 'i18next';
/**
 * ============================================================================
 * PHÂN HỆ QUẢN LÝ THÀNH VIÊN & PHÂN QUYỀN OWNER / ADMIN (Base Account)
 * Tham chiếu tài liệu chính thức:
 * https://help.base.vn/support/solutions/articles/63000253291-base-account-cách-phân-quyền-tài-khoản-quản-trị-cấp-cao-quản-trị-hệ-thống
 * ============================================================================
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  Table,
  Button,
  Input,
  Select,
  Tag,
  Space,
  Modal,
  Form,
  Typography,
  message,
  Avatar,
  Popconfirm,
  Row,
  Col,
  Tooltip,
  Dropdown,
  Radio,
  Divider,
  Alert,
} from 'antd';
import {
  UserOutlined,
  UserAddOutlined,
  SearchOutlined,
  KeyOutlined,
  StopOutlined,
  CheckCircleOutlined,
  SafetyCertificateOutlined,
  DownloadOutlined,
  ReloadOutlined,
  EditOutlined,
  EllipsisOutlined,
  StarOutlined,
  StarFilled,
  MailOutlined,
  LockOutlined,
  AppstoreOutlined,
  PhoneOutlined,
  ApartmentOutlined,
  CheckCircleFilled,
  InfoCircleOutlined,
} from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { roleLabel } from '../../i18n/enums';
import authService from '../../services/authService';
import departmentService from '../../services/departmentService';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;

export default function UserDirectoryTab({ currentUser }) {
  const { t } = useTranslation();
  const { isDark } = useTheme();
  const { refreshUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [departments, setDepartments] = useState([]);

  // Filter state
  const [quickFilter, setQuickFilter] = useState('all'); // 'all', 'admin', 'active', 'inactive'
  const [searchText, setSearchText] = useState('');
  const [filterRole, setFilterRole] = useState(undefined);
  const [filterDept, setFilterDept] = useState(undefined);

  // Modals state
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [creatingUser, setCreatingUser] = useState(false);
  const [resetPasswordUser, setResetPasswordUser] = useState(null);
  const [editManagerUser, setEditManagerUser] = useState(null);
  const [emailModalUser, setEmailModalUser] = useState(null);
  const [appAdminModalUser, setAppAdminModalUser] = useState(null);
  const [editProfileUser, setEditProfileUser] = useState(null);

  const [createForm] = Form.useForm();
  const [resetPasswordForm] = Form.useForm();
  const [managerForm] = Form.useForm();
  const [emailForm] = Form.useForm();
  const [editProfileForm] = Form.useForm();

  // App Admin delegation
  const [selectedApps, setSelectedApps] = useState([]);
  const [appsCatalog, setAppsCatalog] = useState([]);

  // Check if current logged-in user is Owner (Quản trị cấp cao - theo help.base.vn/articles/63000253291)
  const isCurrentOwner = Boolean(currentUser?.isOwner);

  useEffect(() => {
    loadUsers();
    loadDepartments();
    loadCatalog();
  }, []);

  const loadCatalog = async () => {
    try {
      const res = await authService.getPermissionsMatrix();
      if (res.data?.catalog) {
        setAppsCatalog(res.data.catalog);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const loadUsers = async () => {
    setLoading(true);
    try {
      const res = await authService.getUsers();
      setUsers(res.data?.users || []);
    } catch (err) {
      console.error('Lỗi khi tải danh sách người dùng:', err);
      message.error(err.response?.data?.message || translate('settings.unableToLoadAccounts'));
    } finally {
      setLoading(false);
    }
  };

  const loadDepartments = async () => {
    try {
      const res = await departmentService.getAll();
      setDepartments(res.data?.data?.departments || res.data?.departments || []);
    } catch (err) {
      console.error('Lỗi khi tải phòng ban:', err);
    }
  };

  // Thống kê
  const stats = useMemo(() => {
    const total = users.length;
    const active = users.filter((u) => u.isActive !== false).length;
    const deactivated = total - active;
    const admins = users.filter((u) => u.isOwner || u.role === 'admin').length;
    return { total, active, deactivated, admins };
  }, [users]);

  // Filtered users
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      // Quick filter
      if (quickFilter === 'admin' && !u.isOwner && u.role !== 'admin') return false;
      if (quickFilter === 'active' && u.isActive === false) return false;
      if (quickFilter === 'inactive' && u.isActive !== false) return false;

      // Dropdown filters
      if (filterRole && u.role !== filterRole) return false;
      if (filterDept && u.department !== filterDept) return false;

      // Search
      if (!searchText) return true;
      const s = searchText.toLowerCase();
      return (
        (u.name || '').toLowerCase().includes(s) ||
        (u.email || '').toLowerCase().includes(s) ||
        (u.jobTitle || '').toLowerCase().includes(s) ||
        (u.phone || '').includes(s)
      );
    });
  }, [users, quickFilter, searchText, filterRole, filterDept]);

  // 1. Phân quyền Quản trị cấp cao (Owner)
  const handlePromoteOwner = async (record, isOwner) => {
    try {
      await authService.updateUserOwnerStatus(record._id, isOwner);
      message.success(
        isOwner
          ? translate('settings.grantedOwnerAccessTo', { value1: record.name })
          : translate('settings.revokedOwnerAccessFor', { value1: record.name })
      );
      loadUsers();
    } catch (err) {
      message.error(err.response?.data?.message || translate('settings.unableToUpdateOwnerPermissions'));
    }
  };

  // 2. Phân quyền Quản trị hệ thống (Admin) hoặc Thành viên (Member)
  const handleChangeRole = async (record, newRole) => {
    try {
      // Nếu đang là Owner mà chuyển về vai trò khác, bỏ cờ isOwner
      if (record.isOwner && newRole !== 'admin') {
        await authService.updateUserOwnerStatus(record._id, false);
      }
      await authService.updateUserRole(record._id, newRole);
      message.success(translate('settings.changedSRoleTo', { value1: record.name, value2: roleLabel(newRole) }));
      loadUsers();
    } catch (err) {
      message.error(err.response?.data?.message || translate('settings.unableToChangeRole'));
    }
  };

  // 3. Khóa / Kích hoạt lại
  const handleToggleStatus = async (record) => {
    try {
      const newStatus = !record.isActive;
      await authService.updateUserStatus(record._id, newStatus);
      message.success(newStatus ? translate('settings.accountReactivated') : translate('settings.accountDisabled'));
      loadUsers();
    } catch (err) {
      message.error(err.response?.data?.message || translate('settings.unableToUpdateStatus'));
    }
  };

  // 4. Đổi Email (Owner only)
  const handleSaveEmail = async (values) => {
    if (!emailModalUser) return;
    try {
      await authService.updateUserEmail(emailModalUser._id, values.email);
      message.success(translate('settings.emailUpdatedFor', { value1: emailModalUser.name }));
      setEmailModalUser(null);
      emailForm.resetFields();
      loadUsers();
    } catch (err) {
      message.error(err.response?.data?.message || translate('settings.unableToUpdateEmail'));
    }
  };

  // 5. Vô hiệu hóa 2FA
  const handleDisable2FA = (record) => {
    Modal.confirm({
      title: translate('settings.disable2faForThisAccount'),
      content: translate('settings.disableTwoFactorAuthenticationFor', { value1: record.name }),
      okText: translate('settings.disable2fa2'),
      okType: 'danger',
      cancelText: translate('optimizationReview.cancel'),
      onOk: async () => {
        try {
          await authService.disableUser2FA(record._id);
          message.success(translate('settings.disabled2faFor', { value1: record.name }));
          loadUsers();
        } catch (err) {
          message.error(err.response?.data?.message || translate('settings.unableToDisable2fa'));
        }
      },
    });
  };

  // 6. Đổi mật khẩu
  const handleResetPassword = async (values) => {
    if (!resetPasswordUser) return;
    try {
      await authService.adminResetPassword(resetPasswordUser._id, values.newPassword);
      message.success(translate('settings.passwordChangedFor', { value1: resetPasswordUser.name }));
      setResetPasswordUser(null);
      resetPasswordForm.resetFields();
    } catch (err) {
      message.error(err.response?.data?.message || translate('settings.unableToChangePassword'));
    }
  };

  // Lọc danh sách ứng viên Quản lý trực tiếp theo chuẩn phân cấp & chống vòng lặp báo cáo
  const managerCandidates = useMemo(() => {
    if (!editManagerUser) return [];

    // Tính toán tất cả các cấp dưới (trực tiếp và gián tiếp) của tài khoản đang xét
    const subordinateIds = new Set();
    const queue = [editManagerUser._id.toString()];
    while (queue.length > 0) {
      const currentId = queue.shift();
      for (const u of users) {
        const uManagerId = (u.manager?._id || u.manager)?.toString();
        const uIdStr = u._id.toString();
        if (uManagerId && uManagerId === currentId && !subordinateIds.has(uIdStr)) {
          subordinateIds.add(uIdStr);
          queue.push(uIdStr);
        }
      }
    }

    return users.filter((u) => {
      const uIdStr = u._id.toString();
      // 1. Không thể chọn chính mình
      if (uIdStr === editManagerUser._id.toString()) return false;

      // 2. Không thể chọn người đang báo cáo cho mình (chống vòng lặp quản trị)
      if (subordinateIds.has(uIdStr)) return false;

      // 3. Quản trị cấp cao (Owner/CEO/Founder/Chủ tịch): Cấp dưới không thể quản lý cấp trên
      if (editManagerUser.isOwner) {
        return Boolean(u.isOwner);
      }

      // 4. Quản trị hệ thống (Admin): Thành viên thông thường không thể quản lý
      if (editManagerUser.role === 'admin' && u.role === 'member') {
        return false;
      }

      // 5. Quản lý dự án (PM): Thành viên thông thường không thể quản lý
      if (editManagerUser.role === 'project_manager' && u.role === 'member') {
        return false;
      }

      return true;
    });
  }, [editManagerUser, users]);

  // 7. Gán quản lý
  const handleSaveManager = async (values) => {
    if (!editManagerUser) return;
    try {
      await authService.updateUserManager(editManagerUser._id, values.managerId);
      message.success(translate('settings.directManagerUpdated'));
      setEditManagerUser(null);
      managerForm.resetFields();
      loadUsers();
    } catch (err) {
      message.error(err.response?.data?.message || translate('settings.unableToUpdateManager'));
    }
  };

  // 7b. Chỉnh sửa thông tin cơ bản của thành viên (Admin / Owner - help.base.vn)
  const handleEditProfile = (record) => {
    setEditProfileUser(record);
    editProfileForm.setFieldsValue({
      name: record.name,
      phone: record.phone,
      jobTitle: record.jobTitle,
      department: record.department,
      companyName: record.companyName,
    });
  };

  const handleSaveProfile = async (values) => {
    if (!editProfileUser) return;
    try {
      await authService.adminUpdateUserProfile(editProfileUser._id, values);
      message.success(translate('settings.updatedProfileFor', { value1: editProfileUser.name }));
      setEditProfileUser(null);
      editProfileForm.resetFields();
      loadUsers();
    } catch (err) {
      message.error(err.response?.data?.message || translate('settings.unableToUpdateMember'));
    }
  };

  // 8. Tạo tài khoản mới
  const handleCreateUser = async (values) => {
    setCreatingUser(true);
    try {
      const res = await authService.createUser(values);
      const emailStatus = res.data?.emailStatus;
      if (emailStatus?.sent) {
        message.success(translate('settings.createdAnAccountForAndSentSign', { value1: values.name, value2: values.email }), 6);
      } else {
        const reason = emailStatus?.reason ? translate('settings.emailDeliveryFailed', { value1: emailStatus.reason }) : '';
        message.warning(translate('settings.accountCreatedForTemporaryPassword', { value1: values.name, value2: reason, value3: values.password || '123456' }), 8);
      }
      setCreateModalOpen(false);
      createForm.resetFields();
      loadUsers();
    } catch (err) {
      message.error(err.response?.data?.message || translate('settings.unableToCreateAccount'));
    } finally {
      setCreatingUser(false);
    }
  };

  // 9. Cấp quyền App Admin
  const handleSaveAppAdmin = async () => {
    if (!appAdminModalUser) return;
    try {
      await authService.updateUserAppAdmin(appAdminModalUser._id, selectedApps);
      message.success(translate('settings.appAdministratorPermissionsUpdatedFor', { value1: appAdminModalUser.name }));
      if (appAdminModalUser._id === currentUser?._id && refreshUser) {
        refreshUser();
      }
      setAppAdminModalUser(null);
      loadUsers();
    } catch (err) {
      message.error(translate('settings.unableToAssignAppAdministrator'));
    }
  };

  // Xuất CSV
  const handleExportCSV = () => {
    if (filteredUsers.length === 0) {
      message.warning(translate('settings.noAccountsToExport'));
      return;
    }
    const headers = [translate('settings.id'), translate('settings.fullName2'), 'Email', translate('auth.register.phone'), translate('reports.position'), translate('resources.dept.tab'), translate('projectDetail.role'), 'Owner', translate('common.status')];
    const rows = filteredUsers.map((u) => [
      u._id,
      `"${u.name || ''}"`,
      u.email,
      `"${u.phone || ''}"`,
      `"${u.jobTitle || ''}"`,
      `"${u.department || ''}"`,
      u.role,
      u.isOwner ? 'Owner' : 'No',
      u.isActive !== false ? translate('resources.dept.active') : translate('settings.disable'),
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `base_account_users_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Menu Dropdown "..." chuẩn Base.vn cho từng người dùng (theo help.base.vn/articles/63000253291)
  const getUserActionMenuItems = (record) => {
    const isSelf = record._id === currentUser?._id;

    return [
      {
        key: 'header',
        label: (
          <div style={{ padding: '4px 6px' }}>
            <Text strong style={{ fontSize: 13 }}>{record.name}</Text>
            <Text type="secondary" style={{ fontSize: 11.5, display: 'block' }}>{record.email}</Text>
          </div>
        ),
        disabled: true,
      },
      { type: 'divider' },
      {
        key: 'contact',
        icon: <MailOutlined />,
        label: translate('settings.emailOrContact'),
        onClick: () => window.open(`mailto:${record.email}`),
      },
      {
        key: 'edit_profile',
        icon: <EditOutlined style={{ color: '#2563eb' }} />,
        label: translate('settings.editAccount'),
        onClick: () => handleEditProfile(record),
      },
      {
        key: 'manager',
        icon: <UserOutlined />,
        label: translate('settings.editDirectManager'),
        onClick: () => {
          setEditManagerUser(record);
          managerForm.setFieldsValue({ managerId: record.manager?._id });
        },
      },
      { type: 'divider' },

      // NHÓM PHÂN QUYỀN OWNER / ADMIN (Chuẩn theo help.base.vn/articles/63000253291)
      ...(isCurrentOwner
        ? [
            {
              key: 'promote_admin',
              icon: <StarOutlined style={{ color: '#0284c7' }} />,
              label: record.role === 'admin' && !record.isOwner ? translate('settings.removeAdministratorAccess') : translate('settings.makeAdministrator'),
              disabled: isSelf,
              onClick: () => handleChangeRole(record, record.role === 'admin' && !record.isOwner ? 'member' : 'admin'),
            },
            {
              key: 'promote_owner',
              icon: <StarFilled style={{ color: '#dc2626' }} />,
              label: record.isOwner ? translate('settings.removeOwnerAccess') : translate('settings.makeOwner'),
              disabled: isSelf,
              onClick: () => handlePromoteOwner(record, !record.isOwner),
            },
            {
              key: 'promote_pm',
              icon: <StarOutlined style={{ color: '#2563eb' }} />,
              label: translate('settings.makeProjectManager'),
              disabled: isSelf || (record.role === 'project_manager' && !record.isOwner),
              onClick: () => handleChangeRole(record, 'project_manager'),
            },
            {
              key: 'promote_member',
              icon: <StarOutlined />,
              label: translate('settings.makeMember'),
              disabled: isSelf || (record.role === 'member' && !record.isOwner),
              onClick: () => handleChangeRole(record, 'member'),
            },
            { type: 'divider' },
            {
              key: 'app_admin',
              icon: <AppstoreOutlined style={{ color: '#0891b2' }} />,
              label: translate('settings.assignAppAdministrator'),
              onClick: () => {
                setAppAdminModalUser(record);
                setSelectedApps(record.appAdmins || []);
              },
            },
            {
              key: 'change_email',
              icon: <MailOutlined style={{ color: '#f59e0b' }} />,
              label: translate('settings.changeEmail'),
              onClick: () => {
                setEmailModalUser(record);
                emailForm.setFieldsValue({ email: record.email });
              },
            },
            {
              key: 'reset_2fa',
              icon: <LockOutlined style={{ color: '#64748b' }} />,
              label: translate('settings.disableTwoFactorAuthentication2'),
              disabled: !record.twoFactorEnabled,
              onClick: () => handleDisable2FA(record),
            },
            { type: 'divider' },
          ]
        : []),

      {
        key: 'reset_pw',
        icon: <KeyOutlined />,
        label: translate('settings.resetPassword'),
        onClick: () => {
          setResetPasswordUser(record);
          resetPasswordForm.resetFields();
        },
      },
      {
        key: 'toggle_status',
        icon: record.isActive !== false ? <StopOutlined /> : <CheckCircleOutlined />,
        danger: record.isActive !== false,
        disabled: isSelf,
        label: record.isActive !== false ? translate('settings.disableAccount') : translate('settings.reactivateAccount'),
        onClick: () => handleToggleStatus(record),
      },
    ];
  };

  const columns = [
    {
      title: translate('settings.fullName'),
      key: 'name',
      width: 280,
      render: (_, record) => {
        const username = record.email ? `@${record.email.split('@')[0]}` : '@user';
        return (
          <Space align="start" size={12}>
            <Avatar
              size={40}
              src={record.avatar}
              icon={<UserOutlined />}
              style={{
                backgroundColor: record.isOwner
                  ? '#dc2626'
                  : record.role === 'admin'
                  ? '#0284c7'
                  : record.role === 'project_manager'
                  ? '#2563eb'
                  : '#64748b',
                fontWeight: 700,
              }}
            >
              {record.name?.[0]?.toUpperCase()}
            </Avatar>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                <Text strong style={{ fontSize: 13.5 }}>
                  {record.name}
                </Text>

                {/* Badge chuẩn Base: Owner có badge đỏ đậm, Admin tím, PM xanh */}
                {record.isOwner && (
                  <Tag color="#dc2626" style={{ fontWeight: 700, borderRadius: 10, fontSize: 10.5, margin: 0 }}>
                    {translate('settings.owner')}
                  </Tag>
                )}
                {!record.isOwner && record.role === 'admin' && (
                  <Tag color="purple" style={{ fontWeight: 600, borderRadius: 10, fontSize: 10.5, margin: 0 }}>
                    {translate('settings.administrator3')}
                  </Tag>
                )}
                {record.role === 'project_manager' && (
                  <Tag color="blue" style={{ fontWeight: 600, borderRadius: 10, fontSize: 10.5, margin: 0 }}>
                    {translate('settings.projectManager')}
                  </Tag>
                )}
                {record.role === 'member' && !record.isOwner && (
                  <Tag style={{ borderRadius: 10, fontSize: 10.5, margin: 0 }}>
                    {translate('enums.role.member')}
                  </Tag>
                )}
              </div>

              <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                <span>{username}</span>
                {record.jobTitle && <span> • {record.jobTitle}</span>}
              </div>
            </div>
          </Space>
        );
      },
    },
    {
      title: translate('settings.contactDetails'),
      key: 'contact',
      width: 260,
      render: (_, record) => (
        <div>
          <div style={{ fontSize: 13, color: isDark ? '#f8fafc' : '#0f172a', fontWeight: 500 }}>
            {record.email}
          </div>
          <div style={{ fontSize: 12, color: record.phone ? '#64748b' : '#94a3b8', marginTop: 2 }}>
            {record.phone ? record.phone : translate('settings.noPhoneNumber')}
          </div>
          <Tag color="cyan" style={{ fontSize: 11, marginTop: 4, borderRadius: 4 }}>
            {record.department || translate('settings.noDepartmentAssigned')}
          </Tag>
        </div>
      ),
    },
    {
      title: translate('settings.directManager3'),
      key: 'manager',
      width: 210,
      render: (_, record) => {
        if (!record.manager) {
          return (
            <Space>
              <Text type="secondary" style={{ fontSize: 12 }}>{translate('settings.notSet')}</Text>
              <Button
                type="link"
                size="small"
                onClick={() => {
                  setEditManagerUser(record);
                  managerForm.setFieldsValue({ managerId: undefined });
                }}
              >
                {translate('settings.assign')}
              </Button>
            </Space>
          );
        }
        return (
          <Space align="center" size={8}>
            <Avatar size={28} src={record.manager.avatar} icon={<UserOutlined />} style={{ backgroundColor: '#2563eb' }}>
              {record.manager.name?.[0]?.toUpperCase()}
            </Avatar>
            <div>
              <Text strong style={{ fontSize: 12.5, display: 'block' }}>
                {record.manager.name}
              </Text>
              <Text type="secondary" style={{ fontSize: 11 }}>
                {record.manager.jobTitle || translate('projectDetail.manager')}
              </Text>
            </div>
            <Tooltip title={translate('settings.editDirectManager')}>
              <Button
                type="text"
                size="small"
                icon={<EditOutlined style={{ fontSize: 11, color: '#3b82f6' }} />}
                onClick={() => {
                  setEditManagerUser(record);
                  managerForm.setFieldsValue({ managerId: record.manager?._id });
                }}
              />
            </Tooltip>
          </Space>
        );
      },
    },
    {
      title: translate('settings.status'),
      dataIndex: 'isActive',
      key: 'isActive',
      width: 130,
      align: 'center',
      render: (isActive) => (
        <Tag
          color={isActive !== false ? 'success' : 'error'}
          style={{ borderRadius: 10, fontSize: 11.5, fontWeight: 600 }}
        >
          {isActive !== false ? translate('settings.active3') : translate('settings.disabled')}
        </Tag>
      ),
    },
    {
      title: translate('settings.actions2'),
      key: 'action',
      width: 100,
      align: 'center',
      render: (_, record) => (
        <Dropdown menu={{ items: getUserActionMenuItems(record) }} trigger={['click']}>
          <Button
            shape="circle"
            icon={<EllipsisOutlined style={{ fontSize: 18 }} />}
            style={{
              borderColor: isDark ? 'rgba(255,255,255,0.2)' : '#cbd5e1',
              background: isDark ? 'rgba(30, 41, 59, 0.5)' : '#ffffff',
            }}
          />
        </Dropdown>
      ),
    },
  ];

  return (
    <div style={{ padding: '8px 0' }}>
      {/* Thông tin Tổ chức / Doanh nghiệp theo mô hình Multi-tenant Base.vn */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 20,
          padding: '14px 18px',
          borderRadius: 12,
          background: isDark ? 'rgba(30, 41, 59, 0.4)' : '#f8fafc',
          border: isDark ? '1px solid #334155' : '1px solid #e2e8f0',
        }}
      >
        <Space size={12} align="center">
          <Avatar
            size={40}
            style={{ backgroundColor: '#2563eb', verticalAlign: 'middle', fontWeight: 700 }}
          >
            {(currentUser?.companyName || 'Công ty Công nghệ RAO').charAt(0).toUpperCase()}
          </Avatar>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Text strong style={{ fontSize: 15, color: isDark ? '#f8fafc' : '#0f172a' }}>
                {translate('settings.accountDirectory')} <span style={{ color: '#2563eb' }}>{currentUser?.companyName || 'Công ty Công nghệ RAO'}</span>
              </Text>
              <Tag color="cyan" style={{ borderRadius: 6, fontSize: 11, margin: 0 }}>
                {translate('settings.separateCompanyDirectories')}
              </Tag>
            </div>
            <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
              {translate('settings.eachCompanyManagesItsOwnAdministratorsAnd')}
            </div>
          </div>
        </Space>
        <Tag
          color={isCurrentOwner ? 'gold' : 'blue'}
          style={{ borderRadius: 12, padding: '4px 12px', fontSize: 12, fontWeight: 600 }}
        >
          {isCurrentOwner ? translate('settings.owner2') : (currentUser?.role === 'admin' ? translate('settings.administrator2') : translate('enums.role.member'))}
        </Tag>
      </div>

      {/* 4 Thẻ KPI Thống Kê Chuẩn Base Account */}
      <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
        <Col xs={12} sm={6}>
          <div
            className="saas-card"
            style={{
              padding: '16px 20px',
              background: isDark ? 'rgba(15, 23, 42, 0.7)' : '#ffffff',
              border: isDark ? '1px solid #1e293b' : '1px solid #e2e8f0',
              borderRadius: 12,
            }}
          >
            <Text type="secondary" style={{ fontSize: 12 }}>{translate('settings.totalAccounts')}</Text>
            <div style={{ fontSize: 24, fontWeight: 800, color: '#3b82f6', marginTop: 4 }}>{stats.total}</div>
          </div>
        </Col>
        <Col xs={12} sm={6}>
          <div
            className="saas-card"
            style={{
              padding: '16px 20px',
              background: isDark ? 'rgba(15, 23, 42, 0.7)' : '#ffffff',
              border: isDark ? '1px solid #1e293b' : '1px solid #e2e8f0',
              borderRadius: 12,
            }}
          >
            <Text type="secondary" style={{ fontSize: 12 }}>{translate('settings.active')}</Text>
            <div style={{ fontSize: 24, fontWeight: 800, color: '#10b981', marginTop: 4 }}>{stats.active}</div>
          </div>
        </Col>
        <Col xs={12} sm={6}>
          <div
            className="saas-card"
            style={{
              padding: '16px 20px',
              background: isDark ? 'rgba(15, 23, 42, 0.7)' : '#ffffff',
              border: isDark ? '1px solid #1e293b' : '1px solid #e2e8f0',
              borderRadius: 12,
            }}
          >
            <Text type="secondary" style={{ fontSize: 12 }}>{translate('settings.disabled')}</Text>
            <div style={{ fontSize: 24, fontWeight: 800, color: '#ef4444', marginTop: 4 }}>{stats.deactivated}</div>
          </div>
        </Col>
        <Col xs={12} sm={6}>
          <div
            className="saas-card"
            style={{
              padding: '16px 20px',
              background: isDark ? 'rgba(15, 23, 42, 0.7)' : '#ffffff',
              border: isDark ? '1px solid #1e293b' : '1px solid #e2e8f0',
              borderRadius: 12,
            }}
          >
            <Text type="secondary" style={{ fontSize: 12 }}>{translate('settings.ownersAndAdministrators')}</Text>
            <div style={{ fontSize: 24, fontWeight: 800, color: '#0284c7', marginTop: 4 }}>{stats.admins}</div>
          </div>
        </Col>
      </Row>

      {/* Toolbar lọc chuẩn Base Account: Tabs trạng thái + Search + Thêm tài khoản */}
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
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          {/* Quick Filter Tabs kiểu Base.vn */}
          <Radio.Group
            value={quickFilter}
            onChange={(e) => setQuickFilter(e.target.value)}
            buttonStyle="solid"
          >
            <Radio.Button value="all">{translate('settings.all')}{stats.total})</Radio.Button>
            <Radio.Button value="admin">{translate('settings.administrators')}{stats.admins})</Radio.Button>
            <Radio.Button value="active">{translate('settings.active2')}{stats.active})</Radio.Button>
            <Radio.Button value="inactive">{translate('settings.disabled2')}{stats.deactivated})</Radio.Button>
          </Radio.Group>

          {/* Ô tìm kiếm */}
          <Input
            placeholder={translate('settings.pressEnterToSearch')}
            prefix={<SearchOutlined style={{ color: '#94a3b8' }} />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            allowClear
            style={{ width: 240 }}
          />

          {/* Lọc phòng ban */}
          <Select
            placeholder={translate('resources.dept.tab')}
            allowClear
            value={filterDept}
            onChange={setFilterDept}
            style={{ width: 170 }}
          >
            {departments.map((d) => (
              <Option key={d._id} value={d.name}>
                {d.name}
              </Option>
            ))}
          </Select>
        </div>

        {/* Nút hành động */}
        <Space size={10}>
          <Button icon={<ReloadOutlined />} onClick={loadUsers} loading={loading}>
            {translate('optimizationReview.refresh')}
          </Button>
          <Button icon={<DownloadOutlined />} onClick={handleExportCSV}>
            {translate('tasks.exportCsv')}
          </Button>
          <Button
            type="primary"
            icon={<UserAddOutlined />}
            style={{ background: '#10b981', borderColor: '#10b981', fontWeight: 600 }}
            onClick={() => setCreateModalOpen(true)}
          >
            {translate('settings.addAccount')}
          </Button>
        </Space>
      </div>

      {/* Bảng Danh bạ Thành viên */}
      <Table
        columns={columns}
        dataSource={filteredUsers}
        rowKey="_id"
        loading={loading}
        pagination={{ pageSize: 10, showSizeChanger: true }}
        size="middle"
      />

      {/* Modal 1: Thay Đổi Email (Dành riêng cho Owner) */}
      <Modal
        title={translate('settings.changeSignInEmailFor', { value1: emailModalUser?.name || '' })}
        open={Boolean(emailModalUser)}
        onCancel={() => setEmailModalUser(null)}
        footer={null}
        width={480}
      >
        <Paragraph type="secondary" style={{ fontSize: 13 }}>
          {translate('settings.onlyThe')} <strong>{translate('settings.owner2')}</strong> {translate('settings.orAnAuthorizedAppAdministratorCanChange')}
        </Paragraph>
        <Form form={emailForm} layout="vertical" onFinish={handleSaveEmail} style={{ marginTop: 16 }}>
          <Form.Item
            name="email"
            label={translate('settings.newEmailAddress')}
            rules={[
              { required: true, message: translate('settings.enterTheNewEmail') },
              { type: 'email', message: translate('settings.invalidEmailAddress') },
            ]}
          >
            <Input prefix={<MailOutlined style={{ color: '#94a3b8' }} />} placeholder="email.moi@doanhnghiep.com" />
          </Form.Item>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
            <Button onClick={() => setEmailModalUser(null)}>{translate('optimizationReview.cancel')}</Button>
            <Button type="primary" htmlType="submit" style={{ background: '#2563eb' }}>
              {translate('settings.saveEmail')}
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Modal 2: Cấp Quyền App Admin */}
      <Modal
        title={translate('settings.assignAppAdministratorAccessTo', { value1: appAdminModalUser?.name || '' })}
        open={Boolean(appAdminModalUser)}
        onCancel={() => setAppAdminModalUser(null)}
        onOk={handleSaveAppAdmin}
        okText={translate('settings.savePermissions')}
        cancelText={translate('optimizationReview.cancel')}
        width={520}
      >
        <Paragraph type="secondary" style={{ fontSize: 13 }}>
          {translate('settings.selectTheAppsThisPersonWillAdminister')} <strong>{translate('settings.appAdministrator')}</strong>:
        </Paragraph>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 14 }}>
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
                  padding: '10px 14px',
                  borderRadius: 8,
                  cursor: 'pointer',
                  border: isChecked ? `1.5px solid ${app.color}` : isDark ? '1px solid #334155' : '1px solid #e2e8f0',
                  background: isChecked ? `${app.color}10` : undefined,
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{app.name}</div>
                  <Text type="secondary" style={{ fontSize: 11.5 }}>{app.tagline}</Text>
                </div>
                {isChecked ? <Tag color="success">{translate('settings.selected')}</Tag> : <Tag>{translate('settings.notAssigned')}</Tag>}
              </div>
            );
          })}
        </div>
      </Modal>

      {/* Modal 3: Đặt Lại Mật Khẩu */}
      <Modal
        title={translate('settings.resetPasswordFor', { value1: resetPasswordUser?.name || '' })}
        open={Boolean(resetPasswordUser)}
        onCancel={() => setResetPasswordUser(null)}
        footer={null}
        width={440}
      >
        <Form form={resetPasswordForm} layout="vertical" onFinish={handleResetPassword} style={{ marginTop: 16 }}>
          <Form.Item
            name="newPassword"
            label={translate('settings.newPassword')}
            rules={[
              { required: true, message: translate('settings.newPasswordRequired') },
              { min: 6, message: translate('auth.register.passwordMin') },
            ]}
          >
            <Input.Password placeholder={translate('settings.newPassword2')} />
          </Form.Item>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
            <Button onClick={() => setResetPasswordUser(null)}>{translate('optimizationReview.cancel')}</Button>
            <Button type="primary" htmlType="submit" style={{ background: '#2563eb' }}>
              {translate('settings.confirmChange')}
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Modal 4: Chỉnh Sửa Quản Lý Trực Tiếp */}
      <Modal
        title={translate('settings.assignADirectManagerTo', { value1: editManagerUser?.name || '' })}
        open={Boolean(editManagerUser)}
        onCancel={() => setEditManagerUser(null)}
        footer={null}
        width={500}
      >
        {editManagerUser?.isOwner && (
          <Alert
            type="warning"
            showIcon
            message={translate('settings.ownerAccountCeoFounder')}
            description={translate('settings.thisIsTheHighestLevelInThe')}
            style={{ marginTop: 12, marginBottom: 16, borderRadius: 8 }}
          />
        )}

        <Form form={managerForm} layout="vertical" onFinish={handleSaveManager} style={{ marginTop: 12 }}>
          <Form.Item
            name="managerId"
            label={
              <Space>
                <Text strong>{translate('settings.directManager')}</Text>
                <Tooltip title={translate('settings.onlyEligibleManagersAreListed')}>
                  <InfoCircleOutlined style={{ color: '#64748b' }} />
                </Tooltip>
              </Space>
            }
          >
            <Select
              placeholder={translate('settings.chooseAManagerOrLeaveBlank')}
              allowClear
              showSearch
              optionFilterProp="label"
              options={[
                {
                  value: null,
                  label: translate('settings.noDirectManager'),
                },
                ...managerCandidates.map((u) => ({
                  value: u._id,
                  label: `${u.name} (${u.isOwner ? translate('settings.owner') : u.role === 'admin' ? 'Admin' : u.role === 'project_manager' ? 'PM' : translate('enums.role.member')}${u.jobTitle ? ` • ${u.jobTitle}` : ''})`,
                })),
              ]}
            />
          </Form.Item>

          {managerCandidates.length === 0 && !editManagerUser?.isOwner && (
            <div
              style={{
                padding: '10px 14px',
                background: isDark ? '#1e293b' : '#f8fafc',
                borderRadius: 8,
                border: isDark ? '1px solid #334155' : '1px solid #e2e8f0',
                color: '#64748b',
                fontSize: 12.5,
                marginBottom: 14,
              }}
            >
              {translate('settings.noEligibleManagersAreAvailable')}
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
            <Button onClick={() => setEditManagerUser(null)}>{translate('optimizationReview.cancel')}</Button>
            <Button type="primary" htmlType="submit" style={{ background: '#2563eb' }}>
              {translate('common.saveChanges')}
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Modal 5: Tạo Tài Khoản Mới */}
      <Modal
        title={translate('settings.newStaffAccount')}
        open={createModalOpen}
        onCancel={() => !creatingUser && setCreateModalOpen(false)}
        closable={!creatingUser}
        maskClosable={!creatingUser}
        footer={null}
        width={560}
      >
        <Form form={createForm} layout="vertical" onFinish={handleCreateUser} style={{ marginTop: 16 }}>
          <div style={{
            background: 'var(--surface-card)',
            border: '1px solid rgba(99, 102, 241, 0.2)',
            borderRadius: 8,
            padding: '10px 14px',
            marginBottom: 16,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}>
            <MailOutlined style={{ color: '#0284c7', fontSize: 20 }} />
            <div>
              <Text strong style={{ fontSize: 13, color: '#312e81', display: 'block' }}>
                {translate('settings.automaticallyEmailAccountDetailsAndSignIn')}
              </Text>
              <Text type="secondary" style={{ fontSize: 11.5 }}>
                {translate('settings.selectingCreateAccountSendsAWelcomeEmail')}
              </Text>
            </div>
          </div>

          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item name="name" label={translate('auth.register.title')} rules={[{ required: true, message: translate('auth.required.name') }]}>
                <Input prefix={<UserOutlined style={{ color: '#94a3b8' }} />} placeholder={translate('auth.namePlaceholder')} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="email"
                label={translate('settings.loginEmail')}
                rules={[
                  { required: true, message: translate('auth.required.email') },
                  { type: 'email', message: translate('auth.required.emailInvalid') },
                ]}
              >
                <Input prefix={<MailOutlined style={{ color: '#94a3b8' }} />} placeholder="a.nguyen@company.com" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item name="phone" label={translate('auth.register.phone')}>
                <Input prefix={<PhoneOutlined style={{ color: '#94a3b8' }} />} placeholder="0912 345 678" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item name="jobTitle" label={translate('settings.positionOrTitle')}>
                <Input placeholder={translate('settings.softwareEngineerDesigner')} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item name="department" label={translate('settings.department3')}>
                <Select placeholder={translate('settings.chooseDepartment')}>
                  {departments.map((d) => (
                    <Option key={d._id} value={d.name}>
                      {d.name}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item name="role" label={translate('settings.initialRole')} initialValue="member">
                <Select>
                  <Option value="member">{translate('settings.member')}</Option>
                  <Option value="project_manager">{translate('settings.projectManager')}</Option>
                  {isCurrentOwner && <Option value="admin">{translate('settings.administrator')}</Option>}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="password"
                label={translate('auth.register.password')}
                rules={[
                  { required: true, message: translate('auth.required.password') },
                  { min: 6, message: translate('auth.register.passwordMin') },
                ]}
                initialValue="123123"
              >
                <Input.Password placeholder={translate('settings.initialPassword')} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item label={translate('settings.companyOrOrganization2')}>
                <Input
                  disabled
                  value={currentUser?.companyName || 'Công ty Công nghệ RAO'}
                  prefix={<ApartmentOutlined style={{ color: '#94a3b8' }} />}
                />
              </Form.Item>
            </Col>
          </Row>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 24 }}>
            <Button onClick={() => setCreateModalOpen(false)} disabled={creatingUser}>{translate('optimizationReview.cancel')}</Button>
            <Button
              type="primary"
              htmlType="submit"
              loading={creatingUser}
              disabled={creatingUser}
              style={{ background: '#10b981', borderColor: '#10b981' }}
            >
              {creatingUser ? translate('settings.creatingAccountAndSendingEmail') : translate('auth.createAccount')}
            </Button>
          </div>
        </Form>
      </Modal>

      {/* Modal 6: Sửa Thông Tin Tài Khoản (Admin / Owner - help.base.vn) */}
      <Modal
        title={translate('settings.editAccountFor', { value1: editProfileUser?.name || '' })}
        open={Boolean(editProfileUser)}
        onCancel={() => setEditProfileUser(null)}
        footer={null}
        width={540}
      >
        <Form form={editProfileForm} layout="vertical" onFinish={handleSaveProfile} style={{ marginTop: 16 }}>
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item name="name" label={translate('auth.register.title')} rules={[{ required: true, message: translate('auth.required.name') }]}>
                <Input prefix={<UserOutlined style={{ color: '#94a3b8' }} />} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item name="phone" label={translate('auth.register.phone')}>
                <Input prefix={<PhoneOutlined style={{ color: '#94a3b8' }} />} />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item name="jobTitle" label={translate('settings.positionOrTitle')}>
                <Input placeholder={translate('settings.softwareEngineerDesigner')} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item name="department" label={translate('settings.department3')}>
                <Select placeholder={translate('settings.chooseDepartment')} allowClear>
                  {departments.map((d) => (
                    <Option key={d._id} value={d.name}>
                      {d.name}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          {/* Chỉ đọc: đổi `companyName` là chuyển nhân viên sang công ty khác — server từ chối. */}
          <Form.Item name="companyName" label={translate('settings.companyOrBranchName')}>
            <Input disabled />
          </Form.Item>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 24 }}>
            <Button onClick={() => setEditProfileUser(null)}>{translate('optimizationReview.cancel')}</Button>
            <Button type="primary" htmlType="submit" style={{ background: '#2563eb' }}>
              {translate('settings.saveDetails')}
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
}
