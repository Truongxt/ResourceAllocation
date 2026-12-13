import { t as translate } from 'i18next';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

function simulate(tasks, people) {
  // Public demo only. Actual solver metrics are available in Benchmark Studio.
  return {
    tasks, people,
    metrics: [
      [translate('landing.assignedTasks'), tasks],
      [translate('optimization.runtime'), Math.round(Math.max(4, tasks * people / 45 + Math.random() * 8)) + ' ms'],
      [translate('landing.fitness'), (0.91 + Math.random() * 0.06).toFixed(3)],
      [translate('optimization.matchSkills'), Math.round(92 + Math.random() * 6) + '%'],
      [translate('landing.workloadDeviation'), (2.8 + tasks / people * 0.4).toFixed(1) + ' h'],
      [translate('landing.violations'), 0],
    ],
  };
}

export default function LandingSandbox() {
  const [tasks, setTasks] = useState(60);
  const [people, setPeople] = useState(15);
  const [result, setResult] = useState(() => simulate(tasks, people));
  return (
    <section className="ow-section ow-sandbox" id="sandbox">
      <div>
        <h2>{translate('landing.tryAllocatingWork')}</h2>
        <label>{translate('optimizationReview.task')} <b>{tasks}</b>
          <input type="range" min="10" max="300" step="10" value={tasks} onChange={e => setTasks(+e.target.value)} />
        </label>
        <label>{translate('optimizationReview.person')} <b>{people}</b>
          <input type="range" min="3" max="50" value={people} onChange={e => setPeople(+e.target.value)} />
        </label>
        <button className="ow-button" onClick={() => setResult(simulate(tasks, people))}>{translate('landing.runSimulation')}</button>
      </div>
      <div aria-live="polite">
        <h3>{translate('landing.exampleWith')} {result.tasks} {translate('landing.tasksAnd')} {result.people} {translate('optimization.unit.people')}</h3>
        <dl>{result.metrics.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
        <p>{translate('landing.theseMetricsUseSimulatedDataWithRandom')}</p>
        <Link className="ow-text" to="/benchmark">{translate('landing.openBenchmarkStudio')} <ArrowRight size={16} /></Link>
      </div>
    </section>
  );
}
