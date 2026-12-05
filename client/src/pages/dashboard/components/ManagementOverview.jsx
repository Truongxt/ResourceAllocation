import { useState } from 'react';
import { Alert, Button, Card, Empty, Progress, Segmented, Space, Table, Tag, Typography } from 'antd';
import { ArrowRight, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ReferenceLine,
  ResponsiveContainer,
  Cell,
} from 'recharts';

const workloadColor = { red: '#dc2626', yellow: '#d97706', green: '#059669' };

const approvedSkills = (person) =>
  (person.skills || [])
    .filter((skill) => skill.evaluationStatus === 'approved' || skill.managerLevel)
    .slice(0, 2)
    .map((skill) => `${skill.name} L${skill.managerLevel || skill.level}`)
    .join(' · ') || 'Chưa có kỹ năng được duyệt';

function DepartmentTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const dept = payload[0].payload;
  return (
    <div className="dashboard-chart-tooltip">
      <div className="chart-tooltip-title">{dept.name}</div>
      <div className="chart-tooltip-row">
        <span>Công suất tuần:</span>
        <strong>{dept.utilizationRate}%</strong>
      </div>
      <div className="chart-tooltip-row">
        <span>Giờ tải / Định mức:</span>
        <strong>{dept.totalWorkload}/{dept.totalCapacity}h</strong>
      </div>
      <div className="chart-tooltip-row">
        <span>Quy mô:</span>
        <strong>
          {dept.personnelCount} người
          {dept.overloadedCount > 0 ? ` (${dept.overloadedCount} quá tải)` : ''}
        </strong>
      </div>
    </div>
  );
}

export default function ManagementOverview({ projects = [], productivity, loading, error }) {
  const navigate = useNavigate();
  const [peopleTab, setPeopleTab] = useState('overloaded');

  const departments = [...(productivity?.departments || [])].sort(
    (a, b) => (b.overloadedCount - a.overloadedCount) || (b.utilizationRate - a.utilizationRate)
  );
  const personnel = productivity?.personnel || [];
  const totalTasks = projects.reduce((sum, project) => sum + project.total, 0);
  const doneTasks = projects.reduce((sum, project) => sum + project.done, 0);
  const riskCount = projects.filter(
    (project) => project.overdue || project.blocked || project.unassigned
  ).length;
  const overloadedPeople = personnel.filter((person) => person.statusCode === 'red');
  const availablePeople = personnel.filter(
    (person) =>
      person.capacity > 0 &&
      person.utilizationRate < 60 &&
      person.statusCode !== 'red' &&
      person.availability !== 'unavailable' &&
      !person.isOnLeave
  );

  const visibleTab = overloadedPeople.length === 0 && peopleTab === 'overloaded'
    ? 'available'
    : peopleTab;

  const chartData = departments.slice(0, 6).map((dept) => ({
    ...dept,
    shortName: dept.name.length > 14 ? `${dept.name.slice(0, 14)}…` : dept.name,
  }));
  const chartHeight = Math.max(156, chartData.length * 42);

  return (
    <section className="management-overview" aria-label="Tổng quan điều hành">
      <div className="management-overview-heading">
        <div>
          <div className="management-overview-title-line">
            <Typography.Title level={4} style={{ margin: 0 }}>
              Toàn cảnh điều hành
            </Typography.Title>
            <div className="management-inline-stats">
              <span className="inline-stat-pill">
                <CheckCircle2 size={13} />
                {doneTasks}/{totalTasks} việc hoàn thành
              </span>
              {riskCount > 0 && (
                <span className="inline-stat-pill warn">
                  {riskCount} dự án cần lưu ý
                </span>
              )}
              {overloadedPeople.length > 0 && (
                <span className="inline-stat-pill danger">
                  <AlertTriangle size={13} />
                  {overloadedPeople.length} nhân sự quá tải
                </span>
              )}
            </div>
          </div>
          <Typography.Text type="secondary" style={{ fontSize: 12.5 }}>
            Tiến độ từng dự án và mức tải dự kiến theo tuần của các phòng ban trong phạm vi quản lý.
          </Typography.Text>
        </div>
        <Button
          size="small"
          onClick={() => navigate('/resources?tab=productivity')}
          className="management-balance-btn"
        >
          Xem cân bằng tải <ArrowRight size={14} style={{ marginLeft: 4 }} />
        </Button>
      </div>

      <div className="management-overview-grid">
        <Card
          title="Tiến độ theo dự án"
          extra={
            <Button type="link" size="small" onClick={() => navigate('/projects')}>
              Tất cả dự án
            </Button>
          }
          className="management-projects-card"
        >
          {projects.length ? (
            <Table
              size="small"
              rowKey="_id"
              dataSource={projects}
              scroll={{ x: 580 }}
              pagination={{ pageSize: 5, showSizeChanger: true, size: 'small' }}
              onRow={(project) => ({
                onClick: () => navigate(`/projects/${project._id}`),
                style: { cursor: 'pointer' },
              })}
              columns={[
                {
                  title: 'Dự án',
                  dataIndex: 'name',
                  render: (name, row) => (
                    <div className="project-cell">
                      <strong>{name}</strong>
                      <span>{row.code || row.status}</span>
                    </div>
                  ),
                },
                {
                  title: 'Tiến độ',
                  width: 155,
                  render: (_, row) =>
                    row.taskProgress === null ? (
                      <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                        Chưa có việc
                      </Typography.Text>
                    ) : (
                      <div className="project-progress-cell">
                        <Progress
                          percent={row.taskProgress}
                          size="small"
                          showInfo={false}
                          status={row.overdue ? 'exception' : 'normal'}
                        />
                        <span>
                          {row.done}/{row.total} ({row.taskProgress}%)
                        </span>
                      </div>
                    ),
                },
                { title: 'Đang làm', dataIndex: 'inProgress', width: 78, align: 'center' },
                { title: 'Chờ duyệt', dataIndex: 'review', width: 82, align: 'center' },
                {
                  title: 'Cảnh báo',
                  width: 155,
                  render: (_, row) => (
                    <Space wrap size={4}>
                      {row.overdue > 0 && <Tag color="error">{row.overdue} trễ</Tag>}
                      {row.blocked > 0 && <Tag color="volcano">{row.blocked} chặn</Tag>}
                      {row.unassigned > 0 && <Tag color="gold">{row.unassigned} trống</Tag>}
                      {!row.overdue && !row.blocked && !row.unassigned && (
                        <Typography.Text type="secondary">Ổn định</Typography.Text>
                      )}
                    </Space>
                  ),
                },
              ]}
            />
          ) : (
            <Empty description="Chưa có dự án trong phạm vi của bạn" />
          )}
        </Card>

        <Card
          title="Tải theo phòng ban"
          extra={
            <Button type="link" size="small" onClick={() => navigate('/resources?tab=productivity')}>
              Xem nhân sự
            </Button>
          }
          loading={loading}
          className="management-departments-card"
        >
          {error && (
            <Alert
              type="warning"
              showIcon
              title="Không tải được dữ liệu tải nhân sự"
              style={{ marginBottom: 12 }}
            />
          )}
          {!error && departments.length === 0 && !loading ? (
            <Empty description="Chưa có dữ liệu phòng ban" />
          ) : null}

          {departments.length > 0 && (
            <div className="department-chart-wrap">
              <div style={{ width: '100%', height: chartHeight }}>
                <ResponsiveContainer width="100%" height={chartHeight} initialDimension={{ width: 400, height: chartHeight }}>
                  <BarChart
                    data={chartData}
                    layout="vertical"
                    margin={{ top: 4, right: 20, left: 4, bottom: 4 }}
                    barSize={14}
                  >
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="var(--border-subtle)" />
                    <XAxis
                      type="number"
                      domain={[0, (max) => Math.max(110, Math.ceil(max / 10) * 10)]}
                      tickFormatter={(v) => `${v}%`}
                      tick={{ fontSize: 11, fill: 'var(--text-tertiary)' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      type="category"
                      dataKey="shortName"
                      width={96}
                      tick={{ fontSize: 12, fill: 'var(--text-primary)', fontWeight: 500 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <ReferenceLine
                      x={100}
                      stroke="#dc2626"
                      strokeDasharray="3 3"
                      strokeOpacity={0.6}
                    />
                    <RechartsTooltip content={<DepartmentTooltip />} cursor={{ fill: 'var(--surface-hover)' }} />
                    <Bar dataKey="utilizationRate" radius={[0, 6, 6, 0]}>
                      {chartData.map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={workloadColor[entry.statusCode] || '#1d4ed8'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="department-summary-chips">
                {departments.slice(0, 6).map((dept) => (
                  <span key={dept.name} className="dept-chip-item">
                    <i
                      className="dept-chip-dot"
                      style={{ backgroundColor: workloadColor[dept.statusCode] || '#1d4ed8' }}
                    />
                    <strong>{dept.name}</strong>
                    <span>{dept.utilizationRate}% ({dept.totalWorkload}/{dept.totalCapacity}h)</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {overloadedPeople.length > 0 && (
            <Alert
              type="error"
              showIcon
              icon={<AlertTriangle size={15} />}
              style={{ marginTop: 12 }}
              title={`${overloadedPeople.length} nhân sự cần san tải`}
              description={`Ưu tiên điều chuyển từ ${overloadedPeople
                .slice(0, 3)
                .map((person) => person.name)
                .join(', ')} sang nhân sự còn công suất.`}
            />
          )}

          <div className="management-people">
            <div className="management-people-toolbar">
              <span className="management-people-heading">Nhân sự cần chú ý</span>
              <Segmented
                size="small"
                value={visibleTab}
                onChange={setPeopleTab}
                options={[
                  { label: `Quá tải (${overloadedPeople.length})`, value: 'overloaded' },
                  { label: `Còn trống (${availablePeople.length})`, value: 'available' },
                ]}
              />
            </div>

            {visibleTab === 'overloaded' ? (
              overloadedPeople.length ? (
                overloadedPeople.slice(0, 3).map((person) => (
                  <div key={person._id} className="management-person-row">
                    <span>
                      <b>{person.name}</b>
                      <small>
                        {person.department} · {person.activeTasks} việc · Đúng hạn{' '}
                        {person.productivityScore === null
                          ? 'chưa đủ dữ liệu'
                          : `${person.productivityScore}%`}
                      </small>
                    </span>
                    <Tag color="error">{person.utilizationRate}% tải</Tag>
                  </div>
                ))
              ) : (
                <Typography.Text type="secondary" style={{ fontSize: 12.5 }}>
                  Không có nhân sự nào vượt quá 100% công suất tuần.
                </Typography.Text>
              )
            ) : availablePeople.length ? (
              availablePeople.slice(0, 3).map((person) => (
                <div key={person._id} className="management-person-row">
                  <span>
                    <b>{person.name}</b>
                    <small>
                      {person.department} · {approvedSkills(person)}
                    </small>
                  </span>
                  <Tag color="gold">{person.utilizationRate}% tải</Tag>
                </div>
              ))
            ) : (
              <Typography.Text type="secondary" style={{ fontSize: 12.5 }}>
                Chưa có nhân sự nào dưới 60% công suất trong phạm vi xem.
              </Typography.Text>
            )}
          </div>
        </Card>
      </div>
    </section>
  );
}
