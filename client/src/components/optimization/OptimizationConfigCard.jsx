import { t as translate } from 'i18next';
/**
 * ============================================================================
 * PANEL CẤU HÌNH THAM SỐ TỐI ƯU HÓA (Optimization Config Card Component)
 * ============================================================================
 *
 * Mục đích:
 *   - Cho phép người dùng lựa chọn thuật toán (GA, CSP, Hybrid), chọn dự án cụ thể
 *     hoặc tối ưu toàn hệ thống.
 *   - Cung cấp các nút chọn nhanh cấu hình mẫu (Preset: Cân bằng tải, Khớp kỹ năng).
 *   - Cung cấp các thanh trượt tinh chỉnh trọng số đa mục tiêu (Multi-objective Weights)
 *     và các siêu tham số tiến hóa của Genetic Algorithm (Population, Generations, Crossover, Mutation).
 *
 * Props:
 *   - @param {string} algorithm - Thuật toán đang chọn: 'genetic' | 'csp' | 'hybrid'
 *   - @param {Function} setAlgorithm - Hàm đổi thuật toán
 *   - @param {Object} params - Tham số cấu hình hiện tại
 *   - @param {Function} setParams - Hàm cập nhật tham số
 *   - @param {Array} projects - Danh sách các dự án để lọc
 *   - @param {boolean} running - Trạng thái đang chạy thuật toán
 *   - @param {Function} onRun - Hàm kích hoạt chạy tối ưu hóa
 *   - @param {Function} t - Hàm dịch ngôn ngữ i18n
 */

import { Typography, Select, Button, Space, Divider, Row, Col, InputNumber, Slider, Tooltip, Tag, Switch } from 'antd';
import {
  PlayCircleOutlined,
  SettingOutlined,
  ControlOutlined,
  AimOutlined,
  ApartmentOutlined,
  DollarOutlined,
  InfoCircleOutlined,
  StarOutlined,
} from '@ant-design/icons';
import { ALGO_VALUES, ALGO_META } from './OptimizationConstants';

const { Title, Text } = Typography;

export default function OptimizationConfigCard({
  algorithm,
  setAlgorithm,
  params,
  setParams,
  projects = [],
  readiness = null,
  allowAllProjects = true,
  running = false,
  onRun,
  t,
}) {
  const wWorkload = params.workloadWeight || 0;
  const wSkill = params.skillWeight || 0;
  const wCost = params.costWeight || 0;
  const wOverload = params.overallocationWeight || 0;
  const totalWeight = Number((wWorkload + wSkill + wCost + wOverload).toFixed(2));

  return (
    <div className="saas-card" style={{ padding: 20 }}>
      {/* Tiêu đề panel */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
        <SettingOutlined style={{ fontSize: 17, color: '#0284c7' }} />
        <Title level={5} style={{ margin: 0, fontWeight: 700 }}>
          {t('optimization.configTitle') || 'Cấu hình Thuật toán'}
        </Title>
      </div>

      {/* Bộ chọn nhanh mẫu cấu hình (Presets) */}
      <div style={{ marginBottom: 16 }}>
        <Text
          type="secondary"
          style={{
            fontSize: 12,
            fontWeight: 700,

            display: 'flex',
            alignItems: 'center',
            gap: 6,
            marginBottom: 8,
          }}
        >
          <ControlOutlined style={{ color: '#0284c7' }} />
          <span>{t('optimization.presetTitle') || 'Cấu hình mẫu'}</span>
        </Text>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <Button
            size="small"
            icon={<ApartmentOutlined style={{ color: '#06b6d4' }} />}
            onClick={() =>
              setParams((p) => ({
                ...p,
                workloadWeight: 0.5,
                skillWeight: 0.2,
                costWeight: 0.1,
                overallocationWeight: 0.2,
              }))
            }
            style={{ fontSize: 12, fontWeight: 600, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            {translate('optimization.balanceWorkload')}
          </Button>
          <Button
            size="small"
            icon={<AimOutlined style={{ color: '#10b981' }} />}
            onClick={() =>
              setParams((p) => ({
                ...p,
                workloadWeight: 0.2,
                skillWeight: 0.6,
                costWeight: 0.1,
                overallocationWeight: 0.1,
              }))
            }
            style={{ fontSize: 12, fontWeight: 600, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            {translate('optimization.matchSkills')}
          </Button>
          <Button
            size="small"
            icon={<DollarOutlined style={{ color: '#f59e0b' }} />}
            onClick={() =>
              setParams((p) => ({
                ...p,
                workloadWeight: 0.2,
                skillWeight: 0.2,
                costWeight: 0.5,
                overallocationWeight: 0.1,
              }))
            }
            style={{ fontSize: 12, fontWeight: 600, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            {translate('optimization.reduceCosts')}
          </Button>
          <Button
            size="small"
            icon={<StarOutlined style={{ color: '#0284c7' }} />}
            onClick={() =>
              setParams((p) => ({
                ...p,
                workloadWeight: 0.3,
                skillWeight: 0.35,
                costWeight: 0.15,
                overallocationWeight: 0.2,
              }))
            }
            style={{ fontSize: 12, fontWeight: 600, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            {translate('optimization.allObjectives')}
          </Button>
        </div>
      </div>

      {/* Lựa chọn thuật toán */}
      <div style={{ marginBottom: 16 }}>
        <Text style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>
          {t('optimization.chooseAlgo') || 'Thuật toán tối ưu'}
        </Text>
        <Select
          value={algorithm}
          onChange={setAlgorithm}
          style={{ width: '100%' }}
          options={ALGO_VALUES.map((v) => ({
            value: v,
            label: (
              <Space>
                <span>{ALGO_META[v].icon}</span>
                <span>{t(`optimization.algo.${v}.label`) || ALGO_META[v].label}</span>
              </Space>
            ),
          }))}
        />
      </div>

      {/* Bộ lọc theo dự án */}
      <div style={{ marginBottom: 16 }}>
        <Text strong style={{ display: 'block', marginBottom: 8 }}>
          {t('optimization.filterByProject')}
        </Text>
        <Select
          style={{ width: '100%' }}
          // PM chỉ chạy trên dự án mình quản lý: không có lựa chọn "Tất cả dự án".
          placeholder={allowAllProjects ? t('gantt.allProjects') : t('optimization.pickManagedProject')}
          value={params.projectId || undefined}
          onChange={(val) => setParams((p) => ({ ...p, projectId: val || '' }))}
          allowClear={allowAllProjects}
          options={projects.map((p) => ({
            value: p._id,
            label: `${p.code ? p.code + ' - ' : ''}${p.name}`,
          }))}
        />
      </div>

      {/* Bảo vệ người phụ trách cố định của công việc lặp lại */}
      <div
        style={{
          marginBottom: 16,
          padding: '10px 12px',
          borderRadius: 8,
          background: 'var(--bg-subtle, #f8fafc)',
          border: '1px solid var(--border-color, #e2e8f0)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Text strong style={{ fontSize: 12.5 }}>
              {t('optimization.keepRecurringAssignees')}
            </Text>
            <Tooltip title={t('optimization.keepRecurringAssigneesHint')}>
              <InfoCircleOutlined style={{ color: 'var(--text-tertiary)', fontSize: 12 }} />
            </Tooltip>
          </div>
          <Switch
            size="small"
            checked={params.keepRecurringAssignees !== false}
            onChange={(checked) => setParams((p) => ({ ...p, keepRecurringAssignees: checked }))}
          />
        </div>
        <Text type="secondary" style={{ display: 'block', fontSize: 11.5, marginTop: 4, lineHeight: 1.45 }}>
          {t('optimization.keepRecurringAssigneesDesc')}
        </Text>
        {(readiness?.recurringLockedTasks > 0 || readiness?.recurringCoverTasks > 0) && (
          <Space size={6} wrap style={{ marginTop: 8 }}>
            {readiness.recurringLockedTasks > 0 && (
              <Tag color={params.keepRecurringAssignees !== false ? 'purple' : 'default'} style={{ margin: 0, fontSize: 11 }}>
                {t('optimization.recurringLockedBadge', { count: readiness.recurringLockedTasks })}
              </Tag>
            )}
            {readiness.recurringCoverTasks > 0 && (
              <Tag color="gold" style={{ margin: 0, fontSize: 11 }}>
                {t('optimization.recurringCoverBadge', { count: readiness.recurringCoverTasks })}
              </Tag>
            )}
          </Space>
        )}
      </div>

      {/* Các tham số tiến hóa GA (Chỉ hiển thị khi dùng GA hoặc Hybrid) */}
      {algorithm !== 'csp' && (
        <>
          <Divider style={{ margin: '16px 0' }}>{t('optimization.gaParams') || 'Tham số giải thuật GA'}</Divider>
          <Row gutter={12} style={{ marginBottom: 12 }}>
            <Col span={12}>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: 2 }}>
                <Text style={{ fontSize: 12 }}>Population Size</Text>
                <Tooltip title={translate('optimization.populationSizeIsTheNumberOfPlans')}>
                  <InfoCircleOutlined style={{ color: 'var(--text-tertiary)', fontSize: 12, marginLeft: 4 }} />
                </Tooltip>
              </div>
              <InputNumber
                min={10}
                max={500}
                value={params.populationSize}
                onChange={(val) => setParams((p) => ({ ...p, populationSize: val }))}
                style={{ width: '100%' }}
              />
            </Col>
            <Col span={12}>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: 2 }}>
                <Text style={{ fontSize: 12 }}>Max Generations</Text>
                <Tooltip title={translate('optimization.maximumGenerationsSetsTheLimitOnBreeding')}>
                  <InfoCircleOutlined style={{ color: 'var(--text-tertiary)', fontSize: 12, marginLeft: 4 }} />
                </Tooltip>
              </div>
              <InputNumber
                min={50}
                max={2000}
                value={params.maxGenerations}
                onChange={(val) => setParams((p) => ({ ...p, maxGenerations: val }))}
                style={{ width: '100%' }}
              />
            </Col>
          </Row>

          <Row gutter={12} style={{ marginBottom: 16 }}>
            <Col span={12}>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: 2 }}>
                <Text style={{ fontSize: 12 }}>Crossover Rate</Text>
                <Tooltip title={translate('optimization.crossoverProbabilityControlsHowOftenTwoParent')}>
                  <InfoCircleOutlined style={{ color: 'var(--text-tertiary)', fontSize: 12, marginLeft: 4 }} />
                </Tooltip>
              </div>
              <InputNumber
                min={0.1}
                max={1}
                step={0.05}
                value={params.crossoverRate}
                onChange={(val) => setParams((p) => ({ ...p, crossoverRate: val }))}
                style={{ width: '100%' }}
              />
            </Col>
            <Col span={12}>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: 2 }}>
                <Text style={{ fontSize: 12 }}>Mutation Rate</Text>
                <Tooltip title={translate('optimization.mutationProbabilityControlsRandomReassignmentToExplore')}>
                  <InfoCircleOutlined style={{ color: 'var(--text-tertiary)', fontSize: 12, marginLeft: 4 }} />
                </Tooltip>
              </div>
              <InputNumber
                min={0.01}
                max={0.5}
                step={0.01}
                value={params.mutationRate}
                onChange={(val) => setParams((p) => ({ ...p, mutationRate: val }))}
                style={{ width: '100%' }}
              />
            </Col>
          </Row>

          <Divider style={{ margin: '16px 0 10px 0' }}>
            <Space size={6}>
              <span>{t('optimization.fitnessWeights') || 'Trọng số mục tiêu (Fitness)'}</span>
              <Tag color={totalWeight > 1 ? 'warning' : 'blue'} style={{ borderRadius: 8, fontSize: 10, margin: 0 }}>
                {translate('optimization.total')} {totalWeight}
              </Tag>
            </Space>
          </Divider>

          {/* Thanh phân bổ trực quan các trọng số */}
          {totalWeight > 0 && (
            <div style={{ marginBottom: 14 }}>
              <div style={{ display: 'flex', height: 6, borderRadius: 3, overflow: 'hidden', background: '#e2e8f0' }}>
                <div style={{ width: `${(wWorkload / totalWeight) * 100}%`, background: '#3b82f6' }} title={translate('optimization.workload')} />
                <div style={{ width: `${(wSkill / totalWeight) * 100}%`, background: '#10b981' }} title={translate('workspace.skills')} />
                <div style={{ width: `${(wCost / totalWeight) * 100}%`, background: '#f59e0b' }} title={translate('optimization.cost2')} />
                <div style={{ width: `${(wOverload / totalWeight) * 100}%`, background: '#ef4444' }} title={translate('optimization.preventOverload')} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'var(--text-tertiary)', marginTop: 4 }}>
                <span style={{ color: '#3b82f6' }}>{translate('optimization.load')} {Math.round((wWorkload / totalWeight) * 100)}%</span>
                <span style={{ color: '#10b981' }}>● Skill {Math.round((wSkill / totalWeight) * 100)}%</span>
                <span style={{ color: '#f59e0b' }}>{translate('optimization.cost')} {Math.round((wCost / totalWeight) * 100)}%</span>
                <span style={{ color: '#ef4444' }}>{translate('optimization.overload')} {Math.round((wOverload / totalWeight) * 100)}%</span>
              </div>
            </div>
          )}

          {/* Trọng số Cân bằng tải */}
          <div style={{ marginBottom: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <Text style={{ fontSize: 12 }}>{t('optimization.weightWorkload') || 'Cân bằng tải (Workload)'}</Text>
              <Text strong style={{ fontSize: 12, color: '#3b82f6' }}>{params.workloadWeight}</Text>
            </div>
            <Slider
              min={0}
              max={1}
              step={0.05}
              value={params.workloadWeight}
              onChange={(val) => setParams((p) => ({ ...p, workloadWeight: val }))}
              style={{ margin: '6px 0 12px 0' }}
            />
          </div>

          {/* Trọng số Khớp kỹ năng */}
          <div style={{ marginBottom: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <Text style={{ fontSize: 12 }}>{t('optimization.weightSkill') || 'Khớp kỹ năng (Skill Match)'}</Text>
              <Text strong style={{ fontSize: 12, color: '#10b981' }}>{params.skillWeight}</Text>
            </div>
            <Slider
              min={0}
              max={1}
              step={0.05}
              value={params.skillWeight}
              onChange={(val) => setParams((p) => ({ ...p, skillWeight: val }))}
              style={{ margin: '6px 0 12px 0' }}
            />
          </div>

          {/* Trọng số Tiết kiệm chi phí */}
          <div style={{ marginBottom: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <Text style={{ fontSize: 12 }}>{t('optimization.weightCost') || 'Tiết kiệm chi phí (Cost)'}</Text>
              <Text strong style={{ fontSize: 12, color: '#f59e0b' }}>{params.costWeight ?? 0.15}</Text>
            </div>
            <Slider
              min={0}
              max={1}
              step={0.05}
              value={params.costWeight ?? 0.15}
              onChange={(val) => setParams((p) => ({ ...p, costWeight: val }))}
              style={{ margin: '6px 0 12px 0' }}
            />
          </div>

          {/* Trọng số Chống quá tải */}
          <div style={{ marginBottom: 6 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <Text style={{ fontSize: 12 }}>{t('optimization.weightOverload') || 'Tránh quá tải (Overload Penalty)'}</Text>
              <Text strong style={{ fontSize: 12, color: '#ef4444' }}>{params.overallocationWeight}</Text>
            </div>
            <Slider
              min={0}
              max={1}
              step={0.05}
              value={params.overallocationWeight}
              onChange={(val) => setParams((p) => ({ ...p, overallocationWeight: val }))}
              style={{ margin: '6px 0 12px 0' }}
            />
          </div>
        </>
      )}

      {/* Nút thực thi chạy thuật toán */}
      <Button
        type="primary"
        icon={<PlayCircleOutlined />}
        onClick={onRun}
        loading={running}
        block
        size="large"
        style={{ marginTop: 16, height: 44, borderRadius: 8 }}
      >
        {running ? t('optimization.running') : t('optimization.run')}
      </Button>
    </div>
  );
}
