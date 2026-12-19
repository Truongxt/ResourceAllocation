const live = JSON.parse(require('fs').readFileSync(process.argv[2], 'utf8')); const spec = require('./mdb_full');
const num = new Set(['int', 'double', 'long', 'decimal']); let bad = 0, checked = 0;
for (const c of spec.classes) {
  const L = live[c.name] || {}; const top = new Map();
  c.attrs.forEach((a) => { const s = String(a).slice(2); const [l, t] = s.split('\t'); if (!/^\u00a0/.test(l)) top.set(l, t); });
  for (const [k, ts] of Object.entries(L)) {
    if (!top.has(k)) { bad++; console.log(`  ✗ ${c.name}: dữ liệu thật có trường "${k}" nhưng hình không có`); continue; }
    const lab = top.get(k); checked++;
    for (const t of ts) { if (t === 'null' || lab === '(mixed)') continue; const ok = lab === 'number' ? num.has(t) : lab === t; if (!ok) { bad++; console.log(`  ✗ ${c.name}.${k}: hình "${lab}" ≠ dữ liệu "${t}"`); } }
  }
}
const empty = spec.classes.filter((c) => !Object.keys(live[c.name] || {}).length).map((c) => c.name);
console.log(`  đã đối chiếu ${checked} trường cấp 1 có trong dữ liệu thật; ${bad} chỗ lệch`);
console.log('  collection chưa có dữ liệu để đối chiếu: ' + (empty.join(', ') || 'không'));
