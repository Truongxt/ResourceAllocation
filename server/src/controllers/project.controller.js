const mongoose = require('mongoose');
const Project = require('../models/Project');
const { toSearchRegex } = require('../utils/escapeRegex');
const Task = require('../models/Task');
const TaskGroup = require('../models/TaskGroup');
const RecurringTask = require('../models/RecurringTask');
const User = require('../models/User');
const CompanySetting = require('../models/CompanySetting');
const { logActivity } = require('../services/activityLog.service');
const { syncResourceWorkload } = require('../services/workload.service');
const { stripProtected, usersError, departmentError } = require('../services/companyRefs.service');
const { archiveBlocker, cloneProject, ARCHIVED_MESSAGE } = require('../services/projectLifecycle.service');
const { removeAttachments } = require('../services/attachment.service');
const { normalizeFieldDefinitions } = require('../services/customFields.service');
const { canManageProject, MANAGE_DENIED } = require('../services/projectAccess');
const { recalculateProjectProgress } = require('./task/shared');

/** Quản lý, thành viên và phòng ban gửi lên phải cùng công ty với dự án. */
const projectRefsError = async ({ manager, members, department }, company) => {
  const users = [];
  if (manager) users.push(manager);
  if (Array.isArray(members)) users.push(...members.map((m) => m.user));
  return (await usersError(users, company)) || (await departmentError(department, company));
};

const buildProjectQuery = async (query, user) => {
  const filter = {};
  const userCompany = (user && user.companyName) || 'Công ty Công nghệ RAO';
  if (userCompany === 'Công ty Công nghệ RAO') {
    filter.companyName = { $in: [userCompany, null, undefined] };
  } else {
    filter.companyName = userCompany;
  }

  if (user && user.role !== 'admin' && !user.isOwner) {
    // Find all projects where user has tasks assigned or created
    const userTasks = await Task.find({
      $or: [{ assignee: user._id }, { createdBy: user._id }],
    }).select('project');
    const projectIdsFromTasks = userTasks.map((t) => t.project).filter(Boolean);

    filter.$or = [
      { manager: user._id },
      { 'members.user': user._id },
      { createdBy: user._id },
      { _id: { $in: projectIdsFromTasks } },
      ...(user.isGuest ? [] : [{ projectType: 'internal' }]),
    ];
  }

  if (query.status) filter.status = query.status;
  if (query.priority) filter.priority = query.priority;
  if (query.manager) filter.manager = query.manager;
  if (query.department) {
    if (query.department === 'unassigned') {
      filter.department = { $in: [null, undefined] };
    } else {
      filter.department = query.department;
    }
  }

  if (query.search) {
    const searchRegex = toSearchRegex(query.search);
    const searchFilter = [{ name: searchRegex }, { code: searchRegex }, { description: searchRegex }];
    if (filter.$or) {
      filter.$and = [
        { $or: filter.$or },
        { $or: searchFilter },
      ];
      delete filter.$or;
    } else {
      filter.$or = searchFilter;
    }
  }

  if (query.startDate || query.endDate) {
    filter.startDate = {};
    if (query.startDate) filter.startDate.$gte = new Date(query.startDate);
    if (query.endDate) filter.startDate.$lte = new Date(query.endDate);
  }

  // Vòng đời: mặc định chỉ dự án đang chạy. `archived=true` là kho lưu trữ,
  // `templates=true` là danh sách mẫu. `$ne: true` để bản ghi cũ thiếu trường vẫn hiện.
  if (query.templates === 'true') {
    filter.isTemplate = true;
  } else {
    filter.isTemplate = { $ne: true };
    filter.isArchived = query.archived === 'true' ? true : { $ne: true };
  }

  return filter;
};

const getProjects = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
    const skip = (page - 1) * limit;
    const sort = req.query.sort || '-createdAt';
    const filter = await buildProjectQuery(req.query, req.user);

    const [projects, total] = await Promise.all([
      Project.find(filter)
        .populate('manager', 'name email role avatar department')
        .populate('members.user', 'name email role avatar department')
        .populate('department', 'name code color')
        .sort(sort)
        .skip(skip)
        .limit(limit),
      Project.countDocuments(filter),
    ]);

    const projectIds = projects.map((project) => project._id);
    const taskStats = await Task.aggregate([
      { $match: { project: { $in: projectIds }, parentTask: { $in: [null, undefined] } } },
      {
        $group: {
          _id: '$project',
          totalTasks: { $sum: 1 },
          completedTasks: {
            $sum: {
              $cond: [{ $eq: ['$status', 'done'] }, 1, 0],
            },
          },
          // Đúng tập trạng thái tối ưu hóa đọc (`loadOptimizationData`): client dựa vào
          // con số này để chọn sẵn dự án chạy được, thay vì để người dùng nhận 400.
          openTasks: {
            $sum: {
              $cond: [{ $in: ['$status', ['todo', 'in_progress', 'review']] }, 1, 0],
            },
          },
        },
      },
    ]);

    const statsMap = taskStats.reduce((acc, stat) => {
      acc[stat._id.toString()] = {
        totalTasks: stat.totalTasks,
        completedTasks: stat.completedTasks,
        openTasks: stat.openTasks,
      };
      return acc;
    }, {});

    const data = projects.map((project) => {
      const json = project.toObject({ virtuals: true });
      json.taskStats = statsMap[project._id.toString()] || {
        totalTasks: 0,
        completedTasks: 0,
        openTasks: 0,
      };
      return json;
    });

    res.json({
      success: true,
      count: data.length,
      total,
      pagination: {
        page,
        limit,
        pages: Math.ceil(total / limit) || 1,
      },
      data: { projects: data },
    });
  } catch (error) {
    next(error);
  }
};

const getProjectById = async (req, res, next) => {
  try {
    await recalculateProjectProgress(req.params.id);

    const project = await Project.findById(req.params.id)
      .populate('manager', 'name email role avatar department jobTitle')
      .populate('members.user', 'name email role avatar department jobTitle')
      .populate('department', 'name code color')
      .populate({
        path: 'tasks',
        match: { parentTask: { $in: [null, undefined] } },
        select: 'title description status priority startDate endDate progress estimatedHours actualHours assignee createdBy followers reviewers dependencies customValues deadlineHistory deadlineReason taskGroup project parentTask',
        populate: [
          { path: 'assignee', select: 'name email position department avatar' },
          { path: 'createdBy', select: 'name email avatar' },
          { path: 'taskGroup', select: 'name color' },
        ],
      });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy dự án',
      });
    }

    const userCompany = (req.user && req.user.companyName) || 'Công ty Công nghệ RAO';
    if (project.companyName && project.companyName !== userCompany && req.user.role !== 'superadmin') {
      return res.status(403).json({
        success: false,
        message: 'Không có quyền truy cập dự án của công ty khác',
      });
    }

    // Khách mời chỉ xem dự án mình có dính vào, đúng như danh sách (`buildProjectQuery`):
    // trước đây chỉ danh sách bị lọc, còn mở thẳng theo id thì vẫn ra đủ chi tiết và việc.
    if (req.user?.isGuest && req.user.role !== 'admin' && !req.user.isOwner) {
      const uid = String(req.user._id);
      const linked = String(project.manager?._id || project.manager || '') === uid
        || String(project.createdBy || '') === uid
        || (project.members || []).some((m) => String(m.user?._id || m.user) === uid)
        || Boolean(await Task.exists({ project: project._id, $or: [{ assignee: req.user._id }, { createdBy: req.user._id }] }));
      if (!linked) {
        return res.status(403).json({ success: false, message: 'Không có quyền truy cập dự án này' });
      }
    }

    // Thực thi quyền allowMembersViewAllTasks khi thành viên thường xem chi tiết dự án
    if (
      req.user &&
      !canManageProject(req.user, project) &&
      String(project.createdBy) !== String(req.user._id) &&
      project.permissions?.allowMembersViewAllTasks === false &&
      Array.isArray(project.tasks)
    ) {
      const uid = String(req.user._id);
      project.tasks = project.tasks.filter((t) => {
        const assigneeId = String(t.assignee?._id || t.assignee || '');
        const creatorId = String(t.createdBy?._id || t.createdBy || '');
        const followerIds = (t.followers || []).map((f) => String(f?._id || f));
        return assigneeId === uid || creatorId === uid || followerIds.includes(uid);
      });
    }

    // Tính toán chỉ số Kế hoạch vs Thực tế (Bài 86: Wework - Báo cáo tiến độ dự án)
    let progressMetrics = null;
    if (project.kind === 'project' && project.startDate && project.endDate) {
      const now = new Date();
      const start = new Date(project.startDate);
      const end = new Date(project.endDate);
      const totalDuration = end.getTime() - start.getTime();

      let plannedProgress = 0;
      if (totalDuration > 0) {
        if (now <= start) {
          plannedProgress = 0;
        } else if (now >= end) {
          plannedProgress = 100;
        } else {
          const elapsed = now.getTime() - start.getTime();
          plannedProgress = Math.min(100, Math.max(0, Math.round((elapsed / totalDuration) * 100)));
        }
      }

      const actualProgress = project.progress || 0;
      const variance = actualProgress - plannedProgress; // > 0: vượt, < 0: chậm
      const spi = plannedProgress > 0
        ? Math.round((actualProgress / plannedProgress) * 100) / 100
        : (actualProgress > 0 ? 1.0 : 0);

      let scheduleStatus = 'on_schedule';
      if (variance < -5) {
        scheduleStatus = 'delayed'; // Chậm tiến độ
      } else if (variance > 5) {
        scheduleStatus = 'ahead'; // Vượt tiến độ
      }

      let estimatedFinishDate = null;
      if (actualProgress > 0 && actualProgress < 100 && totalDuration > 0) {
        const elapsedMs = Math.max(now.getTime() - start.getTime(), 1);
        const requiredTotalMs = (elapsedMs / actualProgress) * 100;
        estimatedFinishDate = new Date(start.getTime() + requiredTotalMs);
      } else if (actualProgress === 100) {
        estimatedFinishDate = now;
      }

      const oneDay = 24 * 60 * 60 * 1000;
      const daysDiff = Math.round(variance * (totalDuration / (100 * oneDay)));

      progressMetrics = {
        plannedProgress,
        actualProgress,
        variance,
        spi,
        scheduleStatus,
        daysDiff,
        estimatedFinishDate,
      };
    }

    res.json({
      success: true,
      data: { project, progressMetrics },
    });
  } catch (error) {
    next(error);
  }
};

const createProject = async (req, res, next) => {
  try {
    const userCompany = (req.user && req.user.companyName) || 'Công ty Công nghệ RAO';
    const isOwner = Boolean(req.user?.isOwner);
    const isAdmin = req.user?.role === 'admin';
    const isPM = req.user?.role === 'project_manager';
    const isWeworkAdmin = req.user?.appAdmins?.includes('work');

    // App Admin `work` tạo được dù vai trò là thành viên — như tạo phòng ban. Trước đây nhánh
    // "là thành viên thì xem cấu hình" ghi đè cả App Admin, trái với chính thông báo lỗi bên dưới.
    // Người tạo thành người quản lý dự án, nên quản lý được dự án mình tạo (services/projectAccess.js).
    let canCreate = isOwner || isAdmin || isWeworkAdmin || isPM;

    // Còn lại: theo cấu hình Base Wework của công ty
    if (!canCreate) {
      const settings = await CompanySetting.findOne({ companyName: userCompany });
      canCreate = settings?.createProjectPermission === 'all_members';
    }

    if (!canCreate) {
      return res.status(403).json({
        success: false,
        message: 'Theo cài đặt hệ thống của công ty, chỉ Quản trị viên (Admin & App Admin) mới có quyền tạo dự án mới.',
      });
    }

    // Định nghĩa trường tùy chỉnh chỉ ghi qua PUT /:id/custom-fields, nơi có kiểm.
    delete req.body.customFields;
    const managerId = req.body.manager || req.user._id;

    // Chuẩn hóa danh sách thành viên thực hiện dự án (nếu được truyền)
    let formattedMembers = [];
    if (Array.isArray(req.body.members) && req.body.members.length > 0) {
      formattedMembers = req.body.members
        .map((m) => {
          if (typeof m === 'string' || (m && m._id)) {
            return { user: m._id || m, role: 'developer', allocation: 100 };
          }
          return m;
        })
        .filter((m) => m && m.user);

      // Đảm bảo PM có mặt trong danh sách thành viên dự án
      if (managerId && !formattedMembers.some((m) => m.user.toString() === managerId.toString())) {
        formattedMembers.unshift({ user: managerId, role: 'lead', allocation: 100 });
      }
    }

    const refError = await projectRefsError(
      { manager: req.body.manager, members: formattedMembers, department: req.body.department },
      userCompany
    );
    if (refError) {
      return res.status(400).json({ success: false, message: refError });
    }

    const projectData = {
      ...req.body,
      department: req.body.department || null,
      companyName: userCompany,
      createdBy: req.user._id,
      manager: managerId,
      members: formattedMembers,
      projectType: req.body.projectType || 'internal',
      color: req.body.color || '#6366f1',
      template: req.body.template || null,
    };
    // Phòng ban vận hành không có hạn: ngày kết thúc gửi kèm (form cũ, import) bị bỏ.
    if (projectData.kind === 'team') {
      delete projectData.endDate;
    } else if (
      projectData.startDate &&
      projectData.endDate &&
      new Date(projectData.endDate) < new Date(projectData.startDate)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Ngày kết thúc dự án không được nhỏ hơn ngày bắt đầu',
      });
    }

    const project = await Project.create(projectData);

    // Nếu chọn Mẫu dự án (Template), tự động khởi tạo các TaskGroup mẫu chuẩn Base Wework
    if (req.body.template) {
      let templateGroups = [];
      if (req.body.template === 'agile_scrum') {
        templateGroups = [
          { name: 'Backlog / Yêu cầu', color: '#64748b', order: 0 },
          { name: 'Sprint To Do / Cần làm', color: '#3b82f6', order: 1 },
          { name: 'In Progress / Đang thực hiện', color: '#f59e0b', order: 2 },
          { name: 'Testing & QA / Kiểm thử', color: '#8b5cf6', order: 3 },
          { name: 'Done / Hoàn thành', color: '#10b981', order: 4 },
        ];
      } else if (req.body.template === 'marketing') {
        templateGroups = [
          { name: 'Chiến lược & Lên ý tưởng', color: '#ec4899', order: 0 },
          { name: 'Sản xuất nội dung & Copywriting', color: '#8b5cf6', order: 1 },
          { name: 'Thiết kế hình ảnh & Video', color: '#3b82f6', order: 2 },
          { name: 'Chạy chiến dịch & Quảng cáo', color: '#f59e0b', order: 3 },
          { name: 'Đo lường & Báo cáo ROI', color: '#10b981', order: 4 },
        ];
      } else if (req.body.template === 'standard') {
        templateGroups = [
          { name: 'Giai đoạn 1: Chuẩn bị & Lập kế hoạch', color: '#3b82f6', order: 0 },
          { name: 'Giai đoạn 2: Triển khai thực hiện', color: '#f59e0b', order: 1 },
          { name: 'Giai đoạn 3: Nghiệm thu & Bàn giao', color: '#10b981', order: 2 },
        ];
      }

      if (templateGroups.length > 0) {
        await TaskGroup.insertMany(
          templateGroups.map((g) => ({
            ...g,
            project: project._id,
            companyName: userCompany,
            createdBy: req.user._id,
          }))
        );
      }
    }

    const populatedProject = await Project.findById(project._id)
      .populate('manager', 'name email role avatar department')
      .populate('members.user', 'name email role avatar department')
      .populate('department', 'name code color');

    logActivity({
      req,
      action: 'CREATE_PROJECT',
      entityType: 'project',
      entityId: project._id,
      entityTitle: project.name,
      description: `Tạo mới dự án "${project.name}" (Mã: ${project.code || 'N/A'}, Loại: ${project.projectType || 'internal'})`,
      details: { status: project.status, priority: project.priority, budget: project.budget },
    });

    res.status(201).json({
      success: true,
      data: { project: populatedProject },
      message: 'Tạo dự án thành công',
    });
  } catch (error) {
    next(error);
  }
};

const updateProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy dự án',
      });
    }

    const userCompany = (req.user && req.user.companyName) || 'Công ty Công nghệ RAO';
    if (project.companyName && project.companyName !== userCompany && req.user.role !== 'superadmin') {
      return res.status(403).json({
        success: false,
        message: 'Không có quyền thao tác trên dự án của công ty khác',
      });
    }
    if (!ensureManagesProject(req, res, project)) return;

    // `companyName` gửi lên trước đây chuyển được cả dự án sang công ty khác
    const updateData = stripProtected({ ...req.body });
    // Định nghĩa trường tùy chỉnh chỉ ghi qua PUT /:id/custom-fields, nơi có kiểm.
    delete updateData.customFields;

    if (Array.isArray(req.body.members)) {
      const formattedMembers = req.body.members
        .map((m) => {
          if (typeof m === 'string' || (m && m._id)) {
            return { user: m._id || m, role: 'developer', allocation: 100 };
          }
          return m;
        })
        .filter((m) => m && m.user);

      const targetManager = req.body.manager || project.manager;
      if (targetManager && !formattedMembers.some((m) => (m.user?._id || m.user).toString() === targetManager.toString())) {
        formattedMembers.unshift({ user: targetManager, role: 'lead', allocation: 100 });
      }
      updateData.members = formattedMembers;
    } else {
      delete updateData.members;
    }

    if (updateData.department === '' || updateData.department === 'unassigned') {
      updateData.department = null;
    }
    if (req.body.manager) {
      updateData.manager = req.body.manager;
    }
    if (req.body.projectType) {
      updateData.projectType = req.body.projectType;
    }
    if (req.body.color) {
      updateData.color = req.body.color;
    }
    if (req.body.template !== undefined) {
      updateData.template = req.body.template;
    }

    // Ngày bắt buộc hay không phụ thuộc loại SAU khi sửa, mà validator của schema
    // không đọc được bản ghi cũ ở ngữ cảnh update — nên kiểm ở đây.
    const nextKind = updateData.kind || project.kind || 'project';
    if (nextKind === 'team') {
      // Gỡ hẳn chứ không gán null: client gọi `dayjs(null)` sẽ ra Invalid Date.
      delete updateData.endDate;
      updateData.$unset = { endDate: 1 };
    } else {
      const effectiveStart = updateData.startDate || project.startDate;
      const effectiveEnd = updateData.endDate || project.endDate;
      if (!effectiveStart || !effectiveEnd) {
        return res.status(400).json({
          success: false,
          message: 'Dự án có thời hạn cần ngày bắt đầu và ngày kết thúc',
        });
      }
      if (new Date(effectiveEnd) < new Date(effectiveStart)) {
        return res.status(400).json({
          success: false,
          message: 'Ngày kết thúc dự án không được nhỏ hơn ngày bắt đầu',
        });
      }
    }

    const refError = await projectRefsError(
      { manager: updateData.manager, members: updateData.members, department: updateData.department },
      userCompany
    );
    if (refError) {
      return res.status(400).json({ success: false, message: refError });
    }

    const updatedProject = await Project.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    })
      .populate('manager', 'name email role avatar department')
      .populate('members.user', 'name email role avatar department')
      .populate('department', 'name code color');

    logActivity({
      req,
      action: 'UPDATE_PROJECT',
      entityType: 'project',
      entityId: updatedProject._id,
      entityTitle: updatedProject.name,
      description: `Cập nhật thông tin dự án "${updatedProject.name}"`,
      details: { status: updatedProject.status, priority: updatedProject.priority },
    });

    res.json({
      success: true,
      data: { project: updatedProject },
      message: 'Cập nhật dự án thành công',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Base Wework: Chỉnh sửa nhanh (Quick Edit) dự án / phòng ban
 * Cho phép cập nhật nhanh Tên, Phân nhóm Department, Trạng thái, Quản lý dự án
 */
const quickEditProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy dự án' });
    }

    const userCompany = (req.user && req.user.companyName) || 'Công ty Công nghệ RAO';
    if (project.companyName && project.companyName !== userCompany && req.user.role !== 'superadmin') {
      return res.status(403).json({ success: false, message: 'Không có quyền thao tác trên dự án của công ty khác' });
    }

    const isOwner = req.user.isOwner;
    const isAdmin = req.user.role === 'admin';
    const isManager = project.manager && project.manager.toString() === req.user._id.toString();
    if (!isAdmin && !isOwner && !isManager) {
      return res.status(403).json({ success: false, message: 'Chỉ Quản trị viên hoặc Quản lý dự án mới có quyền chỉnh sửa nhanh' });
    }

    const { name, department, status, priority, manager } = req.body;
    const refError = await projectRefsError(
      { manager, department: department === 'unassigned' ? null : department },
      userCompany
    );
    if (refError) {
      return res.status(400).json({ success: false, message: refError });
    }
    if (name !== undefined) project.name = name;
    if (department !== undefined) {
      project.department = (department === '' || department === 'unassigned' || department === null) ? null : department;
    }
    if (status !== undefined) project.status = status;
    if (priority !== undefined) project.priority = priority;
    if (manager !== undefined && (isAdmin || isOwner)) {
      project.manager = manager;
      if (
        manager &&
        !(project.members || []).some((m) => (m.user?._id || m.user)?.toString() === manager.toString())
      ) {
        project.members.unshift({ user: manager, role: 'lead', allocation: 100 });
      }
    }

    await project.save();

    const populated = await Project.findById(project._id)
      .populate('manager', 'name email role avatar department')
      .populate('members.user', 'name email role avatar department')
      .populate('department', 'name code color');

    logActivity({
      req,
      action: 'UPDATE_PROJECT',
      entityType: 'project',
      entityId: project._id,
      entityTitle: project.name,
      description: `Chỉnh sửa nhanh dự án "${project.name}" (Base Wework)`,
    });

    res.json({
      success: true,
      data: { project: populated },
      message: 'Cập nhật nhanh dự án thành công',
    });
  } catch (error) {
    next(error);
  }
};

const deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy dự án',
      });
    }

    const userCompany = (req.user && req.user.companyName) || 'Công ty Công nghệ RAO';
    if (project.companyName && project.companyName !== userCompany && req.user.role !== 'superadmin') {
      return res.status(403).json({
        success: false,
        message: 'Không có quyền thao tác trên dự án của công ty khác',
      });
    }
    if (!ensureManagesProject(req, res, project)) return;

    const taskCount = await Task.countDocuments({ project: req.params.id });
    if (taskCount > 0 && req.query.force !== 'true') {
      return res.status(400).json({
        success: false,
        message: 'Dự án đang có công việc. Thêm ?force=true để xóa cả công việc liên quan.',
      });
    }

    let affectedAssignees = [];
    if (req.query.force === 'true') {
      // Tệp đính kèm trước, khi còn biết việc nào thuộc dự án — xóa việc rồi thì tệp thành mồ côi.
      const projectTasks = await Task.find({ project: req.params.id }).select('_id assignee');
      const taskIds = projectTasks.map((t) => t._id);
      affectedAssignees = [...new Set(projectTasks.map((t) => t.assignee).filter(Boolean).map(String))];
      await removeAttachments({ task: { $in: taskIds } });
      await Task.deleteMany({ project: req.params.id });
    }

    // Dọn luôn các nhóm công việc và cấu hình lặp lại của dự án bị xóa
    await Promise.all([
      TaskGroup.deleteMany({ project: req.params.id }),
      RecurringTask.deleteMany({ project: req.params.id }),
      project.deleteOne(),
    ]);

    if (affectedAssignees.length > 0) {
      await syncResourceWorkload(affectedAssignees);
    }

    logActivity({
      req,
      action: 'DELETE_PROJECT',
      entityType: 'project',
      entityId: req.params.id,
      entityTitle: project.name,
      description: `Xóa dự án "${project.name}" (kèm ${taskCount} tasks liên quan)`,
    });

    res.json({
      success: true,
      data: { id: req.params.id },
      message: 'Xóa dự án thành công',
    });
  } catch (error) {
    next(error);
  }
};

const addProjectMember = async (req, res, next) => {
  try {
    const { user, role = 'developer', allocation = 100 } = req.body;

    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy dự án',
      });
    }

    const userCompany = (req.user && req.user.companyName) || 'Công ty Công nghệ RAO';
    if (project.companyName && project.companyName !== userCompany && req.user.role !== 'superadmin') {
      return res.status(403).json({
        success: false,
        message: 'Không có quyền thao tác trên dự án của công ty khác',
      });
    }
    if (!ensureManagesProject(req, res, project)) return;

    const userToAdd = mongoose.isValidObjectId(user) ? await User.findById(user) : null;
    if (!userToAdd) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng cần thêm vào dự án' });
    }
    if (userToAdd.companyName && userToAdd.companyName !== userCompany && req.user.role !== 'superadmin') {
      return res.status(403).json({
        success: false,
        message: 'Không thể thêm nhân sự từ công ty khác vào dự án',
      });
    }

    const existingMember = project.members.find((member) => member.user.toString() === user);
    if (existingMember) {
      return res.status(400).json({
        success: false,
        message: 'Thành viên đã tồn tại trong dự án',
      });
    }

    project.members.push({ user, role, allocation });
    await project.save();
    await logActivity({
      req,
      action: 'ADD_PROJECT_MEMBER',
      entityType: 'project',
      entityId: project._id,
      entityTitle: project.name,
      description: `Thêm ${userToAdd.name} vào dự án: ${project.name}`,
      details: { userId: String(userToAdd._id), role, allocation },
    });

    const updatedProject = await Project.findById(req.params.id)
      .populate('manager', 'name email role avatar department')
      .populate('members.user', 'name email role avatar department');

    res.status(201).json({
      success: true,
      data: { project: updatedProject },
      message: 'Thêm thành viên thành công',
    });
  } catch (error) {
    next(error);
  }
};

const updateProjectMember = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy dự án',
      });
    }

    const userCompany = (req.user && req.user.companyName) || 'Công ty Công nghệ RAO';
    if (project.companyName && project.companyName !== userCompany && req.user.role !== 'superadmin') {
      return res.status(403).json({
        success: false,
        message: 'Không có quyền thao tác trên dự án của công ty khác',
      });
    }
    if (!ensureManagesProject(req, res, project)) return;

    const member = project.members.find((item) => item.user.toString() === req.params.userId);
    if (!member) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy thành viên trong dự án',
      });
    }

    if (req.body.role) member.role = req.body.role;
    if (req.body.allocation !== undefined) member.allocation = req.body.allocation;

    await project.save();
    await logActivity({
      req,
      action: 'UPDATE_PROJECT_MEMBER',
      entityType: 'project',
      entityId: project._id,
      entityTitle: project.name,
      description: `Cập nhật vai trò, tỷ lệ tham gia của một thành viên trong dự án: ${project.name}`,
      details: { userId: req.params.userId, role: member.role, allocation: member.allocation },
    });

    const updatedProject = await Project.findById(req.params.id)
      .populate('manager', 'name email role avatar department')
      .populate('members.user', 'name email role avatar department');

    res.json({
      success: true,
      data: { project: updatedProject },
      message: 'Cập nhật thành viên thành công',
    });
  } catch (error) {
    next(error);
  }
};

const removeProjectMember = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy dự án',
      });
    }

    const userCompany = (req.user && req.user.companyName) || 'Công ty Công nghệ RAO';
    if (project.companyName && project.companyName !== userCompany && req.user.role !== 'superadmin') {
      return res.status(403).json({
        success: false,
        message: 'Không có quyền thao tác trên dự án của công ty khác',
      });
    }
    if (!ensureManagesProject(req, res, project)) return;

    if (project.manager && project.manager.toString() === req.params.userId) {
      return res.status(400).json({
        success: false,
        message: 'Không thể xóa Quản lý dự án (PM) khỏi danh sách thành viên. Hãy chuyển quyền Quản lý dự án cho người khác trước.',
      });
    }

    const memberCount = project.members.length;
    project.members = project.members.filter((member) => member.user.toString() !== req.params.userId);
    await project.save();
    if (project.members.length < memberCount) {
      const removedUser = await User.findById(req.params.userId).select('name');
      await logActivity({
        req,
        action: 'REMOVE_PROJECT_MEMBER',
        entityType: 'project',
        entityId: project._id,
        entityTitle: project.name,
        description: `Đưa ${removedUser?.name || 'một thành viên'} ra khỏi dự án: ${project.name}`,
        details: { userId: req.params.userId },
      });
    }

    const updatedProject = await Project.findById(req.params.id)
      .populate('manager', 'name email role avatar department')
      .populate('members.user', 'name email role avatar department');

    res.json({
      success: true,
      data: { project: updatedProject },
      message: 'Xóa thành viên khỏi dự án thành công',
    });
  } catch (error) {
    next(error);
  }
};

const getProjectSummary = async (req, res, next) => {
  try {
    const match = {};
    const userCompany = (req.user && req.user.companyName) || 'Công ty Công nghệ RAO';
    if (userCompany === 'Công ty Công nghệ RAO') {
      match.companyName = { $in: [userCompany, null, undefined] };
    } else {
      match.companyName = userCompany;
    }

    if (req.user && req.user.role !== 'admin') {
      const userTasks = await Task.find({
        $or: [{ assignee: req.user._id }, { createdBy: req.user._id }],
      }).select('project');
      const projectIdsFromTasks = userTasks.map((t) => t.project).filter(Boolean);

      match.$or = [
        { manager: req.user._id },
        { 'members.user': req.user._id },
        { createdBy: req.user._id },
        { _id: { $in: projectIdsFromTasks } },
      ];
    }

    // Cùng luật với danh sách mặc định: chỉ đếm dự án đang chạy.
    match.isTemplate = { $ne: true };
    match.isArchived = { $ne: true };

    const [statusStats, priorityStats, totals] = await Promise.all([
      Project.aggregate([
        { $match: match },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Project.aggregate([
        { $match: match },
        { $group: { _id: '$priority', count: { $sum: 1 } } },
      ]),
      Project.aggregate([
        { $match: match },
        {
          $group: {
            _id: null,
            totalProjects: { $sum: 1 },
            averageProgress: { $avg: '$progress' },
            totalBudget: { $sum: '$budget' },
          },
        },
      ]),
    ]);

    res.json({
      success: true,
      data: {
        totals: totals[0] || { totalProjects: 0, averageProgress: 0, totalBudget: 0 },
        byStatus: statusStats,
        byPriority: priorityStats,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Cập nhật cấu hình phân quyền thao tác trong dự án (Base Wework)
 * @route   PATCH /api/projects/:id/permissions
 * @access  Private (Owner hoặc PM quản lý dự án)
 */
const updateProjectPermissions = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy dự án' });
    }

    // Kiểm công ty TRƯỚC khi xét vai trò: `isOwner` chỉ đọc `role === 'admin'`,
    // mà admin của công ty nào cũng là admin — thiếu bước này thì admin công ty
    // khác đổi được phân quyền dự án của mình.
    const userCompany = (req.user && req.user.companyName) || 'Công ty Công nghệ RAO';
    if (project.companyName && project.companyName !== userCompany && req.user.role !== 'superadmin') {
      return res.status(403).json({
        success: false,
        message: 'Không có quyền thao tác trên dự án của công ty khác',
      });
    }

    const isOwner = req.user.role === 'admin' || Boolean(req.user.isOwner);
    const isManager = project.manager && project.manager.toString() === req.user._id.toString();

    if (!isOwner && !isManager) {
      return res.status(403).json({
        success: false,
        message: 'Chỉ Quản trị viên hệ thống hoặc Quản lý dự án mới có quyền cấu hình phân quyền.',
      });
    }

    project.permissions = {
      ...(project.permissions?.toObject ? project.permissions.toObject() : project.permissions),
      ...(req.body.permissions || req.body),
    };

    // Cấu hình đánh dấu Thất bại dùng chung endpoint này: cùng một người quyết,
    // cùng một màn hình cài đặt dự án, không cần thêm một route gần như trùng lặp.
    if (req.body.failureConfig) {
      project.failureConfig = {
        ...(project.failureConfig?.toObject ? project.failureConfig.toObject() : project.failureConfig),
        ...req.body.failureConfig,
      };
      project.markModified('failureConfig');
    }

    if (req.body.reviewConfig) {
      const reviewerError = await usersError(req.body.reviewConfig.reviewers || [], userCompany);
      if (reviewerError) {
        return res.status(400).json({ success: false, message: reviewerError });
      }
      project.reviewConfig = {
        ...(project.reviewConfig?.toObject ? project.reviewConfig.toObject() : project.reviewConfig),
        ...req.body.reviewConfig,
      };
      project.markModified('reviewConfig');
    }

    project.markModified('permissions');
    await project.save();
    await logActivity({
      req,
      action: 'UPDATE_PROJECT_PERMISSIONS',
      entityType: 'project',
      entityId: project._id,
      entityTitle: project.name,
      description: `Cập nhật cấu hình phân quyền của dự án: ${project.name}`,
      details: req.body,
    });

    res.json({
      success: true,
      data: {
        permissions: project.permissions,
        failureConfig: project.failureConfig,
        reviewConfig: project.reviewConfig,
      },
      message: 'Cập nhật cấu hình phân quyền dự án thành công',
    });
  } catch (error) {
    next(error);
  }
};

/** Dự án của công ty người gọi, hoặc gửi luôn response lỗi và trả `null`. */
const loadOwnProject = async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) {
    res.status(404).json({ success: false, message: 'Không tìm thấy dự án' });
    return null;
  }
  const userCompany = (req.user && req.user.companyName) || 'Công ty Công nghệ RAO';
  if (project.companyName && project.companyName !== userCompany) {
    res.status(403).json({ success: false, message: 'Không có quyền thao tác trên dự án của công ty khác' });
    return null;
  }
  return project;
};

/**
 * Admin/Owner, hoặc PM là người quản lý dự án (`canManageProject`); không thì gửi luôn 403 và
 * trả `false`. Dùng cho sửa, xóa, thành viên, lưu trữ / mở lại. Nhân bản thì không cần — chỉ
 * đọc dự án nguồn, nên mọi PM dùng được mẫu người khác tạo.
 */
const ensureManagesProject = (req, res, project) => {
  if (canManageProject(req.user, project)) return true;
  res.status(403).json({ success: false, message: MANAGE_DENIED });
  return false;
};

/**
 * @desc    Lưu trữ dự án — ẩn khỏi danh sách mặc định, chỉ đọc
 * @route   POST /api/projects/:id/archive
 * @access  Admin, PM của dự án
 */
const archiveProject = async (req, res, next) => {
  try {
    const project = await loadOwnProject(req, res);
    if (!project || !ensureManagesProject(req, res, project)) return;
    if (project.isTemplate) {
      return res.status(400).json({ success: false, message: 'Dự án mẫu không lưu trữ được — xóa mẫu nếu không cần nữa' });
    }
    if (!project.isArchived) {
      const blocker = await archiveBlocker(project._id);
      if (blocker) return res.status(409).json({ success: false, message: blocker });
      project.isArchived = true;
      project.archivedAt = new Date();
      project.archivedBy = req.user._id;
      await project.save();
      logActivity({
        req, action: 'ARCHIVE_PROJECT', entityType: 'project', entityId: project._id, entityTitle: project.name,
        description: `Lưu trữ dự án "${project.name}"`,
      });
    }
    res.json({ success: true, data: { project }, message: 'Đã lưu trữ dự án' });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Mở lại dự án đã lưu trữ
 * @route   POST /api/projects/:id/unarchive
 * @access  Admin, PM của dự án
 */
const unarchiveProject = async (req, res, next) => {
  try {
    const project = await loadOwnProject(req, res);
    if (!project || !ensureManagesProject(req, res, project)) return;
    if (project.isArchived) {
      project.isArchived = false;
      project.archivedAt = null;
      project.archivedBy = null;
      await project.save();
      logActivity({
        req, action: 'UNARCHIVE_PROJECT', entityType: 'project', entityId: project._id, entityTitle: project.name,
        description: `Mở lại dự án "${project.name}"`,
      });
    }
    res.json({ success: true, data: { project }, message: 'Đã mở lại dự án' });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Nhân bản dự án. Dùng cho cả ba việc: nhân bản, "Lưu thành mẫu"
 *          (`asTemplate: true`) và "Tạo từ mẫu" (gọi trên một mẫu).
 * @route   POST /api/projects/:id/duplicate   body: { name, code?, startDate?, asTemplate? }
 * @access  Admin, PM
 */
const duplicateProject = async (req, res, next) => {
  try {
    const source = await loadOwnProject(req, res);
    if (!source) return;

    const name = String(req.body.name || '').trim();
    if (!name) return res.status(400).json({ success: false, message: 'Tên dự án mới là bắt buộc' });
    const { startDate, code } = req.body;
    if (startDate && Number.isNaN(new Date(startDate).getTime())) {
      return res.status(400).json({ success: false, message: 'Ngày bắt đầu không hợp lệ' });
    }
    const normalizedCode = code ? String(code).trim().toUpperCase() : undefined;
    if (normalizedCode) {
      const targetCompany = source.companyName || (req.user && req.user.companyName) || 'Công ty Công nghệ RAO';
      const existingCode = await Project.findOne({ code: normalizedCode, companyName: targetCompany }).select('_id');
      if (existingCode) {
        return res.status(400).json({ success: false, message: 'Mã dự án đã tồn tại trong công ty' });
      }
    }

    const { project, groupCount, taskCount } = await cloneProject(source, {
      name, code: normalizedCode, startDate, asTemplate: req.body.asTemplate === true, user: req.user,
    });
    const populated = await Project.findById(project._id)
      .populate('manager', 'name email avatar')
      .populate('members.user', 'name email avatar');

    logActivity({
      req, action: 'DUPLICATE_PROJECT', entityType: 'project', entityId: project._id, entityTitle: project.name,
      description: `${project.isTemplate ? 'Lưu thành mẫu' : source.isTemplate ? 'Tạo từ mẫu' : 'Nhân bản'} "${source.name}" → "${project.name}" (${taskCount} công việc)`,
    });

    res.status(201).json({
      success: true,
      data: { project: populated, groupCount, taskCount },
      message: `Đã tạo "${project.name}" với ${taskCount} công việc`,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Khai trường dữ liệu tùy chỉnh cho công việc của dự án (thay cả danh sách)
 * @route   PUT /api/projects/:id/custom-fields
 * @access  Private (admin/Owner hoặc quản lý dự án — như phân quyền thao tác)
 *
 * Xóa trường thì xóa giá trị của nó trên mọi việc của dự án; bỏ một lựa chọn thì xóa các giá
 * trị đang là lựa chọn đó. Không để lại giá trị mồ côi mà form không còn hiện ra được.
 */
const updateCustomFields = async (req, res, next) => {
  try {
    const project = await loadOwnProject(req, res);
    if (!project) return;

    const isAdmin = req.user.role === 'admin' || Boolean(req.user.isOwner);
    const isManager = project.manager && project.manager.toString() === req.user._id.toString();
    if (!isAdmin && !isManager) {
      return res.status(403).json({
        success: false,
        message: 'Chỉ Quản trị viên hoặc Quản lý dự án mới khai được trường tùy chỉnh',
      });
    }

    const result = normalizeFieldDefinitions(req.body.fields, project.customFields || []);
    if (result.error) return res.status(400).json({ success: false, message: result.error });

    project.customFields = result.fields;
    await project.save();

    // `key` ở đây đều đã qua `normalizeFieldDefinitions` (do server sinh hoặc có sẵn trong dự án).
    if (result.removedKeys.length) {
      await Task.updateMany(
        { project: project._id },
        { $unset: Object.fromEntries(result.removedKeys.map((key) => [`customValues.${key}`, ''])) }
      );
    }
    for (const [key, options] of Object.entries(result.removedOptions)) {
      await Task.updateMany(
        { project: project._id, [`customValues.${key}`]: { $in: options } },
        { $unset: { [`customValues.${key}`]: '' } }
      );
    }

    logActivity({
      req,
      action: 'UPDATE_PROJECT',
      entityType: 'project',
      entityId: project._id,
      entityTitle: project.name,
      description: `Cập nhật trường tùy chỉnh của dự án "${project.name}" (${result.fields.length} trường)`,
    });

    res.json({ success: true, data: { project }, message: 'Đã lưu trường tùy chỉnh' });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Chuyển loại Dự án <-> Phòng ban (Base Wework - Bài 63)
 * @route   PATCH /api/projects/:id/convert-kind
 * @access  Private (Admin / Project Manager)
 */
const convertProjectKind = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy dự án' });
    }

    if (!ensureManagesProject(req, res, project)) return;

    const { targetKind, startDate, endDate } = req.body;
    if (!['project', 'team'].includes(targetKind)) {
      return res.status(400).json({ success: false, message: 'Loại đích không hợp lệ (phải là project hoặc team)' });
    }

    if (project.kind === targetKind) {
      return res.status(400).json({
        success: false,
        message: `Dự án này hiện đã là ${targetKind === 'team' ? 'Phòng ban' : 'Dự án'}`,
      });
    }

    const updateData = { kind: targetKind };

    if (targetKind === 'team') {
      // Chuyển Dự án => Phòng ban:
      // Gỡ bỏ ngày kết thúc, reset progress tổng
      updateData.$unset = { endDate: 1 };
      updateData.progress = 0;
    } else {
      // Chuyển Phòng ban => Dự án:
      // Bắt buộc cần startDate và endDate
      const newStart = startDate || project.startDate || new Date();
      const newEnd = endDate;
      if (!newEnd) {
        return res.status(400).json({
          success: false,
          message: 'Khi chuyển thành Dự án có thời hạn, ngày kết thúc (deadline) là bắt buộc',
        });
      }
      if (new Date(newStart) > new Date(newEnd)) {
        return res.status(400).json({
          success: false,
          message: 'Ngày kết thúc phải sau ngày bắt đầu',
        });
      }
      updateData.startDate = newStart;
      updateData.endDate = newEnd;
    }

    const updated = await Project.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: false,
    })
      .populate('manager', 'name email role avatar department')
      .populate('members.user', 'name email role avatar department')
      .populate('department', 'name code color');

    // Nếu chuyển sang dự án có hạn, tính lại tiến độ
    if (targetKind === 'project') {
      const rootTasks = await Task.find({
        project: project._id,
        parentTask: { $in: [null, undefined] },
        status: { $ne: 'failed' },
      }).select('progress status');
      if (rootTasks.length > 0) {
        const total = rootTasks.reduce((sum, t) => sum + (t.status === 'done' ? 100 : (t.progress || 0)), 0);
        const progress = Math.round(total / rootTasks.length);
        updated.progress = progress;
        await Project.findByIdAndUpdate(project._id, { progress });
      }
    }

    logActivity({
      req,
      action: 'CONVERT_PROJECT_KIND',
      entityType: 'project',
      entityId: project._id,
      entityTitle: project.name,
      description: `${req.user.name} đã chuyển loại "${project.name}" từ ${project.kind === 'team' ? 'Phòng ban' : 'Dự án'} sang ${targetKind === 'team' ? 'Phòng ban vận hành' : 'Dự án có thời hạn'}`,
      details: { fromKind: project.kind, toKind: targetKind },
    });

    res.json({
      success: true,
      data: { project: updated },
      message: `Đã chuyển loại thành ${targetKind === 'team' ? 'Phòng ban' : 'Dự án'} thành công`,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Xem trước các dự án/phòng ban của nhân sự để bàn giao vai trò (Bài 75)
 * @route   GET /api/projects/reassign-preview
 * @access  Admin, Project Manager
 */
const previewProjectReassign = async (req, res, next) => {
  try {
    const { fromUserId } = req.query;
    if (!fromUserId || !mongoose.Types.ObjectId.isValid(fromUserId)) {
      return res.status(400).json({ success: false, message: 'Thiếu hoặc sai ID nhân sự' });
    }

    const userCompany = (req.user && req.user.companyName) || 'Công ty Công nghệ RAO';
    const companyFilter = {
      companyName: userCompany === 'Công ty Công nghệ RAO' ? { $in: [userCompany, null, undefined] } : userCompany,
    };

    // Tìm các dự án mà fromUserId là Quản lý
    const managedProjects = await Project.find({
      ...companyFilter,
      manager: fromUserId,
    }).select('_id name code kind status progress startDate endDate');

    // Tìm các dự án mà fromUserId là Thành viên (không phải manager)
    const memberProjects = await Project.find({
      ...companyFilter,
      manager: { $ne: fromUserId },
      'members.user': fromUserId,
    }).select('_id name code kind status progress startDate endDate members');

    res.json({
      success: true,
      data: {
        managedProjects,
        memberProjects,
        total: managedProjects.length + memberProjects.length,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Bàn giao vai trò hàng loạt trong Dự án / Phòng ban (Bài 75)
 * @route   POST /api/projects/bulk-reassign
 * @access  Admin, Project Manager
 */
const bulkReassignProjects = async (req, res, next) => {
  try {
    const { fromUserId, toUserId, projectIds, actionType, reason } = req.body;

    if (!fromUserId || !mongoose.Types.ObjectId.isValid(fromUserId)) {
      return res.status(400).json({ success: false, message: 'Thiếu hoặc sai người bàn giao' });
    }
    if (!Array.isArray(projectIds) || !projectIds.length) {
      return res.status(400).json({ success: false, message: 'Vui lòng chọn ít nhất một dự án' });
    }
    if (!actionType || !['replace_manager', 'demote_to_member', 'remove_member', 'replace_member'].includes(actionType)) {
      return res.status(400).json({ success: false, message: 'Loại tác vụ không hợp lệ' });
    }
    if (['replace_manager', 'replace_member', 'demote_to_member'].includes(actionType)) {
      if (!toUserId || !mongoose.Types.ObjectId.isValid(toUserId)) {
        return res.status(400).json({ success: false, message: 'Vui lòng chọn nhân sự thay thế' });
      }
      if (String(fromUserId) === String(toUserId)) {
        return res.status(400).json({ success: false, message: 'Người bàn giao và người nhận phải khác nhau' });
      }
    }

    const userCompany = (req.user && req.user.companyName) || 'Công ty Công nghệ RAO';
    if (toUserId) {
      const recipientError = await usersError(toUserId, userCompany);
      if (recipientError) {
        return res.status(400).json({ success: false, message: recipientError });
      }
      const recipient = await User.findById(toUserId).select('isActive');
      if (recipient && recipient.isActive === false) {
        return res.status(400).json({
          success: false,
          message: 'Không thể bàn giao vai trò dự án cho tài khoản đã bị vô hiệu hóa',
        });
      }
    }

    const isAdmin = req.user.role === 'admin' || Boolean(req.user.isOwner);
    const query = {
      _id: { $in: projectIds },
      companyName: userCompany === 'Công ty Công nghệ RAO' ? { $in: [userCompany, null, undefined] } : userCompany,
      ...(isAdmin ? {} : { manager: req.user._id }),
    };

    const projects = await Project.find(query);
    if (!projects.length) {
      return res.status(400).json({ success: false, message: 'Không tìm thấy dự án phù hợp để thao tác' });
    }
    // Từ chối cả loạt chứ không âm thầm bỏ qua, để người dùng biết dự án nào đang chỉ đọc.
    const archived = projects.filter((p) => p.isArchived);
    if (archived.length) {
      return res.status(409).json({ success: false, message: `${ARCHIVED_MESSAGE} (${archived.map((p) => p.name).join(', ')})` });
    }

    let affectedCount = 0;

    for (const project of projects) {
      let changed = false;

      if (actionType === 'replace_manager') {
        if (String(project.manager) === String(fromUserId)) {
          project.manager = toUserId;
          // Đảm bảo PM mới cũng có trong members
          if (!project.members.some((m) => String(m.user) === String(toUserId))) {
            project.members.push({ user: toUserId, role: 'lead', allocation: 100 });
          }
          changed = true;
        }
      } else if (actionType === 'demote_to_member') {
        if (String(project.manager) === String(fromUserId)) {
          project.manager = toUserId;
          // Hạ người cũ xuống member
          if (!project.members.some((m) => String(m.user) === String(fromUserId))) {
            project.members.push({ user: fromUserId, role: 'developer', allocation: 50 });
          }
          // Đảm bảo PM mới có trong members
          if (!project.members.some((m) => String(m.user) === String(toUserId))) {
            project.members.push({ user: toUserId, role: 'lead', allocation: 100 });
          }
          changed = true;
        }
      } else if (actionType === 'remove_member') {
        const prevLen = project.members.length;
        project.members = project.members.filter((m) => String(m.user) !== String(fromUserId));
        if (project.members.length !== prevLen) changed = true;

        if (String(project.manager) === String(fromUserId)) {
          if (toUserId) {
            project.manager = toUserId;
            if (!project.members.some((m) => String(m.user) === String(toUserId))) {
              project.members.push({ user: toUserId, role: 'lead', allocation: 100 });
            }
            changed = true;
          }
        }
      } else if (actionType === 'replace_member') {
        let memberReplaced = false;
        project.members = project.members.map((m) => {
          if (String(m.user) === String(fromUserId)) {
            memberReplaced = true;
            return { user: toUserId, role: m.role || 'developer', allocation: m.allocation || 100, joinedAt: m.joinedAt };
          }
          return m;
        });
        if (memberReplaced) changed = true;
        if (String(project.manager) === String(fromUserId)) {
          project.manager = toUserId;
          changed = true;
        }
      }

      if (changed) {
        await project.save();
        affectedCount++;
      }
    }

    logActivity({
      req,
      action: 'BULK_PROJECT_REASSIGN',
      entityType: 'project',
      entityId: projects[0]._id,
      entityTitle: `${affectedCount} dự án/phòng ban`,
      description: `${req.user.name} đã thực hiện tác vụ hàng loạt trên ${affectedCount} dự án/phòng ban (${actionType})`,
      details: {
        fromUserId: String(fromUserId),
        toUserId: toUserId ? String(toUserId) : null,
        projectIds: projects.map((p) => String(p._id)),
        actionType,
        reason: reason || '',
      },
    });

    res.json({
      success: true,
      data: { affectedCount },
      message: `Đã cập nhật vai trò trên ${affectedCount} dự án/phòng ban`,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  updateCustomFields,
  convertProjectKind,
  duplicateProject,
  archiveProject,
  unarchiveProject,
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
  addProjectMember,
  updateProjectMember,
  removeProjectMember,
  getProjectSummary,
  updateProjectPermissions,
  quickEditProject,
  previewProjectReassign,
  bulkReassignProjects,
};