/**
 * Kiểm thử đơn vị cho luồng xác thực OTP qua email (đăng ký & đăng nhập).
 * Không cần server, database hay SMTP thật.
 */

import { createRequire } from 'module';
import { randomBytes } from 'crypto';
import { ok, section as S, summary } from './helpers.mjs';

const require = createRequire(import.meta.url);
const jwt = require('jsonwebtoken');
const { verifyAccessToken } = require('../src/config/jwt');
const {
  isEmailOtpEnabled,
  generateEmailOtpCode,
  hashEmailOtp,
  verifyEmailOtpHash,
  getResendCooldownRemainingSeconds,
} = require('../src/services/emailOtp.service');
const { buildAuthOtpEmail } = require('../src/services/email.service');
const {
  generateInviteLoginToken,
  hashInviteLoginToken,
  isValidInviteTokenFormat,
  buildMagicLoginUrl,
} = require('../src/services/inviteLogin.service');

// ══════════════════════════════════════════════
S('Quyết định bật/tắt Email OTP theo môi trường');
{
  ok(isEmailOtpEnabled({ NODE_ENV: 'production' }) === true, 'Production mặc định BẬT Email OTP');
  ok(isEmailOtpEnabled({ NODE_ENV: 'development' }) === true, 'Development mặc định BẬT Email OTP');
  ok(isEmailOtpEnabled({}) === true, 'Không khai báo NODE_ENV vẫn BẬT Email OTP');
  ok(isEmailOtpEnabled({ NODE_ENV: 'test' }) === false, 'NODE_ENV=test mặc định TẮT để không làm vỡ test tích hợp cũ');
  ok(
    isEmailOtpEnabled({ NODE_ENV: 'test', EMAIL_OTP_ENABLED: 'true' }) === true,
    'EMAIL_OTP_ENABLED=true ghi đè bật cả trong NODE_ENV=test'
  );
  ok(
    isEmailOtpEnabled({ NODE_ENV: 'production', EMAIL_OTP_ENABLED: 'false' }) === false,
    'EMAIL_OTP_ENABLED=false tắt chủ động khi cần'
  );
}

// ══════════════════════════════════════════════
S('Sinh mã, băm và xác thực Email OTP');
{
  const code = generateEmailOtpCode();
  ok(/^\d{6}$/.test(code), 'Mã OTP sinh ra luôn đúng 6 chữ số', code);

  const userId = '507f1f77bcf86cd799439011';
  const hash = hashEmailOtp(userId, 'register', code);
  ok(typeof hash === 'string' && hash.length === 64, 'Hash OTP là SHA-256 hex 64 ký tự');
  ok(verifyEmailOtpHash(userId, 'register', code, hash) === true, 'Đúng userId + purpose + code → hợp lệ');
  ok(verifyEmailOtpHash(userId, 'register', '000000', hash) === false, 'Sai mã OTP → từ chối');
  ok(verifyEmailOtpHash(userId, 'login', code, hash) === false, 'Mã OTP đăng ký không dùng được cho đăng nhập');
  ok(
    verifyEmailOtpHash('507f1f77bcf86cd799439012', 'register', code, hash) === false,
    'Mã OTP của user khác → từ chối'
  );
  ok(verifyEmailOtpHash(userId, 'register', code, 'bad-hash') === false, 'Hash hỏng → trả false an toàn');
  ok(verifyEmailOtpHash(userId, 'register', '', hash) === false, 'Mã rỗng → trả false');
}

// ══════════════════════════════════════════════
S('Thời gian chờ gửi lại mã OTP (Cooldown)');
{
  const now = 1_700_000_000_000;
  ok(getResendCooldownRemainingSeconds(null, now) === 0, 'Chưa gửi lần nào → cooldown = 0');
  ok(
    getResendCooldownRemainingSeconds(new Date(now - 61_000), now) === 0,
    'Đã quá 60 giây → cooldown = 0'
  );
  ok(
    getResendCooldownRemainingSeconds(new Date(now - 15_000), now) === 45,
    'Mới gửi 15 giây trước → còn 45 giây chờ'
  );
}

// ══════════════════════════════════════════════
S('Nội dung email OTP cho đăng ký và đăng nhập');
{
  const regMail = buildAuthOtpEmail({
    user: { name: '<b>An</b>', email: 'an@company.vn' },
    code: '482910',
    purpose: 'register',
    expiresMinutes: 5,
  });
  ok(regMail.to === 'an@company.vn', 'Gửi đúng địa chỉ email đăng ký');
  ok(regMail.subject.includes('482910'), 'Tiêu đề email đăng ký chứa mã OTP');
  ok(regMail.html.includes('482910') && regMail.text.includes('482910'), 'Thân HTML & text đều chứa mã OTP');
  ok(!regMail.html.includes('<b>An</b>'), 'Tên người dùng được escape HTML để tránh injection');

  const loginMail = buildAuthOtpEmail({
    user: { name: 'Bình', email: 'binh@company.vn' },
    code: '918273',
    purpose: 'login',
    expiresMinutes: 5,
  });
  ok(loginMail.to === 'binh@company.vn', 'Gửi đúng địa chỉ email đăng nhập');
  ok(loginMail.subject.includes('đăng nhập') && loginMail.subject.includes('918273'), 'Tiêu đề email đăng nhập rõ mục đích');
  ok(loginMail.text.includes('5 phút'), 'Bản text nêu rõ thời hạn hiệu lực');
}

// ══════════════════════════════════════════════
S('Ranh giới token: tempToken Email OTP không thể dùng làm access token');
{
  const previousSecret = process.env.JWT_SECRET;
  const secret = randomBytes(32).toString('hex');
  process.env.JWT_SECRET = secret;
  try {
    const id = '507f1f77bcf86cd799439011';
    for (const purpose of ['email_otp_register', 'email_otp_login']) {
      const challengeToken = jwt.sign({ id, purpose }, secret, { algorithm: 'HS256', expiresIn: '10m' });
      let rejected = false;
      try {
        verifyAccessToken(challengeToken);
      } catch {
        rejected = true;
      }
      ok(rejected === true, `verifyAccessToken từ chối tempToken có purpose=${purpose}`);
    }
  } finally {
    if (previousSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = previousSecret;
  }
}

// ══════════════════════════════════════════════
S('Magic Login Link cho email cấp tài khoản nhân sự mới');
{
  const rawToken = generateInviteLoginToken();
  ok(isValidInviteTokenFormat(rawToken) === true, 'Token sinh ra đúng định dạng hex 64 ký tự');
  ok(isValidInviteTokenFormat('short') === false, 'Token ngắn bị từ chối');
  ok(isValidInviteTokenFormat('z'.repeat(64)) === false, 'Token không phải hex bị từ chối');

  const h1 = hashInviteLoginToken(rawToken);
  const h2 = hashInviteLoginToken(rawToken);
  ok(h1 === h2 && h1.length === 64 && h1 !== rawToken, 'Hash SHA-256 nhất quán và khác token thô');

  const url = buildMagicLoginUrl('https://uat.optiwork.x10.mx/,https://optiwork.x10.mx', rawToken);
  ok(
    url === `https://uat.optiwork.x10.mx/auth/magic-login?token=${rawToken}`,
    'buildMagicLoginUrl lấy đúng origin đầu tiên, bỏ dấu / dư và gắn query token'
  );
}

process.exit(summary() ? 1 : 0);
