import React from 'react';
import { Link } from 'react-router-dom';
import { Empty } from 'antd';
import {
  PieChart as PieChartIcon,
  Clock,
  Zap,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';

const STATUS_COLOR_MAP = {
  todo: { color: '#64748b', label: 'Cần làm' },
  in_progress: { color: '#2563eb', label: 'Đang làm' },
  review: { color: '#d97706', label: 'Chờ duyệt' },
  done: { color: '#059669', label: 'Hoàn thành' },
  blocked: { color: '#dc2626', label: 'Bị chặn' },
};

function DistributionTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;
  return (
    <div className="dashboard-chart-tooltip">
      <div className="chart-tooltip-title">{item.label}</div>
      <div className="chart-tooltip-row">
        <span>Số lượng:</span>
        <strong>{item.value} việc ({Math.round(item.percent)}%)</strong>
      </div>
    </div>
  );
}

function HoursTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;
  return (
    <div className="dashboard-chart-tooltip">
      <div className="chart-tooltip-title">{item.name}</div>
      <div className="chart-tooltip-row">
        <span>Khối lượng:</span>
        <strong>{item.hours} giờ</strong>
      </div>
    </div>
  );
}

export default function DashboardTaskAndHours({
  task = {},
  res = {},
  taskDistribution = [],
  recentOptimizations = [],
  t,
}) {
  const totalTasks = task.total || 0;
  const totalCapacity = Math.round(res.totalCapacity || 0);
  const totalWorkload = Math.round(res.totalWorkload || 0);
  const estimatedHours = Math.round(task.totalEstimatedHours || 0);
  const actualHours = Math.round(task.totalActualHours || 0);
  const avgUtilization = Math.round(res.avgUtilization || 0);

  const segments = taskDistribution.map((item) => {
    const percent = totalTasks > 0 ? (item.value / totalTasks) * 100 : 0;
    const cfg = STATUS_COLOR_MAP[item.key] || { color: '#94a3b8', label: item.label };
    return {
      key: item.key,
      label: item.label || cfg.label,
      value: item.value,
      percent,
      color: cfg.color,
    };
  });

  const nonZeroSegments = segments.filter((s) => s.value > 0);
  const hoursChartData = [
    { name: 'Ước tính', hours: estimatedHours, fill: '#64748b' },
    { name: 'Thực tế', hours: actualHours, fill: '#059669' },
    { name: 'Đang giao', hours: totalWorkload, fill: avgUtilization > 100 ? '#dc2626' : '#1d4ed8' },
    { name: 'Công suất', hours: totalCapacity, fill: '#cbd5e1' },
  ];

  const latestOpt = recentOptimizations && recentOptimizations.length > 0 ? recentOptimizations[0] : null;

  return (
    <div className="dashboard-detail-grid">
      {/* KHỐI 1: PHÂN BỔ TRẠNG THÁI CÔNG VIỆC (DONUT CHART) */}
      <section className="dashboard-card distribution-card">
        <div className="dashboard-card-header">
          <div className="dashboard-card-header-left">
            <div className="dashboard-header-icon icon-distribution">
              <PieChartIcon size={16} strokeWidth={2} />
            </div>
            <div>
              <h2 className="dashboard-card-title">{t('dashboard.taskDistribution')}</h2>
              <p className="dashboard-card-subtitle">Tỷ trọng công việc theo giai đoạn</p>
            </div>
          </div>
          <span className="distribution-total-badge">{totalTasks} việc</span>
        </div>

        {totalTasks > 0 ? (
          <div className="distribution-donut-layout">
            <div className="donut-canvas-box">
              <ResponsiveContainer width="100%" height={190} initialDimension={{ width: 200, height: 190 }}>
                <PieChart>
                  <Pie
                    data={nonZeroSegments}
                    dataKey="value"
                    nameKey="label"
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={80}
                    paddingAngle={2}
                    stroke="none"
                  >
                    {nonZeroSegments.map((entry) => (
                      <Cell key={entry.key} fill={entry.color} />
                    ))}
                  </Pie>
                  <RechartsTooltip content={<DistributionTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="donut-center-label" aria-hidden="true">
                <strong>{totalTasks}</strong>
                <span>Công việc</span>
              </div>
            </div>

            <div className="distribution-rows-list">
              {segments.map((seg) => {
                const percentInt = Math.round(seg.percent);
                return (
                  <Link
                    key={seg.key}
                    to={`/tasks?status=${seg.key}`}
                    className="distribution-item-row"
                  >
                    <div className="dist-label-side">
                      <span
                        className="dist-color-dot"
                        style={{ backgroundColor: seg.color }}
                      />
                      <span className="dist-label-text">{seg.label}</span>
                    </div>

                    <div className="dist-metrics-side">
                      <span className="dist-count">{seg.value}</span>
                      <span className="dist-percent">({percentInt}%)</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        ) : (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={t('dashboard.noTasks')}
            style={{ margin: '36px 0' }}
          />
        )}
      </section>

      {/* KHỐI 2: CÂN ĐỐI GIỜ CÔNG & NĂNG LỰC (BAR CHART + COMPACT METRICS) */}
      <section className="dashboard-card hours-card">
        <div className="dashboard-card-header">
          <div className="dashboard-card-header-left">
            <div className="dashboard-header-icon icon-hours">
              <Clock size={16} strokeWidth={2} />
            </div>
            <div>
              <h2 className="dashboard-card-title">{t('dashboard.workHours')}</h2>
              <p className="dashboard-card-subtitle">So sánh giờ công việc với công suất đội ngũ</p>
            </div>
          </div>
          <span
            className={`hours-utilization-badge ${
              avgUtilization > 100
                ? 'danger'
                : avgUtilization >= 75
                ? 'warning'
                : 'normal'
            }`}
          >
            {avgUtilization}% tải
          </span>
        </div>

        <div className="hours-content">
          <div className="hours-bar-chart-box">
            <ResponsiveContainer width="100%" height={148} initialDimension={{ width: 400, height: 148 }}>
              <BarChart data={hoursChartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }} barSize={28}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-subtle)" />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11.5, fill: 'var(--text-secondary)' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v) => `${v}h`}
                  tick={{ fontSize: 11, fill: 'var(--text-tertiary)' }}
                  axisLine={false}
                  tickLine={false}
                />
                <RechartsTooltip content={<HoursTooltip />} cursor={{ fill: 'var(--surface-hover)' }} />
                <Bar dataKey="hours" radius={[6, 6, 0, 0]}>
                  {hoursChartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="hours-metrics-strip">
            <div className="hours-metric-mini">
              <span>{t('dashboard.estimated')}</span>
              <strong>{estimatedHours}h</strong>
            </div>
            <div className="hours-metric-mini">
              <span>{t('dashboard.actual')}</span>
              <strong>{actualHours}h</strong>
            </div>
            <div className="hours-metric-mini">
              <span>{t('dashboard.currentWorkload')}</span>
              <strong>{totalWorkload}h</strong>
            </div>
            <div className="hours-metric-mini">
              <span>{t('dashboard.totalCapacity')}</span>
              <strong>{totalCapacity}h</strong>
            </div>
          </div>

          <div
            className={`hours-health-callout ${
              avgUtilization > 100 ? 'danger' : avgUtilization < 50 ? 'idle' : 'healthy'
            }`}
          >
            {avgUtilization > 100 ? (
              <>
                <AlertCircle size={14} className="health-icon" />
                <span>Vượt công suất tuần ({avgUtilization}%) — nên phân bổ lại bớt.</span>
              </>
            ) : avgUtilization < 50 ? (
              <>
                <CheckCircle2 size={14} className="health-icon" />
                <span>Còn dư {100 - avgUtilization}% công suất sẵn sàng nhận thêm việc.</span>
              </>
            ) : (
              <>
                <CheckCircle2 size={14} className="health-icon" />
                <span>Mức tải hợp lý ({avgUtilization}%) — cân bằng tốt, ít rủi ro kiệt sức.</span>
              </>
            )}
          </div>

          {latestOpt && (
            <div className="recent-opt-strip">
              <div className="recent-opt-left">
                <Zap size={14} style={{ color: 'var(--brand-primary)' }} />
                <span className="recent-opt-text">
                  Phương án gần nhất: <strong>{latestOpt.algorithm || 'GA'}</strong>
                  {latestOpt.fitness != null && ` · Fitness ${Math.round(latestOpt.fitness * 100)}%`}
                </span>
              </div>
              <Link to="/optimization" className="recent-opt-link">
                Xem kế hoạch <ArrowRight size={13} />
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
