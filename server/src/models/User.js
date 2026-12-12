const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Tên là bắt buộc'],
      trim: true,
      maxlength: [100, 'Tên không vượt quá 100 ký tự'],
    },
    email: {
      type: String,
      required: [true, 'Email là bắt buộc'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Email không hợp lệ'],
    },
    password: {
      type: String,
      required: [true, 'Mật khẩu là bắt buộc'],
      minlength: [6, 'Mật khẩu phải có ít nhất 6 ký tự'],
      select: false, // Don't include password in queries by default
    },
    role: {
      type: String,
      enum: ['admin', 'project_manager', 'member'],
      default: 'member',
    },
    avatar: {
      type: String,
      default: null,
    },
    department: {
      type: String,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
    },
    companyName: {
      type: String,
      trim: true,
      default: 'Công ty Công nghệ RAO',
    },
    jobTitle: {
      type: String,
      trim: true,
    },
    companySize: {
      type: String,
      trim: true,
    },
    interestedProduct: {
      type: String,
      trim: true,
    },
    location: {
      type: String,
      trim: true,
    },
    manager: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    isEmailVerified: {
      type: Boolean,
      default: true,
    },
    emailOtpHash: {
      type: String,
      select: false,
      default: null,
    },
    emailOtpExpiresAt: {
      type: Date,
      select: false,
      default: null,
    },
    emailOtpPurpose: {
      type: String,
      enum: ['register', 'login', null],
      select: false,
      default: null,
    },
    emailOtpAttempts: {
      type: Number,
      select: false,
      default: 0,
    },
    emailOtpLastSentAt: {
      type: Date,
      select: false,
      default: null,
    },
    twoFactorEnabled: {
      type: Boolean,
      default: false,
    },
    twoFactorSecret: {
      type: String,
      select: false,
    },
    twoFactorTempSecret: {
      type: String,
      select: false,
    },
    twoFactorBackupCodes: {
      type: [
        {
          codeHash: String,
          used: { type: Boolean, default: false },
          usedAt: Date,
        },
      ],
      select: false,
      default: [],
    },
    appPermissions: {
      type: Object,
      default: () => ({
        projects: 'manage',
        tasks: 'manage',
        calendar: 'view',
        optimization: 'view',
        reports: 'view',
      }),
    },
    emailPreferences: {
      type: Object,
      default: () => ({
        task_assigned: true,
        task_review: true,
        task_failed: true,
        task_deadline: true,
        optimization_applied: true,
        project_member_added: true,
        daily_digest: false,
      }),
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
    inviteLoginTokenHash: {
      type: String,
      default: null,
      select: false,
    },
    inviteLoginTokenExpiresAt: {
      type: Date,
      default: null,
      select: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isOwner: {
      type: Boolean,
      default: false,
    },
    isGuest: {
      type: Boolean,
      default: false,
    },
    // Tên tổ chức đối tác của tài khoản khách — **chỉ để hiển thị**.
    // Tách khỏi `companyName` vì field đó là khóa phân lập tenant (`isSameCompany`,
    // bộ lọc của `GET /auth/users` và `/auth/guests` đều dựa vào nó). Nhét tên đối
    // tác vào `companyName` thì tài khoản khách không thuộc công ty nào cả: chính
    // công ty tạo ra nó cũng không nhìn thấy nó nữa.
    guestCompany: {
      type: String,
      trim: true,
      default: '',
    },
    appAdmins: {
      type: [String],
      default: [],
    },
    specialGrants: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Remove password and 2FA secrets from JSON output
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.twoFactorSecret;
  delete obj.twoFactorTempSecret;
  delete obj.twoFactorBackupCodes;
  delete obj.emailOtpHash;
  delete obj.emailOtpExpiresAt;
  delete obj.emailOtpPurpose;
  delete obj.emailOtpAttempts;
  delete obj.emailOtpLastSentAt;
  delete obj.inviteLoginTokenHash;
  delete obj.inviteLoginTokenExpiresAt;
  return obj;
};

userSchema.index({ companyName: 1 });
userSchema.index({ inviteLoginTokenHash: 1 }, { sparse: true });

module.exports = mongoose.model('User', userSchema);
