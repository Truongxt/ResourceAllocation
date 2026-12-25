/**
 * Mật khẩu khởi tạo và thư mời cho tài khoản do người khác tạo hộ.
 *
 * Không có mật khẩu mặc định: người tạo không nhập thì hệ thống tự sinh, và chỉ chủ tài
 * khoản nhận được qua email. Phản hồi API không bao giờ mang mật khẩu này.
 */
const crypto = require('crypto');
const { sendUserWelcomeEmail } = require('./email.service');
const {
  INVITE_LOGIN_TTL_DAYS,
  INVITE_LOGIN_TTL_MS,
  generateInviteLoginToken,
  hashInviteLoginToken,
  buildMagicLoginUrl,
} = require('./inviteLogin.service');

const generatePassword = () => crypto.randomBytes(9).toString('base64url');

/** Token đăng nhập nhanh: `fields` lưu vào User, `rawToken` chỉ nằm trong email. */
function createInvite() {
  const rawToken = generateInviteLoginToken();
  return {
    rawToken,
    fields: {
      inviteLoginTokenHash: hashInviteLoginToken(rawToken),
      inviteLoginTokenExpiresAt: new Date(Date.now() + INVITE_LOGIN_TTL_MS),
    },
  };
}

/** Gửi thư mời. Trả trạng thái đã bỏ mật khẩu, an toàn để đưa vào phản hồi API. */
async function sendAccountInvite({ req, user, plainPassword, rawToken, companyName }) {
  // Địa chỉ tạm do ứng dụng sinh khi người tạo bỏ trống email, không thuộc về ai.
  if (/^nv_\d+@rao\.com$/.test(user.email)) {
    return { sent: false, reason: 'Tài khoản chưa có email thật' };
  }
  try {
    const clientUrl = req.headers.origin || process.env.CLIENT_URL;
    const status = await sendUserWelcomeEmail({
      user: {
        name: user.name,
        email: user.email,
        role: user.role,
        jobTitle: user.jobTitle,
        department: user.department,
      },
      plainPassword,
      companyName,
      clientUrl,
      magicLoginUrl: buildMagicLoginUrl(clientUrl, rawToken),
      magicLoginExpiresDays: INVITE_LOGIN_TTL_DAYS,
    });
    // `preview.plainPassword` chỉ phục vụ log console nội bộ (xem sendUserWelcomeEmail).
    return status.preview ? { ...status, preview: { email: status.preview.email } } : status;
  } catch (err) {
    console.error('Lỗi khi gửi email thông tin tài khoản:', err.message);
    return { sent: false, reason: err.message };
  }
}

module.exports = { generatePassword, createInvite, sendAccountInvite };
