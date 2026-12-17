/**
 * Dịch vụ tạo, băm và kiểm tra mã OTP 6 chữ số gửi qua email cho luồng đăng ký và đăng nhập.
 */

const crypto = require('crypto');

const EMAIL_OTP_TTL_MS = 5 * 60 * 1000; // 5 phút
const EMAIL_OTP_RESEND_COOLDOWN_MS = 60 * 1000; // 60 giây giữa 2 lần gửi lại
const EMAIL_OTP_MAX_ATTEMPTS = 5;

/**
 * Quyết định luồng đăng ký / đăng nhập có bắt buộc xác thực OTP qua email không.
 * - Mặc định BẬT ở mọi môi trường chạy thực (development, UAT, production).
 * - TẮT mặc định khi NODE_ENV=test để không làm gãy 50 bộ kiểm thử API cũ không có SMTP,
 *   trừ khi đặt rõ `EMAIL_OTP_ENABLED=true`.
 */
function isEmailOtpEnabled(env = process.env) {
  const flag = String(env.EMAIL_OTP_ENABLED || '').trim().toLowerCase();
  if (flag === 'true') return true;
  if (flag === 'false') return false;
  return env.NODE_ENV !== 'test';
}

/** Sinh mã OTP 6 chữ số ngẫu nhiên an toàn mật mã (100000 - 999999). */
function generateEmailOtpCode() {
  return String(crypto.randomInt(100000, 1000000));
}

/** Băm OTP gắn chặt với userId và mục đích (register / login) để không dùng chéo. */
function hashEmailOtp(userId, purpose, code) {
  const normalized = String(code || '').replace(/\s+/g, '');
  return crypto
    .createHash('sha256')
    .update(`${String(userId)}:${String(purpose)}:${normalized}`)
    .digest('hex');
}

/** So sánh mã OTP theo thời gian hằng tránh timing attack. */
function verifyEmailOtpHash(userId, purpose, code, storedHash) {
  if (!storedHash || !code) return false;
  const candidate = hashEmailOtp(userId, purpose, code);
  const a = Buffer.from(candidate, 'hex');
  const b = Buffer.from(String(storedHash), 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/** Số giây còn lại trước khi được phép gửi lại OTP (0 nếu được gửi ngay). */
function getResendCooldownRemainingSeconds(lastSentAt, now = Date.now()) {
  if (!lastSentAt) return 0;
  const elapsed = now - new Date(lastSentAt).getTime();
  if (elapsed >= EMAIL_OTP_RESEND_COOLDOWN_MS) return 0;
  return Math.ceil((EMAIL_OTP_RESEND_COOLDOWN_MS - elapsed) / 1000);
}

module.exports = {
  EMAIL_OTP_TTL_MS,
  EMAIL_OTP_RESEND_COOLDOWN_MS,
  EMAIL_OTP_MAX_ATTEMPTS,
  isEmailOtpEnabled,
  generateEmailOtpCode,
  hashEmailOtp,
  verifyEmailOtpHash,
  getResendCooldownRemainingSeconds,
};
