// Unified benchmark script for SSRC-II'2026 camera-ready revision:
// 1. Identical GA hyperparameters (Pop 80, MaxGen 250, p_c=0.8, p_m=0.1) for GA and Hybrid
// 2. Unified CSP budget (10,000 steps / 10s) + exact failure classification (solved / true UNSAT / step-budget / timeout)
// 3. Per-constraint feasibility metrics for H1 (weekly capacity), H2 (skill >= 0.5), H3 (leave), H4 (dependency)
// 4. Bonus CSP budget sensitivity check (10k vs 50k steps)
// Run: node d:\ResourceAllocation\docs\paper\run-revised-benchmark.js

const fs = require('fs');
const path = require('path');

const ALG_DIR = process.env.ALG_DIR || path.resolve(__dirname, '../../server/src/algorithms');
const GreedyAllocator = require(path.join(ALG_DIR, 'greedy/GreedyAllocator'));
const GeneticAlgorithm = require(path.join(ALG_DIR, 'genetic/GeneticAlgorithm'));
const CSPSolver = require(path.join(ALG_DIR, 'csp/CSPSolver'));
const { generateBenchmarkDataset } = require(path.join(ALG_DIR, 'benchmark/datasetGenerator'));
const { buildSkillMatrix, weeklyDemandOf } = require(path.join(ALG_DIR, 'scoring'));

const BASE_DATE = new Date('2026-10-08T14:00:00+07:00');
const seeded = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

function evaluateConstraints(assignments, tasks, resources, theta = 0.5) {
  if (!assignments || assignments.length !== tasks.length) {
    return null;
  }
  const skillMatrix = buildSkillMatrix(tasks, resources);
  const resIdxById = new Map(resources.map((r, i) => [String(r._id), i]));
  const taskIdxById = new Map(tasks.map((t, i) => [String(t._id), i]));

  // Map task index -> resource index
  const sol = new Array(tasks.length).fill(-1);
  for (const a of assignments) {
    const ti = taskIdxById.get(String(a.taskId ?? a.task));
    const ri = resIdxById.get(String(a.resourceId ?? a.resource));
    if (ti !== undefined && ri !== undefined) sol[ti] = ri;
  }

  // H1: Weekly capacity L_i(w) <= C_i
  const loads = resources.map(() => new Map());
  for (let j = 0; j < tasks.length; j++) {
    const ri = sol[j];
    if (ri < 0) continue;
    const dem = weeklyDemandOf(tasks[j]);
    for (const [wk, hrs] of dem.weeks.entries()) {
      loads[ri].set(wk, (loads[ri].get(wk) || 0) + hrs);
    }
    if (dem.unscheduled > 0) {
      loads[ri].set('__unscheduled__', (loads[ri].get('__unscheduled__') || 0) + dem.unscheduled);
    }
  }
  let h1PassResources = 0;
  for (let i = 0; i < resources.length; i++) {
    const cap = (resources[i].maxCapacity || 40) * (resources[i].fte ?? 1);
    let peak = 0;
    for (const hrs of loads[i].values()) {
      if (hrs > peak) peak = hrs;
    }
    if (peak <= cap + 1e-6) h1PassResources++;
  }
  const h1All = h1PassResources === resources.length;

  // H2: Skill threshold mu(j, x_j) >= theta
  let h2PassTasks = 0;
  for (let j = 0; j < tasks.length; j++) {
    const ri = sol[j];
    if (ri >= 0 && skillMatrix[j][ri] + 1e-9 >= theta) h2PassTasks++;
  }
  const h2All = h2PassTasks === tasks.length;

  // H3: Leaves (dataset generator creates no unavailablePeriods -> count active checks)
  const hasLeaves = resources.some((r) => (r.unavailablePeriods || []).length > 0);
  // H4: Dependencies (dataset generator creates no dependencies -> count active checks)
  const hasDeps = tasks.some((t) => (t.dependencies || []).length > 0);

  return {
    h1All,
    h1ResRate: h1PassResources / resources.length,
    h2All,
    h2TaskRate: h2PassTasks / tasks.length,
    h3Active: hasLeaves,
    h4Active: hasDeps,
  };
}

(async () => {
  Math.random = seeded(20261019);
  const out = { small: [], medium: [] };
  const gaOpts = { populationSize: 80, maxGenerations: 250, crossoverRate: 0.8, mutationRate: 0.1 };
  const cspOpts10k = { maxIterations: 10000, timeout: 10000, minSkillMatchThreshold: 0.5 };
  const cspOpts50k = { maxIterations: 50000, timeout: 10000, minSkillMatchThreshold: 0.5 };

  for (const scale of ['small', 'medium']) {
    for (let k = 0; k < 30; k++) {
      const { tasks, resources } = generateBenchmarkDataset(scale, { baseDate: BASE_DATE });

      // 1. Greedy
      const gRes = new GreedyAllocator().optimize(tasks, resources);
      const gC = evaluateConstraints(gRes.assignments, tasks, resources, 0.5);

      // 2. CSP (10k steps / 10s)
      const cspRes = await new CSPSolver(cspOpts10k).solve(tasks, resources);
      const cspSolved = Boolean(cspRes.success && cspRes.assignments && cspRes.assignments.length === tasks.length);
      const cspC = cspSolved ? evaluateConstraints(cspRes.assignments, tasks, resources, 0.5) : null;
      let cspFailType = 'solved';
      if (!cspSolved) {
        if (cspRes.infeasibleTasks && cspRes.infeasibleTasks.length) cspFailType = 'empty_domain';
        else if (cspRes.stopReason === 'maxIterations') cspFailType = 'budget_steps';
        else if (cspRes.stopReason === 'timeout') cspFailType = 'budget_timeout';
        else if (cspRes.exhaustive) cspFailType = 'unsat_exhaustive';
        else cspFailType = 'other';
      }

      // 2b. CSP sensitivity with 50k steps / 10s (does NOT affect Math.random since CSP is deterministic)
      const csp50Res = await new CSPSolver(cspOpts50k).solve(tasks, resources);
      const csp50Solved = Boolean(csp50Res.success && csp50Res.assignments && csp50Res.assignments.length === tasks.length);
      let csp50FailType = 'solved';
      if (!csp50Solved) {
        if (csp50Res.infeasibleTasks && csp50Res.infeasibleTasks.length) csp50FailType = 'empty_domain';
        else if (csp50Res.stopReason === 'maxIterations') csp50FailType = 'budget_steps';
        else if (csp50Res.stopReason === 'timeout') csp50FailType = 'budget_timeout';
        else if (csp50Res.exhaustive) csp50FailType = 'unsat_exhaustive';
        else csp50FailType = 'other';
      }

      // 3. Pure GA (Pop 80, MaxGen 250, p_c=0.8, p_m=0.1)
      const gaRes = await new GeneticAlgorithm(gaOpts).optimize(tasks, resources);
      const gaC = evaluateConstraints(gaRes.assignments, tasks, resources, 0.5);

      // 4. Hybrid CSP-GA (SAME GA params: Pop 80, MaxGen 250, p_c=0.8, p_m=0.1)
      const domains = new CSPSolver(cspOpts10k).buildFeasibleDomains(tasks, resources);
      const hyRes = await new GeneticAlgorithm(gaOpts).optimize(tasks, resources, { domains });
      const hyC = evaluateConstraints(hyRes.assignments, tasks, resources, 0.5);

      out[scale].push({
        greedy: {
          f: gRes.fitness,
          s: gRes.metrics.averageSkillMatch,
          sig: gRes.metrics.workloadVariance,
          o: gRes.metrics.overallocatedResources,
          cs: gRes.metrics.contextSwitches,
          ms: Math.max(1, gRes.executionTime || 1),
          solved: true,
          c: gC,
        },
        csp: {
          f: cspRes.fitness || 0,
          s: cspRes.metrics?.averageSkillMatch || 0,
          sig: cspRes.metrics?.workloadVariance || 0,
          o: cspRes.metrics?.overallocatedResources || 0,
          cs: cspRes.metrics?.contextSwitches || 0,
          ms: Math.max(1, cspRes.solveTime || 1),
          solved: cspSolved,
          failType: cspFailType,
          iterations: cspRes.iterations || 0,
          c: cspC,
        },
        csp50k: {
          solved: csp50Solved,
          failType: csp50FailType,
          ms: Math.max(1, csp50Res.solveTime || 1),
          iterations: csp50Res.iterations || 0,
        },
        genetic: {
          f: gaRes.fitness,
          s: gaRes.metrics.averageSkillMatch,
          sig: gaRes.metrics.workloadVariance,
          o: gaRes.metrics.overallocatedResources,
          cs: gaRes.metrics.contextSwitches,
          ms: Math.max(1, gaRes.executionTime || 1),
          solved: true,
          c: gaC,
        },
        hybrid: {
          f: hyRes.fitness,
          s: hyRes.metrics.averageSkillMatch,
          sig: hyRes.metrics.workloadVariance,
          o: hyRes.metrics.overallocatedResources,
          cs: hyRes.metrics.contextSwitches,
          ms: Math.max(1, hyRes.executionTime || 1),
          solved: true,
          reopened: hyRes.domainReduction?.tasksReopened || 0,
          c: hyC,
        },
      });
      process.stderr.write(`${scale} ${k + 1}/30\r`);
    }
    process.stderr.write(`\nDone ${scale}\n`);
  }

  const outPath = path.join(__dirname, 'revised-table1.json');
  fs.writeFileSync(outPath, JSON.stringify(out, null, 2));
  console.log('Saved:', outPath);
})();
