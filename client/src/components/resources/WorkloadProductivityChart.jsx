import { t as translate } from 'i18next';
import React, { useState, useMemo } from 'react';
import {
  Card,
  Button,
  Tag,
  Typography,
  Space,
  Tooltip,
  Avatar,
  Empty,
  Spin,
  Segmented,
  Input,
  Alert,
} from 'antd';
import {
  TeamOutlined,
  ApartmentOutlined,
  SwapOutlined,
  SearchOutlined,
  InfoCircleOutlined,
  UserOutlined,
} from '@ant-design/icons';
import WorkloadBreakdown from './WorkloadBreakdown';
import PageGuideButton from '../common/PageGuideButton';

const { Text, Paragraph } = Typography;

/**
 * Bảng màu kỷ luật cho thanh tải công việc:
 * - Quá tải (>100%): Đỏ cảnh báo (#dc2626)
 * - Tiệm cận định mức (86% - 100%): Cam hổ phách (#d97706)
 * - Tải cân bằng (50% - 85%): Xanh lá (#059669)
 * - Còn nhiều công suất (<50%): Xanh lam trầm (#2563eb) — tránh tô màu cam cảnh báo khắp màn hình khi nhân sự đang rảnh
 */
function resolveBarColor(item) {
  const rate = item?.utilizationRate || 0;
  if (item?.statusCode === 'red' || rate > 100) return '#dc2626';
  if (item?.statusCode === 'green' || (rate >= 50 && rate <= 85)) return '#059669';
  if (rate > 85) return '#d97706';
  return '#2563eb';
}

export default function WorkloadProductivityChart({
  productivityData,
  loading,
  error,
  onReassign,
  onRefresh,
}) {
  const [viewMode, setViewMode] = useState('personnel'); // 'personnel' | 'department'
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'red' | 'yellow' | 'green'
  const [searchText, setSearchText] = useState('');
  const [selection, setSelection] = useState(null);

  const summary = productivityData?.summary || {
    totalPersonnel: 0,
    totalDepartments: 0,
    redCount: 0,
    yellowCount: 0,
    greenCount: 0,
    avgUtilization: 0,
  };
  const period = productivityData?.period;

  const personnel = useMemo(() => productivityData?.personnel || [], [productivityData]);
  const departments = useMemo(() => productivityData?.departments || [], [productivityData]);

  const filteredPersonnel = useMemo(() => {
    return personnel.filter((p) => {
      const matchStatus = statusFilter === 'all' || p.statusCode === statusFilter;
      const q = searchText.trim().toLowerCase();
      const matchSearch =
        !q ||
        p.name?.toLowerCase().includes(q) ||
        p.position?.toLowerCase().includes(q) ||
        p.department?.toLowerCase().includes(q) ||
        p.employeeId?.toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [personnel, statusFilter, searchText]);

  const filteredDepartments = useMemo(() => {
    return departments.filter((d) => {
      const matchStatus = statusFilter === 'all' || d.statusCode === statusFilter;
      const q = searchText.trim().toLowerCase();
      const matchSearch = !q || d.name?.toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [departments, statusFilter, searchText]);

  if (loading && !productivityData) {
    return (
      <div style={{ textAlign: 'center', padding: '56px 0' }}>
        <Spin size="large" />
      </div>
    );
  }
  if (error) {
    return (
      <Alert
        type="error"
        showIcon
        title={translate('resources.unableToLoadProductivityAndWorkloadData')}
        action={onRefresh && <Button onClick={onRefresh}>{translate('optimizationReview.retry')}</Button>}
      />
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* 1. DẢI CHỈ SỐ TỔNG HỢP (Unified Ledger Strip) */}
      <section className="metric-strip" aria-label={translate('resources.workloadSummary')}>
        <div className="metric-cell">
          <span>{translate('resources.totalResources')}</span>
          <div>
            <strong>{summary.totalPersonnel}</strong>
            <small style={{ marginLeft: 6, fontSize: 12, color: 'var(--text-tertiary)' }}>
              {translate('resources.people2')} {summary.totalDepartments} {translate('resources.departments')}
            </small>
          </div>
        </div>

        <div className={summary.redCount > 0 ? 'metric-cell metric-cell-danger' : 'metric-cell'}>
          <span>{translate('resources.overloaded4')}</span>
          <div>
            <strong>{summary.redCount}</strong>
            <small style={{ marginLeft: 6, fontSize: 12, color: summary.redCount > 0 ? 'var(--status-danger)' : 'var(--text-tertiary)' }}>
              {translate('resources.people100')}
            </small>
          </div>
        </div>

        <div className="metric-cell">
          <span>{translate('resources.balancedWorkload')}</span>
          <div>
            <strong>{summary.greenCount}</strong>
            <small style={{ marginLeft: 6, fontSize: 12, color: 'var(--text-tertiary)' }}>
              {translate('resources.people5085')}
            </small>
          </div>
        </div>

        <div className="metric-cell">
          <span>{translate('resources.nearCapacityOrAvailable')}</span>
          <div>
            <strong>{summary.yellowCount}</strong>
            <small style={{ marginLeft: 6, fontSize: 12, color: 'var(--text-tertiary)' }}>
              {translate('resources.people50Or86100')}
            </small>
          </div>
        </div>
      </section>

      {/* 3. THANH CÔNG CỤ CHUYỂN CHẾ ĐỘ XEM & LỌC TRẠNG THÁI */}
      <div className="work-toolbar" style={{ marginBottom: 0 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <Space wrap size={12}>
            <PageGuideButton
              size="small"
              buttonLabel={translate('resources.workloadRules')}
              title={period ? translate('resources.workloadPeriod2', { value1: period.from, value2: period.to }) : translate('resources.workloadAndCapacityGuide')}
              steps={[
                { title: translate('resources.hoursIncluded'), desc: translate('resources.onlyPlannedHoursForOpenTasksWithin') },
                { title: translate('resources.seeTheCalculation'), desc: translate('resources.selectHoursCapacityDetailsForABreakdown') },
                { title: translate('resources.rebalanceWorkload'), desc: translate('resources.peopleOver100AppearInRedSelect') },
              ]}
            />
            <Segmented
              value={viewMode}
              onChange={setViewMode}
              options={[
                {
                  label: (
                    <Space size={6}>
                      <TeamOutlined />
                      <span>{translate('resources.byPerson')}{personnel.length})</span>
                    </Space>
                  ),
                  value: 'personnel',
                },
                {
                  label: (
                    <Space size={6}>
                      <ApartmentOutlined />
                      <span>{translate('resources.byDepartment')}{departments.length})</span>
                    </Space>
                  ),
                  value: 'department',
                },
              ]}
            />
          </Space>

          <Space wrap size={8} align="center">
            <Text type="secondary" style={{ fontSize: 12, fontWeight: 500 }}>
              {translate('resources.filterByStatus')}
            </Text>
            {[
              { key: 'all', label: translate('common.all'), dot: null },
              { key: 'red', label: translate('resources.overloaded3', { value1: summary.redCount }), dot: '#dc2626' },
              { key: 'yellow', label: translate('resources.needsAttention', { value1: summary.yellowCount }), dot: '#d97706' },
              { key: 'green', label: translate('resources.balanced2', { value1: summary.greenCount }), dot: '#059669' },
            ].map((item) => {
              const active = statusFilter === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setStatusFilter(item.key)}
                  aria-pressed={active}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '4px 11px',
                    borderRadius: 6,
                    fontSize: 12,
                    fontWeight: active ? 600 : 500,
                    cursor: 'pointer',
                    border: active ? '1px solid var(--brand-primary)' : '1px solid var(--border-subtle)',
                    background: active ? 'var(--brand-primary)' : 'var(--surface-card)',
                    color: active ? '#ffffff' : 'var(--text-secondary)',
                    transition: 'all 140ms var(--ease-out)',
                  }}
                >
                  {item.dot && (
                    <span
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: '50%',
                        background: active ? '#ffffff' : item.dot,
                      }}
                    />
                  )}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </Space>

          <Input
            prefix={<SearchOutlined style={{ color: 'var(--text-tertiary)' }} />}
            placeholder={translate('resources.searchPeoplePositionsOrDepartments')}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            allowClear
            style={{ width: 230 }}
          />
        </div>
      </div>

      {/* 4. BẢNG GIẢI TRÌNH PHÉP TÍNH GIỜ KHI BẤM CHI TIẾT */}
      <WorkloadBreakdown selection={selection} period={period} onClose={() => setSelection(null)} />

      {/* 5. DANH SÁCH TRỌNG TÂM: BIỂU ĐỒ TẢI THEO NHÂN SỰ / PHÒNG BAN */}
      <Card
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 15, fontWeight: 600 }}>
              {viewMode === 'personnel'
                ? translate('resources.openWorkloadByPerson')
                : translate('resources.openWorkloadByDepartment')}
            </span>
            <Tooltip title={translate('resources.the100LineIndicatesFullCapacity')}>
              <InfoCircleOutlined style={{ color: 'var(--text-tertiary)', cursor: 'pointer', fontSize: 13 }} />
            </Tooltip>
          </div>
        }
        extra={
          <Space size={16} wrap>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-secondary)' }}>
              <span style={{ width: 8, height: 8, borderRadius: 2, background: '#2563eb' }} />
              {translate('resources.available50')}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-secondary)' }}>
              <span style={{ width: 8, height: 8, borderRadius: 2, background: '#059669' }} />
              {translate('resources.balanced5085')}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-secondary)' }}>
              <span style={{ width: 8, height: 8, borderRadius: 2, background: '#d97706' }} />
              {translate('resources.nearCapacity86100')}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-secondary)' }}>
              <span style={{ width: 8, height: 8, borderRadius: 2, background: '#dc2626' }} />
              {translate('resources.overloaded100')}
            </span>
          </Space>
        }
        styles={{ body: { padding: '16px 20px' } }}
      >
        {viewMode === 'personnel' ? (
          <div>
            {filteredPersonnel.length === 0 ? (
              <Empty description={translate('resources.noMatchingStaff')} />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {filteredPersonnel.map((person) => {
                  const utilPercent = person.utilizationRate || 0;
                  const barFillPercent = Math.min(100, (utilPercent / 130) * 100);
                  const isRed = person.statusCode === 'red';
                  const barColor = resolveBarColor(person);
                  const metaParts = [person.employeeId, person.position, person.department].filter(Boolean);

                  return (
                    <div
                      key={person._id}
                      style={{
                        padding: '12px 16px',
                        borderRadius: 8,
                        border: isRed ? '1px solid #fca5a5' : '1px solid var(--border-subtle)',
                        borderLeft: isRed ? '3px solid #dc2626' : '1px solid var(--border-subtle)',
                        background: isRed ? 'var(--status-danger-bg)' : 'var(--surface-card)',
                        transition: 'border-color 140ms var(--ease-out)',
                      }}
                    >
                      {/* Hàng 1: Định danh nhân sự (Trái) & Số giờ + Thao tác điều phối (Phải) */}
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          marginBottom: 8,
                          flexWrap: 'wrap',
                          gap: 8,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                          <Avatar
                            src={person.avatar}
                            icon={<UserOutlined />}
                            size={32}
                            style={{
                              backgroundColor: isRed ? '#fee2e2' : 'var(--surface-sunken)',
                              color: isRed ? '#dc2626' : 'var(--text-primary)',
                              border: '1px solid var(--border-subtle)',
                              fontWeight: 600,
                              fontSize: 13,
                              flexShrink: 0,
                            }}
                          >
                            {person.name?.charAt(0)?.toUpperCase()}
                          </Avatar>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
                              <Text strong style={{ fontSize: 14, color: 'var(--text-primary)' }}>
                                {person.name}
                              </Text>
                              {metaParts.length > 0 && (
                                <Text type="secondary" style={{ fontSize: 12 }}>
                                  {metaParts.join(' · ')}
                                </Text>
                              )}
                            </div>
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                          <Button
                            type="link"
                            size="small"
                            style={{ padding: '0 4px', fontWeight: 600 }}
                            onClick={() => setSelection({ name: person.name, people: [person] })}
                          >
                            {person.workload}h / {person.capacity}{translate('resources.hDetails')}
                          </Button>

                          <span
                            className="tabular-nums"
                            style={{
                              fontSize: 12,
                              fontWeight: 600,
                              padding: '2px 8px',
                              borderRadius: 5,
                              background: isRed ? '#fee2e2' : 'var(--surface-sunken)',
                              color: isRed ? '#dc2626' : 'var(--text-primary)',
                              border: '1px solid var(--border-subtle)',
                            }}
                          >
                            {person.noCapacity ? translate('resources.noCapacity') : translate('resources.utilization2', { value1: person.utilizationRate })}
                          </span>

                          {isRed ? (
                            <Button
                              type="primary"
                              danger
                              size="small"
                              icon={<SwapOutlined />}
                              onClick={() => onReassign && onReassign(person)}
                            >
                              {translate('resources.rebalance')}
                            </Button>
                          ) : (
                            <Button
                              size="small"
                              icon={<SwapOutlined />}
                              onClick={() => onReassign && onReassign(person)}
                            >
                              {translate('resources.reassign')}
                            </Button>
                          )}
                        </div>
                      </div>

                      {/* Hàng 2: Thanh công suất trực quan (Trọng tâm thị giác) */}
                      <div
                        style={{
                          position: 'relative',
                          height: 16,
                          background: 'var(--surface-sunken)',
                          borderRadius: 4,
                          overflow: 'hidden',
                          border: '1px solid var(--border-subtle)',
                        }}
                      >
                        {/* Vạch định mức 100% */}
                        <div
                          style={{
                            position: 'absolute',
                            left: `${(100 / 130) * 100}%`,
                            top: 0,
                            bottom: 0,
                            width: 1.5,
                            background: 'var(--text-secondary)',
                            zIndex: 3,
                          }}
                        />
                        <div
                          style={{
                            position: 'absolute',
                            left: `${(100 / 130) * 100}%`,
                            top: 1,
                            fontSize: 9,
                            fontWeight: 700,
                            color: 'var(--text-secondary)',
                            zIndex: 4,
                            transform: 'translateX(-115%)',
                          }}
                        >
                          100%
                        </div>

                        <div
                          style={{
                            width: `${barFillPercent}%`,
                            height: '100%',
                            background: barColor,
                            transition: 'width 0.4s var(--ease-out)',
                          }}
                        />
                      </div>

                      {person.workload === 0 && person.doneTasks > 0 && (
                        <Paragraph type="secondary" style={{ margin: '6px 0 0', fontSize: 12 }}>
                          {translate('resources.0HMeansNoScheduledHoursFor')}
                        </Paragraph>
                      )}

                      {/* Hàng 3: Thông tin phụ trợ đặt gọn bằng chữ trung tính */}
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          marginTop: 6,
                          fontSize: 12,
                          color: 'var(--text-tertiary)',
                          flexWrap: 'wrap',
                          gap: 8,
                        }}
                      >
                        <Space size={14} wrap>
                          <span>
                            {translate('resources.openTasks2')} <strong style={{ color: 'var(--text-secondary)' }}>{person.activeTasks} {translate('resources.tasks2')}</strong>
                          </span>
                          <span>
                            {translate('resources.completed')} <strong style={{ color: 'var(--text-secondary)' }}>{person.doneTasks}/{person.totalTasks} {translate('resources.tasks2')}</strong>
                          </span>
                          <span>
                            {translate('resources.historicalOnTimeRate')}{' '}
                            <strong style={{ color: 'var(--text-secondary)' }}>
                              {person.productivityScore === null ? translate('resources.insufficientData') : `${person.productivityScore}%`}
                            </strong>
                          </span>
                          {person.unscheduledWorkload > 0 && (
                            <span style={{ color: 'var(--status-warning)', fontWeight: 500 }}>
                              {person.unscheduledWorkload}{translate('resources.hUnscheduled')}
                            </span>
                          )}
                        </Space>
                        <span
                          style={{
                            fontWeight: 600,
                            color: isRed ? 'var(--status-danger)' : 'var(--text-secondary)',
                          }}
                        >
                          {person.statusLabel}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <div>
            {filteredDepartments.length === 0 ? (
              <Empty description={translate('resources.noMatchingDepartments')} />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {filteredDepartments.map((dept) => {
                  const utilPercent = dept.utilizationRate || 0;
                  const barFillPercent = Math.min(100, (utilPercent / 130) * 100);
                  const isRed = dept.statusCode === 'red';
                  const barColor = resolveBarColor(dept);

                  return (
                    <div
                      key={dept.name}
                      style={{
                        padding: '14px 18px',
                        borderRadius: 8,
                        border: isRed ? '1px solid #fca5a5' : '1px solid var(--border-subtle)',
                        borderLeft: isRed ? '3px solid #dc2626' : '1px solid var(--border-subtle)',
                        background: isRed ? 'var(--status-danger-bg)' : 'var(--surface-card)',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          marginBottom: 8,
                          flexWrap: 'wrap',
                          gap: 8,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div
                            style={{
                              width: 34,
                              height: 34,
                              borderRadius: 7,
                              background: 'var(--surface-sunken)',
                              border: '1px solid var(--border-subtle)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <ApartmentOutlined style={{ fontSize: 16, color: isRed ? '#dc2626' : 'var(--text-primary)' }} />
                          </div>
                          <div>
                            <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>
                              {dept.name}
                            </div>
                            <Text type="secondary" style={{ fontSize: 12 }}>
                              {translate('resources.size')} {dept.personnelCount} {translate('resources.people')} {dept.totalActiveTasks || 0} {translate('resources.openTasks')}
                            </Text>
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                          <Button
                            type="link"
                            size="small"
                            style={{ padding: '0 4px', fontWeight: 600 }}
                            onClick={() =>
                              setSelection({
                                name: dept.name,
                                people: personnel.filter((person) => person.department === dept.name),
                              })
                            }
                          >
                            {dept.totalWorkload}h / {dept.totalCapacity}{translate('resources.hDetails')}
                          </Button>
                          <span
                            className="tabular-nums"
                            style={{
                              fontSize: 12,
                              fontWeight: 600,
                              padding: '2px 8px',
                              borderRadius: 5,
                              background: isRed ? '#fee2e2' : 'var(--surface-sunken)',
                              color: isRed ? '#dc2626' : 'var(--text-primary)',
                              border: '1px solid var(--border-subtle)',
                            }}
                          >
                            {dept.totalCapacity === 0 ? translate('resources.noCapacity') : translate('resources.departmentUtilization', { value1: dept.utilizationRate })}
                          </span>
                          {isRed && (
                            <Tag color="error" style={{ margin: 0 }}>
                              {dept.overloadedCount} {translate('resources.peopleOverloaded')}
                            </Tag>
                          )}
                        </div>
                      </div>

                      <div
                        style={{
                          position: 'relative',
                          height: 16,
                          background: 'var(--surface-sunken)',
                          borderRadius: 4,
                          overflow: 'hidden',
                          border: '1px solid var(--border-subtle)',
                        }}
                      >
                        <div
                          style={{
                            position: 'absolute',
                            left: `${(100 / 130) * 100}%`,
                            top: 0,
                            bottom: 0,
                            width: 1.5,
                            background: 'var(--text-secondary)',
                            zIndex: 3,
                          }}
                        />
                        <div
                          style={{
                            position: 'absolute',
                            left: `${(100 / 130) * 100}%`,
                            top: 1,
                            fontSize: 9,
                            fontWeight: 700,
                            color: 'var(--text-secondary)',
                            zIndex: 4,
                            transform: 'translateX(-115%)',
                          }}
                        >
                          100%
                        </div>
                        <div
                          style={{
                            width: `${barFillPercent}%`,
                            height: '100%',
                            background: barColor,
                            transition: 'width 0.4s var(--ease-out)',
                          }}
                        />
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          marginTop: 8,
                          fontSize: 12,
                          color: 'var(--text-tertiary)',
                          flexWrap: 'wrap',
                          gap: 8,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                          <span>
                            {translate('resources.averageHistoricalOnTimeRate')}{' '}
                            <strong style={{ color: 'var(--text-secondary)' }}>
                              {dept.avgProductivity === null ? translate('resources.insufficientData') : `${dept.avgProductivity}%`}
                            </strong>
                          </span>
                          {dept.members?.length > 0 && (
                            <Avatar.Group max={{ count: 5 }} size="small">
                              {dept.members.map((m) => (
                                <Tooltip key={m._id} title={translate('resources.utilization', { value1: m.name, value2: m.utilizationRate })}>
                                  <Avatar
                                    src={m.avatar}
                                    style={{
                                      backgroundColor: 'var(--surface-sunken)',
                                      color: 'var(--text-primary)',
                                      border: m.statusCode === 'red' ? '1.5px solid #dc2626' : '1px solid var(--border-subtle)',
                                      fontSize: 11,
                                    }}
                                  >
                                    {m.name?.charAt(0)}
                                  </Avatar>
                                </Tooltip>
                              ))}
                            </Avatar.Group>
                          )}
                        </div>

                        <div style={{ display: 'flex', gap: 12, fontSize: 12 }}>
                          <span>{translate('resources.balanced')} <strong style={{ color: 'var(--text-secondary)' }}>{dept.optimalCount || 0}</strong></span>
                          <span>{translate('resources.available')} <strong style={{ color: 'var(--text-secondary)' }}>{dept.underloadedCount || 0}</strong></span>
                          <span>{translate('resources.nearCapacity')} <strong style={{ color: 'var(--text-secondary)' }}>{dept.nearCapacityCount || 0}</strong></span>
                          <span style={{ color: dept.overloadedCount > 0 ? 'var(--status-danger)' : undefined }}>
                            {translate('resources.overloaded2')} <strong>{dept.overloadedCount || 0}</strong>
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}
