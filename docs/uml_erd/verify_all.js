// Kiểm tra độc lập: hình (mdb_full.js) so với model Mongoose thật. Chạy: NODE_PATH=<server/node_modules> node verify_all.js
const path = require('path'), fs = require('fs');
const MD = 'D:/ResourceAllocation/.claude/worktrees/pull-origin-main-39a4e5/server/src/models';
const spec = require('./mdb_full'); const { build } = require('../uml_class/lib'); const C = build(spec).C;
const BSON = { ObjectId: 'objectId', String: 'string', Number: 'number', Boolean: 'bool', Date: 'date', Map: 'object', Mixed: '(mixed)' };
// 1) Đọc model trực tiếp từ Mongoose (không qua schema_dump)
const M = {}; for (const f of fs.readdirSync(MD)) { const m = require(path.join(MD, f)); if (m.schema) M[m.collection.name] = m; }
const labelOf = (t) => (t.instance === 'Array' || t.$isMongooseArray || t.$isMongooseDocumentArray) ? 'array' : (t.instance === 'Embedded' ? 'object' : (BSON[t.instance] || t.instance));
const truth = {}, refs = [];      // truth[coll][path]=label ; refs = {coll,path,to}
const walk = (coll, schema, pre) => {
  for (const [p, t] of Object.entries(schema.paths)) {
    if (p === '__v' || p.includes('$*')) continue;
    const full = pre + p; truth[coll][full] = labelOf(t);
    const ref = (t.options && t.options.ref) || (t.caster && t.caster.options && t.caster.options.ref);
    if (ref) refs.push({ coll, path: full, to: ref });
    if (t.schema) walk(coll, t.schema, full + '.');
  }
  for (const n of Object.keys(schema.nested || {})) truth[coll][pre + n] = 'object';
};
for (const [coll, m] of Object.entries(M)) { truth[coll] = {}; walk(coll, m.schema, ''); truth[coll]['__v'] = 'int'; }
// 2) Hàng trong hình
const NB = '\u00a0'; const rowsOf = {}, idByColl = {};
for (const c of spec.classes) { idByColl[c.name] = c.id; const stack = []; rowsOf[c.id] = c.attrs.map((a) => { const s = String(a).slice(2); const [l, ty] = s.split('\t'); const depth = (l.match(/^\u00a0*/)[0].length) / 3; const name = l.replace(/^\u00a0+/, ''); stack[depth] = name; stack.length = depth + 1; return { path: stack.join('.'), type: ty, depth }; }); }
let bad = 0; const say = (m) => { bad++; console.log('  ✗ ' + m); };
console.log('== 1. NỘI DUNG: trường và kiểu (hình ↔ Mongoose)');
let nFields = 0;
for (const c of spec.classes) {
  const coll = c.name, rows = rowsOf[c.id], t = truth[coll]; const have = new Map(rows.map((r) => [r.path, r.type])); nFields += rows.length;
  if (!t) { say(coll + ': không có trong Mongoose'); continue; }
  // mong đợi: mọi path trong schema (trừ _id con của DocumentArray đã gồm sẵn) có trong hình
  for (const [p, ty] of Object.entries(t)) { if (!have.has(p)) say(`${coll}: thiếu trường ${p}`); else if (have.get(p) !== ty) say(`${coll}.${p}: hình "${have.get(p)}" ≠ Mongoose "${ty}"`); }
  for (const [p] of have) if (!(p in t)) say(`${coll}: hình có ${p} nhưng Mongoose không có`);
}
console.log(`  ${nFields} dòng trong hình, ${Object.values(truth).reduce((a, o) => a + Object.keys(o).length, 0)} đường dẫn trong Mongoose`);
// 3) Liên kết
console.log('== 2. LIÊN KẾT: đầu mút từng đường (hình ↔ ref trong Mongoose)');
const rowAt = (id, fr) => Math.round((fr * C[id].h - 25) / 15 - 0.5);
const drawn = []; for (const e of spec.edges) {
  if (e.from === e.to) { drawn.push({ e, from: e.from, to: e.to, fp: (rowsOf[e.from][rowAt(e.from, e.fa)] || {}).path, tp: (rowsOf[e.to][rowAt(e.to, e.ta)] || {}).path, selfloop: true }); continue; }
  const fSide = ['T', 'B'].includes(e.fs), tSide = ['T', 'B'].includes(e.ts);
  drawn.push({ e, from: e.from, to: e.to, fp: fSide ? null : (rowsOf[e.from][rowAt(e.from, e.fa)] || {}).path, tp: tSide ? null : (rowsOf[e.to][rowAt(e.to, e.ta)] || {}).path });
}
const idOf = (model) => idByColl[M[Object.keys(M).find((k) => M[k].modelName === model)].collection.name];
console.log(`  số ref trong Mongoose: ${refs.length} trường (${new Set(refs.map((r) => r.coll + '>' + r.to)).size} cặp collection)`);
const key = (a, b) => a + '>' + b; const pairDrawn = new Set(drawn.map((d) => key(d.from, d.to)));
let exact = 0, offField = 0, boxEdge = 0, notId = 0; const notDrawnField = [];
for (const r of refs) { const from = idByColl[r.coll], to = idOf(r.to); const hit = drawn.find((d) => d.from === from && d.to === to && d.fp === r.path);
  if (!pairDrawn.has(key(from, to))) say(`cặp ${r.coll}→${r.to} không có đường nào`); else if (hit) exact++; else notDrawnField.push(`${r.coll}.${r.path} → ${r.to}`); }
console.log(`  ref có đường nối xuất phát đúng tại trường đó: ${exact}/${refs.length}`);
console.log(`  ref chỉ được đại diện bởi đường của trường khác cùng cặp: ${notDrawnField.length}`);
for (const d of drawn) { const side = d.fp === null || d.tp === null; if (side) boxEdge++; else if (!d.selfloop || true) { const r = refs.find((x) => idByColl[x.coll] === d.from && idOf(x.to) === d.to && x.path === d.fp); if (r && d.tp !== '_id') { notId++; console.log(`  ✗ ${d.from}.${d.fp} → ${d.to}.${d.tp} (ref phải trỏ tới _id)`); } } }
console.log(`  đường có đầu mút nằm ở cạnh trên/dưới hộp (không gắn với trường nào): ${boxEdge}`);
console.log(`  đường nối ref nhưng đầu đích không ở _id: ${notId}`);
const byName = drawn.filter((d) => !refs.some((x) => idByColl[x.coll] === d.from && idOf(x.to) === d.to));
console.log('  đường không phải ref ObjectId (nối theo giá trị trường): ' + byName.map((d) => `${d.from}.${d.fp}→${d.to}.${d.tp}`).join('; '));
const lonely = spec.classes.filter((c) => !drawn.some((d) => d.from === c.id || d.to === c.id)).map((c) => c.name); console.log('  collection không có đường nối: ' + (lonely.join(', ') || 'không'));
if (process.argv[2] === '-v') console.log(notDrawnField.join('\n'));
console.log(bad ? `\nTỔNG: ${bad} lỗi nội dung` : '\nNội dung: KHỚP hoàn toàn');
