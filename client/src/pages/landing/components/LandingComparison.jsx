import { t as translate } from 'i18next';
const getRows = () => [
  [translate('landing.assignment'), translate('landing.gaAndCspSuggestions'), translate('landing.assignWithinProjects'), translate('landing.addMembersToCards')],
  [translate('gantt.progress'), translate('landing.ganttAndCriticalPath'), translate('landing.timelineAndSprints'), translate('landing.boardsAndLists')],
  [translate('landing.resources'), translate('landing.skillsAndWeeklyCapacity'), translate('landing.teamPlanning'), translate('landing.membersAndDueDates')],
];

export default function LandingComparison() {
  return (
    <section id="comparison" className="ow-section">
      <h2>{translate('landing.compareWorkManagementTools')}</h2>
      <div className="ow-comparison" tabIndex={0} role="region" aria-label={translate('landing.compareOptiworkJiraAndTrello')}>
        <table>
          <thead><tr><th>{translate('landing.workflow')}</th><th>OptiWork</th><th>Jira</th><th>Trello</th></tr></thead>
          <tbody>{getRows().map(([label, ...values]) => (
            <tr key={label}><th scope="row">{label}</th>{values.map(value => <td key={value}>{value}</td>)}</tr>
          ))}</tbody>
        </table>
      </div>
      <p>{translate('landing.managersCanPlanOnTheWebWhile')}</p>
    </section>
  );
}
