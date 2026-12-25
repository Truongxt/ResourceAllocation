const express = require('express');
const { body, param, query } = require('express-validator');
const { validate } = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');
const {
  getResources,
  getResourceById,
  createResource,
  updateResource,
  deleteResource,
  updateSkills,
  getMyEvaluation,
  selfEvaluate,
  managerEvaluate,
  getPendingEvaluations,
  getManagerEvaluation,
  getProductivitySummary,
  recalculateWorkload,
  getResourceSummary,
  getMyLeaves,
  addMyLeave,
  deleteMyLeave,
} = require('../controllers/resource.controller');

const router = express.Router();

const resourceIdValidation = [
  param('id').isMongoId().withMessage('ID nhân sự không hợp lệ'),
];

const listValidation = [
  query('department').optional().isString(),
  query('availability')
    .optional()
    .isIn(['available', 'partially_available', 'unavailable'])
    .withMessage('Trạng thái khả dụng không hợp lệ'),
  query('skill').optional().isString(),
  query('skillLevel').optional().isInt({ min: 1, max: 4 }).withMessage('Level kỹ năng phải từ 1 đến 4'),
];

/**
 * Lịch nghỉ: CSP solver dùng dữ liệu này cho ràng buộc H3 (loại nhân sự có kỳ nghỉ
 * giao với thời gian task), nên khoảng lệch hay chồng nhau sẽ làm sai kết quả phân bổ
 * một cách âm thầm. Kiểm tra ngay ở tầng validation.
 */
const unavailablePeriodsValidation = body('unavailablePeriods')
  .optional()
  .isArray()
  .withMessage('Lịch nghỉ phải là mảng')
  .bail()
  .custom((periods) => {
    const parsed = periods.map((period, index) => {
      const start = new Date(period?.startDate);
      const end = new Date(period?.endDate);

      if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
        throw new Error(`Kỳ nghỉ thứ ${index + 1}: thiếu hoặc sai định dạng ngày`);
      }
      if (end < start) {
        throw new Error(`Kỳ nghỉ thứ ${index + 1}: ngày kết thúc trước ngày bắt đầu`);
      }
      if (period.reason && String(period.reason).length > 200) {
        throw new Error(`Kỳ nghỉ thứ ${index + 1}: lý do không vượt quá 200 ký tự`);
      }
      return { start, end };
    });

    parsed.sort((a, b) => a.start - b.start);
    for (let i = 1; i < parsed.length; i++) {
      if (parsed[i].start <= parsed[i - 1].end) {
        throw new Error('Các kỳ nghỉ không được chồng lên nhau');
      }
    }
    return true;
  });

const createValidation = [
  body()
    .custom((value) => {
      if (value?.user || value?.newUser) return true;
      throw new Error('Vui lòng chọn tài khoản có sẵn hoặc tạo tài khoản mới');
    }),
  body('user')
    .optional({ values: 'falsy' })
    .isMongoId()
    .withMessage('ID tài khoản không hợp lệ'),
  body('newUser.name')
    .if((value, { req }) => Boolean(req.body.newUser))
    .trim()
    .notEmpty()
    .withMessage('Họ tên tài khoản là bắt buộc'),
  body('newUser.email')
    .if((value, { req }) => Boolean(req.body.newUser))
    .trim()
    .notEmpty()
    .withMessage('Email tài khoản là bắt buộc')
    .isEmail()
    .withMessage('Email không hợp lệ')
    .normalizeEmail(),
  body('newUser.password')
    .if((value, { req }) => Boolean(req.body.newUser))
    .optional({ values: 'falsy' })
    .isLength({ min: 6 })
    .withMessage('Mật khẩu phải có ít nhất 6 ký tự'),
  body('newUser.role')
    .optional()
    .isIn(['project_manager', 'member'])
    .withMessage('Role không hợp lệ'),
  body('position')
    .trim()
    .notEmpty()
    .withMessage('Vị trí là bắt buộc'),
  body('department').trim().notEmpty().withMessage('Phòng ban là bắt buộc'),
  body('maxCapacity')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Capacity phải >= 0'),
  body('fte')
    .optional()
    .isFloat({ min: 0, max: 1 })
    .withMessage('FTE phải từ 0 đến 1'),
  body('hourlyRate')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Hourly rate phải >= 0'),
  body('skills').optional().isArray().withMessage('Skills phải là mảng'),
  unavailablePeriodsValidation,
];

const updateValidation = [
  body('position').optional().trim().notEmpty().withMessage('Vị trí không được để trống'),
  body('department').optional().trim().notEmpty().withMessage('Phòng ban không được để trống'),
  body('maxCapacity')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Capacity phải >= 0'),
  body('fte')
    .optional()
    .isFloat({ min: 0, max: 1 })
    .withMessage('FTE phải từ 0 đến 1'),
  body('hourlyRate')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Hourly rate phải >= 0'),
  body('isActive').optional().isBoolean(),
  body('skills').optional().isArray().withMessage('Skills phải là mảng'),
  body('availability')
    .optional()
    .isIn(['available', 'partially_available', 'unavailable'])
    .withMessage('Trạng thái khả dụng không hợp lệ'),
  unavailablePeriodsValidation,
];

const skillsValidation = [
  body('skills')
    .isArray({ min: 0 })
    .withMessage('Skills phải là mảng'),
  body('skills.*.name')
    .notEmpty()
    .withMessage('Tên kỹ năng là bắt buộc'),
  body('skills.*.level')
    .isInt({ min: 1, max: 4 })
    .withMessage('Level kỹ năng phải từ 1 đến 4'),
];

const evaluationCommon = [
  body('evaluationVersion').optional().isInt({ min: 0 }),
  body('skills').isArray({ min: 1, max: 50 }).bail().custom(skills => {
    const names = skills.map(s => String(s?.name || '').trim().toLowerCase());
    if (new Set(names).size !== names.length) throw new Error('Tên kỹ năng không được trùng');
    return true;
  }),
  body('skills.*.name').isString().trim().isLength({ min: 1, max: 100 }),
];
const managerEvaluationValidation = [
  ...evaluationCommon,
  body('action').optional().isIn(['approve', 'return']),
  body('skills.*.managerFeedback').optional().isString().isLength({ max: 2000 }),
  body('skills.*.yearsOfExperience').optional().isFloat({ min: 0, max: 60 }),
  body('skills').custom((skills, { req }) => {
    if (!Array.isArray(skills)) return true;
    for (const skill of skills) {
      if (req.body.action === 'return') {
        if (!String(skill?.managerFeedback || '').trim()) throw new Error('Cần ghi yêu cầu bổ sung cho mỗi kỹ năng trả lại');
      } else {
        const level = Number(skill?.managerLevel ?? skill?.level);
        if (!Number.isInteger(level) || level < 1 || level > 4) throw new Error('Cấp độ duyệt phải từ 1 đến 4');
      }
    }
    return true;
  }),
  body('performanceRating').optional().isFloat({ min: 1, max: 5 }),
  body('performanceNotes').optional().isString().isLength({ max: 5000 }),
];
const selfEvaluationValidation = [
  ...evaluationCommon,
  body('skills.*.evidence').optional().isString().isLength({ max: 2000 }),
  body('skills').isArray({ min: 1, max: 50 }).withMessage('Cần nhập từ 1 đến 50 kỹ năng'),
  body('skills.*.name').isString().trim().isLength({ min: 1, max: 100 }).withMessage('Tên kỹ năng không hợp lệ'),
  body('skills.*.selfLevel').isInt({ min: 1, max: 4 }).withMessage('Mức tự đánh giá phải từ 1 đến 4'),
  body('skills.*.yearsOfExperience').optional().isFloat({ min: 0, max: 60 }).withMessage('Số năm kinh nghiệm không hợp lệ'),
  body('skills').custom((skills) => {
    if (!Array.isArray(skills)) return true;
    const names = skills.map((skill) => String(skill?.name || '').trim().toLowerCase());
    if (new Set(names).size !== names.length) throw new Error('Tên kỹ năng không được trùng');
    return true;
  }),
];

router.use(protect);

router.get('/stats/summary', getResourceSummary);
router.post('/recalculate-workload', authorize('admin'), recalculateWorkload);

// Tự quản lý lịch nghỉ cá nhân (Self-service leave management)
router.get('/me/leaves', getMyLeaves);
router.post('/me/leaves', addMyLeave);
router.delete('/me/leaves/:leaveId', deleteMyLeave);

// Báo cáo Năng suất & Sơ đồ Cột trực quan (Xanh/Vàng/Đỏ) theo Nhân sự & Phòng ban
router.get('/productivity/summary', authorize('admin', 'project_manager'), getProductivitySummary);

// Đánh giá năng lực 2 chiều (Two-Way Skill Assessment)
router.get('/me/evaluation', getMyEvaluation);
router.put('/my-evaluation', selfEvaluationValidation, validate, selfEvaluate);
router.get('/evaluations/pending', authorize('admin', 'project_manager'), query('page').optional().isInt({ min: 1 }), validate, getPendingEvaluations);
router.get('/:id/evaluation', authorize('admin', 'project_manager'), resourceIdValidation, validate, getManagerEvaluation);
router.put('/:id/manager-evaluation', authorize('admin', 'project_manager'), resourceIdValidation, managerEvaluationValidation, validate, managerEvaluate);

router.get('/', listValidation, validate, getResources);
router.get('/:id', resourceIdValidation, validate, getResourceById);
router.post('/', authorize('admin', 'project_manager'), createValidation, validate, createResource);
router.put('/:id', authorize('admin', 'project_manager'), resourceIdValidation, updateValidation, validate, updateResource);
router.put('/:id/skills', authorize('admin', 'project_manager'), resourceIdValidation, skillsValidation, validate, updateSkills);
router.delete('/:id', authorize('admin'), resourceIdValidation, validate, deleteResource);

module.exports = router;
