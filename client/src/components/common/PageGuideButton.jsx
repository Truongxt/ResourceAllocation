import { t as translate } from 'i18next';
import { Button, Popover } from 'antd';
import { HelpCircle } from 'lucide-react';

export default function PageGuideButton({
  title = translate('common.quickGuide'),
  lead,
  steps = [],
  buttonLabel = translate('common.guide'),
  placement = 'bottomRight',
  size = 'middle',
}) {
  const content = (
    <div className="page-guide-popover">
      {lead && <p className="page-guide-popover-lead">{lead}</p>}
      <ol className="page-guide-popover-list">
        {steps.map((step, index) => (
          <li key={step.title || index}>
            {step.title && <strong>{step.title}: </strong>}
            {step.desc}
          </li>
        ))}
      </ol>
    </div>
  );

  return (
    <Popover trigger="click" placement={placement} title={title} content={content}>
      <Button
        size={size}
        icon={<HelpCircle size={15} strokeWidth={1.85} />}
        className="btn-page-guide"
      >
        {buttonLabel}
      </Button>
    </Popover>
  );
}
