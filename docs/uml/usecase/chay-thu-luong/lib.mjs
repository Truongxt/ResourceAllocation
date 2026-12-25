// Hạ tầng chung cho phép thử từng luồng UC-TH: gọi API (kể cả cookie), ghi kết quả, máy chủ SMTP giả bắt mã OTP.
import net from 'net';
import { createRequire } from 'module';
export const API = process.env.API || `http://localhost:${process.env.TEST_PORT || 5099}/api`;
export const API_DEV = `http://localhost:${process.env.DEV_PORT || 5098}/api`;
export const stamp = Date.now();
export const req = createRequire(process.env.SERVER_PKG);

/** Gọi API, trả { status, ...json, headers, cookie } — cookie là giá trị refreshToken nếu server đặt. */
export async function http(method, path, { token, body, cookie, headers = {}, base = API } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(cookie ? { Cookie: cookie } : {}), ...headers },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const json = await res.json().catch(() => ({}));
  const sc = res.headers.getSetCookie?.() || [];
  const setCookie = sc.find((c) => /^refreshToken=/i.test(c) || /refresh/i.test(c.split('=')[0])) || '';
  return { status: res.status, ...json, headers: res.headers, setCookie, cookie: setCookie.split(';')[0] };
}
export const jwtPayload = (t) => JSON.parse(Buffer.from(String(t).split('.')[1], 'base64url').toString());

export const flows = [];
export async function flow(code, name, refs, steps) {
  const rows = [];
  const t = (kind, label, cond, detail = '') => rows.push({ kind, label, pass: !!cond, detail: String(detail ?? '') });
  try { await steps(t); } catch (e) { t('Lỗi', 'Chạy không hết: ' + e.message, false, (e.stack || '').split('\n')[1] || ''); }
  flows.push({ code, name, refs, rows });
}
export const st = (r) => `HTTP ${r.status}${r.message ? ' — ' + String(r.message).slice(0, 90) : ''}`;
export const login = async (email, password = 'password123', base = API) => (await http('POST', '/auth/login', { body: { email, password }, base })).data?.token;

/** Máy chủ SMTP tối giản: nhận thư, giải mã nội dung, lưu để lấy mã OTP. */
export function startFakeSmtp(port) {
  const mails = [];
  const server = net.createServer((sock) => {
    let inData = false, buf = '', cur = { to: [], raw: '' };
    const send = (s) => sock.write(s + '\r\n');
    send('220 fake.smtp ESMTP');
    sock.on('data', (d) => {
      buf += d.toString('utf8');
      while (true) {
        if (inData) {
          const i = buf.indexOf('\r\n.\r\n');
          if (i < 0) return;
          cur.raw = buf.slice(0, i); buf = buf.slice(i + 5); inData = false;
          mails.push({ ...cur, text: decodeMail(cur.raw) }); cur = { to: [], raw: '' }; send('250 OK queued');
        } else {
          const i = buf.indexOf('\r\n'); if (i < 0) return;
          const line = buf.slice(0, i); buf = buf.slice(i + 2); const u = line.toUpperCase();
          if (u.startsWith('EHLO') || u.startsWith('HELO')) send('250 fake.smtp');
          else if (u.startsWith('MAIL FROM')) send('250 OK');
          else if (u.startsWith('RCPT TO')) { cur.to.push(line.replace(/^RCPT TO:\s*<?|>?\s*$/gi, '')); send('250 OK'); }
          else if (u === 'DATA') { inData = true; send('354 go'); }
          else if (u.startsWith('QUIT')) { send('221 bye'); sock.end(); return; }
          else send('250 OK');
        }
      }
    });
    sock.on('error', () => {});
  });
  server.listen(port, '127.0.0.1');
  return { mails, close: () => server.close() };
}
function decodeMail(raw) {
  const parts = raw.split(/\r\n--[^\r\n]+/);
  let out = '';
  for (const p of parts) {
    const [head, ...rest] = p.split('\r\n\r\n'); const body = rest.join('\r\n\r\n');
    if (/base64/i.test(head)) out += Buffer.from(body.replace(/\s+/g, ''), 'base64').toString('utf8');
    else if (/quoted-printable/i.test(head)) out += body.replace(/=\r\n/g, '').replace(/=([0-9A-F]{2})/gi, (_, h) => String.fromCharCode(parseInt(h, 16)));
    else out += body;
  }
  return out;
}
export const lastOtp = (mails, email) => {
  const m = [...mails].reverse().find((x) => x.to.some((t) => t.toLowerCase().includes(email.toLowerCase())));
  return m ? (m.text.match(/(?<![\d])(\d{6})(?![\d])/) || [])[1] : null;
};
