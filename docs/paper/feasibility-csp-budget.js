// Chạy: RAO=<thư mục gốc dự án> node feasibility.js
// Tái tạo ĐÚNG chuỗi chạy của baselines-raw.js (seed 20261019, thứ tự greedy -> CSP -> GA -> Hybrid như
// runComparativeBenchmark), nhưng giữ lại lời giải để đo (a) tỷ lệ khả thi theo từng ràng buộc H1-H4,
// (b) phân loại lý do CSP thất bại. Thêm cột Hybrid cùng tham số GA (0,8/0,1) chạy bằng bộ số ngẫu nhiên
// riêng, để không làm lệch chuỗi dữ liệu sinh của Bảng I.
const R = process.env.RAO + '/server/src/algorithms/';
const fs = require('fs');
const GA = require(R + 'genetic/GeneticAlgorithm');
const CSP = require(R + 'csp/CSPSolver');
const Greedy = require(R + 'greedy/GreedyAllocator');
const S = require(R + 'scoring');
const { generateBenchmarkDataset } = require(R + 'benchmark/datasetGenerator');
const BASE_DATE = new Date('2026-10-08T14:00:00+07:00');
const seeded = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const THETA = 0.5;
// H3: bản sao logic kiểm tra nghỉ phép (mã cũ chưa có hàm dùng chung)
function available(resource, task) {
  if (!resource || resource.availability === 'unavailable') return false;
  const a = new Date(task.startDate), b = new Date(task.endDate);
  if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return true;
  for (const p of resource.unavailablePeriods || []) {
    const ps = new Date(p.startDate), pe = new Date(p.endDate);
    if (!Number.isNaN(ps.getTime()) && !Number.isNaN(pe.getTime()) && a <= pe && b >= ps) return false;
  }
  return true;
}

function vectorOf(res, tasks, resources) {
  if (!res || !res.assignments || res.assignments.length !== tasks.length) return null;
  const rIdx = new Map(resources.map((r, i) => [r._id, i]));
  const tIdx = new Map(tasks.map((t, i) => [t._id, i]));
  const x = new Array(tasks.length).fill(-1);
  for (const a of res.assignments) {
    const t = tIdx.get(a.task ?? a.taskId);
    const r = rIdx.get(a.resource ?? a.resourceId);
    if (t === undefined || r === undefined) return null;
    x[t] = r;
  }
  return x.includes(-1) ? null : x;
}

function check(x, tasks, resources) {
  const metrics = S.computeMetrics(x, tasks, resources, S.buildSkillMatrix(tasks, resources));
  let h2 = 0, h3 = 0, h4 = 0;
  x.forEach((r, j) => {
    if (S.computeSkillMatch(tasks[j], resources[r]) < THETA) h2++;
    if (!available(resources[r], tasks[j])) h3++;
  });
  const idOf = new Map(tasks.map((t, i) => [String(t._id), i]));
  tasks.forEach((t, a) => (t.dependencies || []).forEach((d) => {
    const b = idOf.get(String(d.task || d._id || d));
    if (b === undefined) return;
    const overlap = new Date(tasks[a].startDate) <= new Date(tasks[b].endDate) && new Date(tasks[b].startDate) <= new Date(tasks[a].endDate);
    if (overlap && x[a] === x[b]) h4++;
  }));
  return { h1: metrics.overallocatedResources, h2, h3, h4 };
}

(async () => {
  const main = seeded(20261019);
  Math.random = main;
  const out = {};
  for (const scale of (process.env.SCALES || 'small,medium').split(',')) {
    out[scale] = [];
    for (let k = 0; k < (+process.env.NSETS || 30); k++) {
      Math.random = main;
      const { tasks, resources } = generateBenchmarkDataset(scale, { baseDate: BASE_DATE });
      const pop = tasks.length > 200 ? 60 : 80, gen = tasks.length > 200 ? 150 : 250;
      const row = { data: {
        leavePeriods: resources.reduce((s, r) => s + (r.unavailablePeriods || []).length, 0),
        dependencies: tasks.reduce((s, t) => s + (t.dependencies || []).length, 0),
      } };
      const record = (key, res) => {
        const x = vectorOf(res, tasks, resources);
        row[key] = { solved: !!x, f: res.fitness, ms: res.executionTime ?? res.solveTime,
          s: res.metrics?.averageSkillMatch, sig: res.metrics?.workloadVariance, o: res.metrics?.overallocatedResources,
          cs: res.metrics?.contextSwitches, ...(x ? check(x, tasks, resources) : {}) };
        return row[key];
      };
      record('greedy', new Greedy().optimize(tasks, resources));
      const c = await new CSP({ timeout: 10000 }).solve(tasks, resources);
      const cr = record('csp', c);
      row.budget = {};
      for (const it of [10000, 100000, 1000000]) for (const to of [10000, 60000]) {
        const q = await new CSP({ timeout: to, maxIterations: it }).solve(tasks, resources);
        const ok = !!vectorOf(q, tasks, resources);
        row.budget[it + '_' + to] = { solved: ok, stop: q.stopReason || null, ms: q.executionTime ?? q.solveTime, exh: !ok && !q.stopReason };
      }
      if (!cr.solved) { cr.reason = c.stopReason ? 'het_ngan_sach_' + c.stopReason : (c.infeasibleTasks ? (c.message || '').includes('không có nhân sự') ? 'mien_rong_sau_loc_H2H3' : 'mien_rong_sau_AC3' : 'vo_nghiem_da_duyet_het'); cr.msg = c.message; cr.exhaustive = c.exhaustive; }
      record('genetic', await new GA({ populationSize: pop, maxGenerations: gen, crossoverRate: 0.8, mutationRate: 0.1 }).optimize(tasks, resources));
      const dom = new CSP().buildFeasibleDomains(tasks, resources);
      record('hybrid', await new GA({ populationSize: pop, maxGenerations: gen, crossoverRate: 0.85, mutationRate: 0.12 }).optimize(tasks, resources, { domains: dom }));
      // Hybrid cùng tham số GA thuần; bộ số ngẫu nhiên riêng để không đổi chuỗi dữ liệu của Bảng I
      out[scale].push(row);
      fs.writeFileSync(process.env.OUT || (__dirname + '/feasibility.json'), JSON.stringify(out));
      process.stderr.write(`${scale} ${k + 1}/30\n`);
    }
  }
  process.stderr.write('DONE\n');
})();
