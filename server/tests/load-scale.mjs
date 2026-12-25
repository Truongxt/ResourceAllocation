/**
 * Đo tải end-to-end với số công việc và nhân sự lớn.
 *
 * Nạp dữ liệu tổng hợp thẳng vào database `_test` (nhanh, không đi qua API tạo từng bản ghi),
 * rồi gọi các API chính qua server thật và ghi thời gian phản hồi. Không nằm trong `npm test`:
 * chạy tay sau khi seed và bật server trên database test.
 *
 *   node tests/load-scale.mjs <nhân sự> <công việc> <dự án>
 *   node tests/load-scale.mjs 200 1000 20
 *
 * Thêm cờ `--probe` để đo thêm độ trễ của /api/health trong lúc một lần chạy GA đang xử lý
 * (thuật toán chạy cùng tiến trình với server nên mọi yêu cầu khác phải chờ); khi đó chỉ chạy bước này.
 *
 *   node tests/load-scale.mjs 200 1000 20 --probe
 *
 * Số việc trên mỗi người giữ ở mức 5, như cỡ vừa của thực nghiệm; vượt mức này công suất tuần
 * không đủ cho mọi việc (H1 vô nghiệm) và kết quả phản ánh dữ liệu quá tải chứ không phải quy mô.
 */

import mongoose from 'mongoose';
import User from '../src/models/User.js';
import Resource from '../src/models/Resource.js';
import Project from '../src/models/Project.js';
import Task from '../src/models/Task.js';
import { call, login } from './helpers.mjs';

const uri = process.env.MONGODB_URI;
if (!uri || !new URL(uri).pathname.endsWith('_test')) throw new Error('An isolated _test database is required');

const PROBE = process.argv.includes('--probe');
const [R = 200, T = 1000, P = 20] = process.argv.slice(2).filter((a) => !a.startsWith('--')).map(Number);
const DAY = 86400000;
const SKILLS = ['React', 'Node.js', 'MongoDB', 'Python', 'Java', 'Figma', 'Testing', 'DevOps', 'SQL', 'Docker'];
const rnd = (seed => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; })(20261220);
const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const pick = (arr) => arr[Math.floor(rnd() * arr.length)];

await mongoose.connect(uri);
const admin = await User.findOne({ email: 'admin@rao.com' }).lean();
const pm = await User.findOne({ email: 'pm@rao.com' }).lean();
const company = admin.companyName;
const today = new Date('2026-10-08T00:00:00+07:00');

// ── Nạp dữ liệu ──────────────────────────────────────────────────────────────
const t0 = Date.now();
const tag = `load${Date.now()}`;
const users = await User.insertMany(Array.from({ length: R }, (_, i) => ({
  name: `Load User ${i + 1}`, email: `${tag}.${i}@load.test`, password: 'x'.repeat(60), role: 'member',
  department: 'Engineering', companyName: company, isActive: true, isEmailVerified: true,
})), { ordered: false });
const resources = await Resource.insertMany(users.map((u, i) => {
  const base = SKILLS.slice(i % 5, (i % 5) + 3);
  return {
    user: u._id, employeeId: `LD${String(i + 1).padStart(5, '0')}`, position: 'Developer', department: 'Engineering',
    maxCapacity: 40, fte: 1, hourlyRate: int(150, 450) * 1000, availability: 'available',
    skills: base.map((name) => ({ name, level: int(2, 4), yearsOfExperience: int(1, 6) })),
  };
}), { ordered: false });
const projects = await Project.insertMany(Array.from({ length: P }, (_, i) => ({
  name: `Load project ${i + 1}`, code: `LD-${tag.slice(-4)}-${i + 1}`, status: 'in_progress', priority: 'medium',
  startDate: today, endDate: new Date(today.getTime() + 120 * DAY), budget: 1e8, manager: pm._id, companyName: company,
  members: users.slice(0, Math.min(R, 25)).map((u) => ({ user: u._id, role: 'developer', allocation: 40 })),
})), { ordered: false });
const tasks = await Task.insertMany(Array.from({ length: T }, (_, i) => {
  const start = new Date(today.getTime() + int(0, 40) * DAY);
  const need = [pick(SKILLS), pick(SKILLS)].filter((s, k, a) => a.indexOf(s) === k);
  return {
    title: `Load task ${i + 1}`, project: pick(projects)._id, companyName: company,
    status: pick(['todo', 'todo', 'in_progress']), priority: pick(['low', 'medium', 'high']),
    estimatedHours: int(4, 24), startDate: start, endDate: new Date(start.getTime() + int(3, 12) * DAY),
    requiredSkills: need.map((name) => ({ name, level: int(1, 3), weight: 1 })),
  };
}), { ordered: false });
const seedMs = Date.now() - t0;
console.log(JSON.stringify({ stage: 'seeded', users: users.length, resources: resources.length, projects: projects.length, tasks: tasks.length, ms: seedMs }));

// ── Đo API ───────────────────────────────────────────────────────────────────
const token = await login('admin@rao.com');
const rows = [];
const timed = async (name, fn) => {
  const s = Date.now();
  const r = await fn();
  const ms = Date.now() - s;
  rows.push({ name, status: r.status, ms, note: r.note || '' });
  console.log(`${String(r.status).padEnd(4)} ${String(ms).padStart(7)} ms  ${name}${r.note ? '  ' + r.note : ''}`);
  return r;
};
const get = (path) => call('GET', path, { token });
const bytes = async (path) => { const res = await fetch(`http://localhost:${process.env.TEST_PORT}/api${path}`, { headers: { Authorization: `Bearer ${token}` } }); const b = await res.text(); return { status: res.status, note: `${(b.length / 1024).toFixed(0)} KB` }; };

if (PROBE) {
  // Gửi /api/health đều đặn trong lúc GA chạy; nếu server xử lý được song song thì độ trễ luôn nhỏ.
  const base = `http://localhost:${process.env.TEST_PORT}/api`;
  const start = Date.now();
  const rel = () => ((Date.now() - start) / 1000).toFixed(1);
  const run = fetch(base + '/optimization/run/genetic', { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ populationSize: 80, maxGenerations: 250 }) })
    .then(async (r) => { await r.text(); return Number(rel()); });
  const probes = [];
  for (let i = 0; i < 8; i++) {
    await new Promise((r) => setTimeout(r, i === 0 ? 300 : 700));
    const sentAt = Date.now(); const sentRel = rel();
    probes.push(fetch(base + '/health').then(async (r) => { await r.text(); const ms = Date.now() - sentAt; console.log(`health gửi lúc ${sentRel}s -> trả lời sau ${ms} ms`); return { sentRel: Number(sentRel), ms }; }));
  }
  const [doneAt, ...probeRows] = await Promise.all([run, ...probes]);
  console.log(`GA xong lúc ${doneAt}s`);
  console.log('PROBEROWS ' + JSON.stringify({ R, T, doneAt, probeRows }));
  await mongoose.disconnect();
  process.exit(0);
}

await timed('GET /tasks?limit=100', () => bytes('/tasks?limit=100'));
await timed('GET /tasks?limit=100&page=5', () => bytes('/tasks?limit=100&page=5'));
await timed('GET /tasks?search=task 99', () => bytes('/tasks?search=' + encodeURIComponent('task 99')));
await timed('GET /resources?limit=100', () => bytes('/resources?limit=100'));
await timed('GET /projects?limit=100', () => bytes('/projects?limit=100'));
await timed('GET /tasks/stats/summary', () => get('/tasks/stats/summary'));
await timed('GET /resources/stats/summary', () => get('/resources/stats/summary'));
await timed('GET /analytics/dashboard', () => get('/analytics/dashboard'));
await timed('GET /analytics/utilization', () => get('/analytics/utilization'));
await timed('GET /analytics/workload-trend', () => get('/analytics/workload-trend'));
await timed('GET /analytics/performance', () => get('/analytics/performance'));

const plan = {};
for (const [name, path, body] of [
  ['POST /optimization/run/csp', '/optimization/run/csp', {}],
  ['POST /optimization/run/genetic (80/250)', '/optimization/run/genetic', { populationSize: 80, maxGenerations: 250 }],
  ['POST /optimization/run/hybrid (80/250)', '/optimization/run/hybrid', { populationSize: 80, maxGenerations: 250 }],
  ['POST /optimization/run/hybrid (mặc định)', '/optimization/run/hybrid', {}],
]) {
  await timed(name, async () => {
    const r = await call('POST', path, { token, body });
    plan[name] = r.data?._id || r.data?.result?._id || r.data?.resultId;
    const d = r.data || {};
    return { status: r.status, note: r.status === 200 ? `fitness=${d.fitness ?? d.result?.fitness ?? '?'} assignments=${(d.assignments || d.result?.assignments || []).length}` : String(r.message || '').slice(0, 80) };
  });
}
const resultId = plan['POST /optimization/run/hybrid (mặc định)'] || plan['POST /optimization/run/hybrid (80/250)'];
if (resultId) {
  const prev = await timed('GET /optimization/:id/preview', async () => { const r = await get(`/optimization/${resultId}/preview`); r.note = `changed=${r.data?.changedCount} blocked=${r.data?.blockedCount}`; return r; });
  await timed('GET /optimization/:id', () => bytes(`/optimization/${resultId}`));
  await timed('POST /optimization/:id/apply', async () => { const r = await call('POST', `/optimization/${resultId}/apply`, { token, body: { previewToken: prev.data?.previewToken } }); r.note = r.status === 200 ? `applied=${r.data?.appliedCount}` : String(r.message || '').slice(0, 80); return r; });
  await timed('POST /optimization/:id/rollback', () => call('POST', `/optimization/${resultId}/rollback`, { token }));
}
console.log('JSONROWS ' + JSON.stringify({ R, T, P, seedMs, rows }));
await mongoose.disconnect();
