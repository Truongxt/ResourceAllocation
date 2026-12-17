import { shortWeekday } from '../../../i18n/format';
import { t as translate } from 'i18next';
import { useState } from 'react';
import { ArrowRight, ArrowDown, CalendarDays, CodeXml, PenTool, ScanSearch, Server } from 'lucide-react';

const roles = [
  { get name() { return translate('projectDetail.memberRole.designer'); }, icon: PenTool, hours: 32, color: 'iris' },
  { name: 'Frontend', icon: CodeXml, hours: 48, color: 'blue' },
  { name: 'Backend', icon: Server, hours: 36, color: 'mint' },
  { get name() { return translate('projectDetail.memberRole.tester'); }, icon: ScanSearch, hours: 24, color: 'apricot' },
];
const tasks = [
  { role: 0, start: 1, span: 2, get title() { return translate('landing.wireframes'); } },
  { role: 0, start: 3, span: 2, get title() { return translate('landing.screenDesign'); } },
  { role: 1, start: 2, span: 3, get title() { return translate('landing.buildCheckoutPage'); } },
  { role: 2, start: 1, span: 3, get title() { return translate('landing.integratePaymentApi'); } },
  { role: 2, start: 4, span: 2, get title() { return translate('landing.syncOrders'); } },
  { role: 3, start: 3, span: 2, get title() { return translate('landing.apiTesting'); } },
];
const review = { start: 5, span: 1, get title() { return translate('landing.uiReview'); } };

function WeekPreview() {
  const [proposed, setProposed] = useState(false);
  const plan = [...tasks, { ...review, role: proposed ? 3 : 1 }];
  return (
    <figure className="ow-preview">
      <div className="ow-plan">
        <div className="ow-plan-tools">
          <h2><CalendarDays size={21} /> {translate('landing.teamSchedule')} <span>{translate('landing.sampleWeek')}</span></h2>
          <div className="ow-switch" role="group" aria-label={translate('landing.allocationPlan')}>
            <button aria-pressed={!proposed} onClick={() => setProposed(false)}>{translate('optimizationReview.before')}</button>
            <button aria-pressed={proposed} onClick={() => setProposed(true)}>{translate('landing.proposed')}</button>
          </div>
        </div>
        <div className="ow-dates">
          <span>{translate('projectDetail.role')}</span>
          {[translate('landing.monday'), translate('landing.tuesday'), translate('landing.wednesday'), translate('landing.thursday'), translate('landing.friday')].map(day => <span key={day}>{day}</span>)}
        </div>
        {roles.map(({ name, color, icon: Icon, hours }, index) => {
          const load = hours + (proposed ? [0, -8, 0, 8][index] : 0);
          return (
            <div key={name} className={'ow-lane ow-' + color}>
              <div className="ow-role">
                <Icon size={17} />{name}
                <span className={load > 40 ? 'is-over' : ''}>{load}/40 h</span>
              </div>
              <div className="ow-track">
                {plan.filter(task => task.role === index).map(({ title, start, span }) => (
                  <div key={title} className="ow-task" style={{ gridColumn: start + ' / span ' + span }}>
                    {title}<small>{span === 1 ? shortWeekday(start) : shortWeekday(start) + ' – ' + shortWeekday(start + span - 1)}</small>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
        <div className="ow-note" aria-live="polite">
          {proposed
            ? translate('landing.moved8HoursOfUiReviewTo')
            : translate('landing.frontendIs8HoursOverCapacitySelect')}
        </div>
      </div>
      <figcaption>{translate('landing.staffAndProjectDataAreOnlyAvailable')}</figcaption>
    </figure>
  );
}

export default function LandingHero({ isAuthenticated, navigate, scrollToSection }) {
  return (
    <section className="ow-hero">
      <div className="ow-intro">
        <h1>{translate('landing.planYourTeamSWork')}<br /><span>{translate('landing.balanceTheLoad')}</span></h1>
        <div>
          <p>{translate('landing.seeWhoSOverloadedFindTheRight')}</p>
          <div className="ow-actions">
            <button className="ow-button" onClick={() => navigate(isAuthenticated ? '/dashboard' : '/login')}>
              {isAuthenticated ? translate('landing.openWorkspace2') : translate('auth.loginTitle')} <ArrowRight size={18} />
            </button>
            <button className="ow-text" onClick={() => scrollToSection('features')}>{translate('landing.exploreFeatures')} <ArrowDown size={16} /></button>
          </div>
        </div>
      </div>
      <WeekPreview />
    </section>
  );
}
