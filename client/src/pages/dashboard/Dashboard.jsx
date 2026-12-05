import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Alert, Button, Popover, Skeleton, Space, Typography } from 'antd';
import { HelpCircle, RefreshCw, Zap } from 'lucide-react';
import analyticsService from '../../services/analyticsService';
import resourceService from '../../services/resourceService';
import { taskStatusLabel } from '../../i18n/enums';
import { useAuth } from '../../context/AuthContext';
import JobStaleAlert from '../../components/common/JobStaleAlert';
import { TASK_STATUSES, taskStatusCountKey } from '../../constants';
import DashboardKpiCards from './components/DashboardKpiCards';
import DashboardQuickAndRecent from './components/DashboardQuickAndRecent';
import DashboardTaskAndHours from './components/DashboardTaskAndHours';
import ManagementOverview from './components/ManagementOverview';
import './Dashboard.css';

const DAILY_GUIDE_CONTENT = (
  <div className="dashboard-guide-popover">
    <p className="dashboard-guide-popover-lead">
      Quy trình rà soát tiến độ và xử lý điểm nghẽn nguồn lực hàng ngày:
    </p>
    <ol className="dashboard-guide-popover-list">
      <li>
        <strong>Rà soát cảnh báo:</strong> Kiểm tra khối <strong>Cần xử lý</strong> để phát hiện việc trễ hạn, bị chặn hoặc nhân sự vượt 100% định mức.
      </li>
      <li>
        <strong>Xử lý trực tiếp:</strong> Bấm vào từng dòng cảnh báo hoặc tên dự án để mở thẳng danh sách đã lọc sẵn.
      </li>
      <li>
        <strong>Tối ưu phân bổ:</strong> Khi nhiều việc chưa giao hoặc lệch tải giữa phòng ban, bấm <strong>Lập phương án phân bổ</strong>.
      </li>
    </ol>
  </div>
);

export default function Dashboard() {
  const { t } = useTranslation();
  const { user, hasAppAccess } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [productivity, setProductivity] = useState(null);
  const [productivityLoading, setProductivityLoading] = useState(false);
  const [productivityError, setProductivityError] = useState(false);
  const isManager = user?.role === 'admin' || user?.role === 'project_manager';

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const response = await analyticsService.getDashboard();
      setData(response.data.data);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const loadProductivity = useCallback(async () => {
    setProductivityLoading(true);
    setProductivityError(false);
    try {
      const response = await resourceService.getProductivitySummary();
      setProductivity(response.data.data);
    } catch {
      setProductivityError(true);
    } finally {
      setProductivityLoading(false);
    }
  }, []);

  useEffect(() => { if (isManager) loadProductivity(); }, [isManager, loadProductivity]);

  const task = data?.tasks || {};
  const res = data?.resources || {};
  const canOptimize = hasAppAccess ? hasAppAccess('optimize') : user?.role === 'admin';

  const distribution = TASK_STATUSES.map((status) => ({
    key: status.key,
    label: taskStatusLabel(status.key),
    value: task[taskStatusCountKey(status.key)] || 0,
  }));

  return (
    <div className="workspace-page dashboard-page">
      <header className="page-heading dashboard-header">
        <div className="dashboard-header-text">
          <div className="dashboard-header-title-row">
            <Typography.Title level={3} style={{ margin: 0, letterSpacing: '-0.025em', fontWeight: 600 }}>
              {t('workspace.overview') || 'Tổng quan'}
            </Typography.Title>
            <span className="dashboard-freshness-chip">
              <span className="dashboard-live-dot" aria-hidden="true" />
              {t('dashboard.realtime', { defaultValue: 'Thời gian thực' })}
            </span>
          </div>
          <p className="dashboard-header-desc">
            {t('dashboard.subtitle', { defaultValue: 'Theo dõi tiến độ dự án, tải công việc nhân sự và xử lý điểm nghẽn nguồn lực.' })}
          </p>
        </div>
        <Space wrap className="dashboard-header-actions">
          <Popover
            trigger="click"
            placement="bottomRight"
            title="Hướng dẫn điều hành nhanh"
            content={DAILY_GUIDE_CONTENT}
          >
            <Button
              icon={<HelpCircle size={15} strokeWidth={1.85} />}
              className="btn-dashboard-guide"
            >
              Hướng dẫn
            </Button>
          </Popover>
          <Button
            icon={<RefreshCw size={15} strokeWidth={1.85} className={loading ? 'spin-icon' : ''} />}
            onClick={() => { load(); if (isManager) loadProductivity(); }}
            loading={loading}
            className="btn-dashboard-reload"
          >
            {t('common.reload')}
          </Button>
          {canOptimize && (
            <Button
              type="primary"
              icon={<Zap size={15} strokeWidth={2} />}
              onClick={() => navigate('/optimization')}
              className="btn-dashboard-cta"
            >
              {t('workspace.planAllocation')}
            </Button>
          )}
        </Space>
      </header>

      <JobStaleAlert compact />

      {error && (
        <Alert
          type="error"
          showIcon
          title={t('workspace.loadError')}
          action={<Button onClick={load}>{t('common.reload')}</Button>}
          className="dashboard-error"
        />
      )}

      {loading && !data ? (
        <div className="dashboard-loading-skeleton">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 20 }}>
            {[1, 2, 3, 4].map((i) => (
              <Skeleton.Button key={i} active style={{ height: 112, width: '100%', borderRadius: 10 }} />
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 16 }}>
            <Skeleton active paragraph={{ rows: 7 }} />
            <Skeleton active paragraph={{ rows: 7 }} />
          </div>
        </div>
      ) : data ? (
        <div className="dashboard-body-container">
          {/* 1. HÀNG 4 THẺ KPI THỐNG NHẤT */}
          <DashboardKpiCards
            proj={data.projects}
            task={task}
            res={res}
            t={t}
          />

          {/* 2. TOÀN CẢNH ĐIỀU HÀNH (CHO QUẢN LÝ): TIẾN ĐỘ DỰ ÁN & BIỂU ĐỒ TẢI PHÒNG BAN */}
          {isManager && (
            <ManagementOverview
              projects={data.projectProgress || []}
              productivity={productivity}
              loading={productivityLoading}
              error={productivityError}
            />
          )}

          {/* 3. KHỐI TÁC NGHIỆP: CẦN XỬ LÝ (TRIAGE) + HOẠT ĐỘNG GẦN ĐÂY */}
          <DashboardQuickAndRecent
            task={task}
            res={res}
            recentTasks={data.recentTasks || []}
            user={user}
            t={t}
          />

          {/* 4. KHỐI PHÂN TÍCH TRỰC QUAN: DONUT TRẠNG THÁI + BIỂU ĐỒ GIỜ CÔNG & NĂNG LỰC */}
          <DashboardTaskAndHours
            task={task}
            res={res}
            taskDistribution={distribution}
            recentOptimizations={data.recentOptimizations || []}
            t={t}
          />
        </div>
      ) : null}
    </div>
  );
}
