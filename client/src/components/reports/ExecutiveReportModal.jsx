import { t as translate } from 'i18next';
import { useEffect, useState } from 'react';
import { Modal, Button, Space, Tag, Spin } from 'antd';
import {
  PrinterOutlined,
  CloseOutlined,
  FilePdfOutlined,
  WarningOutlined,
  CheckCircleOutlined,
  InfoCircleOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { useAuth } from '../../context/AuthContext';
import optimizationService from '../../services/optimizationService';
import './ExecutiveReport.css';

export default function ExecutiveReportModal({ open, onClose, utilData, taskData }) {
  const { user } = useAuth();
  const [optimizations, setOptimizations] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      setLoading(true);
      optimizationService
        .getHistory()
        .then((res) => {
          const results = res.data?.data?.results || [];
          setOptimizations(results.slice(0, 4));
        })
        .catch(() => {
          setOptimizations([]);
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, [open]);

  const handlePrint = () => {
    window.print();
  };

  const reportDate = dayjs().format('DD/MM/YYYY HH:mm');
  const reportCode = `OW-REP-${dayjs().format('YYYYMMDD-HHmm')}`;

  const resources = utilData?.resources || [];
  const projects = taskData?.byProject || [];
  const hours = taskData?.hours || { estimated: 0, actual: 0, efficiency: 0 };
  const summary = utilData?.summary || { totalResources: 0, overloaded: 0, highBurnout: 0, avgUtilization: 0 };

  const totalTasks = (taskData?.byStatus || []).reduce((sum, s) => sum + (s.count || 0), 0);
  const doneTasks = (taskData?.byStatus || []).find((s) => s._id === 'done')?.count || 0;
  const completionRate = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

  return (
    <Modal
      open={open}
      onCancel={onClose}
      width={980}
      footer={null}
      destroyOnHidden
      styles={{ body: { padding: 0 } }}
    >
      {/* Action Bar (Not visible in print) */}
      <div
        className="no-print"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '12px 24px',
          borderBottom: '1px solid #e2e8f0',
          background: '#ffffff',
        }}
      >
        <Space>
          <FilePdfOutlined style={{ color: '#0284c7', fontSize: 18 }} />
          <span style={{ fontWeight: 700, fontSize: 15 }}>
            {translate('reports.projectAndResourceAllocationReport2')}
          </span>
        </Space>
        <Space>
          <Button
            type="primary"
            icon={<PrinterOutlined />}
            onClick={handlePrint}
            style={{
              background: '#0284c7',
              fontWeight: 600,
            }}
          >
            {translate('reports.printSaveAsPdfA4')}
          </Button>
          <Button icon={<CloseOutlined />} onClick={onClose}>
            {translate('common.close')}
          </Button>
        </Space>
      </div>

      {/* Printable Document Container */}
      <div className="executive-report-wrapper">
        <Spin spinning={loading}>
          <div className="executive-report-document">
            {/* Header */}
            <div className="rep-header">
              <div className="rep-brand">
                <div>
                  <div className="rep-logo-text">OPTIWORK</div>
                  <div className="rep-subbrand">Resource Allocation & Optimization System</div>
                </div>
                <div className="rep-meta-right">
                  <div><strong>{translate('reports.reportId')}</strong> {reportCode}</div>
                  <div><strong>{translate('reports.created')}</strong> {reportDate}</div>
                  <div><strong>{translate('reports.preparedBy2')}</strong> {user?.name || 'Administrator'} ({user?.role || 'User'})</div>
                </div>
              </div>

              <h1 className="rep-title">{translate('reports.projectAndResourceAllocationReport')}</h1>
              <div className="rep-subtitle">
                {translate('reports.researchOnResourceAllocationUsingGeneticAlgorithms')}
              </div>
            </div>

            {/* Section 1: KPIs */}
            <div className="rep-section">
              <div className="rep-section-title">{translate('reports.1ExecutiveSummary')}</div>
              <div className="rep-kpi-grid">
                <div className="rep-kpi-card">
                  <div className="rep-kpi-label">{translate('reports.stats.totalResources')}</div>
                  <div className="rep-kpi-val">{summary.totalResources}</div>
                </div>
                <div className="rep-kpi-card">
                  <div className="rep-kpi-label">{translate('reports.averageUtilization')}</div>
                  <div className="rep-kpi-val" style={{ color: summary.avgUtilization > 90 ? '#ef4444' : '#10b981' }}>
                    {summary.avgUtilization}%
                  </div>
                </div>
                <div className="rep-kpi-card">
                  <div className="rep-kpi-label">{translate('reports.taskProgress')}</div>
                  <div className="rep-kpi-val">
                    {doneTasks}/{totalTasks} ({completionRate}%)
                  </div>
                </div>
                <div className="rep-kpi-card">
                  <div className="rep-kpi-label">{translate('reports.totalEstimatedHours')}</div>
                  <div className="rep-kpi-val">{hours.estimated}h</div>
                </div>
              </div>
            </div>

            {/* Section 2: Resource Allocation Matrix */}
            <div className="rep-section">
              <div className="rep-section-title">{translate('reports.2WorkloadAndProductivity')}</div>
              <table className="rep-table">
                <thead>
                  <tr>
                    <th>{translate('optimizationReview.person')}</th>
                    <th>{translate('reports.position')}</th>
                    <th>{translate('resources.dept.tab')}</th>
                    <th>{translate('reports.capacity')}</th>
                    <th>{translate('reports.workload')}</th>
                    <th>{translate('reports.utilization')}</th>
                    <th>{translate('reports.riskAssessment')}</th>
                  </tr>
                </thead>
                <tbody>
                  {resources.map((r, idx) => (
                    <tr key={r._id || r.id || idx}>
                      <td><strong>{r.name}</strong></td>
                      <td>{r.position || '—'}</td>
                      <td>{r.department || '—'}</td>
                      <td>{r.capacity}{translate('reports.hWeek')}</td>
                      <td>{r.workload}h</td>
                      <td>
                        <strong>{r.utilization}%</strong>
                      </td>
                      <td>
                        {r.burnoutRisk === 'high' ? (
                          <Tag color="error">{translate('reports.overloadedHigh')}</Tag>
                        ) : r.burnoutRisk === 'medium' ? (
                          <Tag color="warning">{translate('reports.warningMedium')}</Tag>
                        ) : (
                          <Tag color="success">{translate('reports.lowRisk')}</Tag>
                        )}
                      </td>
                    </tr>
                  ))}
                  {resources.length === 0 && (
                    <tr>
                      <td colSpan={7} style={{ textAlign: 'center', color: '#94a3b8' }}>
                        {translate('reports.noStaffData')}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Section 3: Project Progress */}
            <div className="rep-section">
              <div className="rep-section-title">{translate('reports.3ProjectProgressAndStatus')}</div>
              <table className="rep-table">
                <thead>
                  <tr>
                    <th>{translate('projects.form.name')}</th>
                    <th>{translate('reports.code')}</th>
                    <th>{translate('tasks.stats.total')}</th>
                    <th>{translate('reports.completed')}</th>
                    <th>{translate('reports.totalHours')}</th>
                    <th>{translate('reports.columns.completion')}</th>
                  </tr>
                </thead>
                <tbody>
                  {projects.map((p, idx) => (
                    <tr key={idx}>
                      <td><strong>{p.projectName}</strong></td>
                      <td><code>{p.projectCode || '—'}</code></td>
                      <td>{p.count}</td>
                      <td>{p.done}</td>
                      <td>{p.totalHours}h</td>
                      <td>
                        <strong>{Math.round(p.completion || 0)}%</strong>
                      </td>
                    </tr>
                  ))}
                  {projects.length === 0 && (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', color: '#94a3b8' }}>
                        {translate('projects.noProjects')}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Section 4: Optimization Evaluation */}
            <div className="rep-section">
              <div className="rep-section-title">{translate('reports.4AllocationAlgorithmPerformance')}</div>
              <table className="rep-table">
                <thead>
                  <tr>
                    <th>{translate('gantt.period')}</th>
                    <th>{translate('optimization.algorithm')}</th>
                    <th>{translate('reports.fitness')}</th>
                    <th>{translate('reports.runtime')}</th>
                    <th>{translate('reports.columns.taskTotal')}</th>
                    <th>{translate('reports.applicationStatus')}</th>
                  </tr>
                </thead>
                <tbody>
                  {optimizations.map((opt) => (
                    <tr key={opt._id}>
                      <td>{dayjs(opt.createdAt).format('DD/MM/YYYY HH:mm')}</td>
                      <td>
                        <strong>{opt.algorithm?.toUpperCase()}</strong>
                      </td>
                      <td>
                        <strong>{(opt.fitness || 0).toFixed(4)}</strong>
                      </td>
                      <td>{opt.executionTime} ms</td>
                      <td>{opt.taskCount} tasks</td>
                      <td>
                        {opt.isApplied ? (
                          <Tag color="cyan">{translate('optimization.applied')}</Tag>
                        ) : (
                          <Tag color="default">{translate('optimizationReview.notApplied')}</Tag>
                        )}
                      </td>
                    </tr>
                  ))}
                  {optimizations.length === 0 && (
                    <tr>
                      <td colSpan={6} style={{ textAlign: 'center', color: '#94a3b8' }}>
                        {translate('reports.noOptimizationRunsYet')}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Section 5: AI System Assessment */}
            <div className="rep-section">
              <div className="rep-section-title">{translate('reports.5FindingsAndRecommendations')}</div>
              <div className="rep-assessment-box">
                {summary.overloaded > 0 ? (
                  <p style={{ display: 'flex', alignItems: 'flex-start', gap: 6, marginBottom: 8 }}>
                    <WarningOutlined style={{ color: '#f59e0b', fontSize: 16, marginTop: 2, flexShrink: 0 }} />
                    <span>
                      <strong>{translate('reports.workloadWarning')}</strong> {translate('reports.detected')}{' '}
                      <strong>{summary.overloaded} {translate('overview.peopleUnit')}</strong> {translate('reports.overCapacityConsiderReassigningWork')}
                    </span>
                  </p>
                ) : (
                  <p style={{ display: 'flex', alignItems: 'flex-start', gap: 6, marginBottom: 8 }}>
                    <CheckCircleOutlined style={{ color: '#10b981', fontSize: 16, marginTop: 2, flexShrink: 0 }} />
                    <span>
                      <strong>{translate('reports.workloadAssessment')}</strong> {translate('reports.noSevereOverloadDetectedAverageUtilizationIs')} <strong>{summary.avgUtilization}%</strong>{translate('reports.withinTheTargetRange7085')}
                    </span>
                  </p>
                )}
                <p style={{ display: 'flex', alignItems: 'flex-start', gap: 6, marginTop: 8, marginBottom: 0 }}>
                  <InfoCircleOutlined style={{ color: '#06b6d4', fontSize: 16, marginTop: 2, flexShrink: 0 }} />
                  <span>
                    <strong>{translate('reports.planningRecommendation')}</strong> {translate('reports.prioritizeTasksOnTheCriticalPathTo')}
                  </span>
                </p>
              </div>
            </div>

            {/* Signatures */}
            <div className="rep-signatures">
              <div className="rep-sign-box">
                <div className="rep-sign-title">{translate('reports.preparedBy')}</div>
                <div className="rep-sign-subtitle">{translate('reports.signatureAndFullName')}</div>
                <div className="rep-sign-name">{user?.name || 'Trần Xuân Trường'}</div>
              </div>

              <div className="rep-sign-box">
                <div className="rep-sign-title">{translate('reports.projectManagerSupervisor')}</div>
                <div className="rep-sign-subtitle">{translate('reports.approvalSignature')}</div>
                <div className="rep-sign-name">{translate('reports.researchApproval')}</div>
              </div>
            </div>
          </div>
        </Spin>
      </div>
    </Modal>
  );
}
