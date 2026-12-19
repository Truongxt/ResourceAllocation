const fs = require('fs'); const path = require('path');
const { sequence, activity, toSvg, toDrawio } = require('./lib');
const D = { ...require('./diagrams'), ...require('./diagrams2') };
const only = process.argv.slice(2);
for (const [name, spec] of Object.entries(D)) {
  if (only.length && !only.some((o) => name.startsWith(o))) continue;
  const r = spec.type === 'sequence' ? sequence(spec) : activity(spec);
  fs.writeFileSync(path.join(__dirname, name + '.svg'), toSvg(r.irSvg || r.ir, r.W, r.H));
  fs.writeFileSync(path.join(__dirname, name + '.drawio'), toDrawio(r.ir, r.W, r.H, name));
  console.log('wrote', name, r.W + 'x' + r.H);
}
