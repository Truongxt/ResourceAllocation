import { t as translate } from 'i18next';
/**
 * ============================================================================
 * GIAO DIỆN BẢNG DANH SÁCH CÔNG VIỆC (Task Table View Component)
 * ============================================================================
 *
 * Mục đích:
 *   - Hiển thị danh sách công việc dạng bảng dữ liệu đầy đủ thông tin:
 *     1. Tiêu đề công việc & Dự án
 *     2. Trạng thái (Status badge)
 *     3. Mức độ ưu tiên (Priority)
 *     4. Người thực hiện (Assignee)
 *     5. Giờ ước tính / Thực tế
 *     6. Tiến độ thực hiện (%)
 *     7. Thao tác Sửa / Xóa
 */

import { Table, Tag, Space, Avatar, Typography, Progress, Tooltip, Button, Popconfirm, Grid, Dropdown } from 'antd';
import {
  UserOutlined,
  MoreOutlined,
  EditOutlined,
  DeleteOutlined,
  CheckSquareOutlined,
  MessageOutlined,
  ApartmentOutlined,
  EyeOutlined,
  FolderOutlined,
  CopyOutlined,
  ClockCircleOutlined,
  FileDoneOutlined,
  SyncOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { taskStatusLabel, priorityLabel } from '../../../i18n/enums';
import {
  TASK_STATUS_BADGE_COLORS as STATUS_COLORS,
  PRIORITY_OPTIONS,
} from '../../../constants';

const { Text } = Typography;

export default function TaskTableView({
  tasks = [],
  loading = false,
  canEditTask,
  canManageTasks = false,
  // Quyền xóa theo từng việc (PM chỉ trên dự án mình quản lý); thiếu thì dùng `canManageTasks`.
  canDeleteTask,
  onOpenEdit,
  onOpenDetail,
  onDelete,
  onDuplicate,
  onOpenDeadline,
  t,
}) {
  const screens = Grid.useBreakpoint();
  const isMobile = Boolean(screens.xs);
  const tableColumns = [
    {
      title: t('tasks.titleColumn') || 'Tiêu đề công việc',
      dataIndex: 'title',
      key: 'title',
      width: isMobile ? undefined : 300,
      render: (title, record) => {
        const checklistDone = (record.checklist || []).filter((c) => c.isCompleted).length;
        const checklistTotal = (record.checklist || []).length;
        const commentsCount = (record.comments || []).length;
        const followersCount = (record.followers || []).length;
        const subtasksCount = (record.subtasks || []).length;
        const hasResult = !!(record.resultReport?.summary || (record.resultReport?.deliverableLinks && record.resultReport.deliverableLinks.length > 0));

        return (
          <div className="task-title-cell">
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <button type="button" className="task-title-link" onClick={() => onOpenDetail?.(record)}>
                {title}
              </button>
              {record.taskGroup && (
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 600,
                    padding: '1px 6px',
                    borderRadius: 4,
                    background: 'var(--surface-hover)',
                    color: 'var(--text-secondary)',
                    border: `1px solid ${record.taskGroup.color ? record.taskGroup.color + '40' : 'rgba(59, 130, 246, 0.25)'}`,
                  }}
                >
                  <FolderOutlined style={{ marginRight: 3, fontSize: 9 }} />
                  {record.taskGroup.name}
                </span>
              )}

              {hasResult && (
                <Tag
                  color="success"
                  style={{
                    fontSize: 10,
                    borderRadius: 4,
                    margin: 0,
                    padding: '0 5px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 3,
                  }}
                >
                  <FileDoneOutlined style={{ fontSize: 10 }} />
                  {translate('tasks.resultAvailable')}
                </Tag>
              )}

              {record.recurringTaskId && (
                <Tag
                  color="purple"
                  style={{
                    fontSize: 10,
                    borderRadius: 4,
                    margin: 0,
                    padding: '0 5px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 3,
                  }}
                >
                  <SyncOutlined style={{ fontSize: 9 }} />
                  {translate('tasks.repeat2')}
                </Tag>
              )}
            </div>

            <div className="task-secondary-meta" style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
              {record.project && (
                <Text type="secondary" style={{ fontSize: 11, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <FolderOutlined style={{ fontSize: 11 }} /> {record.project.name}
                </Text>
              )}

              {checklistTotal > 0 && (
                <span style={{ fontSize: 11, color: 'var(--text-tertiary)', display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                  <CheckSquareOutlined style={{ fontSize: 10 }} />
                  {checklistDone}/{checklistTotal}
                </span>
              )}

              {commentsCount > 0 && (
                <span style={{ fontSize: 11, color: 'var(--text-tertiary)', display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                  <MessageOutlined style={{ fontSize: 10 }} />
                  {commentsCount}
                </span>
              )}

              {subtasksCount > 0 && (
                <span style={{ fontSize: 11, color: 'var(--text-tertiary)', display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                  <ApartmentOutlined style={{ fontSize: 10 }} />
                  {subtasksCount}
                </span>
              )}

              {followersCount > 0 && (
                <span style={{ fontSize: 11, color: 'var(--text-tertiary)', display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                  <EyeOutlined style={{ fontSize: 10 }} />
                  {followersCount}
                </span>
              )}
            </div>
            {isMobile && <div className="task-mobile-details">
              <div className="task-mobile-status">{tableColumns.find((col) => col.key === 'status').render(record.status)}{tableColumns.find((col) => col.key === 'priority').render(record.priority)}</div>
              <div>{tableColumns.find((col) => col.key === 'assignee').render(record.assignee)}</div>
              <div>{tableColumns.find((col) => col.key === 'endDate').render(record.endDate, record)}</div>
              <div aria-label={translate('gantt.progress')}>{tableColumns.find((col) => col.key === 'progress').render(record.progress, record)}</div>
              <div className="task-mobile-actions">{tableColumns.find((col) => col.key === 'actions').render(null, record)}</div>
            </div>}
          </div>
        );
      },
    },
    {
      title: t('common.status') || 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status) => (
        <Tag color={STATUS_COLORS[status]} style={{ borderRadius: 10 }}>
          {taskStatusLabel(status)}
        </Tag>
      ),
    },
    {
      title: t('common.priority') || 'Độ ưu tiên',
      dataIndex: 'priority',
      key: 'priority',
      width: 100,
      render: (priority) => (
        <Tag
          color={PRIORITY_OPTIONS.find((p) => p.value === priority)?.color || 'default'}
          style={{ borderRadius: 10 }}
        >
          {priorityLabel(priority)}
        </Tag>
      ),
    },
    {
      title: translate('tasks.csv.endDate'),
      dataIndex: 'endDate',
      key: 'endDate',
      width: 130,
      render: (endDate, record) => {
        if (!endDate) return <Text type="secondary" style={{ fontSize: 12 }}>-</Text>;
        const isOverdue =
          record.status !== 'completed' &&
          record.status !== 'done' &&
          new Date(endDate) < new Date();
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
            <ClockCircleOutlined style={{ color: isOverdue ? '#ef4444' : '#64748b', fontSize: 11 }} />
            <Text style={{ fontSize: 12, color: isOverdue ? '#ef4444' : undefined, fontWeight: isOverdue ? 600 : 400 }}>
              {dayjs(endDate).format('DD/MM/YYYY HH:mm')}
            </Text>
            {isOverdue && (
              <Tag color="error" style={{ fontSize: 9, margin: 0, padding: '0 4px', lineHeight: '16px' }}>
                {translate('tasks.overdue3')}
              </Tag>
            )}
          </div>
        );
      },
    },
    {
      title: t('projectDetail.assignee') || 'Người thực hiện',
      dataIndex: 'assignee',
      key: 'assignee',
      width: 160,
      render: (assignee) =>
        assignee ? (
          <Space size={8}>
            <Avatar
              size={24}
              icon={<UserOutlined />}
              style={{
                backgroundColor: 'var(--surface-sunken)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-subtle)',
              }}
            />
            <Text style={{ fontSize: 13, fontWeight: 500 }}>{assignee.name}</Text>
          </Space>
        ) : (
          <Text type="secondary" style={{ fontSize: 12 }}>
            {t('common.unassigned') || 'Chưa phân công'}
          </Text>
        ),
    },
    {
      title: t('projectDetail.hoursColumn') || 'Ước tính / Thực tế',
      key: 'hours',
      responsive: ['xxl'],
      width: 130,
      render: (_, r) => (
        <Text type="secondary" style={{ fontSize: 12 }} className="tabular-nums">
          {r.estimatedHours || 0}h / {r.actualHours || 0}h
        </Text>
      ),
    },
    {
      title: t('gantt.progress') || 'Tiến độ',
      dataIndex: 'progress',
      key: 'progress',
      responsive: ['xxl'],
      width: 140,
      render: (progress = 0, record) => {
        let planned = null;
        let isDelayed = false;
        if (record.startDate && record.endDate) {
          const now = Date.now();
          const start = new Date(record.startDate).getTime();
          const end = new Date(record.endDate).getTime();
          if (end > start) {
            planned = now <= start ? 0 : now >= end ? 100 : Math.round(((now - start) / (end - start)) * 100);
            if (record.status !== 'done' && record.status !== 'completed' && progress < planned - 5) {
              isDelayed = true;
            }
          }
        }

        return (
          <div>
            <Progress percent={progress} size="small" strokeColor={isDelayed ? '#ef4444' : '#0284c7'} />
            {planned !== null && (
              <div style={{ fontSize: 10, color: 'var(--text-muted)', display: 'flex', justifyContent: 'space-between', marginTop: 2 }}>
                <span>KH: {planned}%</span>
                {isDelayed && (
                  <Tag color="error" style={{ fontSize: 9, margin: 0, padding: '0 3px', lineHeight: '14px' }}>
                    {translate('projects.behind2')} {planned - progress}%
                  </Tag>
                )}
              </div>
            )}
          </div>
        );
      },
    },
    {
      title: t('common.actions') || 'Thao tác',
      key: 'actions',
      width: 120,
      align: 'right',
      render: (_, record) => (
        <Space size={4}>
          {(canEditTask(record) || onOpenDeadline) && (
            <Dropdown trigger={['click']} menu={{ items: [
              ...(canEditTask(record) ? [{ key: 'duplicate', label: translate('tasks.duplicateTask3'), icon: <CopyOutlined />, onClick: () => onDuplicate?.(record) }] : []),
              ...(onOpenDeadline ? [{ key: 'deadline', label: translate('tasks.extendDeadline2'), icon: <ClockCircleOutlined />, onClick: () => onOpenDeadline(record) }] : []),
            ] }}>
              <Button type="text" aria-label={translate('tasks.moreActionsFor', { value1: record.title })} icon={<MoreOutlined />} />
            </Dropdown>
          )}
          {canEditTask(record) && (
            <Tooltip title={t('common.edit') || 'Sửa'}>
              <Button
                type="text"
                size="small"
                icon={<EditOutlined />}
                aria-label={translate('tasks.edit2', { value1: record.title })}
                onClick={() => onOpenEdit(record)}
              />
            </Tooltip>
          )}

          {(canDeleteTask ? canDeleteTask(record) : canManageTasks) && (
            <Tooltip title={t('common.delete') || 'Xóa'}>
              <Popconfirm
                title={t('tasks.deleteConfirm') || 'Xác nhận xóa công việc?'}
                onConfirm={() => onDelete(record._id)}
                okText={t('common.delete') || 'Xóa'}
                cancelText={t('common.cancel') || 'Hủy'}
                okButtonProps={{ danger: true }}
              >
                <Button type="text" size="small" danger aria-label={translate('tasks.delete3', { value1: record.title })} icon={<DeleteOutlined />} />
              </Popconfirm>
            </Tooltip>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div className="saas-card task-table-surface" style={{ overflow: 'hidden' }}>
      <Table
        columns={tableColumns.map((column) => column.key === 'title' ? column : { ...column, responsive: column.responsive || ['sm'] })}
        scroll={isMobile ? undefined : { x: screens.xxl ? 1270 : 1000 }}
        dataSource={tasks}
        rowKey="_id"
        loading={loading}
        pagination={{
          pageSize: 10,
          showSizeChanger: true,
          showTotal: (count) =>
            t('tasks.totalCount', { count }) || `Tổng số: ${count} công việc`,
        }}
      />
    </div>
  );
}
