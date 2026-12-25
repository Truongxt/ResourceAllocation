// Đọc schema_dump.txt (xuất từ server/src/models bằng Mongoose) và dựng danh sách dòng cho từng collection.
const fs = require('fs'); const path = require('path');
const N = '\u00a0';
const lines = fs.readFileSync(path.join(__dirname, 'schema_dump.txt'), 'utf8').split('\n');
const models = {}; let cur = null; let stack = [];
const newNode = (name, line) => ({ name, t: line ? line.t : 'Object', ref: line ? line.ref : false, refTo: line ? line.refTo : null, en: line ? line.en : false, children: [], map: new Map(), container: !line });
for (const raw of lines) {
  let m = raw.match(/^=== (\w+)\.js collection=(\w+)/);
  if (m) { cur = { name: m[1], coll: m[2], root: newNode('', null), last: {} }; models[m[1]] = cur; continue; }
  if (!cur || raw.startsWith('indexes:') || !raw.trim()) continue;
  m = raw.match(/^((?:\s{3}\.)*)(\S+) : (\S+)(.*)$/); if (!m) continue;
  const depth = m[1].length / 4, name = m[2], line = { t: m[3], ref: /ref:/.test(m[4]), refTo: (m[4].match(/ref:(\w+)/) || [])[1] || null, en: /enum:/.test(m[4]) };
  if (name === '__v' || name.includes('$*')) continue;   // __v được thêm lại ở cuối mỗi collection
  if (depth === 0) {
    let node = cur.root; const segs = name.split('.');
    segs.forEach((s, i) => {
      let ch = node.map.get(s);
      if (!ch) { ch = newNode(s, i === segs.length - 1 ? line : null); node.map.set(s, ch); node.children.push(ch); }
      else if (i === segs.length - 1) { Object.assign(ch, { t: line.t, ref: line.ref, refTo: line.refTo, en: line.en, container: false }); }
      node = ch;
    });
    cur.last[0] = node;
  } else {
    const parent = cur.last[depth - 1]; if (!parent) continue;
    const ch = newNode(name, line); parent.map.set(name, ch); parent.children.push(ch); cur.last[depth] = ch;
  }
}
const BSON = { ObjectId: 'objectId', String: 'string', Number: 'number', Boolean: 'bool', Date: 'date', Map: 'object', Mixed: '(mixed)' };
const typeOf = (n) => { if (n.container) return 'object'; if (/^Array/.test(n.t)) return 'array'; return BSON[n.t] || n.t; };
const rowsOf = (model) => {
  const rows = []; const walk = (n, depth, p) => {
    const t = typeOf(n); const isEmb = n.container || (n.children.length > 0) || n.t === 'Map';
    const icon = n.name === '_id' && depth === 0 ? 'K' : n.ref ? 'L' : isEmb ? 'E' : ' ';
    rows.push({ icon, name: n.name, type: t, depth, path: p, refTo: n.ref ? n.refTo : null, line: `${icon} ${N.repeat(3 * depth)}${n.name}\t${t}` });
    n.children.forEach((c) => walk(c, depth + 1, p + '.' + c.name));
  };
  const top = model.root.children; const id = top.find((c) => c.name === '_id');
  [id, ...top.filter((c) => c !== id)].filter(Boolean).forEach((c) => walk(c, 0, c.name));
  rows.push({ icon: ' ', name: '__v', type: 'int', depth: 0, path: '__v', line: '  __v	int' });
  return rows;
};
module.exports = { models, rowsOf };
if (require.main === module) { let tot = 0; for (const m of Object.values(models)) { const r = rowsOf(m); tot += r.length; console.log(m.name, r.length); } console.log('TỔNG', tot); }
