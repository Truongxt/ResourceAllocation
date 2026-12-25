import fs from 'fs';
import { http, login, flows, startFakeSmtp, req, API } from './lib.mjs';
const mongoose = req('mongoose');
await mongoose.connect(process.env.MONGODB_URI);
const User = req('./src/models/User.js');
const smtp = startFakeSmtp(Number(process.env.SMTP_PORT || 2525));
const T = {};
T.admin = await login('admin@rao.com'); T.pm = await login('pm@rao.com'); T.nam = await login('nam.tran@rao.com'); T.hoa = await login('hoa.le@rao.com');
const ctx = { T, smtp, mongoose, User };
const only = (process.env.ONLY || '').split(',').filter(Boolean);
for (const m of ['th01_02', 'th03_04', 'th05_06', 'th07_09', 'th10_14']) {
  if (only.length && !only.some((o) => m.includes(o))) continue;
  if (!fs.existsSync(new URL(`./${m}.mjs`, import.meta.url))) continue;
  await (await import(`./${m}.mjs`)).default(ctx);
}
fs.writeFileSync(process.env.TH_OUT || new URL('./ket-qua.json', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'), JSON.stringify(flows, null, 1));
let bad = 0, total = 0;
for (const f of flows) for (const r of f.rows) { total++; if (!r.pass) { bad++; console.log(`✗ ${f.code} [${r.kind}] ${r.label} → ${r.detail}`); } }
console.log(`Đã chạy ${flows.length} luồng, ${total} phép thử, lỗi: ${bad}`);
smtp.close(); await mongoose.disconnect(); process.exit(0);
