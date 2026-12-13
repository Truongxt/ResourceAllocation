import React from 'react';
import { Progress } from 'antd';
import {
  FolderKanban,
  CheckSquare,
  Users,
  Gauge,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';

export default function DashboardKpiCards({ proj = {}, task = {}, res = {}, t }) {
  const activeProjects = proj.active || 0;
  const totalProjects = proj.total || 0;
  const avgProgress = Math.round(proj.avgProgress || 0);

  const runningTasks = (task.inProgress || 0) + (task.review || 0);
  const doneTasks = task.done || 0;
  const totalTasks = task.total || 0;
  const taskCompletionRate = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

  const totalResources = res.total || 0;
  const availableResources = res.available || 0;
  const overloadedCount = res.overloaded || 0;

  const avgUtilization = Math.round(res.avgUtilization || 0);
  const totalWorkload = Math.round(res.totalWorkload || 0);
  const totalCapacity = Math.round(res.totalCapacity || 0);

  const cards = [
    {
      id: 'projects',
      title: t('dashboard.activeProjects') || 'Dự án đang thực hiện',
      value: activeProjects,
      inlineMeta: `/ ${totalProjects}`,
      icon: FolderKanban,
      tone: 'info',
      badge: (
        <span className="kpi-chip kpi-chip-neutral">
          {t('workspace.projectTotal', { count: totalProjects })}
        </span>
      ),
      percent: avgProgress,
      strokeColor: 'var(--brand-primary)',
      subLabel: t('dashboard.avgProgress'),
      subValue: `${avgProgress}%`,
    },
    {
      id: 'tasks',
      title: t('dashboard.runningTasks') || 'Công việc đang xử lý',
      value: runningTasks,
      inlineMeta: `/ ${totalTasks}`,
      icon: CheckSquare,
      tone: 'success',
      badge: (
        <span className="kpi-chip kpi-chip-neutral">
          {t('workspace.taskDone', { count: doneTasks })}
        </span>
      ),
      percent: taskCompletionRate,
      strokeColor: 'var(--status-success)',
      subLabel: t('dashboard.completionRate'),
      subValue: `${taskCompletionRate}%`,
    },
    {
      id: 'resources',
      title: t('reports.stats.totalResources') || 'Nguồn lực nhân sự',
      value: totalResources,
      inlineMeta: '',
      icon: Users,
      tone: overloadedCount > 0 ? 'danger' : 'success',
      badge: overloadedCount > 0 ? (
        <span className="kpi-chip kpi-chip-danger">
          <AlertCircle size={12} style={{ marginRight: 4 }} />
          {t('dashboard.overloadedCount', { count: overloadedCount })}
        </span>
      ) : (
        <span className="kpi-chip kpi-chip-success">
          <CheckCircle2 size={12} style={{ marginRight: 4 }} />
          {t('dashboard.stableWorkload')}
        </span>
      ),
      percent: totalResources > 0 ? Math.round((availableResources / totalResources) * 100) : 0,
      strokeColor: overloadedCount > 0 ? 'var(--status-danger)' : 'var(--status-success)',
      subLabel: t('enums.availability.available'),
      subValue: t('dashboard.availablePeople', { available: availableResources, count: totalResources }),
    },
    {
      id: 'utilization',
      title: t('workspace.capacityUsed') || 'Công suất điều phối',
      value: avgUtilization,
      suffix: '%',
      inlineMeta: '',
      icon: Gauge,
      tone: avgUtilization > 100 ? 'danger' : avgUtilization >= 75 ? 'warning' : 'info',
      badge: avgUtilization > 100 ? (
        <span className="kpi-chip kpi-chip-danger">{t('resources.overloaded')}</span>
      ) : avgUtilization >= 75 ? (
        <span className="kpi-chip kpi-chip-warning">{t('dashboard.highWorkload')}</span>
      ) : (
        <span className="kpi-chip kpi-chip-neutral">{t('dashboard.balanced')}</span>
      ),
      percent: Math.min(avgUtilization, 100),
      strokeColor:
        avgUtilization > 100
          ? 'var(--status-danger)'
          : avgUtilization >= 75
          ? 'var(--status-warning)'
          : 'var(--brand-primary)',
      subLabel: t('dashboard.assigned'),
      subValue: `${totalWorkload}/${totalCapacity}h`,
    },
  ];

  return (
    <div className="dashboard-kpi-grid">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div key={card.id} className="dashboard-kpi-card">
            <div className="kpi-card-header">
              <div className="kpi-title-group">
                <span className={`kpi-icon-tile tone-${card.tone}`} aria-hidden="true">
                  <Icon size={15} strokeWidth={2} />
                </span>
                <span className="kpi-card-title">{card.title}</span>
              </div>
              {card.badge}
            </div>
            <div className="kpi-card-body">
              <div className="kpi-value-row">
                <span className="kpi-number">
                  {card.value}
                  {card.suffix && <span className="kpi-suffix">{card.suffix}</span>}
                  {card.inlineMeta && <span className="kpi-inline-meta">{card.inlineMeta}</span>}
                </span>
              </div>
              <div className="kpi-subrow">
                <div className="kpi-subtext-line">
                  <span className="kpi-subtext-muted">{card.subLabel}</span>
                  <strong className="kpi-subtext-strong">{card.subValue}</strong>
                </div>
                <Progress
                  percent={card.percent}
                  showInfo={false}
                  size="small"
                  strokeColor={card.strokeColor}
                  railColor="var(--border-subtle)"
                  className="kpi-mini-bar"
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
