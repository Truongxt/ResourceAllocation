// Đo thuật toán tối ưu ở quy mô lớn (Greedy, CSP, GA thuần, Hybrid CSP–GA), dữ liệu sinh bởi
// server/src/algorithms/benchmark/datasetGenerator.js, hạt giống cố định nên chạy lại ra cùng bộ dữ liệu.
//
// Chạy:   node docs/paper/run-scale-benchmark.js <việc>x<người> [số lần] [seed]
//         ví dụ: node docs/paper/run-scale-benchmark.js 500x100 10
// Biến môi trường:
//   GA_PROFILE=paper (mặc định)  GA 80 cá thể / 250 thế hệ như báo cáo
//   GA_PROFILE=default           GA 100 / 500 như mặc định của API
//   ALG_DIR                      thư mục server/src/algorithms nếu muốn đo bản khác
//   OUT_DIR                      thư mục ghi kết quả (mặc định docs/paper/scale-results)
// Xem bảng tổng hợp: node docs/paper/run-scale-benchmark.js --analyze [paper|default]
// Hybrid ở 1000x200 mất khoảng 1 phút mỗi lần chạy; 10 lần cho một cỡ lớn mất 10–15 phút.

const fs = require('fs');
const path = require('path');

const ALG_DIR = process.env.ALG_DIR || path.resolve(__dirname, '../../server/src/algorithms');
const GreedyAllocator = require(path.join(ALG_DIR, 'greedy/GreedyAllocator'));
const GeneticAlgorithm = require(path.join(ALG_DIR, 'genetic/GeneticAlgorithm'));
const CSPSolver = require(path.join(ALG_DIR, 'csp/CSPSolver'));
const { generateBenchmarkDataset } = require(path.join(ALG_DIR, 'benchmark/datasetGenerator'));
const { buildSkillMatrix, weeklyDemandOf } = require(path.join(ALG_DIR, 'scoring'));

const GA_PROFILE = process.env.GA_PROFILE === 'default' ? 'default' : 'paper';
const OUT_DIR = process.env.OUT_DIR || path.join(__dirname, 'scale-results');
const OUT_PREFIX = GA_PROFILE === 'default' ? 'out-default-' : 'out-';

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


function analyze(profile) {
  const prefix = profile === 'default' ? 'out-default-' : 'out-';
  const mean = (a) => a.reduce((x, v) => x + v, 0) / (a.length || 1);
  const sd = (a) => { const m = mean(a); return Math.sqrt(mean(a.map((v) => (v - m) ** 2))); };
  const fmt = (a, d = 3) => mean(a).toFixed(d) + '±' + sd(a).toFixed(d);
  const files = fs.readdirSync(OUT_DIR)
    .filter((x) => x.startsWith(prefix) && /^\d/.test(x.slice(prefix.length)) && x.endsWith('.json'))
    .sort((a, b) => parseInt(a.slice(prefix.length)) - parseInt(b.slice(prefix.length)) || a.localeCompare(b));
  for (const file of files) {
    const runs = JSON.parse(fs.readFileSync(path.join(OUT_DIR, file), 'utf8'));
    console.log('\n== ' + file + '  n=' + runs.length + '  việc×người=' + runs[0].T + '×' + runs[0].R + '  rss≤' + Math.max(...runs.map((r) => r.rssMB)) + 'MB');
    for (const a of ['greedy', 'csp', 'genetic', 'hybrid']) {
      const xs = runs.map((r) => r[a]);
      const h1 = xs.filter((x) => x.c && x.c.h1All).length;
      const h2 = xs.filter((x) => x.c && x.c.h2All).length;
      const solved = a === 'csp' ? ' giải được ' + xs.filter((x) => x.solved).length + '/' + xs.length : '';
      console.log(a.padEnd(8), 'f', fmt(xs.map((x) => x.f)).padEnd(14), 'ms', fmt(xs.map((x) => x.ms), 0).padEnd(16), 'H1 ' + h1 + '/' + xs.length, 'H2 ' + h2 + '/' + xs.length + solved);
    }
  }
}

if (process.argv[2] === '--analyze') {
  analyze(process.argv[3]);
  process.exit(0);
}

(async () => {
  const [cfg='100x20', repsArg='3', seedArg='20261219'] = process.argv.slice(2);
  const [T, R] = cfg.split('x').map(Number); const reps = Number(repsArg);
  Math.random = seeded(Number(seedArg) + T * 7 + R);
  const gaOpts = GA_PROFILE === 'default'
    ? { populationSize: 100, maxGenerations: 500, crossoverRate: 0.8, mutationRate: 0.1 }
    : { populationSize: 80, maxGenerations: 250, crossoverRate: 0.8, mutationRate: 0.1 };
  const cspOpts = { maxIterations: 10000, timeout: 10000, minSkillMatchThreshold: 0.5 };
  const runs = [];
  for (let k = 0; k < reps; k++) {
    const { tasks, resources } = generateBenchmarkDataset({ taskCount: T, resourceCount: R }, { baseDate: BASE_DATE });
    const row = { T: tasks.length, R: resources.length };
    let t0 = Date.now();
    const g = new GreedyAllocator().optimize(tasks, resources);
    row.greedy = { f: g.fitness, ms: Date.now() - t0, c: evaluateConstraints(g.assignments, tasks, resources), o: g.metrics.overallocatedResources, sig: g.metrics.workloadVariance };
    t0 = Date.now();
    const cs = await new CSPSolver(cspOpts).solve(tasks, resources);
    const solved = Boolean(cs.success && cs.assignments && cs.assignments.length === tasks.length);
    row.csp = { solved, stop: cs.stopReason || null, ms: Date.now() - t0, iter: cs.iterations || 0, f: cs.fitness || 0, c: solved ? evaluateConstraints(cs.assignments, tasks, resources) : null, infeasible: (cs.infeasibleTasks || []).length };
    t0 = Date.now();
    const ga = await new GeneticAlgorithm(gaOpts).optimize(tasks, resources);
    row.genetic = { f: ga.fitness, ms: Date.now() - t0, gens: ga.generations || ga.generationsRun || null, c: evaluateConstraints(ga.assignments, tasks, resources), o: ga.metrics.overallocatedResources, sig: ga.metrics.workloadVariance };
    t0 = Date.now();
    const domains = new CSPSolver(cspOpts).buildFeasibleDomains(tasks, resources);
    const domMs = Date.now() - t0;
    const hy = await new GeneticAlgorithm(gaOpts).optimize(tasks, resources, { domains });
    row.hybrid = { f: hy.fitness, ms: Date.now() - t0, domMs, c: evaluateConstraints(hy.assignments, tasks, resources), o: hy.metrics.overallocatedResources, sig: hy.metrics.workloadVariance, reopened: hy.domainReduction?.tasksReopened || 0, pairs: hy.domainReduction?.pairsKept ?? null };
    row.rssMB = Math.round(process.memoryUsage().rss / 1048576);
    runs.push(row);
    process.stderr.write(cfg + ' rep ' + (k + 1) + '/' + reps + ' done  ga=' + row.genetic.ms + 'ms hy=' + row.hybrid.ms + 'ms\n');
    fs.mkdirSync(OUT_DIR, { recursive: true });
    fs.writeFileSync(path.join(OUT_DIR, OUT_PREFIX + cfg + '.json'), JSON.stringify(runs));
  }
  console.log('DONE ' + cfg);
})();
