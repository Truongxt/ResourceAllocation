import { t as translate } from 'i18next';
import { ArrowRight } from 'lucide-react';

const getFeatures = () => ({
  optimization: [translate('landing.allocationAlgorithms'), translate('landing.whoCanTakeOnMoreWork'),
    translate('landing.cspFiltersPlansByConstraintsAGenetic'),
    translate('landing.prioritizeSkillsWorkloadBalanceOrCostThen')],
  gantt: [translate('projectDetail.projectProgress'), translate('landing.whichTasksCouldDelayDelivery'),
    translate('landing.theGanttChartShowsTasksAndDependencies'),
    translate('landing.ifApiIntegrationIsOnTheCritical')],
  skills: [translate('landing.skillMatrix'), translate('landing.whoHasTheRightSkills'),
    translate('landing.compareEachMemberSSkillsWithTask'),
    translate('landing.forATaskRequiringReactLevel3')],
  analytics: [translate('landing.workloadReports'), translate('landing.whenWillWeNeedMorePeople'),
    translate('landing.compareEstimatedHoursWithEachPersonS'),
    translate('landing.ifSomeoneHas48HoursOfWork')],
  benchmark: ['Benchmark Studio', translate('landing.whichPlanWorksBest'),
    translate('landing.runGreedyCspGaAndHybridOn'),
    translate('landing.exportResultsToCsvOrLatexFor')],
});

export default function LandingFeatures({ activeTab, setActiveTab }) {
  const features = getFeatures();
  const [, heading, description, example] = features[activeTab];
  return (
    <section id="features" className="ow-section ow-features">
      <div role="group" aria-label={translate('landing.features')}>
        {Object.entries(features).map(([key, [label]]) => (
          <button key={key} aria-pressed={key === activeTab} onClick={() => setActiveTab(key)}>
            {label}{key === activeTab && <ArrowRight size={18} />}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        <h2>{heading}</h2>
        <p>{description}</p>
        <p>{example}</p>
      </div>
    </section>
  );
}
