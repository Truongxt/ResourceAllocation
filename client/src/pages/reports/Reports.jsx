import { t as translate } from 'i18next';
import MetricStrip from '../../components/common/MetricStrip';
import PageGuideButton from '../../components/common/PageGuideButton';
import { Users, Gauge, Flame, AlertTriangle } from 'lucide-react';
import {
  ComposedChart,
  Bar,
  Line,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
} from 'recharts';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Row,
  Col,
  Card,
  Tabs,
  Table,
  Statistic,
  Progress,
  Tag,
  Button,
  Space,
  Typography,
  Spin,
  Empty,
  Alert,
  Segmented,
  Select,
  Tooltip,
} from 'antd';
import {
  DownloadOutlined,
  PrinterOutlined,
  ReloadOutlined,
  TeamOutlined,
  PieChartOutlined,
  ProjectOutlined,
  WarningOutlined,
  LineChartOutlined,
  TrophyOutlined,
} from '@ant-design/icons';
import analyticsService from '../../services/analyticsService';
import ExecutiveReportModal from '../../components/reports/ExecutiveReportModal';
import PerformanceReport from '../../components/reports/PerformanceReport';
import { downloadCsv } from '../../utils/csv';
import { formatDayMonth } from '../../i18n/format';
import './Reports.css';

const { Title, Text } = Typography;

const BURNOUT_COLORS = { high: 'error', medium: 'warning', low: 'success' };

/**
 * Nhãn một mốc thời gian.
 *
 * Server chỉ trả `start`; nhãn dựng ở đây vì "Tuần" và "Week" là chuyện hiển thị.
 * `bare` bỏ tiền tố khi nhãn nằm dày đặc dưới trục — chỗ đó không đủ chỗ, mà
 * lặp lại "Tuần" trên từng cột cũng không thêm thông tin gì.
 */
const bucketLabel = (bucket, granularity, t, { bare = false } = {}) => {
  const date = formatDayMonth(bucket?.start);
  if (granularity !== 'week' || bare) return date;
  return t('reports.weekOf', { date });
};

/**
 * Màu một ô trong dải nhiệt theo thời gian.
 * Capacity bằng 0 mà vẫn có tải là trường hợp riêng — không phải "quá tải nhiều phần
 * trăm" mà là được giao việc rơi vào ngày nghỉ, nên tô màu khác hẳn.
 */
function heatColor(load, capacity) {
  if (capacity <= 0) return load > 0 ? '#7f1d1d' : '#f1f5f9';
  const ratio = load / capacity;
  if (ratio === 0) return '#f1f5f9';
  if (ratio <= 0.7) return '#a7f3d0';
  if (ratio <= 1) return '#34d399';
  if (ratio <= 1.2) return '#fbbf24';
  return '#ef4444';
}

const heatTitle = (label, load, capacity, t) => {
  if (capacity <= 0) {
    return load > 0 ? t('reports.heat.noWorkday', { label, load }) : t('reports.heat.off', { label });
  }
  return t('reports.heat.normal', {
    label,
    load,
    capacity,
    percent: Math.round((load / capacity) * 100),
  });
};

export default function Reports() {
  const { t } = useTranslation();
  const [utilData, setUtilData] = useState(null);
  const [taskData, setTaskData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('utilization');
  const [trend, setTrend] = useState(null);
  const [trendLoading, setTrendLoading] = useState(false);
  const [granularity, setGranularity] = useState('week');
  const [trendProject, setTrendProject] = useState('');
  const [performance, setPerformance] = useState(null);
  const [reportModalOpen, setReportModalOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [utilRes, taskRes] = await Promise.all([
        analyticsService.getUtilization(),
        analyticsService.getTaskAnalytics(),
      ]);
      setUtilData(utilRes.data.data);
      setTaskData(taskRes.data.data);
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }, []);

  const loadTrend = useCallback(async () => {
    setTrendLoading(true);
    try {
      const res = await analyticsService.getWorkloadTrend({
        granularity,
        ...(trendProject ? { projectId: trendProject } : {}),
      });
      setTrend(res.data.data.trend);
    } catch {
      setTrend(null);
    } finally {
      setTrendLoading(false);
    }
  }, [granularity, trendProject]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    loadTrend();
  }, [loadTrend]);

  // Tab nào có số liệu thì mới xuất được; đang tải hoặc trống thì khóa nút thay vì bấm không ra gì.
  const canExport = Boolean({
    utilization: utilData?.resources?.length,
    departments: utilData?.departments?.length,
    projects: taskData?.byProject?.length,
    trend: !trendLoading && trend?.buckets?.length,
    performance: performance?.people?.length,
  }[activeTab]);

  const exportCSV = (type) => {
    // Tiêu đề cột là chuỗi i18n nối bằng dấu phẩy; tách ra để `toCsv` escape từng ô.
    const header = (key) => t(key).split(',');
    let rows = null;
    if (type === 'utilization') {
      rows = [header('reports.csv.utilHeader')];
      for (const r of utilData.resources) {
        const risk = t(`reports.burnout.${r.burnoutRisk}`, { defaultValue: r.burnoutRisk });
        rows.push([r.name, r.department, r.position, r.capacity, r.workload, r.utilization, risk, r.taskCount]);
      }
    } else if (type === 'departments') {
      rows = [[t('reports.columns.department'), t('reports.columns.resource'), `${t('reports.avgUtilShort')} (%)`]];
      for (const dept of utilData.departments) {
        rows.push([dept.name, dept.count, dept.utilization]);
      }
    } else if (type === 'projects') {
      rows = [header('reports.csv.projectHeader')];
      for (const p of taskData.byProject) {
        rows.push([p.projectName, p.count, p.done, p.totalHours, `${Math.round(p.completion)}%`]);
      }
    } else if (type === 'trend') {
      // Mỗi mốc thời gian một cột, để dán thẳng vào Excel rồi vẽ lại được.
      const loadRow = t('reports.csv.loadRow');
      const capacityRow = t('reports.csv.capacityRow');
      const totalRow = t('reports.csv.totalRow');
      rows = [[...header('reports.csv.trendHeader'), ...trend.buckets.map((b) => bucketLabel(b, trend.granularity, t))]];
      for (const row of trend.resources) {
        rows.push([row.name, loadRow, ...row.load]);
        rows.push([row.name, capacityRow, ...row.capacity]);
      }
      rows.push([totalRow, loadRow, ...trend.totals.map((point) => point.load)]);
      rows.push([totalRow, capacityRow, ...trend.totals.map((point) => point.capacity)]);
    } else if (type === 'performance') {
      const counts = ['total', 'onTime', 'late', 'failed', 'overdue', 'pendingReview', 'extensions'];
      const title = (key) => t(`reports.performance.columns.${key}`);
      rows = [[title('person'), t('reports.columns.department'), ...counts.map(title), `${title('onTimeRate')} (%)`]];
      for (const person of performance.people) {
        rows.push([person.user?.name, person.department, ...counts.map((key) => person[key]), person.onTimeRate]);
      }
    }

    downloadCsv(`report_${type}_${new Date().toISOString().slice(0, 10)}.csv`, rows);
  };

  const resourceColumns = [
    {
      title: t('reports.columns.resource'),
      dataIndex: 'name',
      key: 'name',
      render: (name, record) => (
        <div>
          <Text strong>{name}</Text>
          <br />
          <Text type="secondary" style={{ fontSize: 12 }}>{record.position}</Text>
        </div>
      ),
    },
    {
      title: t('reports.columns.department'),
      dataIndex: 'department',
      key: 'department',
      render: (dept) => (dept ? <Text>{dept}</Text> : '—'),
    },
    {
      title: t('reports.columns.workloadCapacity'),
      key: 'capacity',
      render: (_, r) => (
        <Text type="secondary" style={{ fontSize: 13 }}>
          {r.workload || 0}h / <strong>{r.capacity || 40}h</strong>
        </Text>
      ),
    },
    {
      title: t('reports.columns.utilization'),
      dataIndex: 'utilization',
      key: 'utilization',
      width: 220,
      render: (util) => {
        const color = util > 100 ? '#ef4444' : util > 80 ? '#f59e0b' : '#10b981';
        return (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
              <Text strong style={{ color, fontSize: 12 }}>{util}%</Text>
            </div>
            <Progress percent={Math.min(util, 100)} showInfo={false} strokeColor={color} size="small" />
          </div>
        );
      },
    },
    {
      title: t('reports.columns.burnout'),
      dataIndex: 'burnoutRisk',
      key: 'burnoutRisk',
      render: (risk) => (
        <Tag color={BURNOUT_COLORS[risk] || 'default'}>
          {t(`reports.burnout.${risk}`, { defaultValue: risk })}
        </Tag>
      ),
    },
    {
      title: t('reports.columns.taskCount'),
      dataIndex: 'taskCount',
      key: 'taskCount',
      render: (count) => <span className="tabular-nums" style={{ fontWeight: 600 }}>{count || 0} {translate('resources.tasks2')}</span>,
    },
  ];

  const projectColumns = [
    {
      title: t('common.project'),
      dataIndex: 'projectName',
      key: 'name',
      render: (name) => <Text strong>{name}</Text>,
    },
    {
      title: t('reports.columns.taskTotal'),
      dataIndex: 'count',
      key: 'count',
    },
    {
      title: t('reports.columns.completed'),
      dataIndex: 'done',
      key: 'done',
      render: (done, r) => `${done} / ${r.count}`,
    },
    {
      title: t('reports.columns.totalHours'),
      dataIndex: 'totalHours',
      key: 'totalHours',
      render: (h) => `${h || 0}h`,
    },
    {
      title: t('reports.columns.completion'),
      dataIndex: 'completion',
      key: 'completion',
      width: 200,
      render: (comp = 0) => (
        <Progress percent={Math.round(comp)} size="small" status={comp === 100 ? 'success' : 'active'} />
      ),
    },
  ];

  return (
    <div className="workspace-page">
      {/* Header */}
      <div className="page-heading">
        <div>
          <Title level={3} style={{ marginBottom: 4 }}>{t('reports.title')}</Title>
          <Text type="secondary">{t('reports.subtitle')}</Text>
        </div>
        <Space wrap>
          <PageGuideButton
            title={translate('reports.reportsGuide')}
            lead={translate('reports.reviewCapacityWorkloadTrendsAndReportExports')}
            steps={[
              { title: translate('reports.assessOverloadRisk'), desc: translate('reports.thePerformanceTabClassifiesRiskByOpen') },
              { title: translate('reports.trendsAndHeatmap'), desc: translate('reports.useTrendsToCompareWeeklyOrDaily') },
              { title: translate('reports.exportReports'), desc: translate('reports.selectExportCsvForRawDataOr') },
            ]}
          />
          <Button icon={<DownloadOutlined />} disabled={!canExport} onClick={() => exportCSV(activeTab)}>
            {t('reports.exportCsv')}
          </Button>
          <Button
            type="primary"
            icon={<PrinterOutlined />}
            onClick={() => setReportModalOpen(true)}
            style={{
              background: 'var(--brand-primary)',
              fontWeight: 600,
            }}
          >
            {translate('reports.summaryReportPrintPdf')}
          </Button>
          <Button icon={<ReloadOutlined />} onClick={load} title={t('common.reload')} />
        </Space>
      </div>

      <Spin spinning={loading}>
        {/* Summary Stats */}
        {utilData?.summary && (
          <MetricStrip items={[
            { label: t('reports.stats.totalResources'), value: utilData.summary.totalResources, icon: Users, tone: 'info' },
            { label: t('workspace.capacityUsed'), value: Math.round(utilData.summary.avgUtilization || 0) + '%', icon: Gauge, tone: (utilData.summary.avgUtilization || 0) > 100 ? 'danger' : (utilData.summary.avgUtilization || 0) >= 75 ? 'warning' : 'success' },
            { label: t('resources.overloaded'), value: utilData.summary.overloaded || 0, danger: utilData.summary.overloaded > 0, icon: AlertTriangle, tone: 'danger' },
            { label: t('workspace.highLoad'), value: utilData.summary.highBurnout || 0, danger: utilData.summary.highBurnout > 0, icon: Flame, tone: 'danger' },
          ]} />
        )}

        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          type="line"
          items={[
            {
              key: 'utilization',
              label: (
                <span>
                  <TeamOutlined /> {t('reports.tabs.utilization')} ({utilData?.resources?.length || 0})
                </span>
              ),
              children: (
                <div className="saas-card" style={{ overflow: 'hidden' }}>
                  <Table
                    scroll={{ x: 800 }}
                    columns={resourceColumns}
                    dataSource={utilData?.resources || []}
                    rowKey="id"
                    pagination={{ pageSize: 10 }}
                  />
                </div>
              ),
            },
            {
              key: 'departments',
              label: (
                <span>
                  <PieChartOutlined /> {t('reports.tabs.departments')} ({utilData?.departments?.length || 0})
                </span>
              ),
              children: (
                <Row gutter={[16, 16]}>
                  {(utilData?.departments || []).map((dept) => (
                    <Col xs={24} sm={12} lg={8} key={dept.name}>
                      <Card title={dept.name} hoverable>
                        <Space orientation="vertical" style={{ width: '100%' }} size="small">
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Text type="secondary">{t('reports.columns.resource')}:</Text>
                            <Text strong>{t('reports.peopleCount', { count: dept.count })}</Text>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Text type="secondary">{t('reports.avgUtilShort')}:</Text>
                            <Text strong style={{ color: dept.utilization > 100 ? '#ef4444' : '#10b981' }}>
                              {dept.utilization}%
                            </Text>
                          </div>
                          <Progress
                            percent={Math.min(dept.utilization, 100)}
                            strokeColor={dept.utilization > 100 ? '#ef4444' : '#0284c7'}
                            size="small"
                          />
                        </Space>
                      </Card>
                    </Col>
                  ))}
                </Row>
              ),
            },
            {
              key: 'projects',
              label: (
                <span>
                  <ProjectOutlined /> {t('reports.tabs.projects')} ({taskData?.byProject?.length || 0})
                </span>
              ),
              children: (
                <Card styles={{ body: { padding: 0 } }}>
                  <Table
                    scroll={{ x: 740 }}
                    columns={projectColumns}
                    dataSource={taskData?.byProject || []}
                    rowKey="projectId"
                    pagination={{ pageSize: 10 }}
                  />
                </Card>
              ),
            },
            {
              key: 'trend',
              label: (
                <span>
                  <LineChartOutlined /> {t('reports.tabs.trend')}
                </span>
              ),
              children: (
                <Spin spinning={trendLoading}>
                  <Space orientation="vertical" style={{ width: '100%' }} size="middle">
                    <Card styles={{ body: { padding: '12px 16px' } }}>
                      <Space wrap size={16}>
                        <Segmented
                          value={granularity}
                          onChange={setGranularity}
                          options={[
                            { label: t('reports.byDay'), value: 'day' },
                            { label: t('reports.byWeek'), value: 'week' },
                          ]}
                        />
                        <Select
                          style={{ minWidth: 240 }}
                          placeholder={t('gantt.allProjects')}
                          value={trendProject || undefined}
                          onChange={(value) => setTrendProject(value || '')}
                          allowClear
                          options={(taskData?.byProject || []).map((p) => ({
                            value: p._id,
                            label: p.projectCode ? `${p.projectCode} — ${p.projectName}` : p.projectName,
                          }))}
                        />
                      </Space>
                    </Card>

                    <Alert
                      type="info"
                      showIcon
                      message={t('reports.commitmentNotice.title')}
                      description={t('reports.commitmentNotice.body')}
                    />

                    {trend?.buckets?.length ? (
                      <>
                        {trend.truncated && (
                          <Alert
                            type="warning"
                            showIcon
                            message={t('reports.truncated.title')}
                            description={t('reports.truncated.body')}
                          />
                        )}
                        {((trend.excluded?.unscheduledHours || 0) > 0 || (trend.excluded?.unassignedHours || 0) > 0) && (
                          <Alert
                            type="warning"
                            showIcon
                            title={t('reports.excluded.title')}
                            description={
                              <>
                                {(trend.excluded?.unscheduledHours || 0) > 0 && (
                                  <div>
                                    {t('reports.excluded.unscheduled', {
                                      hours: trend.excluded.unscheduledHours,
                                      count: trend.excluded.unscheduledTasks,
                                    })}
                                  </div>
                                )}
                                {(trend.excluded?.unassignedHours || 0) > 0 && (
                                  <div>
                                    {t('reports.excluded.unassigned', {
                                      hours: trend.excluded.unassignedHours,
                                      count: trend.excluded.unassignedTasks,
                                    })}
                                  </div>
                                )}
                                {t('reports.excluded.footer')}
                              </>
                            }
                          />
                        )}

                        <Card
                          title={t('reports.loadVsCapacity')}
                          extra={
                            <Space size={16}>
                              <Text type="secondary" style={{ fontSize: 12 }}>
                                {t('reports.legendBars')}
                              </Text>
                              <Text type="secondary" style={{ fontSize: 12 }}>
                                {trend.granularity === 'week'
                                  ? t('reports.groupedByWeek')
                                  : t('reports.groupedByDay')}
                              </Text>
                            </Space>
                          }
                        >
                          {(() => {
                            const totals = trend.totals || [];
                            const chartPoints = totals.map((point, index) => {
                              const bucket = trend.buckets[index];
                              const load = Math.round((point.load || 0) * 10) / 10;
                              const capacity = Math.round((point.capacity || 0) * 10) / 10;
                              return {
                                key: bucket?.key || index,
                                label: bucketLabel(bucket, trend.granularity, t, { bare: true }),
                                fullLabel: bucketLabel(bucket, trend.granularity, t),
                                load,
                                capacity,
                                over: capacity > 0 ? load > capacity : load > 0,
                              };
                            });

                            return (
                              <div style={{ width: '100%', height: 240 }}>
                                <ResponsiveContainer width="100%" height={240} initialDimension={{ width: 640, height: 240 }}>
                                  <ComposedChart data={chartPoints} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-subtle)" />
                                    <XAxis
                                      dataKey="label"
                                      tick={{ fontSize: 11, fill: 'var(--text-tertiary)' }}
                                      axisLine={false}
                                      tickLine={false}
                                      minTickGap={16}
                                    />
                                    <YAxis
                                      tickFormatter={(v) => `${v}h`}
                                      tick={{ fontSize: 11, fill: 'var(--text-tertiary)' }}
                                      axisLine={false}
                                      tickLine={false}
                                    />
                                    <RechartsTooltip
                                      content={({ active, payload }) => {
                                        if (!active || !payload || !payload.length) return null;
                                        const pt = payload[0].payload;
                                        return (
                                          <div
                                            style={{
                                              background: 'var(--surface-card)',
                                              border: '1px solid var(--border-highlight)',
                                              borderRadius: 8,
                                              padding: '8px 11px',
                                              boxShadow: 'var(--shadow-card-hover)',
                                              fontSize: 12,
                                              color: 'var(--text-primary)',
                                            }}
                                          >
                                            {heatTitle(pt.fullLabel, pt.load, pt.capacity, t)}
                                          </div>
                                        );
                                      }}
                                      cursor={{ fill: 'var(--surface-hover)' }}
                                    />
                                    <Bar dataKey="load" radius={[4, 4, 0, 0]} maxBarSize={32}>
                                      {chartPoints.map((entry) => (
                                        <Cell key={entry.key} fill={entry.over ? '#dc2626' : '#2563eb'} />
                                      ))}
                                    </Bar>
                                    <Line
                                      type="monotone"
                                      dataKey="capacity"
                                      stroke="#64748b"
                                      strokeWidth={2}
                                      strokeDasharray="4 4"
                                      dot={false}
                                    />
                                  </ComposedChart>
                                </ResponsiveContainer>
                              </div>
                            );
                          })()}
                        </Card>

                        <Card styles={{ body: { padding: 0 } }} title={t('reports.perPerson')}>
                          <Table
                            size="small"
                            rowKey="_id"
                            dataSource={trend.resources}
                            pagination={{ pageSize: 10, showSizeChanger: false }}
                            scroll={{ x: 'max-content' }}
                            columns={[
                              {
                                title: t('reports.columns.resource'),
                                dataIndex: 'name',
                                key: 'name',
                                width: 190,
                                render: (name, row) => (
                                  <div style={{ lineHeight: 1.35 }}>
                                    <Text strong style={{ fontSize: 13 }}>{name}</Text>
                                    <br />
                                    <Text type="secondary" style={{ fontSize: 11 }}>{row.position}</Text>
                                  </div>
                                ),
                              },
                              {
                                title: t('reports.columns.peak'),
                                dataIndex: 'peakUtilization',
                                key: 'peak',
                                width: 110,
                                render: (peak, row) =>
                                  row.worksWhileUnavailable ? (
                                    <Tag color="error">{t('reports.assignedOnDayOff')}</Tag>
                                  ) : (
                                    <Tag color={peak > 120 ? 'error' : peak > 100 ? 'warning' : 'success'}>
                                      {peak}%
                                    </Tag>
                                  ),
                              },
                              {
                                title: t('reports.columns.strip', { count: trend.buckets.length }),
                                key: 'strip',
                                render: (_, row) => (
                                  <div style={{ display: 'flex', gap: 1 }}>
                                    {(row.load || []).map((load, index) => {
                                      const bucket = trend.buckets[index];
                                      if (!bucket) return null;
                                      const cap = (row.capacity || [])[index] ?? 0;
                                      return (
                                      <Tooltip
                                        key={bucket.key || index}
                                        title={heatTitle(
                                          bucketLabel(bucket, trend.granularity, t),
                                          load,
                                          cap,
                                          t
                                        )}
                                      >
                                        <div
                                          style={{
                                            width: 10,
                                            height: 22,
                                            borderRadius: 2,
                                            background: heatColor(load, cap),
                                          }}
                                        />
                                      </Tooltip>
                                      );
                                    })}
                                  </div>
                                ),
                              },
                            ]}
                          />
                        </Card>
                      </>
                    ) : (
                      <Card>
                        <Empty
                          description={t('reports.noTrend')}
                          image={Empty.PRESENTED_IMAGE_SIMPLE}
                        />
                      </Card>
                    )}
                  </Space>
                </Spin>
              ),
            },
            {
              key: 'performance',
              label: (
                <span>
                  <TrophyOutlined /> {t('reports.tabs.performance')}
                </span>
              ),
              // Chỉ dựng khi mở tab: component tự gọi API, không cần gọi lúc trang vừa tải.
              children: activeTab === 'performance' ? <PerformanceReport onData={setPerformance} /> : null,
            },
          ]}
        />
      </Spin>

      {/* Modal Báo Cáo Tổng Hợp Chuẩn A4 / Xuất PDF */}
      <ExecutiveReportModal
        open={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        utilData={utilData}
        taskData={taskData}
      />
    </div>
  );
}
