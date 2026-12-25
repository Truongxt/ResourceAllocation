// Seed database test, bật server cổng 5099 rồi chạy chay-thu-usecase.mjs. Dùng: node chay-thu-usecase-runner.mjs [ket-qua.json]
import { fileURLToPath } from 'url'; import { spawn } from 'child_process'; import os from 'os'; import path from 'path'; import { rmSync } from 'fs';
const SERVER_DIR=fileURLToPath(new URL('../../../server', import.meta.url)); const PORT='5099';
const UP=path.join(os.tmpdir(),'rao_live_uploads'); rmSync(UP,{recursive:true,force:true});
const env={...process.env,NODE_ENV:'test',PORT,TEST_PORT:PORT,MONGODB_URI:'mongodb://localhost:27017/resource_allocation_test',JWT_SECRET:'rao_test_secret',JOB_SECRET:'rao_test_job_secret',UPLOAD_DIR:UP,AUTH_RATE_LIMIT_MAX:'10000',API_RATE_LIMIT_MAX:'100000',REFRESH_GRACE_SECONDS:'1',UC_OUT:path.resolve(process.argv[2]||'ket-qua-chay-thu.json')};
const run=(cmd,args)=>new Promise((res)=>{const c=spawn(cmd,args,{cwd:SERVER_DIR,env});let o='';c.stdout.on('data',d=>o+=d);c.stderr.on('data',d=>o+=d);c.on('close',code=>res({code,o}));});
const seed=await run('node',['src/utils/seeder.js']); if(seed.code!==0){console.log('seed lỗi',seed.o.slice(-300));process.exit(1);}
const srv=spawn('node',['server.js'],{cwd:SERVER_DIR,env}); let slog=''; srv.stdout.on('data',d=>slog+=d); srv.stderr.on('data',d=>slog+=d);
let up=false; for(let i=0;i<150&&!up;i++){ try{ up=(await fetch(`http://localhost:${PORT}/api/health`)).ok; }catch{} if(!up) await new Promise(r=>setTimeout(r,400)); }
if(!up){console.log('server không lên',slog.slice(-300)); srv.kill(); process.exit(1);}
const r=await run('node',[fileURLToPath(new URL('./chay-thu-usecase.mjs', import.meta.url))]); console.log(r.o); srv.kill(); process.exit(r.code);
