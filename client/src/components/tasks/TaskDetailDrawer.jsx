import i18n, { t as translate } from 'i18next';
/**
 * ============================================================================
 * BASE WEWORK — Task Detail Drawer
 * Drawer chi tiết công việc kiểu Base Wework với các tab:
 * - Thông tin chung
 * - Checklist
 * - Bình luận
 * - Công việc con (Subtasks)
 * ============================================================================
 */

import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Drawer, Tag, Space, Avatar, Button, Input, Checkbox, Progress,
  Typography, Tooltip, Popconfirm, Divider, Select, message, Badge, Empty,
  Skeleton, InputNumber, DatePicker, Modal, Card, List, Alert,
} from 'antd';
import {
  CheckCircleOutlined, ClockCircleOutlined, UserOutlined, MessageOutlined,
  CheckSquareOutlined, PlusOutlined, DeleteOutlined, EditOutlined,
  SendOutlined, UnorderedListOutlined,
  TeamOutlined, CalendarOutlined, FlagOutlined, ApartmentOutlined,
  CloseOutlined, EyeOutlined, CopyOutlined, HistoryOutlined, FileDoneOutlined,
  LinkOutlined, LeftOutlined, RightOutlined, PaperClipOutlined, ArrowUpOutlined,
} from '@ant-design/icons';
import { useTheme } from '../../context/ThemeContext';
import taskService from '../../services/taskService';
import SubtaskFormModal from './SubtaskFormModal';
import TaskResultModal from './TaskResultModal';
import DuplicateTaskModal from './DuplicateTaskModal';
import TaskWorkflowActions from './TaskWorkflowActions';
import TaskAttachments from './TaskAttachments';
import { sortedFields, formatCustomValue } from '../../utils/customFields';
import { getTaskPermissions } from '../../utils/taskPermissions';
import { canCreateTaskIn } from '../../utils/projectAccess';
import {
  isDateOutsideParent,
  parentDateBoundsHint,
  validateSubtaskDeadline,
} from '../../utils/taskDates';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/vi';

dayjs.extend(relativeTime);
const { Text, Paragraph } = Typography;
const { TextArea } = Input;

const STATUS_MAP = {
  todo: { get label() { return translate('enums.taskStatus.todo'); }, color: '#64748b', bg: '#f1f5f9' },
  in_progress: { get label() { return translate('enums.taskStatus.in_progress'); }, color: '#3b82f6', bg: '#eff6ff' },
  review: { get label() { return translate('enums.taskStatus.review'); }, color: '#f59e0b', bg: '#fffbeb' },
  done: { get label() { return translate('enums.projectStatus.completed'); }, color: '#10b981', bg: '#ecfdf5' },
  blocked: { get label() { return translate('enums.taskStatus.blocked'); }, color: '#ef4444', bg: '#fef2f2' },
  failed: { get label() { return translate('enums.taskStatus.failed'); }, color: '#e11d48', bg: '#fff1f2' },
};

const PRIORITY_MAP = {
  low: { get label() { return translate('enums.priority.low'); }, color: '#64748b', icon: '○' },
  medium: { get label() { return translate('enums.priority.medium'); }, color: '#3b82f6', icon: '◐' },
  high: { get label() { return translate('enums.priority.high'); }, color: '#f59e0b', icon: '●' },
  critical: { get label() { return translate('enums.priority.critical'); }, color: '#ef4444', icon: '▲' },
};

/**
 * Thanh Tab Bar tuỳ chỉnh có 2 nút mũi tên Trái & Phải cuộn mượt mà.
 * Loại bỏ hoàn toàn menu "..." mặc định của Antd bị lỗi hiển thị lặp tab.
 */
function TaskDetailTabBar({ activeKey, onChange, items }) {
  const scrollRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const hasOverflow = el.scrollWidth > el.clientWidth;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(hasOverflow && el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    checkScroll();
    const handleResize = () => checkScroll();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [items, checkScroll]);

  const handleScroll = (direction) => {
    const el = scrollRef.current;
    if (!el) return;
    const distance = 160;
    el.scrollBy({
      left: direction === 'left' ? -distance : distance,
      behavior: 'smooth',
    });
    setTimeout(checkScroll, 320);
  };

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const activeItem = el.querySelector(`[data-tab-key="${activeKey}"]`);
    if (activeItem) {
      activeItem.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
    }
    setTimeout(checkScroll, 320);
  }, [activeKey, checkScroll]);

  /** Điều hướng bằng mũi tên / Home / End theo chuẩn tablist. */
  const handleKeyDown = (event, index) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    let next;
    if (step) next = (index + step + items.length) % items.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = items.length - 1;
    else return;

    event.preventDefault();
    const target = items[next];
    onChange(target.key);
    // Phải dời cả focus, không chỉ đổi tab: tabIndex của mục cũ vừa thành -1 nên
    // focus còn nằm đó sẽ rơi ra khỏi dải và mũi tên tiếp theo không còn tác dụng.
    scrollRef.current?.querySelector(`[data-tab-key="${target.key}"]`)?.focus();
  };

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 4,
        borderBottom: '1px solid var(--border-subtle)',
        marginBottom: 16,
        paddingBottom: 2,
        position: 'relative',
      }}
    >
      {/* Nút mũi tên lùi (Trái) */}
      <Button
        type="text"
        size="small"
        icon={<LeftOutlined />}
        disabled={!canScrollLeft}
        onClick={() => handleScroll('left')}
        title={translate('tasks.previousSections')}
        style={{
          width: 28,
          height: 28,
          padding: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          color: canScrollLeft ? 'var(--text-primary)' : 'var(--text-muted)',
          opacity: canScrollLeft ? 1 : 0.25,
          cursor: canScrollLeft ? 'pointer' : 'not-allowed',
        }}
      />

      {/* Dải Tab cuộn ngang mượt mà */}
      <div
        ref={scrollRef}
        onScroll={checkScroll}
        className="no-scrollbar"
        role="tablist"
        aria-label={translate('tasks.taskSections')}
        aria-orientation="horizontal"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 4,
          overflowX: 'auto',
          scrollBehavior: 'smooth',
          flex: 1,
          padding: '2px 0',
        }}
      >
        {items.map((item, index) => {
          const isActive = item.key === activeKey;
          return (
            <button
              key={item.key}
              type="button"
              role="tab"
              id={`task-tab-${item.key}`}
              aria-selected={isActive}
              aria-controls={`task-tabpanel-${item.key}`}
              // Chuẩn tablist: cả dải chỉ có một điểm dừng Tab, di chuyển giữa các
              // mục bằng mũi tên. Để tabIndex=0 hết thì người dùng bàn phím phải
              // bấm Tab qua từng mục mới tới được nội dung.
              tabIndex={isActive ? 0 : -1}
              data-tab-key={item.key}
              onClick={() => onChange(item.key)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              style={{
                // Gỡ mặc định của <button>; `background`, `color` và `borderBottom`
                // được đặt lại phía dưới nên vẫn giữ nguyên hình thức cũ của tab.
                border: 'none',
                font: 'inherit',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 12px',
                borderRadius: 6,
                fontSize: 13,
                fontWeight: isActive ? 600 : 500,
                color: isActive ? 'var(--brand-primary, #2563eb)' : 'var(--text-secondary)',
                background: isActive ? 'var(--surface-active, rgba(37, 99, 235, 0.08))' : 'transparent',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'background-color 150ms var(--ease-out), border-color 150ms var(--ease-out)',
                borderBottom: isActive ? '2px solid var(--brand-primary, #2563eb)' : '2px solid transparent',
                userSelect: 'none',
              }}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Nút mũi tên tiến (Phải) */}
      <Button
        type="text"
        size="small"
        icon={<RightOutlined />}
        disabled={!canScrollRight}
        onClick={() => handleScroll('right')}
        title={translate('tasks.nextSections')}
        style={{
          width: 28,
          height: 28,
          padding: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          color: canScrollRight ? 'var(--text-primary)' : 'var(--text-muted)',
          opacity: canScrollRight ? 1 : 0.25,
          cursor: canScrollRight ? 'pointer' : 'not-allowed',
        }}
      />
    </div>
  );
}

export default function TaskDetailDrawer({
  open,
  taskId,
  onClose,
  currentUser,
  onTaskUpdated,
  companyUsers = [],
  knownSkillOptions = [],
  onOpenEdit,
}) {
  const { isDark } = useTheme();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('info');

  // Base Wework: Kiểm tra phân quyền thao tác người dùng trên công việc
  const perms = useMemo(() => {
    return getTaskPermissions(task, task?.project, currentUser);
  }, [task, currentUser]);

  // Checklist
  const [newChecklistTitle, setNewChecklistTitle] = useState('');

  // Comments
  const [commentText, setCommentText] = useState('');
  const [commentLoading, setCommentLoading] = useState(false);

  // Subtasks (Full Modal just like parent task)
  const [subtasks, setSubtasks] = useState([]);
  const [subtaskModalOpen, setSubtaskModalOpen] = useState(false);
  const [editingSubtask, setEditingSubtask] = useState(null);
  const [subtaskSubmitting, setSubtaskSubmitting] = useState(false);

  // Followers
  const [followerSelectVisible, setFollowerSelectVisible] = useState(false);

  // Base Wework: Báo cáo kết quả & Gia hạn deadline & Nhân bản
  const [resultModalOpen, setResultModalOpen] = useState(false);
  const [deadlineModalOpen, setDeadlineModalOpen] = useState(false);
  const [duplicateModalOpen, setDuplicateModalOpen] = useState(false);
  const [newDeadlineDate, setNewDeadlineDate] = useState(null);
  const [deadlineReason, setDeadlineReason] = useState('');
  const [updatingDeadline, setUpdatingDeadline] = useState(false);

  // Chuyển công việc con thành công việc cha độc lập (Base Wework Bài 85)
  const handlePromoteSubtask = async (subtaskId) => {
    try {
      await taskService.promoteSubtask(subtaskId);
      message.success(translate('tasks.convertedToAStandaloneTask'));
      await loadTask();
      await loadSubtasks();
      if (onTaskUpdated) onTaskUpdated();
    } catch (err) {
      message.error(err.response?.data?.message || translate('tasks.unableToConvertToAStandaloneTask'));
    }
  };

  // Cập nhật gia hạn deadline
  const handleUpdateDeadline = async () => {
    if (!task || !newDeadlineDate) {
      message.warning(translate('tasks.selectANewDeadline'));
      return;
    }
    const parentBoundsError = validateSubtaskDeadline(task.parentTask, newDeadlineDate, task.startDate);
    if (parentBoundsError) {
      message.error(parentBoundsError);
      return;
    }
    setUpdatingDeadline(true);
    try {
      await taskService.updateDeadline(task._id, {
        newEndDate: newDeadlineDate.toISOString(),
        reason: deadlineReason || translate('tasks.extensionRequestedToMeetTheSchedule'),
      });
      message.success(translate('tasks.deadlineExtended'));
      setDeadlineModalOpen(false);
      setNewDeadlineDate(null);
      setDeadlineReason('');
      loadTask();
      if (onTaskUpdated) onTaskUpdated();
    } catch (err) {
      message.error(err.response?.data?.message || translate('tasks.unableToExtendDeadline'));
    } finally {
      setUpdatingDeadline(false);
    }
  };

  useEffect(() => {
    if (open && taskId) {
      loadTask();
      loadSubtasks();
    }
    // eslint-disable-next-line
  }, [open, taskId]);

  const loadTask = async () => {
    setLoading(true);
    try {
      const res = await taskService.getById(taskId);
      setTask(res.data?.data?.task || res.data?.task || res.data?.data || null);
    } catch (err) {
      console.error(err);
      message.error(translate('tasks.unableToLoadTaskDetails'));
    } finally {
      setLoading(false);
    }
  };

  const loadSubtasks = async () => {
    try {
      const res = await taskService.getSubtasks(taskId);
      setSubtasks(res.data?.data?.subtasks || []);
    } catch {
      /* ignore */
    }
  };

  // === CHECKLIST HANDLERS ===
  const handleAddChecklist = async () => {
    if (!newChecklistTitle.trim()) return;
    try {
      await taskService.addChecklistItem(taskId, newChecklistTitle.trim());
      setNewChecklistTitle('');
      await loadTask();
      if (onTaskUpdated) onTaskUpdated();
    } catch {
      message.error(translate('tasks.unableToAddChecklistItem'));
    }
  };

  const handleToggleChecklist = async (itemId) => {
    try {
      await taskService.toggleChecklistItem(taskId, itemId);
      await loadTask();
      if (onTaskUpdated) onTaskUpdated();
    } catch {
      message.error(translate('tasks.unableToUpdateChecklist'));
    }
  };

  const handleRemoveChecklist = async (itemId) => {
    try {
      await taskService.removeChecklistItem(taskId, itemId);
      await loadTask();
      if (onTaskUpdated) onTaskUpdated();
    } catch {
      message.error(translate('tasks.unableToDeleteChecklistItem'));
    }
  };

  // === COMMENT HANDLERS ===
  const handleAddComment = async () => {
    if (!commentText.trim()) return;
    setCommentLoading(true);
    try {
      await taskService.addComment(taskId, commentText.trim());
      setCommentText('');
      await loadTask();
      if (onTaskUpdated) onTaskUpdated();
    } catch {
      message.error(translate('tasks.unableToAddComment'));
    } finally {
      setCommentLoading(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await taskService.deleteComment(taskId, commentId);
      await loadTask();
      if (onTaskUpdated) onTaskUpdated();
    } catch {
      message.error(translate('tasks.unableToDeleteComment'));
    }
  };

  // === SUBTASKS HANDLERS (Full modal like parent task) ===
  const handleOpenCreateSubtask = () => {
    setEditingSubtask(null);
    setSubtaskModalOpen(true);
  };

  const handleOpenEditSubtask = (sub) => {
    setEditingSubtask(sub);
    setSubtaskModalOpen(true);
  };

  const handleSubtaskModalSubmit = async (payload, editing) => {
    setSubtaskSubmitting(true);
    try {
      if (editing) {
        await taskService.update(editing._id, payload);
        message.success(translate('tasks.subtaskUpdated'));
      } else {
        await taskService.createSubtask(taskId, payload);
        message.success(translate('tasks.subtaskCreated'));
      }
      setSubtaskModalOpen(false);
      await Promise.all([loadSubtasks(), loadTask()]);
      if (onTaskUpdated) onTaskUpdated();
    } catch (err) {
      console.error(err);
      message.error(err.response?.data?.message || translate('tasks.unableToSaveSubtask'));
    } finally {
      setSubtaskSubmitting(false);
    }
  };

  const handleToggleSubtask = async (subId, currentStatus) => {
    const nextStatus = currentStatus === 'done' ? 'todo' : 'done';
    try {
      await taskService.updateStatus(subId, nextStatus);
      await loadSubtasks();
      if (onTaskUpdated) onTaskUpdated();
    } catch {
      message.error(translate('tasks.unableToUpdateSubtaskStatus'));
    }
  };

  const handleDeleteSubtask = async (subId) => {
    try {
      await taskService.remove(subId);
      await loadSubtasks();
      message.success(translate('tasks.subtaskDeleted'));
      if (onTaskUpdated) onTaskUpdated();
    } catch {
      message.error(translate('tasks.unableToDeleteSubtask'));
    }
  };

  // === FOLLOWER HANDLERS ===
  const handleAddFollower = async (userId) => {
    try {
      await taskService.addFollower(taskId, userId);
      setFollowerSelectVisible(false);
      await loadTask();
      message.success(translate('tasks.followerAdded'));
      if (onTaskUpdated) onTaskUpdated();
    } catch (err) {
      message.error(err.response?.data?.message || translate('tasks.unableToAddFollower'));
    }
  };

  const handleRemoveFollower = async (userId) => {
    try {
      await taskService.removeFollower(taskId, userId);
      await loadTask();
      message.success(translate('tasks.followerRemoved'));
      if (onTaskUpdated) onTaskUpdated();
    } catch (err) {
      // Server phân biệt được "gỡ xong" với "người này vốn không theo dõi" (404);
      // nuốt câu của server thì người dùng không biết mình vừa gỡ nhầm ai.
      message.error(err.response?.data?.message || translate('tasks.unableToRemoveFollower'));
    }
  };

  // === COMPUTED ===
  const checklistProgress = useMemo(() => {
    if (!task?.checklist?.length) return { total: 0, completed: 0, percent: 0 };
    const total = task.checklist.length;
    const completed = task.checklist.filter((c) => c.isCompleted).length;
    return { total, completed, percent: Math.round((completed / total) * 100) };
  }, [task?.checklist]);

  const statusInfo = STATUS_MAP[task?.status] || STATUS_MAP.todo;
  const priorityInfo = PRIORITY_MAP[task?.priority] || PRIORITY_MAP.medium;

  // Theme colors
  const cardBg = isDark ? 'rgba(30, 41, 59, 0.6)' : '#ffffff';
  const borderColor = isDark ? '#334155' : '#e2e8f0';
  const subtleBg = isDark ? 'rgba(15, 23, 42, 0.4)' : '#f8fafc';

  // === TAB 1: THÔNG TIN (JSX Element) ===
  const infoTabContent = !task ? null : (
    <div style={{ padding: '4px 0' }}>
      {/* Status & Priority */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        <Tag
          style={{
            background: statusInfo.bg, color: statusInfo.color,
            border: `1px solid ${statusInfo.color}30`, fontWeight: 600,
            borderRadius: 8, padding: '4px 12px', fontSize: 13,
          }}
        >
          {statusInfo.label}
        </Tag>
        <Tag
          style={{
            color: priorityInfo.color, fontWeight: 600,
            borderRadius: 8, padding: '4px 10px', fontSize: 13,
            border: `1px solid ${priorityInfo.color}30`,
          }}
        >
          <FlagOutlined /> {priorityInfo.label}
        </Tag>
        {(task.progress || 0) > 0 && (
          <Tag color="processing" style={{ borderRadius: 8, fontWeight: 600 }}>
            {task.progress}{translate('tasks.complete')}
          </Tag>
        )}
      </div>

      {/* Mô tả */}
      <div style={{
        background: subtleBg, borderRadius: 10, padding: '14px 16px',
        border: `1px solid ${borderColor}`, marginBottom: 16,
      }}>
        <Text type="secondary" style={{ fontSize: 11, textTransform: 'uppercase', fontWeight: 700, letterSpacing: 0.5 }}>
          {translate('common.description')}
        </Text>
        <Paragraph style={{ marginTop: 6, marginBottom: 0, fontSize: 13.5, lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
          {task.description || translate('tasks.noDescription')}
        </Paragraph>
      </div>

      {/* Trường tùy chỉnh của dự án */}
      {sortedFields(task.project).length > 0 && (
        <div
          data-testid="task-custom-values"
          style={{
            background: subtleBg, borderRadius: 10, padding: '12px 16px',
            border: `1px solid ${borderColor}`, marginBottom: 16,
            display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 10,
          }}
        >
          {sortedFields(task.project).map((field) => (
            <div key={field.key}>
              <Text type="secondary" style={{ fontSize: 11, display: 'block' }}>{field.name}</Text>
              <Text style={{ fontSize: 13 }}>
                {formatCustomValue(field, task.customValues?.[field.key]) || '—'}
              </Text>
            </div>
          ))}
        </div>
      )}

      {/* Grid thông tin */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
        <InfoCard icon={<UserOutlined />} label={translate('tasks.csv.assignee')} isDark={isDark}>
          {task.assignee ? (
            <Space size={6}>
              <Avatar size={22} src={task.assignee.avatar} icon={<UserOutlined />}
                style={{ backgroundColor: '#3b82f6' }}>{task.assignee.name?.[0]}</Avatar>
              <Text style={{ fontSize: 13 }}>{task.assignee.name}</Text>
            </Space>
          ) : <Text type="secondary" style={{ fontSize: 13 }}>{translate('tasks.unassigned2')}</Text>}
        </InfoCard>

        <InfoCard icon={<CalendarOutlined />} label={translate('tasks.deadline')} isDark={isDark}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
            <Text style={{ fontSize: 13 }}>
              {task.startDate ? dayjs(task.startDate).format('DD/MM/YYYY HH:mm') : '—'}
              {' → '}
              {task.endDate ? dayjs(task.endDate).format('DD/MM/YYYY HH:mm') : '—'}
            </Text>
            {perms.canEditDeadline && (
              <Button
                size="small"
                type="link"
                style={{ padding: 0, fontSize: 12, color: '#f59e0b', height: 'auto' }}
                onClick={() => {
                  setNewDeadlineDate(task.endDate ? dayjs(task.endDate) : null);
                  setDeadlineReason('');
                  setDeadlineModalOpen(true);
                }}
              >
                {translate('tasks.extend')}
              </Button>
            )}
          </div>
        </InfoCard>

        <InfoCard icon={<ClockCircleOutlined />} label={translate('tasks.totalTaskHours')} isDark={isDark}>
          <div><Text style={{ fontSize: 13 }}>{translate('tasks.estimated')} <strong>{task.estimatedHours || 0}h</strong> {translate('tasks.forTheWholeTask')}</Text></div>
          <div><Text style={{ fontSize: 13 }}>{translate('tasks.actualHoursLogged')} <strong>{task.actualHours || 0}h</strong></Text></div>
          <Text type="secondary" style={{ fontSize: 12 }}>{translate('tasks.estimatedHoursAreSpreadAcrossTheTask')}</Text>
        </InfoCard>

        <InfoCard icon={<ApartmentOutlined />} label={translate('tasks.csv.group')} isDark={isDark}>
          {task.taskGroup ? (
            <Tag color={task.taskGroup.color} style={{ borderRadius: 6 }}>{task.taskGroup.name}</Tag>
          ) : <Text type="secondary" style={{ fontSize: 13 }}>{translate('tasks.ungrouped')}</Text>}
        </InfoCard>
      </div>

      {/* Progress */}
      <div style={{
        background: subtleBg, borderRadius: 10, padding: '14px 16px',
        border: `1px solid ${borderColor}`,
      }}>
        <Text type="secondary" style={{ fontSize: 11, textTransform: 'uppercase', fontWeight: 700, letterSpacing: 0.5 }}>
          {translate('reports.taskProgress')}
        </Text>
        <Progress
          percent={task.progress || 0}
          strokeColor={{
            '0%': '#3b82f6',
            '100%': '#10b981',
          }}
          style={{ marginTop: 8 }}
          // antd v6: strokeWidth đổi thành size; -1 nghĩa là giữ nguyên chiều rộng
          size={[-1, 10]}
        />
      </div>
    </div>
  );

  // === TAB 2: CHECKLIST (JSX Element) ===
  const checklistTabContent = !task ? null : (
    <div style={{ padding: '4px 0' }}>
      {/* Progress bar */}
      {(task.checklist || []).length > 0 && (
        <div style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
            <Text style={{ fontSize: 13, fontWeight: 600 }}>
              <CheckSquareOutlined style={{ marginRight: 6 }} />
              {translate('tasks.progress2')} {checklistProgress.completed}/{checklistProgress.total}
            </Text>
            <Text type="secondary" style={{ fontSize: 12 }}>{checklistProgress.percent}%</Text>
          </div>
          <Progress
            percent={checklistProgress.percent}
            showInfo={false}
            strokeColor={checklistProgress.percent === 100 ? '#10b981' : '#3b82f6'}
            size={[-1, 6]}
          />
        </div>
      )}

      {/* Checklist items */}
      {(task.checklist || []).map((item) => (
        <div
          key={item._id}
          style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '10px 12px', borderRadius: 8,
            background: item.isCompleted ? (isDark ? 'rgba(16, 185, 129, 0.1)' : '#ecfdf5') : subtleBg,
            border: `1px solid ${item.isCompleted ? '#10b98130' : borderColor}`,
            marginBottom: 8,
            transition: 'background-color 160ms var(--ease-out), border-color 160ms var(--ease-out)',
          }}
        >
          <Checkbox
            checked={item.isCompleted}
            disabled={!perms.canManageChecklist}
            onChange={() => handleToggleChecklist(item._id)}
            style={{ transform: 'scale(1.1)' }}
          />
          <Text
            style={{
              flex: 1, fontSize: 13.5,
              textDecoration: item.isCompleted ? 'line-through' : 'none',
              opacity: item.isCompleted ? 0.6 : 1,
            }}
          >
            {item.title}
          </Text>
          {perms.canManageChecklist && (
            <Tooltip title={translate('common.delete')}>
              <Button
                type="text" size="small" danger
                icon={<DeleteOutlined style={{ fontSize: 12 }} />}
                onClick={() => handleRemoveChecklist(item._id)}
              />
            </Tooltip>
          )}
        </div>
      ))}

      {/* Add new */}
      {perms.canManageChecklist && (
        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          <Input
            placeholder={translate('tasks.addChecklistItemPressEnter')}
            value={newChecklistTitle}
            onChange={e => setNewChecklistTitle(e.target.value)}
            onPressEnter={handleAddChecklist}
            style={{
              borderRadius: 8, flex: 1,
              background: isDark ? 'rgba(15, 23, 42, 0.4)' : '#fff',
            }}
          />
          <Button
            type="primary" icon={<PlusOutlined />}
            onClick={handleAddChecklist}
            disabled={!newChecklistTitle.trim()}
            style={{ borderRadius: 8 }}
          >
            {translate('common.add')}
          </Button>
        </div>
      )}

      {!(task.checklist || []).length && !newChecklistTitle && (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description={translate('tasks.noChecklistItems')}
          style={{ margin: '24px 0' }}
        />
      )}
    </div>
  );

  // === TAB 3: BÌNH LUẬN (JSX Element) ===
  const commentsTabContent = !task ? null : (
    <div style={{ padding: '4px 0', display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Comment list */}
      <div style={{ flex: 1, overflowY: 'auto', marginBottom: 16 }}>
        {(task.comments || []).length > 0 ? (
          (task.comments || []).slice().reverse().map((comment) => {
            const isOwn = comment.user?._id === currentUser?._id || comment.user === currentUser?._id;
            return (
              <div
                key={comment._id}
                style={{
                  display: 'flex', gap: 10, marginBottom: 14,
                  padding: '12px 14px', borderRadius: 10,
                  background: isOwn ? (isDark ? 'rgba(59, 130, 246, 0.1)' : '#eff6ff') : subtleBg,
                  border: `1px solid ${isOwn ? '#3b82f630' : borderColor}`,
                }}
              >
                <Avatar
                  size={32}
                  src={comment.user?.avatar}
                  icon={<UserOutlined />}
                  style={{ backgroundColor: isOwn ? '#3b82f6' : '#64748b', flexShrink: 0 }}
                >
                  {comment.user?.name?.[0]?.toUpperCase()}
                </Avatar>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text strong style={{ fontSize: 13 }}>{comment.user?.name || 'User'}</Text>
                    <Space size={4}>
                      <Text type="secondary" style={{ fontSize: 11 }}>
                        {dayjs(comment.createdAt).locale(i18n.language).fromNow()}
                      </Text>
                      {isOwn && (
                        <Popconfirm title={translate('tasks.deleteThisComment')} onConfirm={() => handleDeleteComment(comment._id)}>
                          <Button type="text" size="small" danger icon={<DeleteOutlined style={{ fontSize: 11 }} />} />
                        </Popconfirm>
                      )}
                    </Space>
                  </div>
                  <Paragraph style={{ marginBottom: 0, marginTop: 4, fontSize: 13.5, whiteSpace: 'pre-wrap' }}>
                    {comment.content}
                  </Paragraph>
                </div>
              </div>
            );
          })
        ) : (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={translate('tasks.noComments')} style={{ margin: '24px 0' }} />
        )}
      </div>

      {/* Comment input */}
      <div style={{
        display: 'flex', gap: 8, alignItems: 'flex-end',
        padding: '12px 0', borderTop: `1px solid ${borderColor}`,
      }}>
        <Avatar size={32} src={currentUser?.avatar} icon={<UserOutlined />}
          style={{ backgroundColor: '#3b82f6', flexShrink: 0 }}>
          {currentUser?.name?.[0]?.toUpperCase()}
        </Avatar>
        <TextArea
          placeholder={translate('tasks.writeACommentEnterToSendShift')}
          value={commentText}
          onChange={e => setCommentText(e.target.value)}
          autoSize={{ minRows: 1, maxRows: 4 }}
          onPressEnter={e => {
            if (!e.shiftKey) {
              e.preventDefault();
              handleAddComment();
            }
          }}
          style={{
            borderRadius: 10, flex: 1,
            background: isDark ? 'rgba(15, 23, 42, 0.4)' : '#fff',
          }}
        />
        <Button
          type="primary" shape="circle" icon={<SendOutlined />}
          onClick={handleAddComment}
          loading={commentLoading}
          disabled={!commentText.trim()}
          style={{ background: '#3b82f6' }}
        />
      </div>
    </div>
  );

  // === TAB 4: CÔNG VIỆC CON (JSX Element) ===
  const subtasksCompletedCount = subtasks.filter(s => s.status === 'done').length;
  const subtasksProgressPercent = subtasks.length > 0 ? Math.round((subtasksCompletedCount / subtasks.length) * 100) : 0;
  const canCreateSubtaskHere = Boolean(
    task &&
    !task.parentTask &&
    (perms.isOwner || perms.isPM || perms.isCreator || perms.isAssignee || canCreateTaskIn(currentUser, task.project))
  );

  const subtasksTabContent = !task ? null : (
    <div style={{ padding: '4px 0' }}>
      {/* Action Header: Nút tạo công việc con đầy đủ thông tin */}
      <div style={{
        padding: '16px', borderRadius: 12, marginBottom: 16,
        background: isDark ? 'rgba(30, 41, 59, 0.6)' : '#f8fafc',
        border: `1px solid ${borderColor}`,
        boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <ApartmentOutlined style={{ color: '#0284c7', fontSize: 18 }} />
              <Text strong style={{ fontSize: 14 }}>
                {translate('tasks.subtasks3')}{subtasks.length})
              </Text>
            </div>
            <Text type="secondary" style={{ fontSize: 12, display: 'block', marginTop: 2 }}>
              {translate('tasks.createAndManageSubtasksWithTheirOwn')}
            </Text>
          </div>

          {canCreateSubtaskHere && (
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleOpenCreateSubtask}
              style={{
                borderRadius: 8,
                background: 'var(--brand-primary, #0284c7)',
                fontWeight: 600,
                boxShadow: '0 2px 8px rgba(99, 102, 241, 0.35)',
              }}
            >
              {translate('tasks.createSubtask2')}
            </Button>
          )}
        </div>

        {subtasks.length > 0 && (
          <div style={{ marginTop: 14, paddingTop: 12, borderTop: `1px dashed ${borderColor}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <Text type="secondary" style={{ fontSize: 12 }}>
                {translate('tasks.progress')} <strong style={{ color: subtasksProgressPercent === 100 ? '#10b981' : '#0284c7' }}>{subtasksCompletedCount}/{subtasks.length}</strong> ({subtasksProgressPercent}%)
              </Text>
            </div>
            <Progress
              percent={subtasksProgressPercent}
              size="small"
              strokeColor={{
                '0%': '#0284c7',
                '100%': '#10b981',
              }}
            />
          </div>
        )}
      </div>

      {/* Danh sách công việc con */}
      {subtasks.length > 0 ? (
        subtasks.map(sub => {
          const isDone = sub.status === 'done';
          const subStatus = STATUS_MAP[sub.status] || STATUS_MAP.todo;
          const subPriority = PRIORITY_MAP[sub.priority] || PRIORITY_MAP.medium;
          const hasDates = sub.startDate && sub.endDate;
          const subPerms = getTaskPermissions(sub, task.project, currentUser);
          const canModifySubtask = subPerms.isOwner || subPerms.isPM || subPerms.isCreator || subPerms.isAssignee;

          return (
            <div
              key={sub._id}
              style={{
                display: 'flex', alignItems: 'flex-start', gap: 12,
                padding: '12px 14px', borderRadius: 10,
                background: isDone ? (isDark ? 'rgba(16, 185, 129, 0.08)' : '#ecfdf5') : cardBg,
                border: `1px solid ${isDone ? '#10b98130' : borderColor}`,
                marginBottom: 10,
                transition: 'background-color 160ms var(--ease-out), border-color 160ms var(--ease-out)',
              }}
            >
              <Checkbox
                checked={isDone}
                disabled={!subPerms.canUpdateStatus}
                onChange={() => handleToggleSubtask(sub._id, sub.status)}
                style={{ marginTop: 2, transform: 'scale(1.1)' }}
              />

              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <Text
                    strong
                    onClick={() => canModifySubtask && handleOpenEditSubtask(sub)}
                    style={{
                      fontSize: 14,
                      cursor: canModifySubtask ? 'pointer' : 'default',
                      color: isDone ? '#94a3b8' : (isDark ? '#f8fafc' : '#1e293b'),
                      textDecoration: isDone ? 'line-through' : 'none',
                    }}
                  >
                    {sub.title}
                  </Text>
                  <Space size={4}>
                    {canModifySubtask && (
                      <Tooltip title={translate('tasks.convertToStandaloneTask2')}>
                        <Popconfirm
                          title={translate('tasks.convertToStandaloneTask')}
                          description={translate('tasks.thisSubtaskWillBeDetachedFromIts')}
                          okText={translate('tasks.convert')}
                          cancelText={translate('optimizationReview.cancel')}
                          onConfirm={() => handlePromoteSubtask(sub._id)}
                        >
                          <Button
                            type="text"
                            size="small"
                            icon={<ArrowUpOutlined style={{ fontSize: 13, color: '#10b981' }} />}
                          />
                        </Popconfirm>
                      </Tooltip>
                    )}
                    {canModifySubtask && (
                      <Tooltip title={translate('tasks.editDetails')}>
                        <Button
                          type="text"
                          size="small"
                          icon={<EditOutlined style={{ fontSize: 13, color: '#0284c7' }} />}
                          onClick={() => handleOpenEditSubtask(sub)}
                        />
                      </Tooltip>
                    )}
                    {subPerms.canDelete && (
                      <Tooltip title={translate('tasks.deleteSubtask')}>
                        <Popconfirm
                          title={translate('tasks.deleteThisSubtask')}
                          okText={translate('common.delete')}
                          cancelText={translate('optimizationReview.cancel')}
                          okButtonProps={{ danger: true }}
                          onConfirm={() => handleDeleteSubtask(sub._id)}
                        >
                          <Button type="text" size="small" danger icon={<DeleteOutlined style={{ fontSize: 13 }} />} />
                        </Popconfirm>
                      </Tooltip>
                    )}
                  </Space>
                </div>

                {/* Subtask description preview */}
                {sub.description && (
                  <Paragraph
                    ellipsis={{ rows: 2 }}
                    type="secondary"
                    style={{ fontSize: 12, margin: '4px 0 6px 0', lineHeight: 1.4 }}
                  >
                    {sub.description}
                  </Paragraph>
                )}

                {/* Subtask metadata badges */}
                <div style={{ display: 'flex', gap: 6, marginTop: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                  <Tag style={{ borderRadius: 6, fontSize: 10, margin: 0, color: subStatus.color, background: subStatus.bg, border: `1px solid ${subStatus.color}30` }}>
                    {subStatus.label}
                  </Tag>

                  <Tag color={subPriority.color} style={{ borderRadius: 6, fontSize: 10, margin: 0 }}>
                    {subPriority.icon} {subPriority.label}
                  </Tag>

                  {sub.assignee ? (
                    <Space size={4} style={{ background: isDark ? 'rgba(255,255,255,0.05)' : '#f1f5f9', padding: '1px 8px', borderRadius: 6 }}>
                      <Avatar size={16} src={sub.assignee.avatar} icon={<UserOutlined />} style={{ backgroundColor: '#3b82f6' }} />
                      <Text style={{ fontSize: 11 }}>{sub.assignee.name || sub.assignee.email}</Text>
                    </Space>
                  ) : (
                    <Tag style={{ borderRadius: 6, fontSize: 10, margin: 0 }}>{translate('tasks.unassigned2')}</Tag>
                  )}

                  <span style={{ fontSize: 11, color: '#94a3b8', display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                    <ClockCircleOutlined style={{ fontSize: 11 }} />
                    {sub.actualHours > 0 ? `${sub.actualHours}/${sub.estimatedHours || 0}h` : `${sub.estimatedHours || 0}h`}
                  </span>

                  {hasDates && (
                    <span style={{ fontSize: 11, color: '#94a3b8', display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                      <CalendarOutlined style={{ fontSize: 11 }} />
                      {dayjs(sub.startDate).format('DD/MM')} - {dayjs(sub.endDate).format('DD/MM')}
                    </span>
                  )}

                  {(sub.progress || 0) > 0 && (
                    <span style={{
                      fontSize: 10, fontWeight: 700, padding: '1px 6px', borderRadius: 4,
                      background: sub.progress === 100 ? 'rgba(16, 185, 129, 0.15)' : 'rgba(99, 102, 241, 0.12)',
                      color: sub.progress === 100 ? '#10b981' : '#0284c7',
                    }}>
                      {sub.progress}%
                    </span>
                  )}

                  {sub.followers && sub.followers.length > 0 && (
                    <Tooltip title={translate('tasks.followers5', { value1: sub.followers.length })}>
                      <span style={{ fontSize: 11, color: '#64748b', display: 'inline-flex', alignItems: 'center', gap: 2 }}>
                        <EyeOutlined style={{ fontSize: 11 }} />
                        {sub.followers.length}
                      </span>
                    </Tooltip>
                  )}
                </div>
              </div>
            </div>
          );
        })
      ) : (
        <div style={{
          textAlign: 'center', padding: '32px 16px', borderRadius: 12,
          border: `1px dashed ${borderColor}`, background: subtleBg, marginTop: 8,
        }}>
          <ApartmentOutlined style={{ fontSize: 36, color: '#cbd5e1', marginBottom: 12 }} />
          <Text style={{ display: 'block', fontWeight: 600, fontSize: 14, color: isDark ? '#94a3b8' : '#64748b' }}>
            {translate('tasks.noSubtasksYet')}
          </Text>
          <Text type="secondary" style={{ fontSize: 12, display: 'block', marginTop: 4, marginBottom: 16 }}>
            {translate('tasks.breakThisTaskIntoSmallerSteps')}
          </Text>
          {canCreateSubtaskHere && (
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleOpenCreateSubtask}
              style={{
                borderRadius: 8,
                background: 'var(--brand-primary, #0284c7)',
                fontWeight: 600,
              }}
            >
              {translate('tasks.createFirstSubtask')}
            </Button>
          )}
        </div>
      )}
    </div>
  );

  // Base Wework: Tab Kết quả công việc
  const resultTabContent = (
    <div style={{ padding: '8px 0' }}>
      {task?.resultReport?.summary ? (
        <Card
          size="small"
          style={{
            background: isDark ? 'rgba(16, 185, 129, 0.05)' : '#f0fdf4',
            borderColor: isDark ? '#10b98130' : '#86efac',
            borderRadius: 10,
            marginBottom: 16,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
            <Space>
              <CheckCircleOutlined style={{ color: '#10b981', fontSize: 18 }} />
              <strong style={{ fontSize: 14 }}>{translate('tasks.completionReport')}</strong>
            </Space>
            {perms.canReportResult && (
              <Button
                size="small"
                icon={<EditOutlined />}
                onClick={() => setResultModalOpen(true)}
              >
                {translate('tasks.edit')}
              </Button>
            )}
          </div>

          <Paragraph style={{ whiteSpace: 'pre-line', fontSize: 13, color: isDark ? '#e2e8f0' : '#1e293b' }}>
            {task.resultReport.summary}
          </Paragraph>

          <Divider style={{ margin: '10px 0' }} />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', fontSize: 12 }}>
            <Tag color="blue">
              <ClockCircleOutlined style={{ marginRight: 4 }} />
              {task.resultReport.actualHours || task.actualHours || 0}{translate('tasks.hLogged')}
            </Tag>
            {task.resultReport.submittedBy && (
              <Text type="secondary">
                {translate('tasks.submittedBy')} <strong>{task.resultReport.submittedBy.name}</strong>
              </Text>
            )}
            {task.resultReport.submittedAt && (
              <Text type="secondary">
                {translate('tasks.time')} {dayjs(task.resultReport.submittedAt).format('DD/MM/YYYY HH:mm')}
              </Text>
            )}
          </div>

          {task.resultReport.deliverableLinks && task.resultReport.deliverableLinks.length > 0 && (
            <div style={{ marginTop: 12 }}>
              <Text strong style={{ fontSize: 12, display: 'block', marginBottom: 6 }}>
                {translate('tasks.supportingLinks')}
              </Text>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {task.resultReport.deliverableLinks.map((link, idx) => (
                  <a
                    key={idx}
                    href={link.url}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      fontSize: 12,
                      color: '#3b82f6',
                      textDecoration: 'underline',
                    }}
                  >
                    <LinkOutlined />
                    <span>{link.title || link.url}</span>
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Base Wework (Bài 77): Tiêu chí kết quả nghiệm thu tùy chỉnh */}
          {task.resultReport.customValues && Object.keys(task.resultReport.customValues).length > 0 && (
            <div style={{ marginTop: 12 }}>
              <Text strong style={{ fontSize: 12, display: 'block', marginBottom: 6, color: '#0284c7' }}>
                {translate('tasks.acceptanceCriteria')}
              </Text>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 8 }}>
                {(task.project?.customFields || [])
                  .filter((f) => f.target === 'result' && task.resultReport.customValues[f.key] !== undefined && task.resultReport.customValues[f.key] !== null)
                  .map((f) => (
                    <div
                      key={f.key}
                      style={{
                        padding: '6px 10px',
                        background: isDark ? 'rgba(255,255,255,0.04)' : '#f8fafc',
                        borderRadius: 6,
                        border: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : '#e2e8f0'}`,
                      }}
                    >
                      <Text type="secondary" style={{ fontSize: 11, display: 'block' }}>{f.name}</Text>
                      <Text strong style={{ fontSize: 12.5 }}>
                        {formatCustomValue(f, task.resultReport.customValues[f.key])}
                      </Text>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </Card>
      ) : (
        <div
          style={{
            textAlign: 'center',
            padding: '36px 16px',
            borderRadius: 12,
            border: `1px dashed ${borderColor}`,
            background: subtleBg,
          }}
        >
          <FileDoneOutlined style={{ fontSize: 40, color: '#94a3b8', marginBottom: 12 }} />
          <Text style={{ display: 'block', fontWeight: 600, fontSize: 14 }}>
            {translate('tasks.noResultsSubmitted')}
          </Text>
          <Text type="secondary" style={{ fontSize: 12, display: 'block', marginTop: 4, marginBottom: 16 }}>
            {translate('tasks.addASummaryOfDeliverablesAndSupporting')}
          </Text>
          {perms.canReportResult && (
            <Button
              type="primary"
              icon={<CheckCircleOutlined />}
              onClick={() => setResultModalOpen(true)}
              style={{
                background: '#10b981',
                borderColor: '#10b981',
                fontWeight: 600,
              }}
            >
              {translate('tasks.reportResultsAndComplete')}
            </Button>
          )}
        </div>
      )}
    </div>
  );

  // Base Wework: Tab Lịch sử thời hạn (Deadline)
  const historyTabContent = (
    <div style={{ padding: '8px 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <Text strong style={{ fontSize: 13 }}>
          {translate('tasks.currentDeadline2')} {task?.endDate ? dayjs(task.endDate).format('DD/MM/YYYY HH:mm') : translate('common.none')}
        </Text>
        {perms.canEditDeadline && (
          <Button
            size="small"
            type="primary"
            icon={<ClockCircleOutlined />}
            onClick={() => {
              setNewDeadlineDate(task?.endDate ? dayjs(task.endDate).add(3, 'day') : dayjs().add(3, 'day'));
              setDeadlineReason('');
              setDeadlineModalOpen(true);
            }}
          >
            {translate('tasks.extendDeadline2')}
          </Button>
        )}
      </div>

      {(task?.deadlineHistory && task.deadlineHistory.length > 0) ? (
        <List
          size="small"
          dataSource={[...task.deadlineHistory].reverse()}
          renderItem={(item) => (
            <List.Item
              style={{
                padding: '10px 12px',
                background: cardBg,
                borderRadius: 8,
                marginBottom: 8,
                border: `1px solid ${borderColor}`,
                display: 'block',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <Space>
                  <Tag color="orange">
                    {item.oldEndDate ? dayjs(item.oldEndDate).format('DD/MM/YYYY HH:mm') : '---'}
                  </Tag>
                  <span>→</span>
                  <Tag color="green">
                    {item.newEndDate ? dayjs(item.newEndDate).format('DD/MM/YYYY HH:mm') : '---'}
                  </Tag>
                </Space>
                <Text type="secondary" style={{ fontSize: 11 }}>
                  {dayjs(item.changedAt).format('DD/MM/YYYY HH:mm')}
                </Text>
              </div>
              <div style={{ fontSize: 12 }}>
                <Text type="secondary">{translate('tasks.reason')} </Text>
                <span>{item.reason || translate('tasks.requestedExtension')}</span>
              </div>
              {item.changedBy && (
                <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>
                  {translate('tasks.reviewedOrEditedBy')} {item.changedBy.name || item.changedBy.email}
                </div>
              )}
            </List.Item>
          )}
        />
      ) : (
        <div style={{ textAlign: 'center', padding: '24px 0', color: '#94a3b8', fontSize: 13 }}>
          {translate('tasks.noDeadlineChanges')}
        </div>
      )}
    </div>
  );

  const tabItems = [
    {
      key: 'info',
      label: <span><UnorderedListOutlined style={{ marginRight: 4 }} /> {translate('tasks.details')}</span>,
      children: infoTabContent,
    },
    {
      key: 'checklist',
      label: (
        <span>
          <CheckSquareOutlined style={{ marginRight: 4 }} />
          Checklist
          {(task?.checklist || []).length > 0 && (
            <Badge
              count={`${checklistProgress.completed}/${checklistProgress.total}`}
              style={{ backgroundColor: checklistProgress.percent === 100 ? '#10b981' : '#3b82f6', marginLeft: 6, fontSize: 10 }}
            />
          )}
        </span>
      ),
      children: checklistTabContent,
    },
    {
      key: 'comments',
      label: (
        <span>
          <MessageOutlined style={{ marginRight: 4 }} />
          {translate('tasks.comments')}
          {(task?.comments || []).length > 0 && (
            <Badge count={(task?.comments || []).length} style={{ backgroundColor: '#64748b', marginLeft: 6, fontSize: 10 }} />
          )}
        </span>
      ),
      children: commentsTabContent,
    },
    {
      key: 'attachments',
      label: (
        <span>
          <PaperClipOutlined style={{ marginRight: 4 }} />
          {translate('tasks.files')}
        </span>
      ),
      // Chỉ tab đang mở được dựng (xem tabpanel bên dưới), nên danh sách tệp chỉ được tải
      // khi người dùng mở tab này.
      children: task ? <TaskAttachments task={task} /> : null,
    },
    {
      key: 'subtasks',
      label: (
        <span>
          <ApartmentOutlined style={{ marginRight: 4 }} />
          {translate('tasks.subtasks2')}
          {subtasks.length > 0 && (
            <Badge count={subtasks.length} style={{ backgroundColor: '#0284c7', marginLeft: 6, fontSize: 10 }} />
          )}
        </span>
      ),
      children: subtasksTabContent,
    },
    {
      key: 'result',
      label: (
        <span>
          <FileDoneOutlined style={{ marginRight: 4 }} />
          {translate('tasks.result')}
          {task?.resultReport?.summary && (
            <Badge dot style={{ backgroundColor: '#10b981', marginLeft: 6 }} />
          )}
        </span>
      ),
      children: resultTabContent,
    },
    {
      key: 'history',
      label: (
        <span>
          <HistoryOutlined style={{ marginRight: 4 }} />
          {translate('tasks.deadlineHistory')}
          {(task?.deadlineHistory || []).length > 0 && (
            <Badge count={(task?.deadlineHistory || []).length} style={{ backgroundColor: '#f59e0b', marginLeft: 6, fontSize: 10 }} />
          )}
        </span>
      ),
      children: historyTabContent,
    },
  ];

  return (
    <>
      <Drawer
        open={open}
        onClose={() => {
          setTask(null);
          onClose();
        }}
        size={Math.min(740, typeof window !== 'undefined' ? window.innerWidth : 740)}
        destroyOnHidden
        styles={{
          header: {
            background: isDark ? '#0f172a' : '#ffffff',
            borderBottom: `1px solid ${borderColor}`,
            padding: '16px 20px',
          },
          body: {
            background: isDark ? '#0f172a' : '#f8fafc',
            padding: '0 20px 20px',
          },
        }}
        closeIcon={<CloseOutlined style={{ fontSize: 16 }} />}
        title={
          task ? (
            <div>
              <Text style={{ fontSize: 16, fontWeight: 700, display: 'block', lineHeight: 1.4 }}>
                {task.title}
              </Text>
              <div style={{ display: 'flex', gap: 6, marginTop: 6, flexWrap: 'wrap', alignItems: 'center' }}>
                <Tag style={{ borderRadius: 6, fontSize: 11, color: statusInfo.color, background: statusInfo.bg, border: `1px solid ${statusInfo.color}30` }}>
                  {statusInfo.label}
                </Tag>
                {task.project?.name && (
                  <Tag color="blue" style={{ borderRadius: 6, fontSize: 11 }}>{task.project.name}</Tag>
                )}
                <Tag color="purple" style={{ borderRadius: 6, fontSize: 11 }}>
                  {perms.roleLabel}
                </Tag>
              </div>
            </div>
          ) : (loading ? translate('tasks.loadingDetails') : translate('tasks.taskDetails'))
        }
        extra={
          task ? (
            <Space size={8}>
              {/* Báo hoàn thành / Duyệt / Trả lại / Thất bại */}
              <TaskWorkflowActions task={task} perms={perms} onChanged={() => {
                loadTask();
                if (onTaskUpdated) onTaskUpdated();
              }} />

              {/* Báo cáo kết quả */}
              {perms.canReportResult && (
                <Tooltip title={translate('tasks.reportResultsComplete')}>
                  <Button
                    type={task.status === 'done' ? 'default' : 'primary'}
                    size="small"
                    icon={<CheckCircleOutlined style={{ color: task.status === 'done' ? '#10b981' : '#fff' }} />}
                    onClick={() => setResultModalOpen(true)}
                    style={{
                      borderRadius: 8,
                      fontSize: 12,
                      background: task.status === 'done' ? undefined : '#10b981',
                      borderColor: '#10b981',
                    }}
                  >
                    {task.status === 'done' ? translate('tasks.result') : translate('tasks.submitResults')}
                  </Button>
                </Tooltip>
              )}

              {/* Nhân bản công việc (Chỉ Người giao, QLDA, Owner) */}
              {perms.canDuplicate && (
                <Tooltip title={translate('tasks.duplicateTask2')}>
                  <Button
                    type="text"
                    size="small"
                    icon={<CopyOutlined />}
                    style={{ borderRadius: 8 }}
                    onClick={() => setDuplicateModalOpen(true)}
                  />
                </Tooltip>
              )}

              {/* Edit button */}
              {onOpenEdit && (perms.canEditDetails || perms.canEditDeadline) && (
                <Tooltip title={translate('tasks.editTask')}>
                  <Button
                    type="text"
                    size="small"
                    icon={<EditOutlined />}
                    onClick={() => {
                      onClose();
                      onOpenEdit(task);
                    }}
                    style={{ borderRadius: 8 }}
                  />
                </Tooltip>
              )}

              {/* Followers section */}
              <Tooltip title={translate('tasks.followers4')}>
                <Button
                  type={(task.followers || []).length > 0 ? 'default' : 'text'}
                  size="small"
                  icon={<EyeOutlined />}
                  onClick={() => setFollowerSelectVisible(!followerSelectVisible)}
                  style={{ borderRadius: 8, fontSize: 12 }}
                >
                  {(task.followers || []).length}
                </Button>
              </Tooltip>
            </Space>
          ) : null
        }
      >
        {loading || !task ? (
          <div style={{ padding: '28px 8px' }}>
            <Skeleton active avatar paragraph={{ rows: 8 }} />
          </div>
        ) : (
          <>
            {/* Banner Công việc con (Base Wework Bài 85) */}
            {task.parentTask && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 14px',
                  background: isDark ? 'rgba(59, 130, 246, 0.12)' : '#eff6ff',
                  border: `1px solid ${isDark ? '#1e40af' : '#bfdbfe'}`,
                  borderRadius: 10,
                  marginTop: 8,
                  marginBottom: 12,
                }}
              >
                <Space size={8}>
                  <ApartmentOutlined style={{ color: '#2563eb', fontSize: 16 }} />
                  <div>
                    <Text style={{ fontSize: 12, color: '#64748b', display: 'block' }}>{translate('tasks.subtaskOf')}</Text>
                    <Text strong style={{ fontSize: 13, color: isDark ? '#93c5fd' : '#1d4ed8' }}>
                      {task.parentTask.title || translate('tasks.parentTask')}
                    </Text>
                  </div>
                </Space>
                {(perms.isOwner || perms.isPM || perms.isCreator || perms.isAssignee) && (
                  <Popconfirm
                    title={translate('tasks.convertToStandaloneTask')}
                    description={translate('tasks.thisSubtaskWillBecomeASeparateTask')}
                    okText={translate('tasks.detachFromParent')}
                    cancelText={translate('optimizationReview.cancel')}
                    onConfirm={async () => {
                      try {
                        await taskService.promoteSubtask(task._id);
                        message.success(translate('tasks.convertedToStandaloneTask'));
                        await loadTask();
                        if (onTaskUpdated) onTaskUpdated();
                      } catch (err) {
                        message.error(err.response?.data?.message || translate('tasks.unableToConvertToAStandaloneTask'));
                      }
                    }}
                  >
                    <Button size="small" type="primary" ghost icon={<ArrowUpOutlined />} style={{ borderRadius: 6 }}>
                      {translate('tasks.makeStandalone')}
                    </Button>
                  </Popconfirm>
                )}
              </div>
            )}

            {/* Vết của luồng công việc: đang chờ ai, vì sao bị trả lại, vì sao thất bại */}
            {task.status === 'review' && (
              <Alert
                type="warning"
                showIcon
                style={{ marginTop: 8, marginBottom: 12, borderRadius: 10 }}
                message={translate('tasks.awaitingReview')}
                description={(
                  <span style={{ fontSize: 13 }}>
                    {task.reviewRequestedAt
                      ? translate('tasks.submitted', { value1: dayjs(task.reviewRequestedAt).locale(i18n.language).fromNow() })
                      : translate('tasks.submittedForReview')}
                    {(task.reviewers || task.project?.reviewConfig?.reviewers || []).length > 0 && (
                      <> {translate('tasks.reviewer')} {(task.reviewers?.length ? task.reviewers : task.project?.reviewConfig?.reviewers || []).map((r) => r?.name || r?.email || r).join(', ')}</>
                    )}
                  </span>
                )}
              />
            )}

            {task.reviewDecision === 'rejected' && task.reviewComment && task.status !== 'done' && (
              <Alert
                type="error"
                showIcon
                style={{ marginTop: 8, marginBottom: 12, borderRadius: 10 }}
                message={translate('tasks.returned2', { value1: task.reviewedBy?.name ? translate('tasks.by', { value1: task.reviewedBy.name }) : '' })}
                description={<span style={{ fontSize: 13 }}>{task.reviewComment}</span>}
              />
            )}

            {task.status === 'failed' && (
              <Alert
                type="error"
                showIcon
                style={{ marginTop: 8, marginBottom: 12, borderRadius: 10, borderColor: '#0284c7' }}
                message={translate('tasks.taskFailed', { value1: task.failedBy?.name ? translate('tasks.markedBy', { value1: task.failedBy.name }) : '' })}
                description={(
                  <span style={{ fontSize: 13 }}>
                    {task.failureReason || translate('resources.noReason')}
                    {task.failedAt && <> · {dayjs(task.failedAt).format('DD/MM/YYYY HH:mm')}</>}
                  </span>
                )}
              />
            )}

            {/* Followers select dropdown */}
            {followerSelectVisible && (
              <div style={{
                padding: '12px 14px', borderRadius: 10, marginBottom: 12, marginTop: 8,
                background: isDark ? 'rgba(30, 41, 59, 0.6)' : '#fff',
                border: `1px solid ${borderColor}`,
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <Text strong style={{ fontSize: 13 }}>
                  <TeamOutlined style={{ marginRight: 6 }} /> {translate('tasks.followers3')}{(task.followers || []).length})
                </Text>
                <Button type="text" size="small" icon={<CloseOutlined />} onClick={() => setFollowerSelectVisible(false)} />
              </div>

              {/* Current followers */}
              {(task.followers || []).map(f => {
                const fid = f._id || f;
                return (
                  <div key={fid} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                    <Avatar size={24} src={f.avatar} icon={<UserOutlined />} style={{ backgroundColor: '#3b82f6' }}>
                      {f.name?.[0]}
                    </Avatar>
                    <Text style={{ flex: 1, fontSize: 13 }}>{f.name || f.email || f}</Text>
                    {perms.canRemoveFollower(fid) && (
                      <Button type="text" size="small" danger icon={<DeleteOutlined style={{ fontSize: 11 }} />}
                        onClick={() => handleRemoveFollower(fid)} />
                    )}
                  </div>
                );
              })}

              {/* Add follower */}
              {perms.canAddFollower && (
                <Select
                  placeholder={translate('tasks.addFollower')}
                  showSearch
                  optionFilterProp="label"
                  style={{ width: '100%', marginTop: 8 }}
                  onChange={handleAddFollower}
                  value={null}
                  options={companyUsers
                    .filter(u => !(task.followers || []).some(f => (f._id || f) === u._id))
                    .map(u => ({ value: u._id, label: u.name || u.email }))}
                />
              )}
            </div>
          )}

          <TaskDetailTabBar
            activeKey={activeTab}
            onChange={setActiveTab}
            items={tabItems}
          />
          <div
            role="tabpanel"
            id={`task-tabpanel-${activeTab}`}
            aria-labelledby={`task-tab-${activeTab}`}
            tabIndex={0}
            style={{ marginTop: 4 }}
          >
            {tabItems.find((t) => t.key === activeTab)?.children}
          </div>
        </>
      )}
    </Drawer>

    {/* Subtask Modal với hình thức tạo y chang công việc cha */}
    <SubtaskFormModal
      open={subtaskModalOpen}
      onClose={() => setSubtaskModalOpen(false)}
      parentTask={task}
      editingSubtask={editingSubtask}
      companyUsers={companyUsers}
      knownSkillOptions={knownSkillOptions}
      onSubmit={handleSubtaskModalSubmit}
      submitting={subtaskSubmitting}
    />

    {/* Modal Báo cáo kết quả công việc */}
    <TaskResultModal
      open={resultModalOpen}
      onClose={() => setResultModalOpen(false)}
      task={task}
      onSuccess={() => {
        loadTask();
        if (onTaskUpdated) onTaskUpdated();
      }}
    />

    {/* Modal Gia hạn Deadline */}
    <Modal
      open={deadlineModalOpen}
      onCancel={() => setDeadlineModalOpen(false)}
      title={
        <Space>
          <ClockCircleOutlined style={{ color: '#f59e0b' }} />
          <span>{translate('tasks.extendDeadline')}</span>
        </Space>
      }
      onOk={handleUpdateDeadline}
      confirmLoading={updatingDeadline}
      okText={translate('tasks.saveExtension')}
      cancelText={translate('optimizationReview.cancel')}
    >
      <div style={{ padding: '12px 0' }}>
        <div style={{ marginBottom: 12 }}>
          <Text type="secondary" style={{ display: 'block', marginBottom: 4 }}>
            {translate('tasks.currentDeadline2')} {task?.endDate ? dayjs(task.endDate).format('DD/MM/YYYY HH:mm') : translate('common.none')}
          </Text>
          {parentDateBoundsHint(task?.parentTask) && (
            <Text type="secondary" style={{ display: 'block', fontSize: 12 }}>
              {parentDateBoundsHint(task?.parentTask)}
            </Text>
          )}
        </div>
        <div style={{ marginBottom: 12 }}>
          <Text strong style={{ display: 'block', marginBottom: 6 }}>
            {translate('tasks.newDeadlineRequired')}
          </Text>
          <DatePicker
            showTime={{ format: 'HH:mm' }}
            format="DD/MM/YYYY HH:mm"
            style={{ width: '100%' }}
            value={newDeadlineDate}
            onChange={setNewDeadlineDate}
            disabledDate={(current) => isDateOutsideParent(current, task?.parentTask)}
            placeholder={translate('tasks.chooseNewDeadlineAndTime')}
          />
        </div>
        <div>
          <Text strong style={{ display: 'block', marginBottom: 6 }}>
            {translate('tasks.reasonForChange')}
          </Text>
          <TextArea
            rows={3}
            placeholder={translate('tasks.enterAReasonOrApprovalNote')}
            value={deadlineReason}
            onChange={(e) => setDeadlineReason(e.target.value)}
          />
        </div>
      </div>
    </Modal>

    {/* Modal Nhân bản công việc chuẩn Base Wework (Bài 52) */}
    <DuplicateTaskModal
      open={duplicateModalOpen}
      onClose={() => setDuplicateModalOpen(false)}
      task={task}
      onSuccess={() => {
        if (onTaskUpdated) onTaskUpdated();
      }}
    />
  </>
  );
}

// Helper: Info card component
function InfoCard({ icon, label, children, isDark }) {
  return (
    <div style={{
      padding: '12px 14px', borderRadius: 10,
      background: isDark ? 'rgba(30, 41, 59, 0.5)' : '#ffffff',
      border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
        {React.cloneElement(icon, { style: { fontSize: 12, color: '#64748b' } })}
        <Text type="secondary" style={{ fontSize: 11, textTransform: 'uppercase', fontWeight: 700, letterSpacing: 0.5 }}>
          {label}
        </Text>
      </div>
      {children}
    </div>
  );
}
