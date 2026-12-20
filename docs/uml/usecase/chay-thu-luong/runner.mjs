import { spawn } from 'child_process'; import os from 'os'; import path from 'path'; import { rmSync } from 'fs';
import { fileURLToPath } from 'url';
const SERVER_DIR = process.env.SERVER_DIR || fileURLToPath(new URL('../../../../server', import.meta.url)).replace(/\\/g, '/'); const PORT = '5099', DEV = '5098', SMTP = '2525';
const UP = path.join(os.tmpdir(), 'rao_th_uploads'); rmSync(UP, { recursive: true, force: true });
const base = { ...process.env, MONGODB_URI: 'mongodb://localhost:27017/resource_allocation_test', JWT_SECRET: 'rao_test_secret', JOB_SECRET: 'rao_test_job_secret', UPLOAD_DIR: UP, AUTH_RATE_LIMIT_MAX: '10000', API_RATE_LIMIT_MAX: '100000', REFRESH_GRACE_SECONDS: '1' };
const run = (cmd, args, env) => new Promise((res) => { const c = spawn(cmd, args, { cwd: SERVER_DIR, env }); let o = ''; c.stdout.on('data', (d) => (o += d)); c.stderr.on('data', (d) => (o += d)); c.on('close', (code) => res({ code, o })); });
const seed = await run('node', ['src/utils/seeder.js'], { ...base, NODE_ENV: 'test' }); if (seed.code !== 0) { console.log('seed lỗi', seed.o.slice(-300)); process.exit(1); }
const mk = (env) => { const s = spawn('node', ['server.js'], { cwd: SERVER_DIR, env }); s.log = ''; s.stdout.on('data', (d) => (s.log += d)); s.stderr.on('data', (d) => (s.log += d)); return s; };
const A = mk({ ...base, NODE_ENV: 'test', PORT, TEST_PORT: PORT });
const B = mk({ ...base, JOB_SECRET: '', NODE_ENV: 'development', PORT: DEV, SMTP_HOST: '127.0.0.1', SMTP_PORT: SMTP, MAIL_FROM: 'OptiWork <noreply@live.test>', EMAIL_OTP_ENABLED: 'true', CLIENT_URL: 'http://localhost:5173' });
const wait = async (p, s) => { for (let i = 0; i < 200; i++) { try { if ((await fetch(`http://localhost:${p}/api/health`)).ok) return true; } catch {} await new Promise((r) => setTimeout(r, 400)); } console.log('server không lên', p, s.log.slice(-400)); return false; };
if (!(await wait(PORT, A)) || !(await wait(DEV, B))) { A.kill(); B.kill(); process.exit(1); }
const r = await run('node', [path.resolve(process.argv[2])], { ...base, NODE_ENV: 'test', TEST_PORT: PORT, DEV_PORT: DEV, SMTP_PORT: SMTP, SERVER_PKG: SERVER_DIR + '/package.json', TH_OUT: process.env.TH_OUT, ONLY: process.env.ONLY || '' });
console.log(r.o); A.kill(); B.kill(); process.exit(r.code);
