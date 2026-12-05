import { CheckSquare, Clock, CheckCircle2, Ban } from 'lucide-react';
import MetricStrip from '../../../components/common/MetricStrip';

export default function TaskKpiChips({ stats, t }) {
  return (
    <div className="metric-strip-compact">
      <MetricStrip
        items={[
          { label: t('nav.tasks'), value: stats.total || 0, icon: CheckSquare, tone: 'info' },
          { label: t('enums.taskStatus.in_progress'), value: stats.inProgress || 0, icon: Clock, tone: 'warning' },
          { label: t('enums.taskStatus.done'), value: stats.done || 0, icon: CheckCircle2, tone: 'success' },
          { label: t('enums.taskStatus.blocked'), value: stats.blocked || 0, danger: stats.blocked > 0, icon: Ban, tone: 'danger' },
        ]}
      />
    </div>
  );
}
