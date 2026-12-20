import { t as translate } from 'i18next';
import React, { useState } from 'react';
import {
  Card,
  Row,
  Col,
  Button,
  Table,
  Tag,
  Typography,
  Space,
  Alert,
  Spin,
  Tooltip,
  message,
} from 'antd';
import {
  ExperimentOutlined,
  ThunderboltOutlined,
  TrophyOutlined,
  CopyOutlined,
  DownloadOutlined,
  CheckCircleOutlined,
  RiseOutlined,
  FileTextOutlined,
  FieldTimeOutlined,
  ClockCircleOutlined,
  AimOutlined,
  ApartmentOutlined,
  WarningOutlined,
  DollarOutlined,
  CloseCircleOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import optimizationService from '../../services/optimizationService';
import { formatCurrency } from '../../i18n/format';
import { useAuth } from '../../context/AuthContext';
import { optimizeScopeOf } from '../../utils/optimizeScope';
import PageGuideButton from '../../components/common/PageGuideButton';
import './BenchmarkStudio.css';

const { Title, Text, Paragraph } = Typography;

function violationTag(result, isCsp = false) {
  const count = result.constraintViolations;
  if (result.error || !Number.isInteger(count) || count < 0) return '—';
  if (count === 0) return <Tag color="success">{count}</Tag>;
  const label = translate(isCsp ? 'benchmark.cspUnsolved' : 'benchmark.overCapacity');
  return <Tag color={isCsp ? 'error' : 'warning'}>{count} ({label})</Tag>;
}

const DATASET_PRESETS = [
  {
    key: 'small',
    get label() { return translate('benchmark.smallDataset'); },
    tasks: 20,
    resources: 5,
    get desc() { return translate('benchmark.quicklyCheckConstraints'); },
  },
  {
    key: 'medium',
    get label() { return translate('benchmark.mediumDataset'); },
    tasks: 100,
    resources: 20,
    get desc() { return translate('benchmark.simulateADepartment'); },
  },
  {
    key: 'large',
    get label() { return translate('benchmark.largeDataset'); },
    tasks: 500,
    resources: 60,
    get desc() { return translate('benchmark.measurePerformanceWithManyTasks'); },
  },
  {
    key: 'live',
    get label() { return translate('benchmark.liveData'); },
    tasks: 'DB',
    resources: 'DB',
    get desc() { return translate('benchmark.useCurrentTasksAndPeople'); },
  },
];

export default function BenchmarkStudio() {
  const { user } = useAuth();
  // "Dữ liệu thật" chạy trên toàn công ty; PM chỉ được dự án mình quản lý nên không có lựa
  // chọn này (server cũng chặn bằng 403).
  const presets = optimizeScopeOf(user) === 'managed'
    ? DATASET_PRESETS.filter((preset) => preset.key !== 'live')
    : DATASET_PRESETS;
  const [selectedDataset, setSelectedDataset] = useState('medium');
  const [running, setRunning] = useState(false);
  const [benchmarkData, setBenchmarkData] = useState(null);

  const handleRunBenchmark = async () => {
    setRunning(true);
    try {
      const payload = {
        datasetType: selectedDataset === 'live' ? 'medium' : selectedDataset,
        useDatabaseData: selectedDataset === 'live',
      };

      const res = await optimizationService.runBenchmark(payload);
      if (res.data?.success) {
        setBenchmarkData(res.data.data);
        message.success(translate('benchmark.benchmarkComplete'));
      }
    } catch (err) {
      message.error(err.response?.data?.message || translate('benchmark.benchmarkFailed'));
    } finally {
      setRunning(false);
    }
  };

  const copyToClipboard = (text, successMsg) => {
    navigator.clipboard.writeText(text);
    message.success(successMsg);
  };

  const downloadCsv = () => {
    if (!benchmarkData?.csvExport) return;
    const blob = new Blob([benchmarkData.csvExport], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `benchmark_rao_${selectedDataset}_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Table columns definition
  const tableColumns = [
    {
      title: translate('benchmark.metrics'),
      dataIndex: 'metric',
      key: 'metric',
      width: 250,
      render: (text, record) => (
        <div>
          <Text strong style={{ fontSize: 13 }}>{text}</Text>
          <div style={{ fontSize: 11, color: '#94a3b8' }}>{record.hint}</div>
        </div>
      ),
    },
    {
      title: 'Greedy (Tham lam)',
      dataIndex: 'greedy',
      key: 'greedy',
      align: 'center',
    },
    {
      title: 'CSP Solver',
      dataIndex: 'csp',
      key: 'csp',
      align: 'center',
    },
    {
      title: (
        <Space>
          <span>{translate('benchmark.gaGeneticAlgorithm')}</span>
        </Space>
      ),
      dataIndex: 'genetic',
      key: 'genetic',
      align: 'center',
    },
    {
      title: (
        <Space>
          <span>Hybrid (CSP → GA)</span>
          <Tag color="gold" style={{ display: 'inline-flex', alignItems: 'center', gap: 4, borderRadius: 4 }}>
            <TrophyOutlined /> {translate('benchmark.research')}
          </Tag>
        </Space>
      ),
      dataIndex: 'hybrid',
      key: 'hybrid',
      align: 'center',
      className: 'benchmark-highlight-col',
    },
  ];

  const results = benchmarkData?.results || {};
  const g = results.greedy || {};
  const c = results.csp || {};
  const ga = results.genetic || {};
  const h = results.hybrid || {};

  const tableData = benchmarkData
    ? [
        {
          key: 'runtime',
          metric: (
            <Space size={6}>
              <ClockCircleOutlined style={{ color: '#06b6d4' }} />
              <span>{translate('benchmark.runtime')}</span>
            </Space>
          ),
          hint: translate('benchmark.measuredInNanosecondsAndConvertedToMilliseconds'),
          greedy: `${g.executionTime || 0} ms`,
          csp: `${c.executionTime || 0} ms`,
          genetic: `${ga.executionTime || 0} ms`,
          hybrid: `${h.executionTime || 0} ms`,
        },
        {
          key: 'fitness',
          metric: (
            <Space size={6}>
              <AimOutlined style={{ color: '#0284c7' }} />
              <span>{translate('benchmark.overallFitness')}</span>
            </Space>
          ),
          hint: translate('benchmark.normalizedObjectiveFromScoringJs01'),
          greedy: <Text strong>{g.fitness || 0}</Text>,
          csp: <Text strong>{c.fitness || 0}</Text>,
          genetic: <Text strong>{ga.fitness || 0}</Text>,
          hybrid: <Text strong style={{ color: 'var(--primary-color)' }}>{h.fitness || 0}</Text>,
        },
        {
          key: 'skillMatch',
          metric: (
            <Space size={6}>
              <CheckCircleOutlined style={{ color: '#10b981' }} />
              <span>{translate('benchmark.averageSkillMatch')}</span>
            </Space>
          ),
          hint: translate('benchmark.percentageOfSkillRequirementsMet'),
          greedy: `${g.skillMatchRate || 0}%`,
          csp: `${c.skillMatchRate || 0}%`,
          genetic: `${ga.skillMatchRate || 0}%`,
          hybrid: <Text strong style={{ color: '#10b981' }}>{h.skillMatchRate || 0}%</Text>,
        },
        {
          key: 'workloadStdDev',
          metric: (
            <Space size={6}>
              <ApartmentOutlined style={{ color: '#f59e0b' }} />
              <span>{translate('benchmark.workloadStandardDeviation')}</span>
            </Space>
          ),
          hint: translate('benchmark.lowerValuesIndicateAMoreEvenWorkload'),
          greedy: g.workloadStdDev || 0,
          csp: c.workloadStdDev || 0,
          genetic: ga.workloadStdDev || 0,
          hybrid: <Text strong>{h.workloadStdDev || 0}</Text>,
        },
        {
          key: 'overallocation',
          metric: (
            <Space size={6}>
              <WarningOutlined style={{ color: '#ef4444' }} />
              <span>{translate('benchmark.peopleOverCapacity100')}</span>
            </Space>
          ),
          hint: translate('benchmark.peopleWhoseAssignedHoursExceedCapacity'),
          greedy: g.overallocationCount ?? '—',
          csp: c.overallocationCount ?? '—',
          genetic: ga.overallocationCount ?? '—',
          hybrid: h.overallocationCount ?? '—',
        },
        {
          key: 'contextSwitches',
          metric: (
            <Space size={6}>
              <TeamOutlined style={{ color: 'var(--brand-primary, #0284c7)' }} />
              <span>{translate('benchmark.contextSwitchingS3')}</span>
            </Space>
          ),
          hint: translate('benchmark.sumOfAdditionalProjectsPerPersonLower'),
          greedy: g.contextSwitches ?? 0,
          csp: c.contextSwitches ?? 0,
          genetic: ga.contextSwitches ?? 0,
          hybrid: h.contextSwitches ?? 0,
        },
        {
          key: 'convergence',
          metric: (
            <Space size={6}>
              <RiseOutlined style={{ color: '#0ea5e9' }} />
              <span>{translate('optimization.metric.convergenceGeneration')}</span>
            </Space>
          ),
          hint: translate('benchmark.firstGenerationToReach90OfThe'),
          greedy: '—',
          csp: '—',
          genetic: `${ga.convergenceGeneration ?? 0} / ${ga.generations ?? 0}`,
          hybrid: `${h.convergenceGeneration ?? 0} / ${h.generations ?? 0}`,
        },
        {
          key: 'cost',
          metric: (
            <Space size={6}>
              <DollarOutlined style={{ color: '#10b981' }} />
              <span>{translate('optimization.metric.totalCost')}</span>
            </Space>
          ),
          hint: translate('benchmark.totalLaborCostSumOfHoursHourly'),
          greedy: formatCurrency(g.totalCost || 0),
          csp: formatCurrency(c.totalCost || 0),
          genetic: formatCurrency(ga.totalCost || 0),
          hybrid: formatCurrency(h.totalCost || 0),
        },
        {
          key: 'violations',
          metric: (
            <Space size={6}>
              <CloseCircleOutlined style={{ color: '#ef4444' }} />
              <span>{translate('benchmark.constraintViolations')}</span>
            </Space>
          ),
          hint: translate('benchmark.violationHint'),
          greedy: violationTag(g),
          csp: violationTag(c, true),
          genetic: violationTag(ga),
          hybrid: violationTag(h),
        },
      ]
    : [];

  return (
    <div className="benchmark-container">
      {/* Page Header */}
      <div className="page-heading benchmark-header">
        <div>
          <Title level={3} className="benchmark-title">
            Benchmark Studio
          </Title>
          <Paragraph className="benchmark-subtitle">
            {translate('benchmark.compareGreedyCspGaAndHybridOn')}
          </Paragraph>
        </div>
        <PageGuideButton
          title={translate('benchmark.benchmarkGuide')}
          lead={translate('benchmark.runAnExperimentAndExportTheResults')}
          steps={[
            { title: translate('benchmark.chooseTheDatasetSize'), desc: translate('benchmark.chooseASmallMediumOrLargeSample') },
            { title: translate('optimization.metricsTable'), desc: translate('benchmark.selectRunBenchmarkToMeasureRuntimeFitness') },
            { title: translate('benchmark.exportResults'), desc: translate('benchmark.copyTheLatexTableOrDownloadA') },
          ]}
        />
      </div>

      <Card className="benchmark-config-card" title={translate('benchmark.chooseATestDataset')}>
        <div className="benchmark-dataset-grid" role="radiogroup" aria-label={translate('benchmark.testDataset')}>
          {presets.map(preset => (
            <label className="benchmark-dataset" key={preset.key}>
              <input
                type="radio"
                name="dataset"
                value={preset.key}
                checked={selectedDataset === preset.key}
                onChange={() => setSelectedDataset(preset.key)}
                disabled={running}
              />
              <strong>{preset.label}</strong>
              <span>{preset.key === 'live'
                ? translate('benchmark.liveDatabase')
                : translate('benchmark.datasetSize', { tasks: preset.tasks, people: preset.resources })}</span>
              <small>{preset.desc}</small>
            </label>
          ))}
        </div>
        <div className="benchmark-run">
          <Button type="primary" size="large" icon={<ThunderboltOutlined />}
            onClick={handleRunBenchmark} loading={running}>
            {running ? translate('benchmark.runningBenchmark') : translate('benchmark.runBenchmark')}
          </Button>
        </div>
      </Card>

      {/* Results View */}
      {running && (
        <Card className="benchmark-loading-card">
          <Spin size="large" tip={translate('benchmark.comparingFourAlgorithms')} />
        </Card>
      )}

      {benchmarkData && !running && (
        <div className="benchmark-results-section">
          {/* Summary Champion Badges */}
          <Row gutter={[16, 16]} className="benchmark-champions-row">
            <Col xs={24} sm={8}>
              <Card className="champion-card champion-gold">
                <div className="champion-icon">
                  <TrophyOutlined />
                </div>
                <div className="champion-info">
                  <Text className="champion-label">{translate('benchmark.highestFitness')}</Text>
                  <Title level={4} className="champion-name">
                    {benchmarkData.summary?.bestFitnessAlgo}
                  </Title>
                  <Text className="champion-sub">
                    Fitness: <Text strong>{h.fitness || ga.fitness || 0}</Text>
                  </Text>
                </div>
              </Card>
            </Col>

            <Col xs={24} sm={8}>
              <Card className="champion-card champion-blue">
                <div className="champion-icon">
                  <FieldTimeOutlined />
                </div>
                <div className="champion-info">
                  <Text className="champion-label">{translate('benchmark.fastestRuntime')}</Text>
                  <Title level={4} className="champion-name">
                    {benchmarkData.summary?.fastestAlgo}
                  </Title>
                  <Text className="champion-sub">
                    {translate('tasks.time')} <Text strong>{g.executionTime || 1} ms</Text>
                  </Text>
                </div>
              </Card>
            </Col>

            <Col xs={24} sm={8}>
              <Card className="champion-card champion-purple">
                <div className="champion-icon">
                  <RiseOutlined />
                </div>
                <div className="champion-info">
                  <Text className="champion-label">{translate('benchmark.bestWorkloadBalance')}</Text>
                  <Title level={4} className="champion-name">
                    {benchmarkData.summary?.bestBalanceAlgo}
                  </Title>
                  <Text className="champion-sub">
                    StdDev: <Text strong>{h.workloadStdDev || ga.workloadStdDev || 0}</Text>
                  </Text>
                </div>
              </Card>
            </Col>
          </Row>

          {/* Comparative Table */}
          <Card
            className="benchmark-table-card"
            title={
              <Space>
                <span>{translate('benchmark.2BenchmarkResults')}</span>
                <Tag color="geekblue">{benchmarkData.datasetLabel}</Tag>
              </Space>
            }
            extra={
              <Space>
                <Button
                  icon={<CopyOutlined />}
                  onClick={() =>
                    copyToClipboard(
                      benchmarkData.latexTable,
                      translate('benchmark.latexTableCopied2')
                    )
                  }
                >
                  Copy LaTeX Table
                </Button>
                <Button
                  type="primary"
                  icon={<DownloadOutlined />}
                  onClick={downloadCsv}
                >
                  {translate('benchmark.exportCsv')}
                </Button>
              </Space>
            }
          >
            <Table
              columns={tableColumns}
              dataSource={tableData}
              pagination={false}
              bordered
              className="benchmark-main-table"
            />
          </Card>

          {/* Visual Charts & Convergence Preview */}
          <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
            {/* Runtime Comparison Card */}
            <Col xs={24} md={12}>
              <Card
                title={
                  <Space size={8}>
                    <ClockCircleOutlined style={{ color: '#06b6d4' }} />
                    <span>{translate('benchmark.runtimeComparisonMs')}</span>
                  </Space>
                }
                className="benchmark-chart-card"
              >
                <div className="runtime-bars">
                  <div className="runtime-bar-row">
                    <span className="algo-title">Greedy</span>
                    <div className="bar-track">
                      <div
                        className="bar-fill bar-greedy"
                        style={{ width: `${Math.max(5, (g.executionTime / Math.max(ga.executionTime, 1)) * 100)}%` }}
                      />
                    </div>
                    <span className="runtime-val">{g.executionTime} ms</span>
                  </div>

                  <div className="runtime-bar-row">
                    <span className="algo-title">CSP Solver</span>
                    <div className="bar-track">
                      <div
                        className="bar-fill bar-csp"
                        style={{ width: `${Math.max(5, (c.executionTime / Math.max(ga.executionTime, 1)) * 100)}%` }}
                      />
                    </div>
                    <span className="runtime-val">{c.executionTime} ms</span>
                  </div>

                  <div className="runtime-bar-row">
                    <span className="algo-title">GA</span>
                    <div className="bar-track">
                      <div className="bar-fill bar-ga" style={{ width: '100%' }} />
                    </div>
                    <span className="runtime-val">{ga.executionTime} ms</span>
                  </div>

                  <div className="runtime-bar-row">
                    <span className="algo-title">Hybrid (CSP+GA)</span>
                    <div className="bar-track">
                      <div
                        className="bar-fill bar-hybrid"
                        style={{ width: `${Math.max(5, (h.executionTime / Math.max(ga.executionTime, 1)) * 100)}%` }}
                      />
                    </div>
                    <span className="runtime-val">{h.executionTime} ms</span>
                  </div>
                </div>
              </Card>
            </Col>

            {/* Academic Thesis Conclusion */}
            <Col xs={24} md={12}>
              <Card
                title={
                  <Space size={8}>
                    <FileTextOutlined style={{ color: '#0284c7' }} />
                    <span>{translate('benchmark.experimentSummary')}</span>
                  </Space>
                }
                className="benchmark-chart-card"
              >
                <Paragraph className="thesis-summary-text">
                  {translate('benchmark.resultsFor')} <strong>{benchmarkData.summary?.taskCount} {translate('benchmark.tasksAnd')} {benchmarkData.summary?.resourceCount} {translate('overview.peopleUnit')}</strong>:
                </Paragraph>
                <ul className="thesis-bullet-list">
                  <li>
                    <strong>{translate('benchmark.hybridCspGa')}</strong> {translate('benchmark.achievedTheHighestFitness')}<strong>{h.fitness}</strong>{translate('benchmark.withASkillMatchOf')} <strong>{h.skillMatchRate}%</strong>.
                  </li>
                  <li>
                    {translate('benchmark.afterCspDomainFiltering')} <strong>{translate('benchmark.hybridReducedRuntime')}</strong> {translate('benchmark.comparedWithGaFrom')} <strong>{ga.executionTime}ms</strong> {translate('benchmark.to')} <strong>{h.executionTime}ms</strong>.
                  </li>
                  <li>
                    <strong>Greedy Baseline</strong> {translate('benchmark.wasFastest')}<strong>{g.executionTime}ms</strong>{translate('benchmark.butHadUnevenWorkloadsStandardDeviation')} {g.workloadStdDev}{translate('benchmark.andARiskOfOverloadingStaff')}
                  </li>
                </ul>
                <Button
                  size="small"
                  icon={<FileTextOutlined />}
                  onClick={() =>
                    copyToClipboard(
                      translate('benchmark.forTasksHybridCspGaAchievedA', { value1: benchmarkData.summary?.taskCount, value2: h.fitness, value3: h.skillMatchRate, value4: ga.executionTime, value5: h.executionTime }),
                      translate('benchmark.summaryCopied')
                    )
                  }
                >
                  {translate('benchmark.copySummary')}
                </Button>
              </Card>
            </Col>
          </Row>

          {/* LaTeX Export Preview Accordion */}
          <Card
            className="latex-preview-card"
            title={translate('benchmark.3LatexTableForOverleafOrYour')}
            style={{ marginTop: 16 }}
            extra={
              <Button
                type="dashed"
                icon={<CopyOutlined />}
                onClick={() =>
                  copyToClipboard(
                    benchmarkData.latexTable,
                    translate('benchmark.latexTableCopied')
                  )
                }
              >
                {translate('benchmark.copyLatex')}
              </Button>
            }
          >
            <pre className="latex-code-block">{benchmarkData.latexTable}</pre>
          </Card>
        </div>
      )}
    </div>
  );
}
