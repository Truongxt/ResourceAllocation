/**
 * Bảng "So sánh GA và Hybrid" của báo cáo: bài toán 20 công việc × 12 nhân sự, mỗi người chỉ thạo
 * đúng một kỹ năng (5 kỹ năng, chia cho 3/3/2/2/2 người) và mỗi việc đòi đúng một kỹ năng (mỗi kỹ năng 4 việc). GA một mình và Hybrid
 * (miền do CSP lọc) dùng cùng tham số GA, cùng dữ liệu, seed riêng cho từng lần chạy.
 *
 *   npm run measure:ga-hybrid          # 40 lần mỗi chế độ
 *   npm run measure:ga-hybrid -- 10    # số lần mỗi chế độ
 */

const GeneticAlgorithm = require('../algorithms/genetic/GeneticAlgorithm');
const CSPSolver = require('../algorithms/csp/CSPSolver');

const BASE_DATE = new Date('2026-10-08T14:00:00+07:00');
const BASE_SEED = 20261207;
const SKILLS = Array.from({ length: 5 }, (_, i) => `Skill-${i + 1}`);
/** Kỹ năng duy nhất của từng nhân sự: 3, 3, 2, 2, 2 người cho năm kỹ năng. */
const SKILL_OF_RESOURCE = [0, 0, 0, 1, 1, 1, 2, 2, 3, 3, 4, 4];

const seeded = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const mean = (values) => values.reduce((s, v) => s + v, 0) / (values.length || 1);

const buildDataset = () => {
  const resources = SKILL_OF_RESOURCE.map((skillIndex, i) => ({
    _id: `res-${i + 1}`,
    userId: `user-${i + 1}`,
    userName: `Nhân sự ${i + 1}`,
    skills: [{ name: SKILLS[skillIndex], level: 4 }],
    maxCapacity: 40,
    fte: 1,
    hourlyRate: 300000,
    availability: 'available',
    currentWorkload: 0,
  }));
  const tasks = Array.from({ length: 20 }, (_, i) => {
    const startDate = new Date(BASE_DATE.getTime() + (i % 10) * 86400000);
    return {
      _id: `task-${i + 1}`,
      title: `Việc ${i + 1}`,
      estimatedHours: 8,
      requiredSkills: [{ name: SKILLS[i % SKILLS.length], level: 3, weight: 1 }],
      priority: 'medium',
      status: 'todo',
      project: `project-${(i % 2) + 1}`,
      startDate,
      endDate: new Date(startDate.getTime() + 4 * 86400000),
    };
  });
  return { tasks, resources };
};

const main = async () => {
  const runs = Number(process.argv[2]) || 40;
  const { tasks, resources } = buildDataset();
  const options = { populationSize: 80, maxGenerations: 250, crossoverRate: 0.8, mutationRate: 0.1 };
  const domains = new CSPSolver().buildFeasibleDomains(tasks, resources);
  const total = tasks.length * resources.length;
  const feasible = domains.reduce((s, d) => s + d.length, 0);

  const rows = { ga: [], hybrid: [] };
  for (let k = 0; k < runs; k++) {
    for (const key of ['ga', 'hybrid']) {
      Math.random = seeded(BASE_SEED + k);
      const result = await new GeneticAlgorithm(options).optimize(tasks, resources, key === 'hybrid' ? { domains } : {});
      rows[key].push({
        fitness: result.fitness,
        stop: result.generations,
        conv: result.metrics.convergenceGeneration,
      });
    }
  }

  console.log(`20 việc × 12 nhân sự: ${total} cặp → ${feasible} cặp khả thi (giảm ${Math.round((1 - feasible / total) * 100)}%); ${runs} lần mỗi chế độ`);
  console.log('| Phương pháp | Fitness trung bình | Thế hệ dừng | Hội tụ 90% (thế hệ) |');
  console.log('|---|---|---|---|');
  for (const [key, label] of [['ga', 'GA'], ['hybrid', 'Hybrid']]) {
    const list = rows[key];
    console.log(`| ${label} | ${mean(list.map((r) => r.fitness)).toFixed(4)} | ${mean(list.map((r) => r.stop)).toFixed(1)} | ${mean(list.map((r) => r.conv)).toFixed(1)} |`);
  }
  const gaStop = mean(rows.ga.map((r) => r.stop));
  const hyStop = mean(rows.hybrid.map((r) => r.stop));
  console.log(`Hybrid dừng sớm hơn GA ${Math.round((1 - hyStop / gaStop) * 100)}% số thế hệ`);
};

main().catch((e) => { console.error(e); process.exit(1); });
