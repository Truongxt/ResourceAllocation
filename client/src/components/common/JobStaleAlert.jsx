import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Button, Popover } from 'antd';
import { AlertTriangle } from 'lucide-react';
import dayjs from 'dayjs';
import jobService from '../../services/jobService';
import { useAuth } from '../../context/AuthContext';

/**
 * Cảnh báo job định kỳ quá hạn, cho Owner/Admin.
 *
 * Job do cron bên ngoài gọi (`POST /api/internal/jobs/:name`), nên quên cấu hình cron thì
 * không có lỗi nào nổ ra: việc lặp lại cứ thế không sinh, ảnh chụp workload cứ thế trống.
 *
 * Không tải được trạng thái thì im lặng: đây là thông tin phụ, không được chặn Dashboard.
 */
export default function JobStaleAlert({ compact = false }) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const canSee = !!user && (user.isOwner || user.role === 'admin');
  const [staleJobs, setStaleJobs] = useState([]);

  useEffect(() => {
    if (!canSee) return undefined;
    let cancelled = false;
    jobService
      .getStatus()
      .then((response) => {
        if (!cancelled) setStaleJobs((response.data.data.jobs || []).filter((job) => job.stale));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [canSee]);

  if (!canSee || staleJobs.length === 0) return null;

  const describe = (job) => {
    if (job.lastStatus === 'failed' && job.lastError) {
      return t('workspace.jobs.lastFailed', { error: job.lastError });
    }
    if (!job.lastSuccessAt) return t('workspace.jobs.neverRan');
    return t('workspace.jobs.lastSuccess', { time: dayjs(job.lastSuccessAt).format('DD/MM/YYYY HH:mm') });
  };

  const detailContent = (
    <div style={{ maxWidth: 400 }}>
      <ul style={{ margin: '4px 0 8px', paddingLeft: 18, fontSize: 12.5, lineHeight: 1.6 }}>
        {staleJobs.map((job) => (
          <li key={job.name}>
            <strong>{t(`workspace.jobs.names.${job.name}`, { defaultValue: job.description || job.name })}</strong>
            {': '}
            {describe(job)}
          </li>
        ))}
      </ul>
      <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
        {t('workspace.jobs.staleHint')}
      </div>
    </div>
  );

  if (compact) {
    return (
      <div className="dashboard-job-strip" role="status">
        <div className="dashboard-job-strip-left">
          <AlertTriangle size={15} strokeWidth={2} className="dashboard-job-strip-icon" />
          <span className="dashboard-job-strip-text">
            <strong>{t('workspace.jobs.staleTitle')}</strong>
            {' — '}
            {t('workspace.jobs.check', { count: staleJobs.length })}
          </span>
        </div>
        <Popover
          trigger="click"
          placement="bottomRight"
          title={t('workspace.jobs.staleTitle')}
          content={detailContent}
        >
          <Button size="small" type="text" className="dashboard-job-strip-btn">
            {t('common.viewDetails2')}
          </Button>
        </Popover>
      </div>
    );
  }

  return (
    <Alert
      type="warning"
      showIcon
      className="dashboard-error"
      title={t('workspace.jobs.staleTitle')}
      description={detailContent}
    />
  );
}
