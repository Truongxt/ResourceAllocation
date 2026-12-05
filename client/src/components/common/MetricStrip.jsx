/** Compact KPI strip aligned with the Dashboard command-center card language. */
export default function MetricStrip({ items, label }) {
  return (
    <dl className="metric-strip" aria-label={label}>
      {items.map(({ label: title, value, danger, detail, icon: Icon, tone }) => {
        const resolvedTone = danger ? 'danger' : tone || 'info';
        return (
          <div
            className={danger ? 'metric-strip-item metric-strip-item-danger' : 'metric-strip-item'}
            key={title}
          >
            <dt>{title}</dt>
            <dd className={danger ? 'metric-danger' : undefined}>{value}</dd>
            {Icon && (
              <span className={`metric-icon-tile tone-${resolvedTone}`} aria-hidden="true">
                <Icon size={14} strokeWidth={2} />
              </span>
            )}
            {detail && <span className="metric-detail">{detail}</span>}
          </div>
        );
      })}
    </dl>
  );
}
