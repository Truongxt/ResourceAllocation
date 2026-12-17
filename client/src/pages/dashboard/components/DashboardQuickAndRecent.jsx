import React from 'react';
import { Link } from 'react-router-dom';
import { Empty, Tag, Avatar } from 'antd';
import {
  ArrowRight,
  Clock,
  Ban,
  UserPlus,
  Flame,
  CheckCircle2,
  AlertCircle,
  History,
  Folder,
  User,
} from 'lucide-react';
import { taskStatusLabel } from '../../../i18n/enums';
import { formatTimeAgo } from '../../../i18n/format';

const STATUS_TAG_MAP = {
  todo: { color: 'default' },
  in_progress: { color: 'processing' },
  review: { color: 'warning' },
  done: { color: 'success' },
  blocked: { color: 'error' },
};

function getInitials(name) {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

export default function DashboardQuickAndRecent({
  task = {},
  res = {},
  recentTasks = [],
  user,
  t,
}) {
  const triageItems = [
    {
      key: 'overdue',
      title: t('workspace.overdue'),
      hint: t('workspace.overdueHint'),
      count: task.overdue || 0,
      to: '/tasks?timeFilter=overdue',
      icon: Clock,
      accentColor: '#dc2626',
      bgActive: 'rgba(220, 38, 38, 0.06)',
    },
    {
      key: 'blocked',
      title: t('workspace.blocked'),
      hint: t('workspace.blockedHint'),
      count: task.blocked || 0,
      to: '/tasks?status=blocked',
      icon: Ban,
      accentColor: '#d97706',
      bgActive: 'rgba(217, 119, 6, 0.06)',
    },
    {
      key: 'unassigned',
      title: t('workspace.unassigned'),
      hint: t('workspace.unassignedHint'),
      count: task.unassigned || 0,
      to: '/tasks?unassigned=true',
      icon: UserPlus,
      accentColor: '#1d4ed8',
      bgActive: 'rgba(29, 78, 216, 0.06)',
    },
    ...(user?.role !== 'member'
      ? [
          {
            key: 'overloaded',
            title: t('workspace.overloaded'),
            hint: t('workspace.overloadedHint'),
            count: res.overloaded || 0,
            to: '/resources?workload=overloaded',
            icon: Flame,
            accentColor: '#dc2626',
            bgActive: 'rgba(220, 38, 38, 0.06)',
          },
        ]
      : []),
  ];

  const totalUrgent = triageItems.reduce((acc, item) => acc + (item.count || 0), 0);

  return (
    <div className="dashboard-work-grid">
      {/* CỘT TRÁI: TRUNG TÂM XỬ LÝ & ĐIỂM NGHẼN */}
      <section className="dashboard-card attention-card">
        <div className="dashboard-card-header">
          <div className="dashboard-card-header-left">
            <div
              className={`dashboard-header-icon ${
                totalUrgent > 0 ? 'icon-alert-active' : 'icon-alert-clean'
              }`}
            >
              <AlertCircle size={16} strokeWidth={2} />
            </div>
            <div>
              <h2 className="dashboard-card-title">{t('workspace.attention')}</h2>
              <p className="dashboard-card-subtitle">{t('workspace.attentionHint')}</p>
            </div>
          </div>
          <div className="dashboard-card-header-right">
            {totalUrgent > 0 ? (
              <span className="attention-summary-badge danger">
                {t('dashboard.urgent', { count: totalUrgent })}
              </span>
            ) : (
              <span className="attention-summary-badge clean">
                <CheckCircle2 size={13} style={{ marginRight: 4 }} />
                {t('dashboard.allClear')}
              </span>
            )}
          </div>
        </div>

        <div className="attention-list">
          {triageItems.map((item) => {
            const hasIssue = item.count > 0;
            const Icon = item.icon;
            return (
              <Link
                key={item.key}
                to={item.to}
                className={`attention-row ${hasIssue ? 'has-issue' : 'is-clean'}`}
                style={{
                  '--accent-color': item.accentColor,
                  '--active-bg': item.bgActive,
                }}
              >
                <div className="attention-icon-wrapper">
                  <Icon size={15} strokeWidth={2} />
                </div>
                <div className="attention-copy">
                  <strong className="attention-row-title">{item.title}</strong>
                  <span className="attention-row-desc">{item.hint}</span>
                </div>
                <div className="attention-action-side">
                  <span className={`attention-count-badge ${hasIssue ? 'danger' : 'zero'}`}>
                    {item.count}
                  </span>
                  <ArrowRight size={14} className="attention-arrow" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* CỘT PHẢI: HOẠT ĐỘNG CÔNG VIỆC MỚI CẬP NHẬT */}
      <section className="dashboard-card recent-card">
        <div className="dashboard-card-header">
          <div className="dashboard-card-header-left">
            <div className="dashboard-header-icon icon-recent">
              <History size={16} strokeWidth={2} />
            </div>
            <div>
              <h2 className="dashboard-card-title">{t('workspace.recentTasks')}</h2>
              <p className="dashboard-card-subtitle">{t('dashboard.latestStatusUpdates')}</p>
            </div>
          </div>
          <Link to="/tasks" className="dashboard-view-all-link">
            {t('common.viewAll')} <ArrowRight size={13} />
          </Link>
        </div>

        {recentTasks.length > 0 ? (
          <div className="recent-tasks-container">
            {recentTasks.slice(0, 5).map((taskItem) => {
              const assigneeName = taskItem.assignee?.name;
              const projectName = taskItem.project?.name;
              const projectCode = taskItem.project?.code;
              const statusCfg = STATUS_TAG_MAP[taskItem.status] || STATUS_TAG_MAP.todo;

              return (
                <div key={taskItem._id} className="recent-task-row">
                  <Avatar
                    size={30}
                    style={{
                      backgroundColor: 'var(--surface-sunken)',
                      color: 'var(--text-primary)',
                      border: '1px solid var(--border-subtle)',
                      flexShrink: 0,
                      fontWeight: 600,
                      fontSize: 11.5,
                    }}
                  >
                    {assigneeName ? getInitials(assigneeName) : <User size={13} />}
                  </Avatar>

                  <div className="recent-task-main">
                    <Link
                      to={`/tasks?taskId=${taskItem._id}`}
                      className="recent-task-title"
                      title={taskItem.title}
                    >
                      {taskItem.title}
                    </Link>
                    <div className="recent-task-meta">
                      {projectName && (
                        <span className="project-chip">
                          <Folder size={11} style={{ marginRight: 3 }} />
                          {projectCode ? `[${projectCode}] ` : ''}
                          {projectName}
                        </span>
                      )}
                      <span className="assignee-chip">
                        {assigneeName ? (
                          <>
                            <User size={11} style={{ marginRight: 3 }} />
                            {assigneeName}
                          </>
                        ) : (
                          <span style={{ color: 'var(--text-muted)' }}>
                            {t('workspace.unassigned')}
                          </span>
                        )}
                      </span>
                    </div>
                  </div>

                  <div className="recent-task-state">
                    <Tag
                      color={statusCfg.color}
                      style={{
                        margin: 0,
                        fontWeight: 600,
                        fontSize: 11,
                        padding: '1px 8px',
                        borderRadius: 4,
                      }}
                    >
                      {taskStatusLabel(taskItem.status)}
                    </Tag>
                    <span className="recent-task-time">
                      <Clock size={10} style={{ marginRight: 3 }} />
                      {formatTimeAgo(taskItem.updatedAt, t)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={t('dashboard.noActivity')}
            style={{ margin: '36px 0' }}
          />
        )}
      </section>
    </div>
  );
}
