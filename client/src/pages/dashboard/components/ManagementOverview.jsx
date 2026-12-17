import { useTranslation } from 'react-i18next';
import { projectStatusLabel } from '../../../i18n/enums';
import { useState } from 'react';
import { Alert, Avatar, Button, Card, Empty, Progress, Segmented, Space, Table, Tag, Tooltip, Typography } from 'antd';
import { ArrowRight, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const getDeptColor = (dept) => {
  if (dept.utilizationRate > 100 || dept.statusCode === 'red') return '#dc2626';
  if (dept.utilizationRate >= 86) return '#d97706';
  if (dept.utilizationRate >= 50) return '#059669';
  if (dept.utilizationRate > 0) return '#2563eb';
  return '#cbd5e1';
};

const getInitials = (name) => {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
};

const approvedSkills = (person, t) =>
  (person.skills || [])
    .filter((skill) => skill.evaluationStatus === 'approved' || skill.managerLevel)
    .slice(0, 2)
    .map((skill) => `${skill.name} L${skill.managerLevel || skill.level}`)
    .join(' · ') || t('dashboard.noApprovedSkillsYet');

export default function ManagementOverview({ projects = [], productivity, loading, error }) {
  const { t } = useTranslation();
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
      person.utilizationRate < 50 &&
      person.statusCode !== 'red' &&
      person.availability !== 'unavailable' &&
      !person.isOnLeave
  );

  const visibleTab = overloadedPeople.length === 0 && peopleTab === 'overloaded'
    ? 'available'
    : peopleTab;

  return (
    <section className="management-overview" aria-label={t('dashboard.managementOverview')}>
      <div className="management-overview-heading">
        <div>
          <div className="management-overview-title-line">
            <Typography.Title level={4} style={{ margin: 0 }}>
              {t('dashboard.teamOverview')}
            </Typography.Title>
            <div className="management-inline-stats">
              <span className="inline-stat-pill">
                <CheckCircle2 size={13} />
                {t('dashboard.completed', { done: doneTasks, count: totalTasks })}
              </span>
              {riskCount > 0 && (
                <span className="inline-stat-pill warn">
                  {t('dashboard.atRisk', { count: riskCount })}
                </span>
              )}
              {overloadedPeople.length > 0 && (
                <span className="inline-stat-pill danger">
                  <AlertTriangle size={13} />
                  {t('dashboard.overload', { count: overloadedPeople.length })}
                </span>
              )}
            </div>
          </div>
          <Typography.Text type="secondary" style={{ fontSize: 12.5 }}>
            {t('dashboard.teamOverviewDescription')}
          </Typography.Text>
        </div>
        <Button
          size="small"
          onClick={() => navigate('/resources?tab=productivity')}
          className="management-balance-btn"
        >
          {t('dashboard.viewWorkloadBalance')} <ArrowRight size={14} style={{ marginLeft: 4 }} />
        </Button>
      </div>

      <div className="management-overview-grid">
        <Card
          title={t('dashboard.projectProgress')}
          extra={
            <Button type="link" size="small" onClick={() => navigate('/projects')}>
              {t('optimization.allProjects')}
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
                  title: t('common.project'),
                  dataIndex: 'name',
                  render: (name, row) => (
                    <div className="project-cell">
                      <strong>{name}</strong>
                      <span>{row.code || projectStatusLabel(row.status) || row.status}</span>
                    </div>
                  ),
                },
                {
                  title: t('gantt.progress'),
                  width: 155,
                  render: (_, row) =>
                    row.taskProgress === null ? (
                      <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                        {t('dashboard.projectEmpty')}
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
                { title: t('enums.taskStatus.in_progress'), dataIndex: 'inProgress', width: 92, align: 'center' },
                { title: t('reports.performance.columns.pendingReview'), dataIndex: 'review', width: 86, align: 'center' },
                {
                  title: t('dashboard.alerts'),
                  width: 155,
                  render: (_, row) => (
                    <Space wrap size={4}>
                      {row.overdue > 0 && <Tag color="error">{row.overdue} {t('dashboard.overdue')}</Tag>}
                      {row.blocked > 0 && <Tag color="volcano">{row.blocked} {t('dashboard.blocked')}</Tag>}
                      {row.unassigned > 0 && <Tag color="gold">{row.unassigned} {t('dashboard.unassigned')}</Tag>}
                      {!row.overdue && !row.blocked && !row.unassigned && (
                        <Typography.Text type="secondary">{t('dashboard.onTrack')}</Typography.Text>
                      )}
                    </Space>
                  ),
                },
              ]}
            />
          ) : (
            <Empty description={t('dashboard.noProjectsInYourScope')} />
          )}
        </Card>

        <Card
          title={t('dashboard.workloadByDepartment')}
          extra={
            <Button type="link" size="small" onClick={() => navigate('/resources?tab=productivity')}>
              {t('dashboard.viewResources')}
            </Button>
          }
          loading={loading}
          className="management-departments-card"
        >
          {error && (
            <Alert
              type="warning"
              showIcon
              title={t('dashboard.unableToLoadWorkloadData')}
              style={{ marginBottom: 12 }}
            />
          )}
          {!error && departments.length === 0 && !loading ? (
            <Empty description={t('dashboard.noDepartmentDataYet')} />
          ) : null}

          {departments.length > 0 && (
            <div className="dept-meter-list">
              {departments.slice(0, 6).map((dept) => {
                const barColor = getDeptColor(dept);
                const widthPct = dept.utilizationRate > 0 ? Math.max(Math.min(dept.utilizationRate, 100), 3) : 0;
                return (
                  <Tooltip
                    key={dept.name}
                    title={t('dashboard.deptHours', { department: dept.name, load: dept.totalWorkload, capacity: dept.totalCapacity, count: dept.personnelCount })}
                  >
                    <div className="dept-meter-row">
                      <div className="dept-meter-top">
                        <div className="dept-meter-name">
                          <span className="dept-chip-dot" style={{ backgroundColor: barColor }} />
                          <strong>{dept.name}</strong>
                          <span className="dept-meter-headcount">{t('reports.peopleCount', { count: dept.personnelCount })}</span>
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
                        aria-label={t('dashboard.deptUsage', { department: dept.name, value: dept.utilizationRate })}
                      >
                        {widthPct > 0 && (
                          <div
                            className="dept-meter-fill"
                            style={{ width: `${widthPct}%`, backgroundColor: barColor }}
                          />
                        )}
                        <span className="dept-meter-target" title={t('dashboard.capacityTarget')} />
                      </div>
                    </div>
                  </Tooltip>
                );
              })}
              <div className="dept-meter-legend">
                <span>{t('dashboard.weeklyHoursCapacity')}</span>
                <span>{t('dashboard.targetMarkerAt85OfCapacity')}</span>
              </div>
            </div>
          )}

          {overloadedPeople.length > 0 && (
            <Alert
              type="error"
              showIcon
              icon={<AlertTriangle size={15} />}
              style={{ marginTop: 12 }}
              title={t('dashboard.redistribute', { count: overloadedPeople.length })}
              description={t('dashboard.peopleToHelp', { names: overloadedPeople.slice(0, 3).map(person => person.name).join(', ') })}
            />
          )}

          <div className="management-people">
            <div className="management-people-toolbar">
              <span className="management-people-heading">{t('dashboard.peopleToReview')}</span>
              <Segmented
                size="small"
                value={visibleTab}
                onChange={setPeopleTab}
                options={[
                  { label: t('dashboard.overloadedTab', { count: overloadedPeople.length }), value: 'overloaded' },
                  { label: t('dashboard.availableTab', { count: availablePeople.length }), value: 'available' },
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
                          {person.department && <>{person.department} · </>}
                          {t('dashboard.tasks', { count: person.activeTasks ?? 0 })} {t('dashboard.onTime')}{' '}
                          {person.productivityScore == null
                            ? t('dashboard.insufficientData')
                            : `${person.productivityScore}%`}
                        </small>
                      </span>
                    </div>
                    <Tag color="error">{t('dashboard.assignedLoad', { value: person.utilizationRate })}</Tag>
                  </div>
                ))
              ) : (
                <Typography.Text type="secondary" style={{ fontSize: 12.5 }}>
                  {t('dashboard.noOverload')}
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
                        {person.department} · {approvedSkills(person, t)}
                      </small>
                    </span>
                  </div>
                  <Tag color={person.utilizationRate > 0 ? 'blue' : 'default'}>
                    {t('dashboard.assignedLoad', { value: person.utilizationRate })}
                  </Tag>
                </div>
              ))
            ) : (
              <Typography.Text type="secondary" style={{ fontSize: 12.5 }}>
                {t('dashboard.noSpareCapacity')}
              </Typography.Text>
            )}
          </div>
        </Card>
      </div>
    </section>
  );
}
