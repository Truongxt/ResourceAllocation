const path = require('path');
const { emit } = require('./lib');
const only = process.argv.slice(2);
for (const f of ['cls00', 'cls01', 'cls02', 'cls03', 'cls04', 'cls05']) {
  if (only.length && !only.includes(f)) continue;
  try { require.resolve('./' + f); } catch { continue; }
  emit(require('./' + f), __dirname);
}
