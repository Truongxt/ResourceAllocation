/**
 * Dựng sơ đồ activity và sequence từ đặc tả trong ../activity/specs.js và ../sequence/specs.js.
 *   node build.js            dựng tất cả
 *   node build.js act        chỉ activity
 *   node build.js seq07 act06   chỉ các sơ đồ có tên bắt đầu bằng các tiền tố này
 * Kết quả (.svg và .drawio) ghi vào thư mục của từng loại; ảnh .png dựng bằng render.sh.
 */
const fs = require('fs'); const path = require('path');
const { sequence, activity, toSvg, toDrawio } = require('./lib');
const SETS = [
  { dir: path.join(__dirname, '..', 'activity'), specs: require('../activity/specs') },
  { dir: path.join(__dirname, '..', 'sequence'), specs: require('../sequence/specs') },
];
const only = process.argv.slice(2);
for (const { dir, specs } of SETS) {
  for (const [name, spec] of Object.entries(specs)) {
    if (only.length && !only.some((o) => name.startsWith(o))) continue;
    const r = spec.type === 'sequence' ? sequence(spec) : activity(spec);
    fs.writeFileSync(path.join(dir, name + '.svg'), toSvg(r.irSvg || r.ir, r.W, r.H));
    fs.writeFileSync(path.join(dir, name + '.drawio'), toDrawio(r.ir, r.W, r.H, name));
    console.log('wrote', path.basename(dir) + '/' + name, r.W + 'x' + r.H);
  }
}
