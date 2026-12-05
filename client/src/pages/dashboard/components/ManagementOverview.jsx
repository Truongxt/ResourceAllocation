import { useState } from 'react';
import { Alert, Avatar, Button, Card, Empty, Progress, Segmented, Space, Table, Tag, Tooltip, Typography } from 'antd';
import { ArrowRight, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const getDeptColor = (dept) => {
  if (dept.utilizationRate > 100 || dept.statusCode === 'red') return '#dc2626';
  if (dept.utilizationRate >= 86) return '#d97706';
  if (dept.utilizationRate >= 60) return '#059669';
  if (dept.utilizationRate > 0) return '#2563eb';
  return '#cbd5e1';
};

const getInitials = (name) => {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
};

const approvedSkills = (person) =>
  (person.skills || [])
    .filter((skill) => skill.evaluationStatus === 'approved' || skill.managerLevel)
    .slice(0, 2)
    .map((skill) => `${skill.name} L${skill.managerLevel || skill.level}`)
    .join(' · ') || 'Chưa có kỹ năng được duyệt';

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
            <div className="dept-meter-list">
              {departments.slice(0, 6).map((dept) => {
                const barColor = getDeptColor(dept);
                const widthPct = dept.utilizationRate > 0 ? Math.max(Math.min(dept.utilizationRate, 100), 3) : 0;
                return (
                  <Tooltip
                    key={dept.name}
                    title={`${dept.name}: ${dept.totalWorkload}/${dept.totalCapacity} giờ/tuần (${dept.personnelCount} nhân sự)`}
                  >
                    <div className="dept-meter-row">
                      <div className="dept-meter-top">
                        <div className="dept-meter-name">
                          <span className="dept-chip-dot" style={{ backgroundColor: barColor }} />
                          <strong>{dept.name}</strong>
                          <span className="dept-meter-headcount">{dept.personnelCount} người</span>
                        </div>
                        <div className="dept-meter-values">
                          <span className="dept-meter-hours">
                            {dept.totalWorkload}/{dept.totalCapacity}h
                          </span>
                          <strong
                            className="dept-meter-pct"
                            style={{ color: dept.utilizationRate > 100 ? '#dc2626' : 'var(--text-primary)' }}
                          >
                            {dept.utilizationRate}%
                          </strong>
                        </div>
                      </div>
                      <div
                        className="dept-meter-track"
                        role="img"
                        aria-label={`${dept.name}: ${dept.utilizationRate}% công suất`}
                      >
                        {widthPct > 0 && (
                          <div
                            className="dept-meter-fill"
                            style={{ width: `${widthPct}%`, backgroundColor: barColor }}
                          />
                        )}
                        <span className="dept-meter-target" title="Ngưỡng cân bằng 85%" />
                      </div>
                    </div>
                  </Tooltip>
                );
              })}
              <div className="dept-meter-legend">
                <span>Đơn vị: giờ công tuần / định mức</span>
                <span>Vạch mốc: 85% công suất tối ưu</span>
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
                    <div className="management-person-identity">
                      <Avatar size={28} className="management-person-avatar danger">
                        {getInitials(person.name)}
                      </Avatar>
                      <span>
                        <b>{person.name}</b>
                        <small>
                          {person.department} · {person.activeTasks} việc · Đúng hạn{' '}
                          {person.productivityScore === null
                            ? 'chưa đủ dữ liệu'
                            : `${person.productivityScore}%`}
                        </small>
                      </span>
                    </div>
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
                  <div className="management-person-identity">
                    <Avatar size={28} className="management-person-avatar">
                      {getInitials(person.name)}
                    </Avatar>
                    <span>
                      <b>{person.name}</b>
                      <small>
                        {person.department} · {approvedSkills(person)}
                      </small>
                    </span>
                  </div>
                  <Tag color={person.utilizationRate > 0 ? 'blue' : 'default'}>
                    {person.utilizationRate}% tải
                  </Tag>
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
