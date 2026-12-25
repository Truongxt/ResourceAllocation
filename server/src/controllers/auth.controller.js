const jwt = require('jsonwebtoken');
const { toSearchRegex } = require('../utils/escapeRegex');
const User = require('../models/User');
const Resource = require('../models/Resource');
const Department = require('../models/Department');
const CompanySetting = require('../models/CompanySetting');
const { reserveCompanyName } = require('../services/companyRegistration.service');
const RefreshToken = require('../models/RefreshToken');
const { getJwtSecret, getAccessTokenExpire, getRefreshTokenDays } = require('../config/jwt');
const { isCookieSecure } = require('../config/env');
const {
  issueRefreshToken,
  rotateRefreshToken,
  revokeToken,
  revokeAllForUser,
} = require('../services/refreshToken.service');
const { generateEmployeeId } = require('../utils/employeeId.util');
const { sendUserWelcomeEmail, sendAuthOtpEmail } = require('../services/email.service');
const {
  EMAIL_OTP_TTL_MS,
  EMAIL_OTP_RESEND_COOLDOWN_MS,
  EMAIL_OTP_MAX_ATTEMPTS,
  isEmailOtpEnabled,
  generateEmailOtpCode,
  hashEmailOtp,
  verifyEmailOtpHash,
  getResendCooldownRemainingSeconds,
} = require('../services/emailOtp.service');
const {
  hashInviteLoginToken,
  isValidInviteTokenFormat,
} = require('../services/inviteLogin.service');
const { generatePassword, createInvite, sendAccountInvite } = require('../services/accountInvite.service');
const { logActivity } = require('../services/activityLog.service');
const { disconnectUser } = require('../services/socket.service');
const { companyOf, usersError } = require('../services/companyRefs.service');
const {
  generate2FASecret,
  verifyTOTP,
  generateBackupCodes,
  consumeBackupCode,
} = require('../services/twoFactor.service');

/**
 * `companyName` là khóa phân lập: đổi nó là chuyển tài khoản sang công ty khác và
 * nhìn thấy dữ liệu của công ty đó. Giao diện vẫn gửi kèm giá trị hiện tại khi lưu
 * hồ sơ, nên chấp nhận khi trùng và chỉ từ chối khi khác.
 */
const companyChangeError = (requested, currentUser) =>
  requested !== undefined && requested !== null && String(requested).trim() !== companyOf(currentUser)
    ? 'Không thể đổi công ty của tài khoản'
    : null;

const REFRESH_COOKIE = 'rao_refresh';

/**
 * Generate JWT Token (access token — ngắn hạn, không thu hồi được)
 */
const generateToken = (id) => {
  return jwt.sign({ id, purpose: 'access' }, getJwtSecret(), {
    expiresIn: getAccessTokenExpire(),
  });
};

/**
 * Refresh token đi bằng cookie `httpOnly`, KHÔNG trả trong body.
 *
 * Đây là điểm khác biệt đáng giá nhất so với việc chỉ kéo dài access token:
 * access token vẫn nằm trong `localStorage` như cũ (đánh đổi đã ghi trong tài liệu),
 * nhưng thứ sống lâu nhất — refresh token — thì JavaScript không đọc được, nên một
 * lỗ XSS không lấy được nó.
 *
 * `path` giới hạn ở `/api/auth` để cookie không bị gửi kèm mọi request khác.
 */
const setRefreshCookie = (res, value, expiresAt) => {
  res.cookie(REFRESH_COOKIE, value, {
    httpOnly: true,
    secure: isCookieSecure(),
    sameSite: process.env.COOKIE_SAMESITE || 'lax',
    path: '/api/auth',
    expires: expiresAt,
    maxAge: getRefreshTokenDays() * 24 * 60 * 60 * 1000,
  });
};

const clearRefreshCookie = (res) => {
  res.clearCookie(REFRESH_COOKIE, {
    httpOnly: true,
    secure: isCookieSecure(),
    sameSite: process.env.COOKIE_SAMESITE || 'lax',
    path: '/api/auth',
  });
};

/**
 * Client không phải trình duyệt tự khai báo bằng header này.
 *
 * Lý do phải có: app di động không có kho cookie đáng tin — axios trong React
 * Native giữ `Set-Cookie` khác nhau giữa iOS và Android, nên refresh token đi
 * bằng cookie sẽ rơi mất và phiên chết sau 15 phút mà không cách nào cứu.
 *
 * Với riêng những client khai báo, refresh token đi trong body. Đây là đánh đổi
 * có ý thức, không phải nới lỏng toàn cục: web KHÔNG khai báo nên KHÔNG bao giờ
 * nhận refresh token trong body, thế phòng thủ trước XSS của web giữ nguyên.
 */
const usesBodyRefresh = (req) => req.get('X-Client-Type') === 'mobile';

/** Refresh token mà người gọi trình ra: cookie với web, body với client di động. */
const presentedRefresh = (req) =>
  req.cookies?.[REFRESH_COOKIE] || (usesBodyRefresh(req) ? req.body?.refreshToken : null);

/** Cấp cặp token cho một lần đăng nhập/đăng ký thành công. */
const issueSession = async (res, req, user) => {
  const { value, expiresAt } = await issueRefreshToken(user._id, {
    userAgent: req.headers['user-agent'],
    ipAddress: req.headers['x-forwarded-for'] || req.socket?.remoteAddress || req.ip,
  });
  setRefreshCookie(res, value, expiresAt);
  return {
    token: generateToken(user._id),
    ...(usesBodyRefresh(req) ? { refreshToken: value } : {}),
  };
};

/**
 * Tạo thử thách OTP 6 số gửi qua email cho đăng ký hoặc đăng nhập.
 * Chỉ cấp tempToken ngắn hạn (10 phút), KHÔNG cấp phiên đăng nhập cho tới khi xác thực xong.
 */
const issueEmailOtpChallenge = async (user, purpose) => {
  const code = generateEmailOtpCode();
  const now = Date.now();
  const expiresAt = new Date(now + EMAIL_OTP_TTL_MS);

  const mailResult = await sendAuthOtpEmail({
    user,
    code,
    purpose,
    expiresMinutes: Math.round(EMAIL_OTP_TTL_MS / 60000),
  });

  if (!mailResult.sent && !mailResult.devFallback) {
    return {
      ok: false,
      message: `Không thể gửi mã OTP tới email ${user.email} (${mailResult.reason || 'lỗi hệ thống email'}). Vui lòng thử lại sau.`,
    };
  }

  user.emailOtpHash = hashEmailOtp(user._id, purpose, code);
  user.emailOtpExpiresAt = expiresAt;
  user.emailOtpPurpose = purpose;
  user.emailOtpAttempts = 0;
  user.emailOtpLastSentAt = new Date(now);
  await user.save();

  const tempToken = jwt.sign(
    { id: user._id, purpose: `email_otp_${purpose}` },
    getJwtSecret(),
    { expiresIn: '10m' }
  );

  return {
    ok: true,
    tempToken,
    email: user.email,
    otpPurpose: purpose,
    expiresInSeconds: Math.round(EMAIL_OTP_TTL_MS / 1000),
    resendCooldownSeconds: Math.round(EMAIL_OTP_RESEND_COOLDOWN_MS / 1000),
    devFallback: Boolean(mailResult.devFallback),
  };
};

/**
 * @desc    Đăng ký tài khoản mới
 * @route   POST /api/auth/register
 * @access  Public
 */
const register = async (req, res, next) => {
  let companyReservation;
  let user;
  try {
    const {
      name,
      email,
      password,
      phone,
      companyName,
      jobTitle,
      companySize,
      interestedProduct,
      location,
    } = req.body;

    // Check if user already exists
    const normalizedEmail = String(email || '').toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Email đã được sử dụng',
      });
    }

    const finalCompanyName = companyName.trim();
    companyReservation = await reserveCompanyName(finalCompanyName);

    const otpRequired = isEmailOtpEnabled();

    // Owner belongs only to the newly reserved company; role is never client-selected.
    user = await User.create({
      name,
      email: normalizedEmail,
      password,
      role: 'admin',
      phone,
      companyName: finalCompanyName,
      jobTitle,
      companySize,
      interestedProduct,
      location,
      isOwner: true,
      isEmailVerified: !otpRequired,
    });

    // Tự động tạo hồ sơ nhân sự mặc định cho tài khoản mới trong công ty đó
    try {
      // Chỉ lấy phòng ban CỦA CHÍNH công ty này. Trước đây có nhánh dự phòng
      // `Department.findOne({ isActive: true })` không kèm công ty — nó bốc tên
      // phòng ban của một công ty bất kỳ và gán cho người mới, chỉ vì công ty vừa
      // tạo thì chưa có phòng ban nào.
      const defaultDept = await Department.findOne({
        isActive: true,
        companyName: finalCompanyName,
      }).select('name');
      const departmentName = defaultDept?.name || 'Ban Giám Đốc';
      const employeeId = await generateEmployeeId(finalCompanyName);

      await Resource.create({
        user: user._id,
        employeeId,
        position: jobTitle || 'Quản trị viên',
        department: departmentName,
        companyName: finalCompanyName,
        maxCapacity: 40,
        fte: 1.0,
        currentWorkload: 0,
        availability: 'available',
        createdBy: user._id,
      });
    } catch (resourceErr) {
      console.error('Lỗi khi tự động tạo hồ sơ Resource cho user mới:', resourceErr.message);

      // Đăng ký phải trọn vẹn hoặc không có gì.
      //
      // Trước đây nhánh này chỉ ghi log rồi đi tiếp, nên hệ thống có thể sinh ra
      // một User **không có Resource**: đăng nhập được nhưng không xuất hiện ở
      // trang Nhân sự, không nhận được phân công, không có năng lực để thuật toán
      // tối ưu nhìn thấy. Tài khoản tồn tại mà vô hình — và người dùng không có
      // cách nào tự sửa, kể cả đăng ký lại, vì email đã bị chiếm.
      //
      // Xóa User vừa tạo là thao tác bù có phạm vi rất hẹp: nó được tạo vài mili
      // giây trước, trong cùng request này, chưa có gì trỏ tới nó.
      try {
        await User.deleteOne({ _id: user._id });
        await CompanySetting.deleteOne({ _id: companyReservation._id });
      } catch (cleanupErr) {
        // Keep the reservation if cleanup is uncertain: never let a retry join a leftover tenant.
        console.error('Không dọn được đăng ký sau khi tạo Resource hỏng:', cleanupErr.message);
      }

      return res.status(500).json({
        success: false,
        message: 'Không tạo được hồ sơ nhân sự cho tài khoản. Vui lòng thử lại.',
      });
    }

    if (otpRequired) {
      const challenge = await issueEmailOtpChallenge(user, 'register');
      if (!challenge.ok) {
        try {
          await Resource.deleteOne({ user: user._id });
          await User.deleteOne({ _id: user._id });
          await CompanySetting.deleteOne({ _id: companyReservation._id });
        } catch (cleanupErr) {
          console.error('Không dọn được đăng ký sau khi gửi OTP thất bại:', cleanupErr.message);
        }
        return res.status(503).json({
          success: false,
          message: challenge.message,
        });
      }

      return res.status(201).json({
        success: true,
        requiresEmailOTP: true,
        otpPurpose: 'register',
        tempToken: challenge.tempToken,
        email: challenge.email,
        expiresInSeconds: challenge.expiresInSeconds,
        resendCooldownSeconds: challenge.resendCooldownSeconds,
        message: 'Đăng ký thành công! Vui lòng nhập mã OTP 6 chữ số đã gửi về email của bạn để hoàn tất vào hệ thống.',
      });
    }

    // Generate token
    const session = await issueSession(res, req, user);

    res.status(201).json({
      success: true,
      data: {
        user: user.toJSON(),
        ...session,
      },
    });
  } catch (error) {
    if (companyReservation && !user) {
      await CompanySetting.deleteOne({ _id: companyReservation._id }).catch((cleanupErr) => {
        console.error('Không giải phóng được tên công ty sau đăng ký lỗi:', cleanupErr.message);
      });
    }
    next(error);
  }
};

/**
 * @desc    Đăng nhập
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập email và mật khẩu',
      });
    }

    // Check for user (include password for comparison)
    const normalizedEmail = String(email || '').toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail })
      .select('+password')
      .populate('manager', 'name email avatar jobTitle');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Email hoặc mật khẩu không đúng',
      });
    }

    // Check if account is active
    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Tài khoản đã bị vô hiệu hóa',
      });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Email hoặc mật khẩu không đúng',
      });
    }

    // Check if account has Two-Factor Authentication (2FA) enabled
    if (user.twoFactorEnabled) {
      const tempToken = jwt.sign(
        { id: user._id, purpose: '2fa_login' },
        getJwtSecret(),
        { expiresIn: '5m' }
      );

      return res.json({
        success: true,
        requires2FA: true,
        tempToken,
        email: user.email,
        message: 'Vui lòng nhập mã xác thực 2 bước (TOTP hoặc mã dự phòng)',
      });
    }

    // Xác thực OTP qua email khi đăng nhập
    if (isEmailOtpEnabled()) {
      const challenge = await issueEmailOtpChallenge(user, 'login');
      if (!challenge.ok) {
        return res.status(503).json({
          success: false,
          message: challenge.message,
        });
      }

      return res.json({
        success: true,
        requiresEmailOTP: true,
        otpPurpose: 'login',
        tempToken: challenge.tempToken,
        email: challenge.email,
        expiresInSeconds: challenge.expiresInSeconds,
        resendCooldownSeconds: challenge.resendCooldownSeconds,
        message: 'Mã OTP xác thực 6 chữ số đã được gửi tới email của bạn. Vui lòng nhập mã để tiếp tục.',
      });
    }

    // Generate token
    const session = await issueSession(res, req, user);

    res.json({
      success: true,
      data: {
        user: user.toJSON(),
        ...session,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Lấy thông tin user hiện tại
 * @route   GET /api/auth/me
 * @access  Private
 */
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate('manager', 'name email avatar jobTitle');

    res.json({
      success: true,
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Cập nhật profile
 * @route   PUT /api/auth/profile
 * @access  Private
 */
const updateProfile = async (req, res, next) => {
  try {
    const { name, department, avatar, phone, jobTitle, companyName, manager, twoFactorEnabled } = req.body;

    const refError =
      companyChangeError(companyName, req.user) ||
      (manager && String(manager) === String(req.user._id) ? 'Không thể tự làm quản lý trực tiếp của chính mình' : null) ||
      (await usersError(manager, companyOf(req.user)));
    if (refError) {
      return res.status(400).json({ success: false, message: refError });
    }

    const updateData = {};
    if (name) updateData.name = name;
    if (department !== undefined) updateData.department = department;
    if (avatar !== undefined) updateData.avatar = avatar;
    if (phone !== undefined) updateData.phone = phone;
    if (jobTitle !== undefined) updateData.jobTitle = jobTitle;
    if (manager !== undefined) updateData.manager = manager || null;

    const user = await User.findByIdAndUpdate(req.user._id, updateData, {
      new: true,
      runValidators: true,
    }).populate('manager', 'name email avatar jobTitle');

    // Đồng bộ chức danh và phòng ban sang Resource nếu có
    if (jobTitle !== undefined || department !== undefined) {
      const resUpdate = {};
      if (jobTitle !== undefined) resUpdate.position = jobTitle;
      if (department !== undefined) resUpdate.department = department;
      await Resource.findOneAndUpdate({ user: req.user._id }, resUpdate);
    }

    res.json({
      success: true,
      data: { user },
      message: 'Cập nhật profile thành công',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Đổi mật khẩu
 * @route   PUT /api/auth/password
 * @access  Private
 */
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập mật khẩu hiện tại và mật khẩu mới',
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Mật khẩu mới phải có ít nhất 6 ký tự',
      });
    }

    // Get user with password
    const user = await User.findById(req.user._id).select('+password');

    // Check current password
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Mật khẩu hiện tại không đúng',
      });
    }

    // Update password
    user.password = newPassword;
    await user.save();

    // Đổi mật khẩu thường là phản ứng với nghi ngờ bị lộ tài khoản. Nếu phiên cũ
    // vẫn sống thì thao tác đó gần như vô nghĩa — kẻ đang ở trong nhà không bị đuổi.
    // Thu hồi mọi refresh token rồi cấp phiên mới cho chính thiết bị đang thao tác.
    await revokeAllForUser(user._id, 'password_changed');
    const session = await issueSession(res, req, user);

    res.json({
      success: true,
      data: { ...session },
      message: 'Đổi mật khẩu thành công. Các phiên đăng nhập khác đã bị đăng xuất.',
    });
  } catch (error) {
    next(error);
  }
};

// Tiện ích kiểm tra hai người dùng có thuộc cùng công ty không
const isSameCompany = (userA, userB) => {
  const compA = userA?.companyName || 'Công ty Công nghệ RAO';
  const compB = userB?.companyName || 'Công ty Công nghệ RAO';
  return compA === compB;
};

/**
 * @desc    Lấy danh sách tất cả users thuộc công ty của người đăng nhập (Admin only)
 * @route   GET /api/auth/users
 * @access  Private/Admin
 */
const getUsers = async (req, res, next) => {
  try {
    const userCompany = req.user.companyName || 'Công ty Công nghệ RAO';
    const filter = { companyName: userCompany };
    if (req.query.role) filter.role = req.query.role;
    if (req.query.department) filter.department = req.query.department;
    if (req.query.isActive !== undefined) filter.isActive = req.query.isActive === 'true';
    if (req.query.search) {
      const regex = toSearchRegex(req.query.search);
      filter.$and = [
        { companyName: userCompany },
        { $or: [{ name: regex }, { email: regex }, { phone: regex }, { jobTitle: regex }] },
      ];
      delete filter.companyName;
    }

    const users = await User.find(filter)
      .populate('manager', 'name email avatar jobTitle')
      .sort('-createdAt');

    res.json({
      success: true,
      count: users.length,
      data: { users },
    });
  } catch (error) {
    next(error);
  }
};

const ROLE_LABELS = { admin: 'Quản trị viên', project_manager: 'Quản lý dự án', member: 'Thành viên' };

/**
 * Vết của các thao tác lên tài khoản và quyền của người khác. Không bao giờ đưa mật khẩu
 * vào mô tả hay `details`.
 */
const logUserChange = (req, targetUser, action, description, details) =>
  logActivity({
    req,
    action,
    entityType: 'auth',
    entityId: targetUser._id,
    entityTitle: targetUser.name,
    description,
    details,
  });

/**
 * @desc    Admin tạo tài khoản thành viên mới trong công ty của mình
 * @route   POST /api/auth/users
 * @access  Private/Admin
 */
const createUser = async (req, res, next) => {
  try {
    const { name, email, password, role, department, position, phone, jobTitle, manager } = req.body;
    const userCompany = req.user.companyName || 'Công ty Công nghệ RAO';

    // Cùng luật với đổi vai trò (`updateUserRole`): không thì Admin thường tạo được Admin mới.
    if (role === 'admin' && !req.user.isOwner) {
      return res.status(403).json({
        success: false,
        message: 'Chỉ Quản trị cấp cao (Owner) mới có quyền tạo tài khoản Quản trị hệ thống (Admin)',
      });
    }

    const normalizedEmail = String(email || '').toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Email đã được sử dụng',
      });
    }

    const managerError = await usersError(manager, userCompany);
    if (managerError) {
      return res.status(400).json({ success: false, message: managerError });
    }

    const finalRole = role || 'member';
    const finalJobTitle = jobTitle || position || (finalRole === 'project_manager' ? 'Project Manager' : 'Developer');

    const plainPassword = password || generatePassword();
    const invite = createInvite();

    const user = await User.create({
      name,
      email: normalizedEmail,
      password: plainPassword,
      role: finalRole,
      department: department || 'Kỹ thuật',
      phone: phone || '',
      jobTitle: finalJobTitle,
      companyName: userCompany,
      manager: manager || null,
      isActive: true,
      ...invite.fields,
    });

    try {
      const employeeId = await generateEmployeeId(userCompany);
      await Resource.create({
        user: user._id,
        employeeId,
        position: finalJobTitle,
        department: department || 'Kỹ thuật',
        companyName: userCompany,
        maxCapacity: 40,
        fte: 1.0,
        currentWorkload: 0,
        availability: 'available',
        createdBy: req.user._id,
      });
    } catch (err) {
      // Không để lại User mồ côi Resource: người đó sẽ không xuất hiện ở
      // /resources lẫn trong bài toán phân bổ mà không có dấu hiệu gì. Hủy
      // User vừa tạo và báo lỗi rõ ràng thay vì âm thầm trả 201.
      console.error('Lỗi khi tự động tạo Resource cho user:', err.message);
      await User.findByIdAndDelete(user._id);
      return res.status(500).json({
        success: false,
        message: 'Không thể tạo hồ sơ nhân sự (Resource) cho tài khoản mới nên đã hủy tài khoản. Vui lòng thử lại.',
      });
    }

    await logUserChange(req, user, 'CREATE_USER', `Tạo tài khoản ${user.name} với vai trò ${ROLE_LABELS[user.role] || user.role}`);

    // Gửi email chứa thông tin tài khoản, mật khẩu và đường dẫn đăng nhập nhanh cho người dùng
    const emailStatus = await sendAccountInvite({
      req, user, plainPassword, rawToken: invite.rawToken, companyName: userCompany,
    });

    res.status(201).json({
      success: true,
      data: { user, emailStatus },
      message: emailStatus.sent
        ? `Tạo tài khoản thành công! Thông tin đăng nhập và mật khẩu đã được gửi đến email ${user.email}.`
        : 'Tạo tài khoản thành công',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Cập nhật vai trò người dùng (Chỉ Owner mới phân quyền Admin - help.base.vn/articles/63000253291)
 * @route   PUT /api/auth/users/:id/role
 * @access  Private/Admin
 */
const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['admin', 'project_manager', 'member'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Vai trò không hợp lệ' });
    }

    // Theo chuẩn Base Account: Cần là Quản trị cấp cao (Owner) mới có thể phân quyền tài khoản thành Quản trị hệ thống (Admin)
    if (role === 'admin' && !req.user.isOwner) {
      return res.status(403).json({
        success: false,
        message: 'Chỉ Quản trị cấp cao (Owner) mới có quyền phân quyền Quản trị hệ thống (Admin)',
      });
    }

    const targetUser = await User.findById(req.params.id);
    if (!targetUser) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });
    }

    // Kiểm tra phân lập doanh nghiệp: Admin chỉ quản lý nhân sự cùng công ty
    if (!isSameCompany(req.user, targetUser)) {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền thay đổi vai trò nhân sự của công ty khác',
      });
    }

    // Chỉ Owner mới có thể thay đổi vai trò của một tài khoản đang là Owner
    if (targetUser.isOwner && !req.user.isOwner) {
      return res.status(403).json({
        success: false,
        message: 'Chỉ Quản trị cấp cao (Owner) mới có quyền thay đổi vai trò của Quản trị cấp cao',
      });
    }

    // Nếu bị hạ từ Admin xuống PM hoặc Member, kiểm tra không để công ty mất Owner cuối cùng
    if (role !== 'admin' && targetUser.isOwner) {
      const userCompany = targetUser.companyName || 'Công ty Công nghệ RAO';
      const otherOwner = await User.exists({
        _id: { $ne: targetUser._id },
        companyName: userCompany,
        isOwner: true,
        isActive: { $ne: false },
      });
      if (!otherOwner) {
        return res.status(400).json({
          success: false,
          message: 'Không thể hạ vai trò của Quản trị cấp cao (Owner) cuối cùng trong công ty',
        });
      }
      targetUser.isOwner = false;
    }

    const previousRole = targetUser.role;
    targetUser.role = role;
    await targetUser.save();
    await logUserChange(
      req, targetUser, 'UPDATE_USER_ROLE',
      `Đổi vai trò của ${targetUser.name} từ ${ROLE_LABELS[previousRole] || previousRole} sang ${ROLE_LABELS[role]}`,
      { from: previousRole, to: role }
    );

    res.json({ success: true, data: { user: targetUser }, message: 'Cập nhật vai trò thành công' });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Vô hiệu hóa hoặc kích hoạt lại tài khoản (Admin only)
 * @route   PUT /api/auth/users/:id/status
 * @access  Private/Admin
 */
const updateUserStatus = async (req, res, next) => {
  try {
    const { isActive } = req.body;
    const targetUser = await User.findById(req.params.id);
    if (!targetUser) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });
    }

    if (!isSameCompany(req.user, targetUser)) {
      return res.status(403).json({ success: false, message: 'Bạn không có quyền thao tác trên tài khoản của công ty khác' });
    }

    if (!isActive && String(req.user._id) === String(targetUser._id)) {
      return res.status(400).json({
        success: false,
        message: 'Bạn không thể tự vô hiệu hóa tài khoản của chính mình',
      });
    }

    if (targetUser.isOwner && !req.user.isOwner) {
      return res.status(403).json({
        success: false,
        message: 'Chỉ Quản trị cấp cao (Owner) mới có quyền thay đổi trạng thái tài khoản của Quản trị cấp cao',
      });
    }

    if (!isActive && targetUser.isOwner) {
      const userCompany = targetUser.companyName || 'Công ty Công nghệ RAO';
      const otherOwner = await User.exists({
        _id: { $ne: targetUser._id },
        companyName: userCompany,
        isOwner: true,
        isActive: { $ne: false },
      });
      if (!otherOwner) {
        return res.status(400).json({
          success: false,
          message: 'Không thể vô hiệu hóa Quản trị cấp cao (Owner) cuối cùng trong công ty',
        });
      }
    }

    targetUser.isActive = Boolean(isActive);
    await targetUser.save();

    // Đồng bộ trạng thái hoạt động sang hồ sơ Resource để bộ giải tối ưu và trang nhân sự nhận biết ngay
    await Resource.updateOne({ user: targetUser._id }, { $set: { isActive: Boolean(isActive) } });

    // Nếu vô hiệu hóa, thu hồi toàn bộ token phiên đăng nhập và cắt kênh realtime
    if (!isActive) {
      await revokeAllForUser(targetUser._id);
      disconnectUser(targetUser._id);
    }

    await logUserChange(
      req, targetUser, 'UPDATE_USER_STATUS',
      isActive ? `Kích hoạt lại tài khoản ${targetUser.name}` : `Vô hiệu hóa tài khoản ${targetUser.name}`,
      { isActive: Boolean(isActive) }
    );

    res.json({
      success: true,
      data: { user: targetUser },
      message: isActive ? 'Đã kích hoạt lại tài khoản' : 'Đã vô hiệu hóa tài khoản thành công',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Admin đặt lại mật khẩu cho thành viên
 * @route   PUT /api/auth/users/:id/reset-password
 * @access  Private/Admin
 */
const adminResetPassword = async (req, res, next) => {
  try {
    const { newPassword } = req.body;
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'Mật khẩu mới phải từ 6 ký tự trở lên' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });
    }

    if (!isSameCompany(req.user, user)) {
      return res.status(403).json({ success: false, message: 'Bạn không có quyền thao tác trên tài khoản của công ty khác' });
    }

    user.password = newPassword;
    await user.save();
    await revokeAllForUser(user._id);
    await logUserChange(req, user, 'RESET_USER_PASSWORD', `Đặt lại mật khẩu cho ${user.name}`);

    // Gửi email thông báo mật khẩu mới cho thành viên
    try {
      await sendUserWelcomeEmail({
        user: {
          name: user.name,
          email: user.email,
          role: user.role,
          jobTitle: user.jobTitle,
          department: user.department,
        },
        plainPassword: newPassword,
        companyName: req.user.companyName || user.companyName,
        clientUrl: req.headers.origin || process.env.CLIENT_URL,
      });
    } catch (mailErr) {
      console.error('Lỗi khi gửi email đặt lại mật khẩu:', mailErr.message);
    }

    res.json({ success: true, message: `Đã đặt lại mật khẩu thành công và gửi thông báo tới ${user.email}` });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Cập nhật người quản lý trực tiếp (Admin only)
 * @route   PUT /api/auth/users/:id/manager
 * @access  Private/Admin
 */
const updateUserManager = async (req, res, next) => {
  try {
    const { managerId } = req.body;
    const targetUser = await User.findById(req.params.id);
    if (!targetUser) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });
    }

    if (!isSameCompany(req.user, targetUser)) {
      return res.status(403).json({ success: false, message: 'Bạn không có quyền thao tác trên tài khoản của công ty khác' });
    }

    if (managerId) {
      if (managerId.toString() === targetUser._id.toString()) {
        return res.status(400).json({
          success: false,
          message: 'Không thể chỉ định người dùng làm người quản lý trực tiếp của chính mình',
        });
      }

      const candidateManager = await User.findById(managerId);
      if (!candidateManager) {
        return res.status(404).json({
          success: false,
          message: 'Không tìm thấy người quản lý được chọn',
        });
      }

      if (!isSameCompany(targetUser, candidateManager)) {
        return res.status(400).json({
          success: false,
          message: 'Người quản lý trực tiếp phải thuộc cùng công ty',
        });
      }

      // Ràng buộc cấp bậc (Hierarchy Constraints):
      // 1. Quản trị cấp cao (Owner/CEO/Founder): Không thể có quản lý là Member hoặc PM
      if (targetUser.isOwner && !candidateManager.isOwner) {
        return res.status(400).json({
          success: false,
          message: 'Quản trị cấp cao / CEO / Chủ tịch là vị trí quản trị cao nhất, không thể chỉ định thành viên hoặc cấp dưới làm người quản lý trực tiếp.',
        });
      }

      // 2. Admin không thể bị quản lý bởi Member
      if (targetUser.role === 'admin' && candidateManager.role === 'member') {
        return res.status(400).json({
          success: false,
          message: 'Không thể chỉ định thành viên thông thường làm người quản lý trực tiếp của Quản trị viên hệ thống.',
        });
      }

      // 3. Project Manager không thể bị quản lý bởi Member
      if (targetUser.role === 'project_manager' && candidateManager.role === 'member') {
        return res.status(400).json({
          success: false,
          message: 'Không thể chỉ định nhân viên làm người quản lý trực tiếp của Quản lý dự án (PM).',
        });
      }

      // 4. Chống vòng lặp quản lý (Cycle Detection)
      let currManagerId = candidateManager.manager;
      const visited = new Set([targetUser._id.toString(), candidateManager._id.toString()]);
      while (currManagerId) {
        const currIdStr = currManagerId.toString();
        if (currIdStr === targetUser._id.toString()) {
          return res.status(400).json({
            success: false,
            message: `Không thể chỉ định ${candidateManager.name} vì sẽ tạo thành vòng lặp quản lý (${candidateManager.name} hoặc cấp trên đang báo cáo cho ${targetUser.name}).`,
          });
        }
        if (visited.has(currIdStr)) break;
        visited.add(currIdStr);
        const ancestor = await User.findById(currManagerId).select('manager');
        currManagerId = ancestor?.manager;
      }

      targetUser.manager = candidateManager._id;
    } else {
      targetUser.manager = null;
    }

    await targetUser.save();
    await targetUser.populate('manager', 'name email avatar jobTitle role isOwner');

    await logActivity({
      req,
      action: 'UPDATE_USER_MANAGER',
      entityType: 'auth',
      entityId: targetUser._id,
      entityTitle: targetUser.name,
      description: targetUser.manager
        ? `Gán ${targetUser.manager.name} làm quản lý trực tiếp cho ${targetUser.name}`
        : `Xóa quản lý trực tiếp của ${targetUser.name}`,
    });

    res.json({ success: true, data: { user: targetUser }, message: 'Đã cập nhật quản lý trực tiếp thành công' });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Cập nhật quyền truy cập phân hệ / ứng dụng (Admin only)
 * @route   PUT /api/auth/users/:id/app-permissions
 * @access  Private/Admin
 */
const updateAppPermissions = async (req, res, next) => {
  try {
    const { appPermissions } = req.body;

    // `appPermissions` khai báo `type: Object` nên Mongoose nhận mọi thứ, kể cả mảng.
    // Lưu được một mảng vào đây thì giao diện đọc `appPermissions.projects` ra
    // undefined và người dùng mất quyền mà không có lỗi nào chỉ ra vì sao.
    if (
      appPermissions === null ||
      typeof appPermissions !== 'object' ||
      Array.isArray(appPermissions)
    ) {
      return res.status(400).json({
        success: false,
        message: 'appPermissions phải là một object dạng { phân_hệ: quyền }',
      });
    }

    const knownModules = ['projects', 'tasks', 'calendar', 'optimization', 'reports'];
    const allowedLevels = ['none', 'view', 'manage'];
    for (const [moduleKey, level] of Object.entries(appPermissions)) {
      if (!knownModules.includes(moduleKey)) {
        return res.status(400).json({ success: false, message: `Phân hệ không hợp lệ: ${moduleKey}` });
      }
      if (!allowedLevels.includes(level)) {
        return res.status(400).json({
          success: false,
          message: `Mức quyền không hợp lệ cho "${moduleKey}": ${level} (chỉ nhận none/view/manage)`,
        });
      }
    }

    const targetUser = await User.findById(req.params.id);
    if (!targetUser) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });
    }

    if (!isSameCompany(req.user, targetUser)) {
      return res.status(403).json({ success: false, message: 'Bạn không có quyền thao tác trên tài khoản của công ty khác' });
    }

    targetUser.appPermissions = appPermissions;
    await targetUser.save();
    await logUserChange(req, targetUser, 'UPDATE_USER_APP_PERMISSIONS', `Đổi quyền phân hệ của ${targetUser.name}`, { appPermissions });
    res.json({ success: true, data: { user: targetUser }, message: 'Đã cập nhật quyền phân hệ' });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Cập nhật thông tin cơ bản của thành viên (Admin/Owner - help.base.vn)
 * @route   PUT /api/auth/users/:id/profile
 * @access  Private/Admin
 */
const adminUpdateUserProfile = async (req, res, next) => {
  try {
    const { name, department, phone, jobTitle, companyName } = req.body;
    const targetUser = await User.findById(req.params.id);
    if (!targetUser) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });
    }

    if (!isSameCompany(req.user, targetUser)) {
      return res.status(403).json({ success: false, message: 'Bạn không có quyền thao tác trên tài khoản của công ty khác' });
    }

    const companyError = companyChangeError(companyName, targetUser);
    if (companyError) {
      return res.status(400).json({ success: false, message: companyError });
    }

    if (name) targetUser.name = name;
    if (department !== undefined) targetUser.department = department;
    if (phone !== undefined) targetUser.phone = phone;
    if (jobTitle !== undefined) targetUser.jobTitle = jobTitle;

    await targetUser.save();
    await targetUser.populate('manager', 'name email avatar jobTitle');

    if (jobTitle || department || name) {
      const resUpdate = {};
      if (jobTitle) resUpdate.position = jobTitle;
      if (department) resUpdate.department = department;
      if (name) resUpdate.name = name;
      await Resource.findOneAndUpdate({ user: targetUser._id }, resUpdate);
    }

    res.json({
      success: true,
      data: { user: targetUser },
      message: 'Cập nhật thông tin thành viên thành công',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Cập nhật quyền Quản trị cấp cao (Owner) (Chỉ Owner - help.base.vn/articles/63000253291)
 * @route   PUT /api/auth/users/:id/owner
 * @access  Private/Admin
 */
const updateUserOwnerStatus = async (req, res, next) => {
  try {
    const { isOwner } = req.body;
    // Cần là tài khoản Quản trị cấp cao (Owner) mới có thể phân quyền Owner
    if (!req.user.isOwner) {
      return res.status(403).json({
        success: false,
        message: 'Chỉ Quản trị cấp cao (Owner) mới có quyền phân quyền Quản trị cấp cao (Owner)',
      });
    }

    const targetUser = await User.findById(req.params.id);
    if (!targetUser) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });
    }

    if (!isSameCompany(req.user, targetUser)) {
      return res.status(403).json({ success: false, message: 'Bạn không có quyền thao tác trên tài khoản của công ty khác' });
    }

    // Bảo vệ không cho phép hủy quyền Owner cuối cùng trong tổ chức/công ty đó
    if (!isOwner && targetUser.isOwner) {
      const otherOwner = await User.findOne({
        _id: { $ne: targetUser._id },
        companyName: targetUser.companyName || 'Công ty Công nghệ RAO',
        isOwner: true,
        isActive: { $ne: false },
      });
      if (!otherOwner) {
        return res.status(400).json({
          success: false,
          message: 'Không thể hủy quyền của Quản trị cấp cao cuối cùng trong công ty',
        });
      }
    }

    targetUser.isOwner = Boolean(isOwner);
    if (isOwner) {
      targetUser.role = 'admin'; // Owner luôn đi kèm vai trò admin
    }
    await targetUser.save();
    await logUserChange(
      req, targetUser, 'UPDATE_USER_OWNER',
      isOwner ? `Chọn ${targetUser.name} làm Quản trị cấp cao (Owner)` : `Hủy quyền Quản trị cấp cao (Owner) của ${targetUser.name}`,
      { isOwner: Boolean(isOwner) }
    );

    res.json({
      success: true,
      data: { user: targetUser },
      message: isOwner ? 'Đã chọn làm Quản trị cấp cao (Owner)' : 'Đã hủy quyền Quản trị cấp cao',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Owner thay đổi email tài khoản (Chỉ Owner hoặc phân quyền đặc biệt 🔑 - help.base.vn)
 * @route   PUT /api/auth/users/:id/email
 * @access  Private/Admin
 */
const updateUserEmail = async (req, res, next) => {
  try {
    if (!req.user.isOwner && !(req.user.specialGrants || []).includes('can_change_email')) {
      return res.status(403).json({
        success: false,
        message: 'Chỉ Quản trị cấp cao (Owner) hoặc người được cấp quyền 🔑 mới có thể thay đổi email nhân sự',
      });
    }

    const targetUser = await User.findById(req.params.id);
    if (!targetUser) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });
    }

    if (!isSameCompany(req.user, targetUser)) {
      return res.status(403).json({ success: false, message: 'Bạn không có quyền thao tác trên tài khoản của công ty khác' });
    }

    const { email } = req.body;
    if (!email || !email.includes('@')) {
      return res.status(400).json({ success: false, message: 'Email không hợp lệ' });
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim(), _id: { $ne: req.params.id } });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Email này đã được sử dụng bởi tài khoản khác' });
    }

    const previousEmail = targetUser.email;
    targetUser.email = email.toLowerCase().trim();
    await targetUser.save();
    await Resource.updateOne({ user: targetUser._id }, { email: targetUser.email });
    await logUserChange(req, targetUser, 'UPDATE_USER_EMAIL', `Đổi email tài khoản của ${targetUser.name}`, { from: previousEmail, to: targetUser.email });

    res.json({
      success: true,
      data: { user: targetUser },
      message: 'Thay đổi email tài khoản thành công',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Vô hiệu hóa bảo mật hai lớp (2FA) cho tài khoản (Chỉ Owner - help.base.vn)
 * @route   PUT /api/auth/users/:id/disable-2fa
 * @access  Private/Admin
 */
const disableUser2FA = async (req, res, next) => {
  try {
    if (!req.user.isOwner) {
      return res.status(403).json({
        success: false,
        message: 'Chỉ Quản trị cấp cao (Owner) mới có quyền vô hiệu hóa bảo mật 2 lớp của thành viên',
      });
    }

    const targetUser = await User.findById(req.params.id);
    if (!targetUser) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });
    }

    if (!isSameCompany(req.user, targetUser)) {
      return res.status(403).json({ success: false, message: 'Bạn không có quyền thao tác trên tài khoản của công ty khác' });
    }

    targetUser.twoFactorEnabled = false;
    targetUser.twoFactorSecret = undefined;
    targetUser.twoFactorTempSecret = undefined;
    targetUser.twoFactorBackupCodes = [];
    await targetUser.save();
    await logUserChange(req, targetUser, 'DISABLE_USER_2FA', `Tắt xác thực hai lớp của ${targetUser.name}`);

    res.json({
      success: true,
      data: { user: targetUser },
      message: 'Đã vô hiệu hóa bảo mật 2 lớp cho tài khoản này',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Lấy danh sách các phiên đăng nhập đang hoạt động của user hiện tại
 * @route   GET /api/auth/sessions
 * @access  Private
 */
const getSessions = async (req, res, next) => {
  try {
    // Field trong RefreshToken là `user`, không phải `userId`. Lọc sai tên field
    // không báo lỗi — chỉ khớp 0 bản ghi, nên màn hình phiên đăng nhập luôn trống.
    const sessions = await RefreshToken.find({
      user: req.user._id,
      revokedAt: null,
      expiresAt: { $gt: new Date() },
    }).sort('-createdAt');

    res.json({
      success: true,
      data: {
        sessions: sessions.map((s) => ({
          _id: s._id,
          ipAddress: s.ipAddress || '127.0.0.1',
          userAgent: s.userAgent || 'Unknown browser',
          createdAt: s.createdAt,
          expiresAt: s.expiresAt,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Thu hồi 1 phiên đăng nhập cụ thể
 * @route   DELETE /api/auth/sessions/:id
 * @access  Private
 */
const revokeSession = async (req, res, next) => {
  try {
    const session = await RefreshToken.findOne({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!session) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy phiên đăng nhập' });
    }

    session.revokedAt = new Date();
    session.revokedReason = 'user_revoked';
    await session.save();

    res.json({ success: true, message: 'Đã đăng xuất khỏi thiết bị thành công' });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Đổi refresh token lấy access token mới
 * @route   POST /api/auth/refresh
 * @access  Public (xác thực bằng cookie, không cần access token)
 */
const refresh = async (req, res, next) => {
  try {
    const presented = presentedRefresh(req);

    const result = await rotateRefreshToken(presented, {
      userAgent: req.headers['user-agent'],
      ipAddress: req.headers['x-forwarded-for'] || req.socket?.remoteAddress || req.ip,
    });

    if (!result.ok) {
      // Xóa cookie hỏng để trình duyệt khỏi thử lại vô hạn.
      clearRefreshCookie(res);

      const message =
        result.status === 'reused'
          ? 'Phiên đăng nhập đã bị thu hồi vì phát hiện dấu hiệu token bị đánh cắp. Vui lòng đăng nhập lại.'
          : 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.';

      return res.status(401).json({ success: false, message, reason: result.status });
    }

    const user = await User.findById(result.userId).populate('manager', 'name email avatar jobTitle');
    if (!user || !user.isActive) {
      clearRefreshCookie(res);
      return res.status(401).json({ success: false, message: 'Tài khoản không còn hiệu lực' });
    }

    setRefreshCookie(res, result.value, result.expiresAt);

    res.json({
      success: true,
      data: {
        user: user.toJSON(),
        token: generateToken(user._id),
        // Xoay vòng nghĩa là giá trị cũ vừa chết. Client dùng body phải nhận được
        // giá trị mới ngay tại đây, nếu không lần làm mới sau sẽ trình ra token đã
        // bị thu hồi và bị xử như tái sử dụng — tự đá chính mình ra.
        ...(usesBodyRefresh(req) ? { refreshToken: result.value } : {}),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Đăng xuất thiết bị hiện tại
 * @route   POST /api/auth/logout
 * @access  Public (chỉ cần cookie)
 */
const logout = async (req, res, next) => {
  try {
    await revokeToken(presentedRefresh(req), 'logout');
    clearRefreshCookie(res);
    res.json({ success: true, message: 'Đã đăng xuất' });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Đăng xuất khỏi mọi thiết bị
 * @route   POST /api/auth/logout-all
 * @access  Private
 */
const logoutAll = async (req, res, next) => {
  try {
    const result = await revokeAllForUser(req.user._id, 'logout_all');
    clearRefreshCookie(res);
    res.json({
      success: true,
      message: `Đã đăng xuất khỏi ${result.modifiedCount} phiên`,
      data: { revokedCount: result.modifiedCount },
    });
  } catch (error) {
    next(error);
  }
};

const { BASE_OPERATION_PERMISSIONS, BASE_APPS_CATALOG } = require('../utils/permissionMatrix');

/**
 * @desc    Lấy bảng ma trận phân quyền thao tác chi tiết (Base Account Matrix)
 * @route   GET /api/auth/permissions/matrix
 * @access  Private
 */
const getPermissionsMatrix = async (req, res, next) => {
  try {
    res.json({
      success: true,
      data: {
        matrix: BASE_OPERATION_PERMISSIONS,
        catalog: BASE_APPS_CATALOG,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Cập nhật danh sách ứng dụng mà người dùng làm App Admin (Chỉ Owner - help.base.vn)
 * @route   PUT /api/auth/users/:id/app-admin
 * @access  Private/Admin
 */
const updateUserAppAdmin = async (req, res, next) => {
  try {
    if (!req.user.isOwner) {
      return res.status(403).json({
        success: false,
        message: 'Chỉ Quản trị cấp cao (Owner) mới có quyền phân quyền Quản trị ứng dụng (App Admin)',
      });
    }

    const targetUser = await User.findById(req.params.id);
    if (!targetUser) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });
    }

    if (!isSameCompany(req.user, targetUser)) {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền phân quyền App Admin cho tài khoản của công ty khác',
      });
    }

    const { appAdmins } = req.body;
    targetUser.appAdmins = Array.isArray(appAdmins) ? appAdmins : [];
    const user = await targetUser.save();

    try {
      const { sendNotification } = require('../services/socket.service');

      const appLabels = (user.appAdmins || []).map((k) => (k === 'optimize' ? 'Base Optimize+' : k)).join(', ');
      // sendNotification nhận MỘT object có `recipient`. Gọi kiểu (id, {...}) thì
      // `recipient` là undefined và hàm lặng lẽ return null — thông báo không bao giờ gửi.
      sendNotification({
        recipient: user._id,
        actor: req.user._id,
        type: 'system_alert',
        title: 'Cập nhật quyền Quản trị ứng dụng (App Admin)',
        message: user.appAdmins.length > 0
          ? `Bạn đã được chỉ định làm Quản trị ứng dụng cho: ${appLabels}`
          : 'Quyền Quản trị ứng dụng (App Admin) của bạn đã được cập nhật.',
        entityType: 'user',
        entityId: user._id,
      });

      await logUserChange(req, user, 'UPDATE_APP_ADMIN', `Phân quyền Quản trị ứng dụng cho ${user.name} (${appLabels || 'bỏ hết quyền'})`);
    } catch {
      // Non-blocking
    }

    res.json({
      success: true,
      data: { user },
      message: 'Cập nhật quyền Quản trị Ứng dụng (App Admin) thành công',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Cập nhật quyền đặc biệt (Chìa khóa 🔑) cho người dùng (Chỉ Owner)
 * @route   PUT /api/auth/users/:id/special-grants
 * @access  Private/Admin
 *
 * Quyền đặc biệt mở thao tác dành riêng cho Owner (đổi email), nên chỉ Owner được cấp —
 * nếu không, Admin tự cấp cho mình rồi đổi email người khác.
 */
const updateUserSpecialGrants = async (req, res, next) => {
  try {
    if (!req.user.isOwner) {
      return res.status(403).json({
        success: false,
        message: 'Chỉ Quản trị cấp cao (Owner) mới có quyền cấp quyền đặc biệt',
      });
    }

    const targetUser = await User.findById(req.params.id);
    if (!targetUser) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });
    }

    if (!isSameCompany(req.user, targetUser)) {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền phân quyền đặc biệt cho tài khoản của công ty khác',
      });
    }

    const { specialGrants } = req.body;
    targetUser.specialGrants = Array.isArray(specialGrants) ? specialGrants : [];
    const user = await targetUser.save();
    await logUserChange(req, user, 'UPDATE_USER_SPECIAL_GRANTS', `Cập nhật quyền đặc biệt của ${user.name}`, { specialGrants: user.specialGrants });
    res.json({
      success: true,
      data: { user },
      message: 'Cập nhật phân quyền đặc biệt thành công',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Tạo tài khoản khách (Guest Account)
 * @route   POST /api/auth/guests
 * @access  Private (Admin hoặc PM)
 */
const createGuest = async (req, res, next) => {
  try {
    const { name, email, password, guestCompany } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Vui lòng điền đủ họ tên, email và mật khẩu' });
    }

    const normalizedEmail = String(email || '').toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email đã được sử dụng' });
    }

    const guest = await User.create({
      name,
      email,
      password,
      role: 'member',
      isGuest: true,
      department: 'Đối tác / Khách mời',
      // Khách thuộc về công ty của người tạo ra nó — đó là điều kiện để công ty
      // đó còn nhìn thấy và quản lý được khách của mình. Tên tổ chức đối tác đi
      // vào `guestCompany`, là field chỉ để hiển thị.
      companyName: req.user.companyName || 'Công ty Công nghệ RAO',
      guestCompany: guestCompany || 'Khách hàng đối tác',
      jobTitle: 'Khách mời dự án (Guest)',
      isActive: true,
    });

    res.status(201).json({
      success: true,
      data: { guest },
      message: 'Đã tạo tài khoản khách thành công',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Lấy danh sách tài khoản khách (Guest Accounts)
 * @route   GET /api/auth/guests
 * @access  Private
 */
const getGuests = async (req, res, next) => {
  try {
    const userCompany = req.user.companyName || 'Công ty Công nghệ RAO';
    const guests = await User.find({ isGuest: true, companyName: userCompany })
      .select('-password')
      .sort({ createdAt: -1 });
    res.json({
      success: true,
      data: { guests, count: guests.length },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Lấy danh sách các nhân sự/quản lý trong cùng công ty để gán Quản lý trực tiếp
 * @route   GET /api/auth/company-managers
 * @access  Private
 */
const getCompanyManagers = async (req, res, next) => {
  try {
    const userCompany = req.user?.companyName || 'Công ty Công nghệ RAO';
    const users = await User.find({
      companyName: userCompany,
      isActive: true,
    }).select('_id name email role jobTitle avatar department');

    res.json({
      success: true,
      data: { managers: users },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Xác thực mã OTP 6 chữ số gửi qua email (đăng ký / đăng nhập)
 * @route   POST /api/auth/email-otp/verify
 * @access  Public
 */
const verifyEmailOTP = async (req, res, next) => {
  try {
    const { tempToken, code } = req.body;
    const normalizedCode = String(code || '').replace(/\s+/g, '');

    if (!tempToken || !normalizedCode) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập mã OTP 6 chữ số và phiên xác thực',
      });
    }

    if (!/^\d{6}$/.test(normalizedCode)) {
      return res.status(400).json({
        success: false,
        message: 'Mã OTP phải gồm đúng 6 chữ số',
      });
    }

    let decoded;
    try {
      decoded = jwt.verify(tempToken, getJwtSecret());
    } catch {
      return res.status(401).json({
        success: false,
        message: 'Phiên xác thực OTP đã hết hạn hoặc không hợp lệ. Vui lòng thử lại.',
      });
    }

    if (decoded.purpose !== 'email_otp_register' && decoded.purpose !== 'email_otp_login') {
      return res.status(401).json({
        success: false,
        message: 'Mã phiên không hợp lệ cho xác thực Email OTP',
      });
    }

    const expectedPurpose = decoded.purpose === 'email_otp_register' ? 'register' : 'login';

    const user = await User.findById(decoded.id)
      .select('+emailOtpHash +emailOtpExpiresAt +emailOtpPurpose +emailOtpAttempts')
      .populate('manager', 'name email avatar jobTitle');

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Tài khoản không tồn tại hoặc đã bị vô hiệu hóa',
      });
    }

    if (!user.emailOtpHash || !user.emailOtpExpiresAt || user.emailOtpPurpose !== expectedPurpose) {
      return res.status(400).json({
        success: false,
        message: 'Không tìm thấy mã OTP hợp lệ. Vui lòng bấm gửi lại mã mới.',
      });
    }

    if (new Date(user.emailOtpExpiresAt).getTime() < Date.now()) {
      user.emailOtpHash = null;
      user.emailOtpExpiresAt = null;
      user.emailOtpPurpose = null;
      user.emailOtpAttempts = 0;
      await user.save();
      return res.status(400).json({
        success: false,
        message: 'Mã OTP đã hết hạn. Vui lòng bấm gửi lại mã mới.',
      });
    }

    if ((user.emailOtpAttempts || 0) >= EMAIL_OTP_MAX_ATTEMPTS) {
      user.emailOtpHash = null;
      user.emailOtpExpiresAt = null;
      user.emailOtpPurpose = null;
      user.emailOtpAttempts = 0;
      await user.save();
      return res.status(429).json({
        success: false,
        message: 'Bạn đã nhập sai mã OTP quá số lần cho phép. Vui lòng yêu cầu gửi lại mã mới.',
      });
    }

    const valid = verifyEmailOtpHash(user._id, expectedPurpose, normalizedCode, user.emailOtpHash);
    if (!valid) {
      const nextAttempts = (user.emailOtpAttempts || 0) + 1;
      const remaining = Math.max(0, EMAIL_OTP_MAX_ATTEMPTS - nextAttempts);
      if (remaining === 0) {
        user.emailOtpHash = null;
        user.emailOtpExpiresAt = null;
        user.emailOtpPurpose = null;
        user.emailOtpAttempts = 0;
      } else {
        user.emailOtpAttempts = nextAttempts;
      }
      await user.save();
      return res.status(400).json({
        success: false,
        message: remaining > 0
          ? `Mã OTP không chính xác. Bạn còn ${remaining} lần thử.`
          : 'Bạn đã nhập sai mã OTP quá số lần cho phép. Vui lòng yêu cầu gửi lại mã mới.',
      });
    }

    // Xác thực thành công: kích hoạt email và xóa OTP đã dùng
    user.isEmailVerified = true;
    user.emailOtpHash = null;
    user.emailOtpExpiresAt = null;
    user.emailOtpPurpose = null;
    user.emailOtpAttempts = 0;
    await user.save();

    const session = await issueSession(res, req, user);
    return res.json({
      success: true,
      data: {
        user: user.toJSON(),
        ...session,
      },
      message: expectedPurpose === 'register'
        ? 'Xác thực email và kích hoạt tài khoản thành công!'
        : 'Xác thực OTP đăng nhập thành công!',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Gửi lại mã OTP xác thực qua email (có thời gian chờ 60 giây)
 * @route   POST /api/auth/email-otp/resend
 * @access  Public
 */
const resendEmailOTP = async (req, res, next) => {
  try {
    const { tempToken } = req.body;
    if (!tempToken) {
      return res.status(400).json({
        success: false,
        message: 'Thiếu mã phiên xác thực để gửi lại OTP',
      });
    }

    let decoded;
    try {
      decoded = jwt.verify(tempToken, getJwtSecret());
    } catch {
      return res.status(401).json({
        success: false,
        message: 'Phiên xác thực đã hết hạn. Vui lòng thực hiện lại từ bước đăng nhập.',
      });
    }

    if (decoded.purpose !== 'email_otp_register' && decoded.purpose !== 'email_otp_login') {
      return res.status(401).json({
        success: false,
        message: 'Mã phiên không hợp lệ',
      });
    }

    const expectedPurpose = decoded.purpose === 'email_otp_register' ? 'register' : 'login';
    const user = await User.findById(decoded.id).select('+emailOtpLastSentAt');
    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Tài khoản không tồn tại hoặc đã bị vô hiệu hóa',
      });
    }

    const waitSeconds = getResendCooldownRemainingSeconds(user.emailOtpLastSentAt);
    if (waitSeconds > 0) {
      return res.status(429).json({
        success: false,
        retryAfterSeconds: waitSeconds,
        message: `Vui lòng chờ ${waitSeconds} giây trước khi gửi lại mã OTP.`,
      });
    }

    const challenge = await issueEmailOtpChallenge(user, expectedPurpose);
    if (!challenge.ok) {
      return res.status(503).json({
        success: false,
        message: challenge.message,
      });
    }

    return res.json({
      success: true,
      tempToken: challenge.tempToken,
      email: challenge.email,
      otpPurpose: challenge.otpPurpose,
      expiresInSeconds: challenge.expiresInSeconds,
      resendCooldownSeconds: challenge.resendCooldownSeconds,
      message: 'Đã gửi lại mã OTP mới tới email của bạn.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Đăng nhập nhanh 1 lần từ đường dẫn trong email cấp tài khoản nhân sự mới
 * @route   POST /api/auth/magic-login
 * @access  Public
 */
const magicLogin = async (req, res, next) => {
  try {
    const rawToken = String(req.body?.token || '').trim();
    if (!isValidInviteTokenFormat(rawToken)) {
      return res.status(401).json({
        success: false,
        message: 'Liên kết đăng nhập không hợp lệ hoặc đã hết hạn. Vui lòng đăng nhập bằng email và mật khẩu.',
      });
    }

    const tokenHash = hashInviteLoginToken(rawToken);
    const user = await User.findOneAndUpdate(
      {
        inviteLoginTokenHash: tokenHash,
        inviteLoginTokenExpiresAt: { $gt: new Date() },
        isActive: true,
      },
      {
        $set: {
          inviteLoginTokenHash: null,
          inviteLoginTokenExpiresAt: null,
          isEmailVerified: true,
          lastLoginAt: new Date(),
        },
      },
      { new: true }
    ).populate('manager', 'name email avatar jobTitle');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Liên kết đăng nhập không hợp lệ, đã được sử dụng hoặc đã hết hạn. Vui lòng đăng nhập bằng email và mật khẩu.',
      });
    }

    const session = await issueSession(res, req, user);
    return res.json({
      success: true,
      data: {
        user: user.toJSON(),
        ...session,
      },
      message: 'Đăng nhập nhanh thành công! Chào mừng bạn đến với hệ thống.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Xác thực bước 2 khi đăng nhập (TOTP 6 số hoặc Backup Code)
 * @route   POST /api/auth/2fa/verify
 * @access  Public
 */
const verify2FALogin = async (req, res, next) => {
  try {
    const { tempToken, code } = req.body;
    if (!tempToken || !code) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng cung cấp mã xác thực và phiên đăng nhập',
      });
    }

    let decoded;
    try {
      decoded = jwt.verify(tempToken, getJwtSecret());
    } catch (jwtErr) {
      return res.status(401).json({
        success: false,
        message: 'Phiên đăng nhập tạm thời đã hết hạn hoặc không hợp lệ. Vui lòng đăng nhập lại.',
      });
    }

    if (decoded.purpose !== '2fa_login') {
      return res.status(401).json({
        success: false,
        message: 'Mã phiên không hợp lệ cho xác thực 2 bước',
      });
    }

    const user = await User.findById(decoded.id)
      .select('+twoFactorSecret +twoFactorBackupCodes')
      .populate('manager', 'name email avatar jobTitle');

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Tài khoản không tồn tại hoặc đã bị vô hiệu hóa',
      });
    }

    // Kiểm tra mã TOTP trước
    const isTotpValid = verifyTOTP(code, user.twoFactorSecret);
    if (isTotpValid) {
      const session = await issueSession(res, req, user);
      return res.json({
        success: true,
        data: {
          user: user.toJSON(),
          ...session,
        },
      });
    }

    // Nếu không phải TOTP, kiểm tra xem có khớp mã dự phòng (backup code) không
    const backupResult = consumeBackupCode(code, user.twoFactorBackupCodes);
    if (backupResult.valid) {
      await user.save();
      const session = await issueSession(res, req, user);
      return res.json({
        success: true,
        data: {
          user: user.toJSON(),
          ...session,
        },
        usedBackupCode: true,
        remainingBackupCodes: backupResult.remainingCount,
        message: `Đăng nhập thành công bằng mã dự phòng. Bạn còn ${backupResult.remainingCount} mã dự phòng khả dụng.`,
      });
    }

    return res.status(400).json({
      success: false,
      message: 'Mã xác thực hoặc mã dự phòng không chính xác',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Lấy trạng thái 2FA của user hiện tại
 * @route   GET /api/auth/2fa/status
 * @access  Private
 */
const get2FAStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('+twoFactorBackupCodes');
    if (!user) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });
    }

    const remainingBackupCodes = Array.isArray(user.twoFactorBackupCodes)
      ? user.twoFactorBackupCodes.filter((c) => !c.used).length
      : 0;

    res.json({
      success: true,
      data: {
        twoFactorEnabled: Boolean(user.twoFactorEnabled),
        remainingBackupCodes,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Bắt đầu thiết lập 2FA (sinh secret tạm thời và QR code)
 * @route   POST /api/auth/2fa/setup
 * @access  Private
 */
const setup2FA = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });
    }

    const { secret, otpauthUri, qrCodeDataUrl } = await generate2FASecret(user.email);

    user.twoFactorTempSecret = secret;
    await user.save();

    res.json({
      success: true,
      data: {
        secret,
        qrCode: qrCodeDataUrl,
        otpauthUri,
      },
      message: 'Quét mã QR bằng ứng dụng xác thực (Google Authenticator, Microsoft Authenticator, v.v.), sau đó nhập mã OTP 6 số để kích hoạt.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Xác nhận mã OTP và kích hoạt 2FA + sinh 10 mã dự phòng
 * @route   POST /api/auth/2fa/enable
 * @access  Private
 */
const enable2FA = async (req, res, next) => {
  try {
    const { code } = req.body;
    if (!code) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập mã OTP 6 số từ ứng dụng xác thực',
      });
    }

    const user = await User.findById(req.user._id).select('+twoFactorTempSecret +twoFactorSecret +twoFactorBackupCodes');
    if (!user) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });
    }

    if (!user.twoFactorTempSecret) {
      return res.status(400).json({
        success: false,
        message: 'Chưa có phiên thiết lập 2FA nào. Vui lòng bắt đầu lại từ bước lấy mã QR.',
      });
    }

    const isValid = verifyTOTP(code, user.twoFactorTempSecret);
    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: 'Mã OTP không chính xác hoặc đã hết hạn. Vui lòng kiểm tra đồng hồ thiết bị và thử lại.',
      });
    }

    // Kích hoạt 2FA chính thức
    user.twoFactorEnabled = true;
    user.twoFactorSecret = user.twoFactorTempSecret;
    user.twoFactorTempSecret = undefined;

    // Sinh 10 mã dự phòng (backup codes)
    const { plainCodes, storedCodes } = generateBackupCodes(10);
    user.twoFactorBackupCodes = storedCodes;

    await user.save();

    res.json({
      success: true,
      data: {
        twoFactorEnabled: true,
        backupCodes: plainCodes,
      },
      message: 'Đã kích hoạt xác thực hai yếu tố (2FA) thành công! Hãy lưu lại danh sách mã dự phòng ở nơi an toàn.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Người dùng tự tắt 2FA (cần xác nhận bằng mật khẩu hoặc OTP)
 * @route   POST /api/auth/2fa/disable
 * @access  Private
 */
const disable2FA = async (req, res, next) => {
  try {
    const { password, code } = req.body;
    if (!password && !code) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập mật khẩu hoặc mã OTP hiện tại để xác nhận tắt 2FA',
      });
    }

    const user = await User.findById(req.user._id).select('+password +twoFactorSecret');
    if (!user) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });
    }

    if (!user.twoFactorEnabled) {
      return res.status(400).json({
        success: false,
        message: 'Bảo mật 2 lớp chưa được kích hoạt',
      });
    }

    let verified = false;
    if (password) {
      verified = await user.comparePassword(password);
    }
    if (!verified && code && user.twoFactorSecret) {
      verified = verifyTOTP(code, user.twoFactorSecret);
    }

    if (!verified) {
      return res.status(400).json({
        success: false,
        message: 'Mật khẩu hoặc mã OTP xác nhận không chính xác',
      });
    }

    user.twoFactorEnabled = false;
    user.twoFactorSecret = undefined;
    user.twoFactorTempSecret = undefined;
    user.twoFactorBackupCodes = [];
    await user.save();

    res.json({
      success: true,
      message: 'Đã tắt bảo mật 2 lớp (2FA) thành công',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Tạo lại 10 mã dự phòng mới (cần xác nhận mật khẩu hoặc OTP)
 * @route   POST /api/auth/2fa/regenerate-backup-codes
 * @access  Private
 */
const regenerateBackupCodes = async (req, res, next) => {
  try {
    const { password, code } = req.body;
    const user = await User.findById(req.user._id).select('+password +twoFactorSecret +twoFactorBackupCodes');
    if (!user) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });
    }

    if (!user.twoFactorEnabled) {
      return res.status(400).json({
        success: false,
        message: 'Tài khoản chưa bật bảo mật 2 lớp',
      });
    }

    let verified = false;
    if (password) {
      verified = await user.comparePassword(password);
    }
    if (!verified && code && user.twoFactorSecret) {
      verified = verifyTOTP(code, user.twoFactorSecret);
    }

    if (!verified) {
      return res.status(400).json({
        success: false,
        message: 'Mật khẩu hoặc mã xác thực không chính xác',
      });
    }

    const { plainCodes, storedCodes } = generateBackupCodes(10);
    user.twoFactorBackupCodes = storedCodes;
    await user.save();

    res.json({
      success: true,
      data: {
        backupCodes: plainCodes,
      },
      message: 'Đã tạo lại danh sách mã dự phòng thành công. Các mã cũ không còn hiệu lực.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Lấy cấu hình tùy chọn nhận email của user
 * @route   GET /api/auth/email-preferences
 * @access  Private
 */
const getEmailPreferences = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('emailPreferences email name');
    if (!user) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });
    }

    const defaultPrefs = {
      task_assigned: true,
      task_review: true,
      task_failed: true,
      task_deadline: true,
      optimization_applied: true,
      project_member_added: true,
      daily_digest: false,
    };

    res.json({
      success: true,
      data: {
        emailPreferences: { ...defaultPrefs, ...(user.emailPreferences || {}) },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Cập nhật tùy chọn nhận email
 * @route   PUT /api/auth/email-preferences
 * @access  Private
 */
const updateEmailPreferences = async (req, res, next) => {
  try {
    const { emailPreferences } = req.body;
    if (!emailPreferences || typeof emailPreferences !== 'object') {
      return res.status(400).json({ success: false, message: 'Dữ liệu tùy chọn email không hợp lệ' });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });
    }

    user.emailPreferences = {
      ...(user.emailPreferences || {}),
      ...emailPreferences,
    };
    user.markModified('emailPreferences');
    await user.save();

    res.json({
      success: true,
      data: { emailPreferences: user.emailPreferences },
      message: 'Đã cập nhật tùy chọn nhận thông báo qua email thành công',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Gửi email thử nghiệm cho tài khoản hiện tại
 * @route   POST /api/auth/test-email
 * @access  Private
 */
const sendTestEmail = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('name email companyName');
    if (!user || !user.email) {
      return res.status(400).json({ success: false, message: 'Tài khoản của bạn không có email' });
    }

    const { sendTestNotificationEmail } = require('../services/email.service');
    const result = await sendTestNotificationEmail({
      recipient: { name: user.name, email: user.email },
      clientUrl: req.headers.origin || process.env.CLIENT_URL,
      companyName: user.companyName,
    });

    if (result.sent) {
      return res.json({
        success: true,
        message: `Đã gửi email thử nghiệm thành công tới ${user.email}. Vui lòng kiểm tra hộp thư đến (hoặc thư mục Spam).`,
      });
    }

    if (result.simulated) {
      return res.json({
        success: true,
        simulated: true,
        message: `Cấu hình SMTP chưa được kích hoạt trong .env (${result.reason}). Hệ thống đã mô phỏng gửi thư thành công.`,
      });
    }

    return res.status(500).json({
      success: false,
      message: `Gửi email thử nghiệm thất bại: ${result.reason || 'Lỗi kết nối máy chủ mail'}`,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  verifyEmailOTP,
  resendEmailOTP,
  magicLogin,
  verify2FALogin,
  get2FAStatus,
  setup2FA,
  enable2FA,
  disable2FA,
  regenerateBackupCodes,
  getEmailPreferences,
  updateEmailPreferences,
  sendTestEmail,
  getMe,
  updateProfile,
  changePassword,
  getUsers,
  createUser,
  updateUserRole,
  updateUserStatus,
  adminResetPassword,
  updateUserManager,
  updateAppPermissions,
  getSessions,
  revokeSession,
  refresh,
  logout,
  logoutAll,
  getPermissionsMatrix,
  updateUserAppAdmin,
  updateUserSpecialGrants,
  createGuest,
  getGuests,
  updateUserOwnerStatus,
  updateUserEmail,
  disableUser2FA,
  adminUpdateUserProfile,
  getCompanyManagers,
};
