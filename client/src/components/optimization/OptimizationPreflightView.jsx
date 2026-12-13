import { t as translate } from 'i18next';
/**
 * ============================================================================
 * PRE-FLIGHT READINESS & WORKFLOW GUIDE (Optimization Preflight View)
 * ============================================================================
 *
 * Hiển thị bảng điều khiển kiểm tra mức độ sẵn sàng của dữ liệu (công việc, nhân sự,
 * giờ công) cùng hướng dẫn quy trình 4 bước và giới thiệu thuật toán thay cho
 * hộp trống đơn điệu khi chưa có kết quả tối ưu hóa.
 */

import React from 'react';
import { Row, Col, Typography, Button, Space, Tag, Alert, Progress } from 'antd';
import {
  ThunderboltOutlined,
  CheckCircleOutlined,
  TeamOutlined,
  ScheduleOutlined,
  ClockCircleOutlined,
  AimOutlined,
  BranchesOutlined,
  ApartmentOutlined,
} from '@ant-design/icons';
import { useTheme } from '../../context/ThemeContext';

const { Title, Text, Paragraph } = Typography;

export default function OptimizationPreflightView({
  readiness = null,
  loading = false,
  onRun,
  running = false,
  algorithm = 'genetic',
  projectName = '',
  t,
}) {
  const { isDark } = useTheme();

  const totalTasks = readiness?.totalTasks ?? 0;
  const unassignedTasks = readiness?.unassignedTasks ?? 0;
  const totalResources = readiness?.totalResources ?? 0;
  const totalEstHours = readiness?.totalEstimatedHours ?? 0;
  const totalCapHours = readiness?.totalCapacityHours ?? 0;
  const skillsCount = readiness?.skillsCount ?? 0;
  const isReady = readiness?.ready ?? (totalTasks > 0 && totalResources > 0);
  const issues = readiness?.issues || [];

  const capacityRatio = totalCapHours > 0 ? Math.min(100, Math.round((totalEstHours / totalCapHours) * 100)) : 0;

  const algoLabels = {
    genetic: { name: 'Genetic Algorithm (GA)', desc: translate('optimization.multiObjectiveSearchForABalanceBetween') },
    csp: { name: 'Constraint Satisfaction Problem (CSP)', desc: translate('optimization.checksHardConstraintsOnSkillsCapacityAnd') },
    hybrid: { name: 'Hybrid (CSP Solver + GA)', desc: translate('optimization.cspNarrowsTheSearchSpaceBeforeGa') },
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* 1. Header Banner & Trạng thái Sẵn sàng */}
      <div
        className="saas-card"
        style={{
          padding: '24px 26px',
          background: isDark
            ? 'var(--surface-card)'
            : 'var(--surface-card)',
          border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`,
          borderRadius: 14,
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.06)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 6 }}>
              <Title level={4} style={{ margin: 0, fontWeight: 600 }}>
                {translate('optimization.inputData')}
              </Title>
              {isReady ? (
                <Tag
                  color="success"
                  style={{
                    borderRadius: 12,
                    padding: '2px 10px',
                    fontWeight: 550,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  <CheckCircleOutlined /> {translate('optimization.readyToRun')}
                </Tag>
              ) : (
                <Tag color="warning" style={{ borderRadius: 12, padding: '2px 10px', fontWeight: 550 }}>
                  {translate('optimization.moreDataNeeded')}
                </Tag>
              )}
            </div>
            <Text type="secondary" style={{ fontSize: 13 }}>
              {translate('optimization.scope')}{' '}
              <Text strong style={{ color: 'var(--brand-accent)' }}>
                {projectName || translate('optimization.allCompanyProjects')}
              </Text>{' '}
              {translate('optimization.algorithm2')}{' '}
              <Tag color="blue" style={{ borderRadius: 6, margin: 0, fontWeight: 600 }}>
                {algoLabels[algorithm]?.name || algorithm}
              </Tag>
            </Text>
          </div>

          <Button
            type="primary"
            size="large"
            icon={<ThunderboltOutlined />}
            onClick={onRun}
            loading={running}
            disabled={!isReady}
            style={{
              background: isReady ? 'var(--brand-primary)' : undefined,
              boxShadow: isReady ? '0 4px 14px rgba(99, 102, 241, 0.4)' : undefined,
              height: 44,
              padding: '0 24px',
              fontWeight: 550,
              borderRadius: 10,
            }}
          >
            {running ? translate('optimization.runningAlgorithm') : translate('activityLogs.action.RUN_OPTIMIZATION')}
          </Button>
        </div>

        {issues.length > 0 && (
          <Alert
            type="warning"
            showIcon
            style={{ marginTop: 16, borderRadius: 8 }}
            message={translate('optimization.beforeYouStart')}
            description={
              <ul style={{ margin: 0, paddingLeft: 18 }}>
                {issues.map((iss, idx) => (
                  <li key={idx}>{iss}</li>
                ))}
              </ul>
            }
          />
        )}
      </div>

      {/* 2. Bộ 4 thẻ Thống kê Đầu vào Trực quan */}
      <Row gutter={[16, 16]}>
        {/* Thẻ 1: Công việc cần xử lý */}
        <Col xs={12} sm={6}>
          <div
            className="saas-card"
            style={{
              padding: '18px 18px',
              background: isDark ? 'rgba(30, 41, 59, 0.5)' : '#ffffff',
              borderRadius: 12,
              border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`,
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <Text type="secondary" style={{ fontSize: 13, fontWeight: 550 }}>
                  {translate('optimizationReview.task')}
                </Text>
                <div style={{ width: 28, height: 28, borderRadius: 6, background: 'rgba(2, 132, 199, 0.12)', color: 'var(--brand-accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <ScheduleOutlined />
                </div>
              </div>
              <div style={{ fontSize: 26, fontWeight: 600, color: 'var(--brand-accent)', lineHeight: 1 }} className="tabular-nums">
                {totalTasks}
              </div>
            </div>
            <div style={{ marginTop: 12 }}>
              <Text type="secondary" style={{ fontSize: 12 }}>
                <span style={{ color: unassignedTasks > 0 ? '#f59e0b' : '#10b981', fontWeight: 600 }}>{unassignedTasks}</span> {translate('optimization.unassignedTasks')}
              </Text>
            </div>
          </div>
        </Col>

        {/* Thẻ 2: Nhân sự khả dụng */}
        <Col xs={12} sm={6}>
          <div
            className="saas-card"
            style={{
              padding: '18px 18px',
              background: isDark ? 'rgba(30, 41, 59, 0.5)' : '#ffffff',
              borderRadius: 12,
              border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`,
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <Text type="secondary" style={{ fontSize: 13, fontWeight: 550 }}>
                  {translate('optimization.availablePeople')}
                </Text>
                <div style={{ width: 28, height: 28, borderRadius: 6, background: 'rgba(6, 182, 212, 0.12)', color: '#06b6d4', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <TeamOutlined />
                </div>
              </div>
              <div style={{ fontSize: 26, fontWeight: 600, color: '#06b6d4', lineHeight: 1 }} className="tabular-nums">
                {totalResources}
              </div>
            </div>
            <div style={{ marginTop: 12 }}>
              <Text type="secondary" style={{ fontSize: 12 }}>
                {translate('optimization.readyForAssignment')}
              </Text>
            </div>
          </div>
        </Col>

        {/* Thẻ 3: Tải giờ công / Năng lực */}
        <Col xs={12} sm={6}>
          <div
            className="saas-card"
            style={{
              padding: '18px 18px',
              background: isDark ? 'rgba(30, 41, 59, 0.5)' : '#ffffff',
              borderRadius: 12,
              border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`,
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <Text type="secondary" style={{ fontSize: 13, fontWeight: 550 }}>
                  {translate('optimization.hoursCapacity')}
                </Text>
                <div style={{ width: 28, height: 28, borderRadius: 6, background: 'rgba(16, 185, 129, 0.12)', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <ClockCircleOutlined />
                </div>
              </div>
              <div style={{ fontSize: 22, fontWeight: 600, color: '#10b981', lineHeight: 1 }} className="tabular-nums">
                {totalEstHours}h <span style={{ fontSize: 13, color: '#94a3b8', fontWeight: 600 }}>/ {totalCapHours}h</span>
              </div>
            </div>
            <div style={{ marginTop: 10 }}>
              <Progress percent={capacityRatio} size="small" strokeColor="#10b981" showInfo={false} />
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 2 }}>
                <Text type="secondary" style={{ fontSize: 10 }}>{translate('optimization.estimatedUtilization')}</Text>
                <Text strong style={{ fontSize: 10, color: capacityRatio > 90 ? '#ef4444' : '#10b981' }}>{capacityRatio}%</Text>
              </div>
            </div>
          </div>
        </Col>

        {/* Thẻ 4: Kỹ năng chuyên môn */}
        <Col xs={12} sm={6}>
          <div
            className="saas-card"
            style={{
              padding: '18px 18px',
              background: isDark ? 'rgba(30, 41, 59, 0.5)' : '#ffffff',
              borderRadius: 12,
              border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`,
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <Text type="secondary" style={{ fontSize: 13, fontWeight: 550 }}>
                  {translate('optimization.requiredSkills')}
                </Text>
                <div style={{ width: 28, height: 28, borderRadius: 6, background: 'rgba(245, 158, 11, 0.12)', color: '#f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <AimOutlined />
                </div>
              </div>
              <div style={{ fontSize: 26, fontWeight: 600, color: '#f59e0b', lineHeight: 1 }} className="tabular-nums">
                {skillsCount}
              </div>
            </div>
            <div style={{ marginTop: 12 }}>
              <Text type="secondary" style={{ fontSize: 12 }}>
                {translate('optimization.skillMatchingMatrix')}
              </Text>
            </div>
          </div>
        </Col>
      </Row>

      {/* 3. Quy trình 4 Bước Tối ưu hóa Thông minh */}
      <div
        className="saas-card"
        style={{
          padding: 22,
          background: isDark ? 'rgba(30, 41, 59, 0.4)' : '#ffffff',
          borderRadius: 14,
          border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`,
        }}
      >
        <div style={{ marginBottom: 16 }}>
          <Title level={5} style={{ margin: '0 0 4px 0', fontWeight: 550 }}>
            {translate('optimization.allocationSteps')}
          </Title>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {translate('optimization.reviewTheInputsComparePlansAndCheck')}
          </Text>
        </div>

        <Row gutter={[16, 16]}>
          {/* Bước 1 */}
          <Col xs={24} sm={12} lg={6}>
            <div
              style={{
                padding: '16px 14px',
                borderRadius: 10,
                background: isDark ? 'rgba(255, 255, 255, 0.03)' : '#f8fafc',
                border: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.06)' : '#e2e8f0'}`,
                height: '100%',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <span
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: '50%',
                    background: 'var(--brand-accent)',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 12,
                    fontWeight: 600,
                  }}
                >
                  1
                </span>
                <Text strong style={{ fontSize: 13 }}>{translate('optimization.readInputs')}</Text>
              </div>
              <Paragraph type="secondary" style={{ fontSize: 12, margin: 0, lineHeight: 1.5 }}>
                {translate('optimization.readSkillsEstimatedHoursDeadlinesAndIndividual')}
              </Paragraph>
            </div>
          </Col>

          {/* Bước 2 */}
          <Col xs={24} sm={12} lg={6}>
            <div
              style={{
                padding: '16px 14px',
                borderRadius: 10,
                background: isDark ? 'rgba(255, 255, 255, 0.03)' : '#f8fafc',
                border: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.06)' : '#e2e8f0'}`,
                height: '100%',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <span
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: '50%',
                    background: '#06b6d4',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 12,
                    fontWeight: 600,
                  }}
                >
                  2
                </span>
                <Text strong style={{ fontSize: 13 }}>{translate('optimization.findAPlan')}</Text>
              </div>
              <Paragraph type="secondary" style={{ fontSize: 12, margin: 0, lineHeight: 1.5 }}>
                {translate('optimization.useGaOrCspToFindAn')}
              </Paragraph>
            </div>
          </Col>

          {/* Bước 3 */}
          <Col xs={24} sm={12} lg={6}>
            <div
              style={{
                padding: '16px 14px',
                borderRadius: 10,
                background: isDark ? 'rgba(255, 255, 255, 0.03)' : '#f8fafc',
                border: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.06)' : '#e2e8f0'}`,
                height: '100%',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <span
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: '50%',
                    background: '#10b981',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 12,
                    fontWeight: 600,
                  }}
                >
                  3
                </span>
                <Text strong style={{ fontSize: 13 }}>{translate('optimization.evaluateResults')}</Text>
              </div>
              <Paragraph type="secondary" style={{ fontSize: 12, margin: 0, lineHeight: 1.5 }}>
                {translate('optimization.compareFitnessWorkloadDeviationSkillMatchAnd')}
              </Paragraph>
            </div>
          </Col>

          {/* Bước 4 */}
          <Col xs={24} sm={12} lg={6}>
            <div
              style={{
                padding: '16px 14px',
                borderRadius: 10,
                background: isDark ? 'rgba(255, 255, 255, 0.03)' : '#f8fafc',
                border: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.06)' : '#e2e8f0'}`,
                height: '100%',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <span
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: '50%',
                    background: '#f59e0b',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 12,
                    fontWeight: 600,
                  }}
                >
                  4
                </span>
                <Text strong style={{ fontSize: 13 }}>{translate('optimization.applyChanges')}</Text>
              </div>
              <Paragraph type="secondary" style={{ fontSize: 12, margin: 0, lineHeight: 1.5 }}>
                {translate('optimization.previewEachChangeApplyThePlanOr')}
              </Paragraph>
            </div>
          </Col>
        </Row>
      </div>

      {/* 4. Thẻ Giới thiệu Bộ ba Thuật toán */}
      <Row gutter={[16, 16]}>
        <Col xs={24} md={8}>
          <div
            style={{
              padding: 16,
              borderRadius: 8,
              background: 'var(--surface-card)',
              border: '1px solid var(--border-subtle)',
              height: '100%',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <BranchesOutlined style={{ fontSize: 16, color: 'var(--brand-primary)' }} />
              <Text strong style={{ fontSize: 13, color: 'var(--text-primary)' }}>Genetic Algorithm (GA)</Text>
            </div>
            <Text type="secondary" style={{ fontSize: 12, display: 'block', lineHeight: 1.5 }}>
              {translate('optimization.evolutionarySearchUsingMutationAndCrossoverTo')}
            </Text>
          </div>
        </Col>

        <Col xs={24} md={8}>
          <div
            style={{
              padding: 16,
              borderRadius: 8,
              background: 'var(--surface-card)',
              border: '1px solid var(--border-subtle)',
              height: '100%',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <ApartmentOutlined style={{ fontSize: 16, color: 'var(--status-info)' }} />
              <Text strong style={{ fontSize: 13, color: 'var(--text-primary)' }}>CSP Solver</Text>
            </div>
            <Text type="secondary" style={{ fontSize: 12, display: 'block', lineHeight: 1.5 }}>
              {translate('optimization.checksMandatorySkillAndCapacityConstraints')}
            </Text>
          </div>
        </Col>

        <Col xs={24} md={8}>
          <div
            style={{
              padding: 16,
              borderRadius: 12,
              background: isDark ? 'rgba(16, 185, 129, 0.06)' : '#ecfdf5',
              border: '1px solid rgba(16, 185, 129, 0.2)',
              height: '100%',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <ThunderboltOutlined style={{ fontSize: 16, color: '#10b981' }} />
              <Text strong style={{ fontSize: 13, color: '#10b981' }}>Hybrid (CSP + GA)</Text>
            </div>
            <Text type="secondary" style={{ fontSize: 12, display: 'block', lineHeight: 1.5 }}>
              {translate('optimization.cspFiltersTheSearchSpaceBeforeGa')}
            </Text>
          </div>
        </Col>
      </Row>
    </div>
  );
}
