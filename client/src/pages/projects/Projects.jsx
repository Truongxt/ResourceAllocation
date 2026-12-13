import { t as translate } from 'i18next';
import MetricStrip from '../../components/common/MetricStrip';
import PageGuideButton from '../../components/common/PageGuideButton';
import { ProjectsOverview } from '../../components/common/OverviewPanel';
import { FolderKanban, PlayCircle, CheckCircle2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Table,
  Card,
  Row,
  Col,
  Button,
  Input,
  Select,
  Modal,
  Form,
  InputNumber,
  DatePicker,
  Progress,
  Tag,
  Space,
  Typography,
  Popconfirm,
  message,
  Tooltip,
  Segmented,
  Empty,
  Tabs,
  Avatar,
  Badge,
  Collapse,
  Radio,
  Divider,
} from 'antd';
import {
  PlusOutlined,
  UploadOutlined,
  ReloadOutlined,
  SearchOutlined,
  EditOutlined,
  DeleteOutlined,
  ProjectOutlined,
  CheckCircleOutlined,
  SyncOutlined,
  AppstoreOutlined,
  UnorderedListOutlined,
  CalendarOutlined,
  DollarOutlined,
  ArrowRightOutlined,
  ApartmentOutlined,
  SettingOutlined,
  TeamOutlined,
  UserOutlined,
  EyeOutlined,
  CrownOutlined,
  FolderOutlined,
  BgColorsOutlined,
  GlobalOutlined,
  AppstoreAddOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import projectService from '../../services/projectService';
import ProjectRowActions from '../../components/projects/ProjectRowActions';
import { canCreateProject as canCreateProjectFor } from '../../utils/projectAccess';
import ProjectDuplicateModal from '../../components/projects/ProjectDuplicateModal';
import departmentService from '../../services/departmentService';
import companySettingService from '../../services/companySettingService';
import authService from '../../services/authService';
import DepartmentModal from '../../components/departments/DepartmentModal';
import QuickEditProjectModal from '../../components/projects/QuickEditProjectModal';
import TaskGroupManagerModal from '../../components/tasks/TaskGroupManagerModal';
import { PROJECT_STATUSES, PRIORITY_OPTIONS } from '../../constants';
import {
  projectStatusLabel,
  projectStatusOptions,
  priorityLabel,
  priorityOptions,
} from '../../i18n/enums';
import { formatCurrency } from '../../i18n/format';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import './Projects.css';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;

const BASE_PROJECT_COLORS = [
  { label: 'Xanh Navy', value: '#1e3a8a' },
  { get label() { return translate('projects.cyan'); }, value: '#06b6d4' },
  { get label() { return translate('tasks.blue'); }, value: '#3b82f6' },
  { label: 'Xanh Slate', value: '#475569' },
  { get label() { return translate('projects.emerald'); }, value: '#10b981' },
  { get label() { return translate('projects.amber'); }, value: '#f59e0b' },
  { get label() { return translate('projects.coral'); }, value: '#f97316' },
  { get label() { return translate('projects.rose'); }, value: '#f43f5e' },
];

export default function Projects() {
  const { t } = useTranslation();
  const { isDark } = useTheme();
  const { user, canManageModule } = useAuth();
  const navigate = useNavigate();

  // Tab State: 'projects' | 'departments'
  const [activeTab, setActiveTab] = useState('projects');

  // Projects State
  const [projects, setProjects] = useState([]);
  const [projectTotal, setProjectTotal] = useState(0);
  const [filters, setFilters] = useState({ search: '', status: '', priority: '', department: '' });
  const [loading, setLoading] = useState(true);
  const [overviewError, setOverviewError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [viewMode, setViewMode] = useState('table');
  // Vòng đời: dự án đang chạy, kho lưu trữ, hay danh sách mẫu.
  const [lifecycle, setLifecycle] = useState('active');
  const [duplicateTarget, setDuplicateTarget] = useState({ mode: null, source: null });
  const [modalOpen, setModalOpen] = useState(false);
  const [csvModalOpen, setCsvModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [csvContent, setCsvContent] = useState('');
  const [form] = Form.useForm();
  // Phòng ban vận hành (`kind: 'team'`) chạy vô thời hạn: không có ngày kết thúc.
  const formKind = Form.useWatch('kind', form);

  // Quick Edit Modal State
  const [quickEditOpen, setQuickEditOpen] = useState(false);
  const [selectedQuickProject, setSelectedQuickProject] = useState(null);

  // Task Group Management Modal State
  const [taskGroupModalOpen, setTaskGroupModalOpen] = useState(false);
  const [groupProjectTarget, setGroupProjectTarget] = useState(null);

  // Departments State
  const [departments, setDepartments] = useState([]);
  const [loadingDepts, setLoadingDepts] = useState(false);
  const [deptSearch, setDeptSearch] = useState('');
  const [deptModalOpen, setDeptModalOpen] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState(null);

  const [companySettings, setCompanySettings] = useState(null);
  const [companyUsers, setCompanyUsers] = useState([]);

  useEffect(() => {
    companySettingService
      .getSettings()
      .then((res) => {
        if (res.data?.data?.settings) setCompanySettings(res.data.data.settings);
      })
      .catch(() => { });

    authService
      .getCompanyManagers()
      .then((res) => {
        if (res.data?.managers) setCompanyUsers(res.data.managers);
      })
      .catch(() => { });
  }, []);

  const isSystemAdmin = user?.role === 'admin' || Boolean(user?.isOwner);
  const isWeworkAdmin = Boolean(user?.appAdmins?.includes('work'));

  const canCreateDepartment =
    isSystemAdmin ||
    isWeworkAdmin ||
    companySettings?.createDepartmentPermission === 'all_members';

  // `canManageModule` là **lớp chặn thêm**, không phải lớp cấp quyền: hạ quyền
  // phân hệ xuống "Chỉ xem" thì dù vai trò có cao tới đâu cũng không ghi được,
  // vì server đã chặn bằng `requireAppPermission`. Không nhân điều kiện này vào
  // đây thì nút vẫn hiện và bấm vào chỉ để nhận 403.
  // Luật tạo dự án dùng chung với mobile (utils/projectAccess.js), khớp server: Admin/Owner, PM
  // và App Admin `work`; thành viên khác chỉ khi công ty cho phép mọi người tạo.
  const canCreateProject = canManageModule('projects') && canCreateProjectFor(user, companySettings);

  const canManageDepartment = canCreateDepartment;

  const loadProjects = async () => {
    setLoading(true);
    setOverviewError(false);
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, value]) => value));
      if (lifecycle === 'archived') params.archived = 'true';
      if (lifecycle === 'templates') params.templates = 'true';
      const response = await projectService.getAll(params);
      setProjects(response.data.data.projects || []);
      setProjectTotal(response.data.total ?? response.data.pagination?.total ?? response.data.data.projects?.length ?? 0);
    } catch (error) {
      setOverviewError(true);
      message.error(error.response?.data?.message || t('projects.loadFailed') || translate('projects.loadFailed'));
    } finally {
      setLoading(false);
    }
  };

  const loadDepartments = async () => {
    setLoadingDepts(true);
    try {
      const res = await departmentService.getAll();
      setDepartments(res.data?.data?.departments || res.data?.departments || []);
    } catch {
      /* ignore */
    } finally {
      setLoadingDepts(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(loadProjects, filters.search ? 300 : 0);
    return () => clearTimeout(timer);
  }, [filters.search, filters.status, filters.priority, filters.department, lifecycle]);

  useEffect(() => {
    loadDepartments();
  }, []);

  const projectStats = useMemo(() => {
    const total = projects.length;
    const active = projects.filter((project) => project.status === 'in_progress').length;
    const completed = projects.filter((project) => project.status === 'completed').length;
    return { total, active, completed };
  }, [projects]);

  const filteredDepartments = useMemo(() => {
    if (!deptSearch.trim()) return departments;
    const q = deptSearch.toLowerCase();
    return departments.filter(
      (d) =>
        d.name?.toLowerCase().includes(q) ||
        d.code?.toLowerCase().includes(q) ||
        d.description?.toLowerCase().includes(q)
    );
  }, [departments, deptSearch]);

  const openCreate = () => {
    setEditingProject(null);
    form.resetFields();
    form.setFieldsValue({
      name: '',
      code: '',
      department: filters.department && filters.department !== 'unassigned' ? filters.department : null,
      manager: user?._id || undefined,
      members: user?._id ? [user._id] : [],
      kind: 'project',
      projectType: 'internal',
      template: 'blank',
      color: '#0284c7',
      status: 'planning',
      priority: 'medium',
      budget: 0,
      description: '',
      tags: '',
    });
    setModalOpen(true);
  };

  const openEdit = (project) => {
    setEditingProject(project);
    form.setFieldsValue({
      name: project.name || '',
      code: project.code || '',
      description: project.description || '',
      department: project.department?._id || project.department || null,
      manager: project.manager?._id || project.manager || undefined,
      members: Array.isArray(project.members)
        ? project.members.map((m) => m.user?._id || m.user || m).filter(Boolean)
        : [],
      kind: project.kind || 'project',
      projectType: project.projectType || 'internal',
      template: project.template || 'blank',
      color: project.color || '#0284c7',
      status: project.status || 'planning',
      priority: project.priority || 'medium',
      dateRange: project.startDate && project.endDate ? [dayjs(project.startDate), dayjs(project.endDate)] : undefined,
      teamStartDate: project.startDate ? dayjs(project.startDate) : undefined,
      budget: project.budget || 0,
      tags: Array.isArray(project.tags) ? project.tags.join(', ') : '',
    });
    setModalOpen(true);
  };

  const openQuickEdit = (project) => {
    setSelectedQuickProject(project);
    setQuickEditOpen(true);
  };

  const handleFormSubmit = async (values) => {
    setSubmitting(true);
    try {
      const payload = {
        name: values.name,
        code: values.code || undefined,
        description: values.description,
        department: values.department || null,
        manager: values.manager || undefined,
        members: Array.isArray(values.members) ? values.members : [],
        kind: values.kind || 'project',
        projectType: values.projectType || 'internal',
        template: values.template === 'blank' ? null : values.template,
        color: values.color || '#0284c7',
        status: values.status,
        priority: values.priority,
        budget: Number(values.budget) || 0,
        tags: values.tags
          ? values.tags.split(',').map((tag) => tag.trim()).filter(Boolean)
          : [],
      };

      if (payload.kind === 'team') {
        if (values.teamStartDate) payload.startDate = values.teamStartDate.toISOString();
      } else if (values.dateRange && values.dateRange.length === 2) {
        payload.startDate = values.dateRange[0].toISOString();
        payload.endDate = values.dateRange[1].toISOString();
      }

      if (editingProject) {
        await projectService.update(editingProject._id, payload);
        message.success(t('projects.updated') || 'Đã cập nhật dự án');
      } else {
        await projectService.create(payload);
        message.success(t('projects.created') || 'Đã tạo dự án thành công');
      }
      setModalOpen(false);
      await loadProjects();
      await loadDepartments();
    } catch (error) {
      message.error(error.response?.data?.message || t('projects.saveFailed') || translate('projects.unableToSaveProject'));
    } finally {
      setSubmitting(false);
    }
  };

  const openDuplicate = (mode, source) => setDuplicateTarget({ mode, source });

  const handleDelete = async (id) => {
    try {
      await projectService.remove(id, true);
      message.success(t('projects.deleted') || 'Đã xóa dự án');
      await loadProjects();
      await loadDepartments();
    } catch (error) {
      message.error(error.response?.data?.message || t('projects.deleteFailed') || translate('projects.unableToDeleteProject'));
    }
  };

  // Dạng bảng và dạng thẻ phải dùng chung một cụm nút: trước đây thẻ tự vẽ nút riêng nên
  // dự án lưu trữ vẫn có nút sửa, và quyền "Chỉ xem" vẫn thấy nút sửa/xóa.
  const renderProjectActions = (project) => (
    <ProjectRowActions
      project={project}
      user={user}
      canManage={canManageModule('projects')}
      onTaskGroups={(p) => {
        setGroupProjectTarget(p);
        setTaskGroupModalOpen(true);
      }}
      onQuickEdit={openQuickEdit}
      onEdit={openEdit}
      onDelete={handleDelete}
      onDuplicate={openDuplicate}
      onChanged={loadProjects}
    />
  );

  const handleDeleteDepartment = async (id) => {
    try {
      await departmentService.remove(id);
      message.success(translate('settings.departmentDeleted'));
      await loadDepartments();
      await loadProjects();
    } catch (err) {
      message.error(err.response?.data?.message || translate('resources.deptDeleteFailed'));
    }
  };

  const handleImportCSV = async () => {
    if (!csvContent.trim()) {
      message.warning(t('projects.csvEmpty') || 'Nội dung CSV trống');
      return;
    }

    setSubmitting(true);
    let successCount = 0;
    const lines = csvContent.trim().split('\n');
    const today = new Date().toISOString().slice(0, 10);
    const nextMonth = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);

    for (const line of lines) {
      const parts = line.split(',').map((s) => s.trim());
      if (parts.length < 1 || !parts[0]) continue;

      const [name, code, description, status, priority, budget, startDate, endDate] = parts;
      try {
        await projectService.create({
          name,
          code: code || undefined,
          description: description || '',
          status: ['planning', 'in_progress', 'on_hold', 'completed', 'cancelled'].includes(status) ? status : 'planning',
          priority: ['low', 'medium', 'high', 'critical'].includes(priority) ? priority : 'medium',
          budget: Number(budget) || 0,
          startDate: startDate || today,
          endDate: endDate || nextMonth,
        });
        successCount++;
      } catch {
        /* skip invalid */
      }
    }

    message.success(t('projects.csvImported', { count: successCount }) || `Đã nhập thành công ${successCount} dự án`);
    setSubmitting(false);
    setCsvModalOpen(false);
    setCsvContent('');
    await loadProjects();
  };

  // Table Columns for Projects
  const columns = [
    {
      title: t('common.project') || 'Dự án',
      dataIndex: 'name',
      key: 'name',
      width: 260,
      render: (text, record) => (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <span
              style={{
                display: 'inline-block',
                width: 8,
                height: 8,
                borderRadius: '50%',
                backgroundColor: record.color || 'var(--brand-primary)',
                flexShrink: 0,
              }}
              title={translate('projects.projectColor', { value1: record.color || '#1d4ed8' })}
            />
            <Button
              type="link"
              style={{ padding: 0, height: 'auto', fontSize: 13.5, fontWeight: 600, color: 'var(--text-primary)' }}
              onClick={() => navigate(`/projects/${record._id}`)}
            >
              {text}
            </Button>
            {record.code && (
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  padding: '0 6px',
                  borderRadius: 4,
                  background: 'var(--surface-sunken)',
                  color: 'var(--text-secondary)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                {record.code}
              </span>
            )}
            <span
              style={{
                fontSize: 11,
                color: 'var(--text-tertiary)',
              }}
            >
              · {record.projectType === 'client' ? translate('projects.client') : translate('projects.internal')}
              {record.kind === 'team' && <> · {translate('projects.operations')}</>}
            </span>
          </div>
          {record.description && (
            <Paragraph type="secondary" ellipsis={{ rows: 1 }} style={{ fontSize: 12, margin: '2px 0 0' }}>
              {record.description}
            </Paragraph>
          )}
        </div>
      ),
    },
    {
      title: translate('projects.projectManager3'),
      dataIndex: 'manager',
      key: 'manager',
      width: 150,
      render: (pm) =>
        pm ? (
          <Space size={8}>
            <Avatar
              size={24}
              src={pm.avatar}
              icon={<UserOutlined />}
              style={{
                backgroundColor: 'var(--surface-sunken)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
                fontSize: 11,
              }}
            />
            <div>
              <div style={{ fontSize: 12.5, fontWeight: 600, lineHeight: 1.2 }}>{pm.name || pm.email}</div>
              <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>{pm.jobTitle || pm.role}</div>
            </div>
          </Space>
        ) : (
          <Text type="secondary" style={{ fontSize: 12 }}>{translate('projects.unassigned')}</Text>
        ),
    },
    {
      title: translate('enums.role.member'),
      dataIndex: 'members',
      key: 'members',
      width: 110,
      render: (members = []) => {
        if (!members || members.length === 0) return <Text type="secondary" style={{ fontSize: 12 }}>—</Text>;
        return (
          <Avatar.Group max={{ count: 3 }} size="small">
            {members.map((m, idx) => (
              <Tooltip title={m.user?.name || m.user?.email || translate('enums.role.member')} key={m.user?._id || idx}>
                <Avatar
                  src={m.user?.avatar}
                  icon={<UserOutlined />}
                  style={{
                    backgroundColor: 'var(--surface-sunken)',
                    color: 'var(--text-primary)',
                    border: '1px solid var(--border-subtle)',
                  }}
                />
              </Tooltip>
            ))}
          </Avatar.Group>
        );
      },
    },
    {
      title: translate('resources.dept.tab'),
      dataIndex: 'department',
      key: 'department',
      width: 150,
      render: (dept) =>
        dept ? (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              fontSize: 12,
              fontWeight: 500,
              color: 'var(--text-secondary)',
            }}
          >
            <ApartmentOutlined style={{ color: 'var(--text-tertiary)' }} />
            {dept.name}
          </span>
        ) : (
          <Text type="secondary" style={{ fontSize: 12 }}>{translate('projects.ungrouped')}</Text>
        ),
    },
    {
      title: t('common.status') || 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      width: 125,
      render: (status) => {
        const option = PROJECT_STATUSES.find((o) => o.value === status);
        return <Tag color={option?.color || 'default'} style={{ margin: 0 }}>{projectStatusLabel(status)}</Tag>;
      },
    },
    {
      title: t('common.priority') || 'Độ ưu tiên',
      dataIndex: 'priority',
      key: 'priority',
      width: 105,
      render: (priority) => {
        const isHigh = priority === 'high' || priority === 'critical';
        const option = PRIORITY_OPTIONS.find((o) => o.value === priority);
        return (
          <Tag color={isHigh ? option?.color : 'default'} style={{ margin: 0 }}>
            {priorityLabel(priority)}
          </Tag>
        );
      },
    },
    {
      title: t('gantt.progress') || 'Tiến độ',
      dataIndex: 'progress',
      key: 'progress',
      width: 135,
      render: (progress = 0) => (
        <Progress
          percent={progress}
          size="small"
          status={progress === 100 ? 'success' : 'normal'}
          strokeColor={progress === 100 ? 'var(--status-success)' : 'var(--brand-primary)'}
        />
      ),
    },
    {
      title: t('projects.budget') || 'Ngân sách',
      dataIndex: 'budget',
      key: 'budget',
      width: 135,
      render: (budget) => (
        <Text strong className="tabular-nums" style={{ whiteSpace: 'nowrap', fontSize: 12.5 }}>
          {formatCurrency(budget)}
        </Text>
      ),
    },
    {
      title: t('gantt.period') || 'Thời gian',
      key: 'dates',
      width: 175,
      render: (_, record) => (
        <Text type="secondary" style={{ fontSize: 12, whiteSpace: 'nowrap' }} className="tabular-nums">
          {record.kind === 'team' ? (
            record.startDate ? translate('projects.fromOngoing', { value1: dayjs(record.startDate).format('DD/MM/YYYY') }) : translate('projects.ongoing')
          ) : (
            <>
              {record.startDate ? dayjs(record.startDate).format('DD/MM/YYYY') : '—'}
              {' → '}
              {record.endDate ? dayjs(record.endDate).format('DD/MM/YYYY') : '—'}
            </>
          )}
        </Text>
      ),
    },
    {
      title: t('common.actions') || 'Thao tác',
      key: 'actions',
      width: 115,
      align: 'right',
      render: (_, record) => renderProjectActions(record),
    },
  ];

  // Table Columns for Departments
  const deptColumns = [
    {
      title: translate('resources.dept.name'),
      dataIndex: 'name',
      key: 'name',
      render: (text, record) => (
        <Space align="center" size={10}>
          <span
            style={{
              display: 'inline-block',
              width: 12,
              height: 12,
              borderRadius: '50%',
              backgroundColor: record.color || '#0284c7',
              boxShadow: `0 0 8px ${record.color || '#0284c7'}60`,
            }}
          />
          <div>
            <Text strong style={{ fontSize: 14 }}>{text}</Text>
            {record.code && (
              <Tag color="purple" style={{ marginLeft: 8, borderRadius: 4, fontSize: 11 }}>
                {record.code}
              </Tag>
            )}
            {record.description && (
              <Paragraph type="secondary" ellipsis={{ rows: 1 }} style={{ fontSize: 12, margin: '2px 0 0' }}>
                {record.description}
              </Paragraph>
            )}
          </div>
        </Space>
      ),
    },
    {
      title: translate('projects.departmentManager'),
      dataIndex: 'managers',
      key: 'managers',
      width: 240,
      render: (managers = [], record) => {
        if (!managers || managers.length === 0) {
          return record.managerName ? (
            <Text type="secondary">{record.managerName}</Text>
          ) : (
            <Text type="secondary" style={{ fontSize: 12 }}>{translate('settings.notSet')}</Text>
          );
        }
        return (
          <Space wrap size={4}>
            {managers.map((m) => (
              <Tag key={m._id || m} style={{ borderRadius: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
                <Avatar size={18} src={m.avatar} icon={<UserOutlined />} style={{ backgroundColor: '#0284c7' }} />
                <span>{m.name || m.email}</span>
              </Tag>
            ))}
          </Space>
        );
      },
    },
    {
      title: translate('projects.departmentProjects'),
      dataIndex: 'projectCount',
      key: 'projectCount',
      width: 150,
      align: 'center',
      render: (count = 0, record) => (
        <Tooltip title={translate('projects.viewProjectsIn', { value1: count, value2: record.name })}>
          <Button
            type="dashed"
            size="small"
            style={{ borderRadius: 12, fontWeight: 700, color: '#0284c7' }}
            onClick={() => {
              setFilters((prev) => ({ ...prev, department: record._id }));
              setActiveTab('projects');
            }}
          >
            <ProjectOutlined /> {count} {translate('overview.projectUnit')}
          </Button>
        </Tooltip>
      ),
    },
    {
      title: translate('optimizationReview.person'),
      dataIndex: 'resourceCount',
      key: 'resourceCount',
      width: 120,
      align: 'center',
      render: (count = 0) => (
        <Tag color="blue" style={{ borderRadius: 10, fontWeight: 600 }}>
          <TeamOutlined /> {count} {translate('overview.peopleUnit')}
        </Tag>
      ),
    },
    {
      title: t('common.actions') || 'Thao tác',
      key: 'actions',
      width: 120,
      align: 'right',
      render: (_, record) => (
        <Space size="small">
          <Tooltip title={translate('projects.viewDepartmentProjects')}>
            <Button
              type="text"
              size="small"
              icon={<EyeOutlined style={{ color: '#06b6d4' }} />}
              onClick={() => {
                setFilters((prev) => ({ ...prev, department: record._id }));
                setActiveTab('projects');
              }}
            />
          </Tooltip>
          {canManageDepartment && (
            <>
              <Tooltip title={translate('projects.editDepartment')}>
                <Button
                  type="text"
                  size="small"
                  icon={<EditOutlined style={{ color: '#0284c7' }} />}
                  onClick={() => {
                    setEditingDepartment(record);
                    setDeptModalOpen(true);
                  }}
                />
              </Tooltip>
              <Popconfirm
                title={translate('resources.dept.deleteConfirm')}
                description={translate('projects.projectsInThisDepartmentWillBecomeUngrouped')}
                onConfirm={() => handleDeleteDepartment(record._id)}
                okText={translate('common.delete')}
                cancelText={translate('optimizationReview.cancel')}
                okButtonProps={{ danger: true }}
              >
                <Button type="text" size="small" danger icon={<DeleteOutlined />} />
              </Popconfirm>
            </>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div style={{ maxWidth: 1440, margin: '0 auto' }}>
      {/* Top Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          marginBottom: 16,
          flexWrap: 'wrap',
          gap: 16,
        }}
      >
        <div>
          <Title level={3} style={{ margin: '0 0 4px 0', fontWeight: 600, letterSpacing: '-0.02em' }}>
            {activeTab === 'projects' ? (t('pageTitle./projects') || 'Dự án & Phòng ban') : translate('projects.departments3')}
          </Title>
          <Text type="secondary" style={{ fontSize: 13 }}>
            {activeTab === 'projects'
              ? translate('projects.trackProjectProgressByDepartment')
              : translate('projects.manageDivisionsDepartmentsAndTheirProjects')}
          </Text>
        </div>

        <Space size="small" wrap>
          <PageGuideButton
            title={translate('projects.projectManagementGuide')}
            lead={translate('projects.organizeProjectsOperationsAndDepartments')}
            steps={[
              { title: translate('projects.advancedSetup'), desc: translate('projects.selectAProjectNameToManageMembers') },
              { title: translate('projects.lifecycleAndTemplates'), desc: translate('projects.useActiveArchivedAndTemplatesToReuse') },
              { title: translate('projects.allocationReports'), desc: translate('projects.openTheOverviewToSeeStatusDistribution') },
            ]}
          />
          {activeTab === 'projects' && (
            <>
              <Segmented
                value={lifecycle}
                onChange={setLifecycle}
                options={[
                  { value: 'active', label: t('projects.lifecycle.active') },
                  { value: 'archived', label: t('projects.lifecycle.archivedTab') },
                  { value: 'templates', label: t('projects.lifecycle.templates') },
                ]}
              />
              <Segmented
                value={viewMode}
                onChange={setViewMode}
                options={[
                  { value: 'grid', icon: <AppstoreOutlined /> },
                  { value: 'table', icon: <UnorderedListOutlined /> },
                ]}
              />
              <Button icon={<UploadOutlined />} onClick={() => setCsvModalOpen(true)}>
                {t('projects.importCsv') || 'Nhập CSV'}
              </Button>
            </>
          )}

          {/* Nút Tạo phòng ban chuẩn Base Wework - xuất hiện ở cả 2 nơi */}
          {canManageDepartment && (
            <Button
              icon={<ApartmentOutlined />}
              onClick={() => {
                setEditingDepartment(null);
                setDeptModalOpen(true);
              }}
              style={{
                borderColor: '#0284c7',
                color: '#0284c7',
                fontWeight: 600,
              }}
            >
              {translate('projects.createDepartment')}
            </Button>
          )}

          {activeTab === 'projects' && canCreateProject && (
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={openCreate}
              id="btn-create-project"
              style={{
                background: 'var(--brand-primary)',
                boxShadow: '0 2px 8px rgba(99, 102, 241, 0.35)',
                fontWeight: 600,
              }}
            >
              {t('projects.create') || 'Tạo dự án'}
            </Button>
          )}
        </Space>
      </div>

      {/* Main Navigation Tabs */}
      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        style={{ marginBottom: 16 }}
        items={[
          {
            key: 'projects',
            label: (
              <span style={{ fontWeight: 600 }}>
                <ProjectOutlined style={{ marginRight: 6 }} />
                {translate('projects.projectsAndDepartments')}{projects.length})
              </span>
            ),
          },
          {
            key: 'departments',
            label: (
              <span style={{ fontWeight: 600 }}>
                <ApartmentOutlined style={{ marginRight: 6 }} />
                {translate('projects.departments2')}{departments.length})
              </span>
            ),
          },
        ]}
      />

      {/* TAB 1: DỰ ÁN & PHÒNG BAN */}
      {activeTab === 'projects' && (
        <>
          <MetricStrip items={[
            { label: t('projects.stats.total'), value: projectStats.total, icon: FolderKanban, tone: 'info' },
            { label: t('enums.projectStatus.in_progress'), value: projectStats.active, icon: PlayCircle, tone: 'warning' },
            { label: t('enums.projectStatus.completed'), value: projectStats.completed, icon: CheckCircle2, tone: 'success' },
          ]} />
          <ProjectsOverview projects={projects} total={projectTotal} loading={loading} error={overviewError}
            initialExpanded={false}
            onProject={(id) => navigate(`/projects/${id}`)} />
          {/* Toolbar / Filters */}
          <div className="work-toolbar">
            <Row gutter={[12, 12]} align="middle">
              <Col xs={24} md={8}>
                <Input
                  prefix={<SearchOutlined style={{ color: '#64748b' }} />}
                  placeholder={t('projects.searchPlaceholder') || 'Tìm theo tên, mã hoặc mô tả...'}
                  value={filters.search}
                  onChange={(e) => setFilters((p) => ({ ...p, search: e.target.value }))}
                  allowClear
                />
              </Col>
              <Col xs={12} md={5}>
                {/* Bộ lọc Phòng ban */}
                <Select
                  style={{ width: '100%' }}
                  placeholder={translate('resources.allDepartments')}
                  value={filters.department || undefined}
                  onChange={(val) => setFilters((p) => ({ ...p, department: val || '' }))}
                  allowClear
                  options={[
                    { value: '', label: translate('resources.allDepartments') },
                    { value: 'unassigned', label: translate('projects.ungrouped') },
                    ...departments.map((d) => ({
                      value: d._id,
                      label: (
                        <Space>
                          <span
                            style={{
                              display: 'inline-block',
                              width: 8,
                              height: 8,
                              borderRadius: '50%',
                              backgroundColor: d.color || '#0284c7',
                            }}
                          />
                          <span>{d.name}</span>
                        </Space>
                      ),
                    })),
                  ]}
                />
              </Col>
              <Col xs={12} md={5}>
                <Select
                  style={{ width: '100%' }}
                  placeholder={t('common.status') || 'Tất cả trạng thái'}
                  value={filters.status || undefined}
                  onChange={(val) => setFilters((p) => ({ ...p, status: val || '' }))}
                  allowClear
                  options={projectStatusOptions()}
                />
              </Col>
              <Col xs={12} md={4}>
                <Select
                  style={{ width: '100%' }}
                  placeholder={t('common.priority') || 'Tất cả độ ưu tiên'}
                  value={filters.priority || undefined}
                  onChange={(val) => setFilters((p) => ({ ...p, priority: val || '' }))}
                  allowClear
                  options={priorityOptions()}
                />
              </Col>
              <Col xs={12} md={2} style={{ textAlign: 'right' }}>
                <Button icon={<ReloadOutlined />} onClick={loadProjects} title={t('common.reload') || 'Tải lại'} />
              </Col>
            </Row>
          </div>

          {/* Main Content: Grid vs Table */}
          {viewMode === 'grid' ? (
            projects.length === 0 && !loading ? (
              <div className="saas-card" style={{ padding: '48px 0', textAlign: 'center' }}>
                <Empty description={t('projects.noProjects') || 'Chưa có dự án nào'} />
              </div>
            ) : (
              <Row gutter={[16, 16]}>
                {projects.map((proj) => {
                  const statusOpt = PROJECT_STATUSES.find((s) => s.value === proj.status);
                  const priorityOpt = PRIORITY_OPTIONS.find((p) => p.value === proj.priority);
                  const progressVal = proj.progress || 0;

                  return (
                    <Col xs={24} md={12} lg={8} key={proj._id}>
                      <div
                        className="saas-card saas-card-interactive"
                        style={{
                          padding: 20,
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          height: '100%',
                          borderLeft: `4px solid ${proj.color || '#0284c7'}`,
                        }}
                      >
                        <div>
                          {/* Top Header Row */}
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                              {proj.projectType === 'client' ? (
                                <Tag color="orange" style={{ borderRadius: 10, margin: 0, fontSize: 11, fontWeight: 600 }}>
                                  <GlobalOutlined style={{ marginRight: 4 }} />
                                  {translate('projects.client')}
                                </Tag>
                              ) : (
                                <Tag color="blue" style={{ borderRadius: 10, margin: 0, fontSize: 11, fontWeight: 600 }}>
                                  <TeamOutlined style={{ marginRight: 4 }} />
                                  {translate('projects.internal')}
                                </Tag>
                              )}
                              {proj.kind === 'team' && (
                                <Tag color="purple" style={{ borderRadius: 10, margin: 0, fontSize: 11, fontWeight: 600 }}>
                                  <SyncOutlined style={{ marginRight: 4 }} />
                                  {translate('projects.operations')}
                                </Tag>
                              )}
                              {proj.department && (
                                <Tag
                                  style={{
                                    borderRadius: 10,
                                    margin: 0,
                                    fontSize: 11,
                                    border: 'none',
                                    backgroundColor: `${proj.department.color || '#0284c7'}20`,
                                    color: proj.department.color || '#0284c7',
                                    fontWeight: 600,
                                  }}
                                >
                                  <ApartmentOutlined style={{ marginRight: 4 }} />
                                  {proj.department.name}
                                </Tag>
                              )}
                              {proj.code && (
                                <span
                                  style={{
                                    fontSize: 11,
                                    fontWeight: 700,
                                    padding: '2px 8px',
                                    borderRadius: 4,
                                    background: 'var(--surface-sunken)',
                                    color: '#0284c7',
                                    border: '1px solid var(--border-subtle)',
                                  }}
                                >
                                  {proj.code}
                                </span>
                              )}
                              <Tag color={statusOpt?.color || 'default'} style={{ borderRadius: 10, margin: 0, fontSize: 11 }}>
                                {projectStatusLabel(proj.status)}
                              </Tag>
                            </div>
                            <Tag color={priorityOpt?.color || 'default'} style={{ borderRadius: 10, margin: 0, fontSize: 11 }}>
                              {priorityLabel(proj.priority)}
                            </Tag>
                          </div>

                          {/* Title & Description */}
                          <div
                            onClick={() => navigate(`/projects/${proj._id}`)}
                            style={{ cursor: 'pointer' }}
                          >
                            <Title level={5} style={{ margin: '0 0 6px 0', fontWeight: 700, color: isDark ? '#f8fafc' : '#0f172a' }}>
                              {proj.name}
                            </Title>
                            <Paragraph
                              type="secondary"
                              ellipsis={{ rows: 2 }}
                              style={{ fontSize: 12, minHeight: 36, marginBottom: 12 }}
                            >
                              {proj.description || t('projects.noDescription') || translate('projects.noProjectDescription')}
                            </Paragraph>
                          </div>

                          {/* PM & Members Row */}
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              padding: '8px 10px',
                              borderRadius: 8,
                              background: isDark ? 'rgba(255,255,255,0.03)' : '#f8fafc',
                              marginBottom: 14,
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <CrownOutlined style={{ color: '#f59e0b', fontSize: 13 }} />
                              <Text type="secondary" style={{ fontSize: 11, fontWeight: 600 }}>PM:</Text>
                              <Avatar size={20} src={proj.manager?.avatar} icon={<UserOutlined />} style={{ backgroundColor: '#0284c7' }} />
                              <Text strong style={{ fontSize: 12 }}>
                                {proj.manager?.name || translate('tasks.unassigned2')}
                              </Text>
                            </div>

                            {proj.members?.length > 0 && (
                              <Avatar.Group max={{ count: 3 }} size={20}>
                                {proj.members.map((m, idx) => (
                                  <Tooltip title={m.user?.name || m.user?.email || translate('enums.role.member')} key={m.user?._id || idx}>
                                    <Avatar src={m.user?.avatar} icon={<UserOutlined />} style={{ backgroundColor: '#0284c7' }} />
                                  </Tooltip>
                                ))}
                              </Avatar.Group>
                            )}
                          </div>

                          {/* Progress Bar */}
                          <div style={{ marginBottom: 16 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: 12 }}>
                              <span style={{ color: isDark ? '#94a3b8' : '#64748b' }}>{t('gantt.progress') || 'Tiến độ'}</span>
                              <span style={{ fontWeight: 700, color: progressVal === 100 ? '#10b981' : '#0284c7' }}>
                                {progressVal}%
                              </span>
                            </div>
                            <Progress
                              percent={progressVal}
                              strokeColor={progressVal === 100 ? '#10b981' : (proj.color || '#0284c7')}
                              railColor={isDark ? 'rgba(255,255,255,0.06)' : '#f1f5f9'}
                              showInfo={false}
                              size="small"
                            />
                          </div>

                          {/* Meta Information Chips */}
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 16 }}>
                            {proj.budget > 0 && (
                              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: isDark ? '#cbd5e1' : '#475569' }}>
                                <DollarOutlined style={{ color: '#10b981' }} />
                                <span>{translate('projects.budget2')} <strong>{formatCurrency(proj.budget)}</strong></span>
                              </div>
                            )}
                            {proj.kind === 'team' ? (
                              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: isDark ? '#94a3b8' : '#64748b' }}>
                                <SyncOutlined />
                                <span>
                                  {proj.startDate ? translate('projects.from', { value1: dayjs(proj.startDate).format('DD/MM/YYYY') }) : ''}{translate('projects.ongoing')}
                                </span>
                              </div>
                            ) : (proj.startDate || proj.endDate) && (
                              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: isDark ? '#94a3b8' : '#64748b' }}>
                                <CalendarOutlined />
                                <span>
                                  {proj.startDate ? dayjs(proj.startDate).format('DD/MM/YYYY') : '—'}
                                  {' → '}
                                  {proj.endDate ? dayjs(proj.endDate).format('DD/MM/YYYY') : '—'}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Card Footer Actions */}
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            paddingTop: 12,
                            borderTop: isDark ? '1px solid rgba(255, 255, 255, 0.06)' : '1px solid #f1f5f9',
                          }}
                        >
                          <Button
                            type="link"
                            size="small"
                            onClick={() => navigate(`/projects/${proj._id}`)}
                            style={{ padding: 0, fontWeight: 600, color: '#0284c7' }}
                          >
                            {t('common.viewDetails') || 'Chi tiết dự án'} →
                          </Button>

                          {renderProjectActions(proj)}
                        </div>
                      </div>
                    </Col>
                  );
                })}
              </Row>
            )
          ) : (
            <div className="saas-card" style={{ overflow: 'hidden' }}>
              <Table
                columns={columns}
                dataSource={projects}
                rowKey="_id"
                loading={loading}
                scroll={{ x: 1320 }}
                tableLayout="fixed"
                pagination={{
                  pageSize: 10,
                  showSizeChanger: true,
                  showTotal: (count) => t('projects.totalCount', { count }) || `Tổng số: ${count} dự án`,
                }}
              />
            </div>
          )}
        </>
      )}

      {/* TAB 2: PHÒNG BAN (DEPARTMENTS) */}
      {activeTab === 'departments' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Department Search bar */}
          <div className="saas-card" style={{ padding: '14px 18px' }}>
            <Row gutter={[12, 12]} align="middle" justify="space-between">
              <Col xs={24} sm={12} md={8}>
                <Input
                  prefix={<SearchOutlined style={{ color: '#64748b' }} />}
                  placeholder={translate('projects.searchDepartmentsByNameOrCode')}
                  value={deptSearch}
                  onChange={(e) => setDeptSearch(e.target.value)}
                  allowClear
                />
              </Col>
              <Col>
                <Space>
                  <Button icon={<ReloadOutlined />} onClick={loadDepartments} title={translate('common.reload')}>
                    {translate('common.reload')}
                  </Button>
                  {canManageDepartment && (
                    <Button
                      type="primary"
                      icon={<PlusOutlined />}
                      onClick={() => {
                        setEditingDepartment(null);
                        setDeptModalOpen(true);
                      }}
                      size="middle"
                    >
                      {translate('projects.createDepartment')}
                    </Button>
                  )}
                </Space>
              </Col>
            </Row>
          </div>

          {/* Department List Table */}
          <div className="saas-card" style={{ overflow: 'hidden' }}>
            <Table
              columns={deptColumns}
              dataSource={filteredDepartments}
              rowKey="_id"
              loading={loadingDepts}
              pagination={{
                pageSize: 10,
                hideOnSinglePage: true,
                showTotal: (total) => translate('projects.departments', { value1: total }),
              }}
            />
          </div>
        </div>
      )}

      {/* Project Form Modal (Create / Full Edit) - Chuẩn Base Wework */}
      <Modal
        title={
          <Space>
            <ProjectOutlined style={{ color: '#0284c7' }} />
            <span style={{ fontWeight: 700 }}>
              {editingProject ? translate('projects.editProject2') : translate('projects.createProject2')}
            </span>
          </Space>
        }
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        width={720}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onFinish={handleFormSubmit} style={{ marginTop: 16 }}>
          {/* 1. Tên dự án */}
          <Form.Item
            name="name"
            label={<span style={{ fontWeight: 600 }}>{t('projects.form.name') || 'Tên dự án'}</span>}
            rules={[{ required: true, message: t('projects.form.nameRequired') || 'Vui lòng nhập tên dự án' }]}
            extra={translate('projects.useAClearNameBasedOnThe')}
          >
            <Input placeholder={translate('projects.exampleQ4MarketingCampaignErpRollout')} size="large" />
          </Form.Item>

          <Row gutter={16}>
            {/* 2. Phòng ban */}
            <Col xs={24} md={12}>
              <Form.Item
                name="department"
                label={
                  <Space>
                    <ApartmentOutlined style={{ color: '#0284c7' }} />
                    <span style={{ fontWeight: 600 }}>{translate('resources.dept.tab')}</span>
                  </Space>
                }
                extra={translate('projects.departmentResponsibleForTheProject')}
              >
                <Select
                  allowClear
                  placeholder={translate('projects.selectDepartment2')}
                  options={[
                    { value: null, label: translate('projects.ungrouped') },
                    ...departments.map((d) => ({
                      value: d._id,
                      label: (
                        <Space>
                          <span
                            style={{
                              display: 'inline-block',
                              width: 8,
                              height: 8,
                              borderRadius: '50%',
                              backgroundColor: d.color || '#0284c7',
                            }}
                          />
                          <span>{d.name} {d.code ? `(${d.code})` : ''}</span>
                        </Space>
                      ),
                    })),
                  ]}
                />
              </Form.Item>
            </Col>

            {/* 3. Quản trị dự án (PM) */}
            <Col xs={24} md={12}>
              <Form.Item
                name="manager"
                label={
                  <Space>
                    <CrownOutlined style={{ color: '#f59e0b' }} />
                    <span style={{ fontWeight: 600 }}>{translate('projects.projectManager2')}</span>
                  </Space>
                }
                rules={[{ required: true, message: translate('projects.selectAProjectManager') }]}
                extra={translate('projects.theManagerCanConfigureTheProjectAssign')}
              >
                <Select
                  showSearch
                  placeholder={translate('projects.chooseAManagerUsername')}
                  filterOption={(input, option) =>
                    (option?.searchKey || '').toLowerCase().includes(input.toLowerCase())
                  }
                  options={companyUsers.map((u) => ({
                    value: u._id,
                    searchKey: `${u.name} ${u.email} ${u.jobTitle || ''}`,
                    label: (
                      <Space>
                        <Avatar size={18} src={u.avatar} icon={<UserOutlined />} style={{ backgroundColor: '#0284c7' }} />
                        <span style={{ fontWeight: 600 }}>{u.name || u.email}</span>
                        <span style={{ fontSize: 11, color: '#94a3b8' }}>
                          ({u.jobTitle || u.department || u.role})
                        </span>
                      </Space>
                    ),
                  }))}
                />
              </Form.Item>
            </Col>
          </Row>

          {/* 4. Thành viên thực hiện dự án */}
          <Form.Item
            name="members"
            label={
              <Space>
                <TeamOutlined style={{ color: '#0284c7' }} />
                <span style={{ fontWeight: 600 }}>{translate('projects.projectTeam')}</span>
              </Space>
            }
            extra={translate('projects.addMembersNowOrLater')}
          >
            <Select
              mode="multiple"
              showSearch
              placeholder={translate('projects.addMembersUsername')}
              filterOption={(input, option) =>
                (option?.searchKey || '').toLowerCase().includes(input.toLowerCase())
              }
              options={companyUsers.map((u) => ({
                value: u._id,
                searchKey: `${u.name} ${u.email} ${u.jobTitle || ''}`,
                label: (
                  <Space size={6}>
                    <Avatar size={18} src={u.avatar} icon={<UserOutlined />} style={{ backgroundColor: '#0284c7' }} />
                    <span>{u.name || u.email}</span>
                  </Space>
                ),
              }))}
            />
          </Form.Item>

          {/* 4b. Dự án có hạn hay phòng ban vận hành. Việc thường ngày (trực hệ
              thống, hỗ trợ khách, họp định kỳ) cần chỗ để nhập thì mới vào được
              tải của nhân sự — thiếu nó, tối ưu hóa tưởng mọi người rảnh hơn thực tế. */}
          <Form.Item
            name="kind"
            label={<span style={{ fontWeight: 600 }}>{translate('projects.type2')}</span>}
            extra={
              formKind === 'team'
                ? translate('projects.ongoingDepartmentsHandleDayToDayTasks')
                : translate('projects.projectsHaveAStartDateAndDeadline')
            }
          >
            <Radio.Group optionType="button" buttonStyle="solid">
              <Radio.Button value="project">
                <ProjectOutlined /> {translate('projects.fixedTermProject')}
              </Radio.Button>
              <Radio.Button value="team">
                <SyncOutlined /> {translate('projects.ongoingDepartment')}
              </Radio.Button>
            </Radio.Group>
          </Form.Item>

          {/* 5. Phân loại dự án */}
          <Form.Item
            name="projectType"
            label={<span style={{ fontWeight: 600 }}>{translate('projects.projectType')}</span>}
            rules={[{ required: true, message: translate('projects.selectAProjectType') }]}
            extra={translate('projects.internalProjectsAreForStaffOnlyClient')}
          >
            <Radio.Group style={{ width: '100%' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div
                  style={{
                    padding: '10px 14px',
                    borderRadius: 8,
                    border: '1px solid #e2e8f0',
                    background: isDark ? 'rgba(255,255,255,0.02)' : '#f8fafc',
                  }}
                >
                  <Radio value="internal">
                    <Space align="start">
                      <TeamOutlined style={{ color: '#3b82f6', fontSize: 16, marginTop: 2 }} />
                      <div>
                        <div style={{ fontWeight: 600 }}>{translate('projects.internalProject')}</div>
                        <div style={{ fontSize: 11, color: '#64748b' }}>
                          {translate('projects.companyStaffOnlyWithInternalAccessControls')}
                        </div>
                      </div>
                    </Space>
                  </Radio>
                </div>

                <div
                  style={{
                    padding: '10px 14px',
                    borderRadius: 8,
                    border: '1px solid #e2e8f0',
                    background: isDark ? 'rgba(255,255,255,0.02)' : '#f8fafc',
                  }}
                >
                  <Radio value="client">
                    <Space align="start">
                      <GlobalOutlined style={{ color: '#f97316', fontSize: 16, marginTop: 2 }} />
                      <div>
                        <div style={{ fontWeight: 600 }}>{translate('projects.clientProject')}</div>
                        <div style={{ fontSize: 11, color: '#64748b' }}>
                          {translate('projects.inviteGuestsToFollowTheProject')}
                        </div>
                      </div>
                    </Space>
                  </Radio>
                </div>
              </div>
            </Radio.Group>
          </Form.Item>

          {/* 6. Mẫu dự án (khi tạo mới) */}
          {!editingProject && (
            <Form.Item
              name="template"
              label={
                <Space>
                  <AppstoreAddOutlined style={{ color: '#10b981' }} />
                  <span style={{ fontWeight: 600 }}>{translate('projects.projectTemplate')}</span>
                </Space>
              }
              extra={translate('projects.createTaskGroupsFromAPredefinedWorkflow')}
            >
              <Select
                options={[
                  {
                    value: 'blank',
                    label: translate('projects.blankProjectWithCustomTaskGroups'),
                  },
                  {
                    value: 'agile_scrum',
                    label: translate('projects.agileScrumTemplate6Groups'),
                  },
                  {
                    value: 'marketing',
                    label: translate('projects.marketingCampaignBriefContentAdsReview'),
                  },
                  {
                    value: 'standard',
                    label: translate('projects.threePhasesPreparationDeliveryAcceptance'),
                  },
                ]}
              />
            </Form.Item>
          )}

          {/* 6b. Quản lý Nhóm công việc (khi chỉnh sửa dự án) */}
          {editingProject && (
            <div
              style={{
                background: isDark ? 'rgba(59, 130, 246, 0.08)' : '#eff6ff',
                border: '1px solid var(--border-subtle)',
                borderRadius: 8,
                padding: '12px 14px',
                marginBottom: 16,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <AppstoreOutlined style={{ color: '#3b82f6', fontSize: 20 }} />
                <div>
                  <span style={{ fontWeight: 600, fontSize: 13, display: 'block', color: 'var(--text-primary)' }}>
                    {translate('projects.taskGroups2')}
                  </span>
                  <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                    {translate('projects.createRenameRecolorOrDeleteTaskGroups')}
                  </span>
                </div>
              </div>
              <Button
                type="primary"
                ghost
                size="small"
                icon={<EditOutlined />}
                onClick={() => {
                  setGroupProjectTarget(editingProject);
                  setTaskGroupModalOpen(true);
                }}
              >
                {translate('projects.manageGroups')}
              </Button>
            </div>
          )}

          {/* Thời gian thực hiện: server bắt buộc có startDate/endDate
              (server/src/routes/project.routes.js), nên ô này phải nằm ngoài
              panel "Cài đặt nâng cao". Để trong đó thì người dùng điền hết các
              trường thấy được rồi bấm Tạo sẽ nhận 400, mà ô còn thiếu thì đang
              bị gấp lại nên không nhìn thấy để mà sửa. Phòng ban vận hành thì
              không có hạn, chỉ có ngày bắt đầu và không bắt buộc. */}
          {formKind === 'team' ? (
            <Form.Item
              name="teamStartDate"
              label={<span style={{ fontWeight: 600 }}>{translate('projects.activeFrom')}</span>}
              extra={translate('projects.optionalOngoingDepartmentsHaveNoEndDate')}
            >
              <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
            </Form.Item>
          ) : (
            <Form.Item
              name="dateRange"
              label={<span style={{ fontWeight: 600 }}>{t('projects.form.dateRange') || 'Thời gian thực hiện'}</span>}
              rules={[{ required: true, message: t('projects.form.dateRangeRequired') || 'Vui lòng chọn thời gian thực hiện' }]}
              extra={translate('projects.projectStartDateAndExpectedDeadline')}
            >
              <DatePicker.RangePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
            </Form.Item>
          )}

          {/* 7. Cài đặt nâng cao (Collapse Panel) */}
          <Collapse
            ghost
            style={{ marginTop: 8, marginBottom: 16, background: isDark ? 'rgba(255,255,255,0.03)' : '#f8fafc', borderRadius: 8 }}
            items={[
              {
                key: 'advanced',
                label: (
                  <Space>
                    <SettingOutlined style={{ color: '#0284c7' }} />
                    <span style={{ fontWeight: 600, color: '#0284c7' }}>
                      {translate('projects.advancedSettingsCodeColorDatesBudgetAnd')}
                    </span>
                  </Space>
                ),
                children: (
                  <div style={{ paddingTop: 8 }}>
                    <Row gutter={16}>
                      <Col span={12}>
                        <Form.Item name="code" label={t('projects.form.code') || 'Mã dự án'}>
                          <Input placeholder={translate('projects.examplePj2026')} />
                        </Form.Item>
                      </Col>
                      <Col span={12}>
                        <Form.Item name="color" label={translate('projects.projectColors')}>
                          <Select
                            options={BASE_PROJECT_COLORS.map((c) => ({
                              value: c.value,
                              label: (
                                <Space>
                                  <span
                                    style={{
                                      display: 'inline-block',
                                      width: 12,
                                      height: 12,
                                      borderRadius: '50%',
                                      backgroundColor: c.value,
                                    }}
                                  />
                                  <span>{c.label}</span>
                                </Space>
                              ),
                            }))}
                          />
                        </Form.Item>
                      </Col>
                    </Row>

                    <Row gutter={16}>
                      <Col span={12}>
                        <Form.Item name="status" label={t('common.status') || 'Trạng thái'} rules={[{ required: true }]}>
                          <Select options={projectStatusOptions()} />
                        </Form.Item>
                      </Col>
                      <Col span={12}>
                        <Form.Item name="priority" label={t('common.priority') || 'Độ ưu tiên'} rules={[{ required: true }]}>
                          <Select options={priorityOptions()} />
                        </Form.Item>
                      </Col>
                    </Row>

                    <Form.Item name="budget" label={t('projects.form.budget') || 'Ngân sách (VNĐ)'}>
                      <InputNumber
                        style={{ width: '100%' }}
                        formatter={(val) => `${val}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                        parser={(val) => val.replace(/\$\s?|(,*)/g, '')}
                        min={0}
                      />
                    </Form.Item>

                    <Form.Item name="description" label={t('projects.form.description') || 'Mô tả dự án'}>
                      <TextArea rows={3} placeholder={translate('projects.describeTheGoalsScopeAndRequirements')} />
                    </Form.Item>

                    <Form.Item name="tags" label={t('projects.form.tags') || 'Tags (phân cách bằng dấu phẩy)'}>
                      <Input placeholder="AI, Fintech, Logistics, High-Priority" />
                    </Form.Item>
                  </div>
                ),
              },
            ]}
          />

          <div style={{ textAlign: 'right', marginTop: 20 }}>
            <Space>
              <Button onClick={() => setModalOpen(false)}>{t('common.cancel') || 'Hủy'}</Button>
              <Button
                type="primary"
                htmlType="submit"
                loading={submitting}
                style={{
                  background: 'var(--brand-primary)',
                  boxShadow: '0 2px 8px rgba(99, 102, 241, 0.35)',
                  fontWeight: 600,
                  padding: '0 24px',
                }}
              >
                {editingProject ? (t('common.saveChanges') || 'Lưu thay đổi') : (t('projects.create') || 'Tạo dự án')}
              </Button>
            </Space>
          </div>
        </Form>
      </Modal>

      {/* CSV Import Modal */}
      <Modal
        title={t('projects.csvTitle') || 'Nhập dữ liệu dự án từ CSV'}
        open={csvModalOpen}
        onCancel={() => setCsvModalOpen(false)}
        onOk={handleImportCSV}
        confirmLoading={submitting}
        okText={t('projects.csvStart') || 'Bắt đầu nhập'}
        cancelText={t('common.cancel') || 'Hủy'}
        width={600}
      >
        <Paragraph type="secondary" style={{ fontSize: 13, marginBottom: 12 }}>
          {t('projects.csvFormat') || 'Định dạng các cột:'} <code>name, code, description, status, priority, budget, startDate, endDate</code>
        </Paragraph>
        <TextArea
          rows={8}
          value={csvContent}
          onChange={(e) => setCsvContent(e.target.value)}
          placeholder={translate('projects.csvExample')}
          style={{ fontFamily: 'monospace', fontSize: 12 }}
        />
      </Modal>

      {/* Department Modal (Create / Edit) */}
      <DepartmentModal
        open={deptModalOpen}
        department={editingDepartment}
        onCancel={() => setDeptModalOpen(false)}
        onSuccess={async () => {
          setDeptModalOpen(false);
          await loadDepartments();
          await loadProjects();
        }}
      />

      {/* Quick Edit Project Modal (Base Wework) */}
      <QuickEditProjectModal
        open={quickEditOpen}
        project={selectedQuickProject}
        onCancel={() => setQuickEditOpen(false)}
        onSuccess={async () => {
          setQuickEditOpen(false);
          await loadProjects();
          await loadDepartments();
        }}
      />

      {/* Modal Quản lý Nhóm công việc */}
      <ProjectDuplicateModal
        mode={duplicateTarget.mode}
        source={duplicateTarget.source}
        onClose={() => setDuplicateTarget({ mode: null, source: null })}
        onDone={(project) => {
          setDuplicateTarget({ mode: null, source: null });
          // Mẫu mới thì sang danh sách mẫu; dự án mới thì về danh sách đang chạy.
          const next = project?.isTemplate ? 'templates' : 'active';
          if (next !== lifecycle) setLifecycle(next);
          else loadProjects();
        }}
      />
      <TaskGroupManagerModal
        open={taskGroupModalOpen}
        onClose={() => {
          setTaskGroupModalOpen(false);
          setGroupProjectTarget(null);
        }}
        projectId={groupProjectTarget?._id || editingProject?._id}
        projectName={groupProjectTarget?.name || editingProject?.name}
      />
    </div>
  );
}
