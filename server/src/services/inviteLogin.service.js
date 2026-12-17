const crypto = require('crypto');

const INVITE_LOGIN_TTL_DAYS = 7;
const INVITE_LOGIN_TTL_MS = INVITE_LOGIN_TTL_DAYS * 24 * 60 * 60 * 1000;

/**
 * Sinh token ngẫu nhiên 256-bit cho đường link đăng nhập nhanh trong email cấp tài khoản.
 */
function generateInviteLoginToken() {
  return crypto.randomBytes(32).toString('hex');
}

/**
 * Băm SHA-256 token trước khi lưu vào MongoDB (không bao giờ lưu token thô).
 */
function hashInviteLoginToken(token) {
  return crypto
    .createHash('sha256')
    .update(`invite-login:${String(token || '').trim()}`)
    .digest('hex');
}

/**
 * Kiểm tra định dạng hex 64 ký tự để chặn sớm input bất thường trước khi truy vấn DB.
 */
function isValidInviteTokenFormat(token) {
  return typeof token === 'string' && /^[0-9a-f]{64}$/i.test(token.trim());
}

/**
 * Ghép đường dẫn đăng nhập nhanh vào trang chủ từ CLIENT_URL (hoặc origin).
 */
function buildMagicLoginUrl(clientUrl, rawToken) {
  const base = String(clientUrl || 'http://localhost:5173')
    .split(',')[0]
    .trim()
    .replace(/\/+$/, '');
  return `${base}/auth/magic-login?token=${encodeURIComponent(String(rawToken || '').trim())}`;
}

module.exports = {
  INVITE_LOGIN_TTL_DAYS,
  INVITE_LOGIN_TTL_MS,
  generateInviteLoginToken,
  hashInviteLoginToken,
  isValidInviteTokenFormat,
  buildMagicLoginUrl,
};
