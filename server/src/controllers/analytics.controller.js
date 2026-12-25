const Project = require('../models/Project');
const Task = require('../models/Task');
const Resource = require('../models/Resource');
const User = require('../models/User');
const WorkloadSnapshot = require('../models/WorkloadSnapshot');
const OptimizationResult = require('../models/OptimizationResult');
const mongoose = require('mongoose');
const { buildWorkloadTrend, weeklyLoadOf } = require('../analytics/workloadTrend');
const { getUserAnalyticsScope } = require('../services/analyticsScope.service');
const { summarizePerformance } = require('../analytics/performanceSummary');
const { DEFAULT_COMPANY, companyOf } = require('../services/companyRefs.service');

/**
 * @desc    Dashboard overview — tổng hợp real data
 * @route   GET /api/analytics/dashboard
 * @access  Private
 */
const getDashboardOverview = async (req, res, next) => {
  try {
    const {
      projectMatch,
      taskMatch,
      resourceMatch,
      recentOptimizationFilter,
    } = await getUserAnalyticsScope(req.user);

    const [
      projectStats,
      taskStats,
      resourceStats,
      recentOptimizations,
      recentTasks,
      portfolioProjects,
      portfolioTasks,
    ] = await Promise.all([
      // Projects
      Project.aggregate([
        { $match: projectMatch },
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            active: { $sum: { $cond: [{ $eq: ['$status', 'in_progress'] }, 1, 0] } },
            completed: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
            planning: { $sum: { $cond: [{ $eq: ['$status', 'planning'] }, 1, 0] } },
            avgProgress: { $avg: '$progress' },
            totalBudget: { $sum: '$budget' },
          },
        },
      ]),

      // Tasks
      Task.aggregate([
        { $match: taskMatch },
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            todo: { $sum: { $cond: [{ $eq: ['$status', 'todo'] }, 1, 0] } },
            inProgress: { $sum: { $cond: [{ $eq: ['$status', 'in_progress'] }, 1, 0] } },
            review: { $sum: { $cond: [{ $eq: ['$status', 'review'] }, 1, 0] } },
            done: { $sum: { $cond: [{ $eq: ['$status', 'done'] }, 1, 0] } },
            blocked: { $sum: { $cond: [{ $eq: ['$status', 'blocked'] }, 1, 0] } },
            failed: { $sum: { $cond: [{ $eq: ['$status', 'failed'] }, 1, 0] } },
            // Đúng/trễ hạn đo bằng lúc người làm bấm hoàn thành (`completedAt`), KHÔNG
            // bằng lúc người đánh giá duyệt: người thực hiện không chịu trách nhiệm cho
            // việc phiếu nằm chờ trên bàn người khác.
            completedOnTime: { $sum: { $cond: [{ $and: [
              { $eq: ['$status', 'done'] },
              { $ne: [{ $ifNull: ['$completedAt', null] }, null] },
              { $ne: [{ $ifNull: ['$endDate', null] }, null] },
              { $lte: ['$completedAt', '$endDate'] },
            ] }, 1, 0] } },
            completedLate: { $sum: { $cond: [{ $and: [
              { $eq: ['$status', 'done'] },
              { $ne: [{ $ifNull: ['$completedAt', null] }, null] },
              { $ne: [{ $ifNull: ['$endDate', null] }, null] },
              { $gt: ['$completedAt', '$endDate'] },
            ] }, 1, 0] } },
            // Việc hoàn thành trước khi có luồng đánh giá thì không có mốc nào để so.
            // Đếm riêng chứ không nhét vào "đúng hạn" cho đẹp số.
            completedWithoutTimestamp: { $sum: { $cond: [{ $and: [
              { $eq: ['$status', 'done'] },
              { $eq: [{ $ifNull: ['$completedAt', null] }, null] },
            ] }, 1, 0] } },
            overdue: { $sum: { $cond: [{ $and: [
              { $not: [{ $in: ['$status', ['done', 'failed']] }] },
              { $ne: [{ $ifNull: ['$endDate', null] }, null] },
              { $lt: ['$endDate', new Date()] },
            ] }, 1, 0] } },
            unassigned: { $sum: { $cond: [{ $and: [
              { $not: [{ $in: ['$status', ['done', 'failed']] }] },
              { $eq: [{ $ifNull: ['$assignee', null] }, null] },
            ] }, 1, 0] } },
            totalEstimatedHours: { $sum: '$estimatedHours' },
            totalActualHours: { $sum: '$actualHours' },
          },
        },
      ]),

      // Resources
      Resource.aggregate([
        { $match: resourceMatch },
        {
          $group: {
            _id: null,
            total: { $sum: 1 },
            available: { $sum: { $cond: [{ $eq: ['$availability', 'available'] }, 1, 0] } },
            partial: { $sum: { $cond: [{ $eq: ['$availability', 'partially_available'] }, 1, 0] } },
            unavailable: { $sum: { $cond: [{ $eq: ['$availability', 'unavailable'] }, 1, 0] } },
            totalCapacity: { $sum: { $multiply: ['$maxCapacity', '$fte'] } },
            totalWorkload: { $sum: '$currentWorkload' },
            avgFte: { $avg: '$fte' },
            overloaded: { $sum: { $cond: [
              { $gt: ['$currentWorkload', { $multiply: ['$maxCapacity', '$fte'] }] }, 1, 0,
            ] } },
          },
        },
      ]),

      // Recent optimizations (scoped)
      OptimizationResult.find(recentOptimizationFilter)
        .sort('-createdAt')
        .limit(5)
        .select('algorithm fitness executionTime taskCount resourceCount createdAt isApplied'),

      // Recent tasks activity
      Task.find(taskMatch)
        .sort('-updatedAt')
        .limit(8)
        .populate('project', 'name code')
        .populate('assignee', 'name')
        .select('title status priority updatedAt project assignee'),

      // Tổng quan toàn bộ dự án trong phạm vi quyền, không chỉ dự án gần nhất.
      Project.find(projectMatch)
        .select('name code status progress endDate')
        .lean(),
      Task.aggregate([
        { $match: { ...taskMatch, parentTask: { $in: [null, undefined] } } },
        { $group: {
          _id: '$project',
          total: { $sum: 1 },
          done: { $sum: { $cond: [{ $eq: ['$status', 'done'] }, 1, 0] } },
          inProgress: { $sum: { $cond: [{ $eq: ['$status', 'in_progress'] }, 1, 0] } },
          review: { $sum: { $cond: [{ $eq: ['$status', 'review'] }, 1, 0] } },
          blocked: { $sum: { $cond: [{ $eq: ['$status', 'blocked'] }, 1, 0] } },
          overdue: { $sum: { $cond: [{ $and: [
            { $not: [{ $in: ['$status', ['done', 'failed']] }] },
            { $ne: [{ $ifNull: ['$endDate', null] }, null] },
            { $lt: ['$endDate', new Date()] },
          ] }, 1, 0] } },
          unassigned: { $sum: { $cond: [{ $and: [
            { $not: [{ $in: ['$status', ['done', 'failed']] }] },
            { $eq: [{ $ifNull: ['$assignee', null] }, null] },
          ] }, 1, 0] } },
        } },
      ]),
    ]);

    const portfolioTaskMap = new Map(portfolioTasks.map((row) => [String(row._id), row]));
    const projectProgress = portfolioProjects.map((project) => {
      const counts = portfolioTaskMap.get(String(project._id)) || {};
      const total = counts.total || 0;
      return {
        _id: project._id,
        name: project.name,
        code: project.code,
        status: project.status,
        endDate: project.endDate,
        reportedProgress: project.progress || 0,
        taskProgress: total ? Math.round(((counts.done || 0) / total) * 100) : null,
        total,
        done: counts.done || 0,
        inProgress: counts.inProgress || 0,
        review: counts.review || 0,
        blocked: counts.blocked || 0,
        overdue: counts.overdue || 0,
        unassigned: counts.unassigned || 0,
      };
    }).sort((a, b) =>
      (b.overdue + b.blocked + b.unassigned) - (a.overdue + a.blocked + a.unassigned)
      || (a.taskProgress ?? -1) - (b.taskProgress ?? -1)
    );

    const ps = projectStats[0] || { total: 0, active: 0, completed: 0, planning: 0, avgProgress: 0, totalBudget: 0 };
    // SLA đánh giá nằm ở cấu hình dự án nên phải ghép bảng; gộp vào aggregate chung
    // ở trên sẽ bắt mọi công việc đi qua $lookup chỉ để phục vụ một con số.
    const reviewSla = await Task.aggregate([
      { $match: { ...taskMatch, status: 'review' } },
      {
        $lookup: {
          from: 'projects',
          localField: 'project',
          foreignField: '_id',
          as: 'projectDoc',
        },
      },
      { $unwind: { path: '$projectDoc', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          overdueReview: {
            $and: [
              { $ne: [{ $ifNull: ['$reviewRequestedAt', null] }, null] },
              {
                $lt: [
                  {
                    $add: [
                      '$reviewRequestedAt',
                      { $multiply: [{ $ifNull: ['$projectDoc.reviewConfig.slaHours', 24] }, 3600000] },
                    ],
                  },
                  new Date(),
                ],
              },
            ],
          },
        },
      },
      {
        $group: {
          _id: null,
          pendingReview: { $sum: 1 },
          overdueReview: { $sum: { $cond: ['$overdueReview', 1, 0] } },
        },
      },
    ]);
    const sla = reviewSla[0] || { pendingReview: 0, overdueReview: 0 };

    const ts = taskStats[0] || { total: 0, todo: 0, inProgress: 0, review: 0, done: 0, blocked: 0, failed: 0, completedOnTime: 0, completedLate: 0, completedWithoutTimestamp: 0, overdue: 0, unassigned: 0, totalEstimatedHours: 0, totalActualHours: 0 };
    const rs = resourceStats[0] || { total: 0, available: 0, partial: 0, unavailable: 0, totalCapacity: 0, totalWorkload: 0, avgFte: 0, overloaded: 0 };

    const avgUtilization = rs.totalCapacity > 0 ? Math.round((rs.totalWorkload / rs.totalCapacity) * 100) : 0;
    const overloaded = rs.overloaded;

    res.json({
      success: true,
      data: {
        projects: { ...ps, _id: undefined },
        tasks: {
          ...ts,
          _id: undefined,
          pendingReview: sla.pendingReview,
          overdueReview: sla.overdueReview,
        },
        resources: { ...rs, _id: undefined, avgUtilization, overloaded },
        recentOptimizations,
        recentTasks,
        projectProgress,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Resource utilization breakdown (per resource)
 * @route   GET /api/analytics/utilization
 * @access  Private
 */
const getUtilizationBreakdown = async (req, res, next) => {
  try {
    const { resourceMatch, taskMatch } = await getUserAnalyticsScope(req.user);

    const resources = await Resource.find(resourceMatch)
      .populate('user', 'name email avatar')
      .select('user position department skills maxCapacity fte currentWorkload unscheduledWorkload availability');

    // Get task assignments per resource within user scope
    const matchFilters = [{ status: { $in: ['todo', 'in_progress', 'review'] } }];
    if (Object.keys(taskMatch).length > 0) {
      matchFilters.push(taskMatch);
    }

    // Lấy task thô thay vì $group cộng sẵn: tải phải quy về TUẦN mới so được với
    // `maxCapacity` (giờ/tuần), mà việc quy đổi đó cần ngày bắt đầu/kết thúc của
    // từng task. Dùng chung `weeklyLoadOf` với `workload.service.js` để hai trang
    // không còn là hai bản cài đặt độc lập của cùng một khái niệm.
    const scopedTasks = await Task.find({ $and: matchFilters })
      .select('assignee estimatedHours startDate endDate');

    const tasksByUser = new Map();
    scopedTasks.forEach((task) => {
      if (!task.assignee) return;
      const key = task.assignee.toString();
      if (!tasksByUser.has(key)) tasksByUser.set(key, []);
      tasksByUser.get(key).push(task);
    });

    const assignments = Array.from(tasksByUser.entries()).map(([userId, tasks]) => {
      const { peakWeekHours, unscheduledHours } = weeklyLoadOf(tasks);
      return {
        _id: userId,
        taskCount: tasks.length,
        totalHours: peakWeekHours,
        unscheduledHours,
      };
    });

    // Tỷ lệ thất bại tính trên TOÀN BỘ việc từng giao, không chỉ việc đang mở: chỉ
    // đếm trong tập đang mở thì người vừa có việc thất bại sẽ có tỷ lệ 0% ngay hôm sau.
    const outcomes = await Task.aggregate([
      { $match: Object.keys(taskMatch).length > 0 ? taskMatch : {} },
      {
        $group: {
          _id: '$assignee',
          totalAssigned: { $sum: 1 },
          failedCount: { $sum: { $cond: [{ $eq: ['$status', 'failed'] }, 1, 0] } },
        },
      },
    ]);

    const outcomeMap = {};
    outcomes.forEach((o) => {
      if (o._id) outcomeMap[o._id.toString()] = o;
    });

    const assignMap = {};
    assignments.forEach((a) => {
      if (a._id) assignMap[a._id.toString()] = a;
    });

    const breakdown = resources.map((r) => {
      const capacity = (r.maxCapacity ?? 40) * (r.fte ?? 1);
      const userId = r.user?._id?.toString();
      const assign = userId ? assignMap[userId] : null;
      const outcome = userId ? outcomeMap[userId] : null;
      const workload = assign ? assign.totalHours : (r.currentWorkload || 0);
      const utilization = capacity > 0 ? Math.round((workload / capacity) * 100) : 0;

      return {
        _id: r._id,
        name: r.user?.name || r.position,
        department: r.department,
        position: r.position,
        capacity,
        workload: Math.round(workload * 10) / 10,
        // Giờ của việc đã giao nhưng chưa có ngày: không rơi vào tuần nào nên
        // không nằm trong `workload`. Vẫn phải trả ra, nếu không thì phần việc
        // này biến mất khỏi báo cáo và tải trông nhẹ hơn thực tế.
        unscheduledWorkload: assign
          ? Math.round((assign.unscheduledHours || 0) * 10) / 10
          : (r.unscheduledWorkload || 0),
        utilization,
        taskCount: assign ? assign.taskCount : 0,
        availability: r.availability,
        isOverloaded: utilization > 100,
        burnoutRisk: utilization > 120 ? 'high' : utilization > 90 ? 'medium' : 'low',
        skillCount: (r.skills || []).length,
        failedCount: outcome ? outcome.failedCount : 0,
        failedRate:
          outcome && outcome.totalAssigned > 0
            ? Math.round((outcome.failedCount / outcome.totalAssigned) * 100)
            : 0,
        statusCode: utilization > 100 ? 'red' : (utilization < 50 || utilization > 85) ? 'yellow' : 'green',
        statusColor: utilization > 100 ? '#ef4444' : (utilization < 50 || utilization > 85) ? '#f59e0b' : '#10b981',
        needsRebalance: utilization > 100,
      };
    });

    // Department aggregation
    const byDepartment = {};
    for (const r of breakdown) {
      const dept = r.department || 'Khác';
      if (!byDepartment[dept]) {
        byDepartment[dept] = { name: dept, totalCapacity: 0, totalWorkload: 0, count: 0 };
      }
      byDepartment[dept].totalCapacity += r.capacity;
      byDepartment[dept].totalWorkload += r.workload;
      byDepartment[dept].count++;
    }

    const departments = Object.values(byDepartment).map((d) => {
      const util = d.totalCapacity > 0 ? Math.round((d.totalWorkload / d.totalCapacity) * 100) : 0;
      return {
        ...d,
        utilization: util,
        statusCode: util > 100 ? 'red' : (util < 50 || util > 85) ? 'yellow' : 'green',
        statusColor: util > 100 ? '#ef4444' : (util < 50 || util > 85) ? '#f59e0b' : '#10b981',
        needsRebalance: util > 100,
      };
    });

    res.json({
      success: true,
      data: {
        resources: breakdown.sort((a, b) => b.utilization - a.utilization),
        departments,
        summary: {
          totalResources: breakdown.length,
          overloaded: breakdown.filter((r) => r.isOverloaded).length,
          highBurnout: breakdown.filter((r) => r.burnoutRisk === 'high').length,
          totalFailedTasks: breakdown.reduce((s, r) => s + r.failedCount, 0),
          avgUtilization: breakdown.length > 0
            ? Math.round(breakdown.reduce((s, r) => s + r.utilization, 0) / breakdown.length)
            : 0,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Task distribution analytics (status, priority, by project)
 * @route   GET /api/analytics/tasks
 * @access  Private
 */
const getTaskAnalytics = async (req, res, next) => {
  try {
    const { taskMatch } = await getUserAnalyticsScope(req.user);
    const matchStage = Object.keys(taskMatch).length > 0 ? [{ $match: taskMatch }] : [];

    const [byStatus, byPriority, byProject, hoursSummary] = await Promise.all([
      Task.aggregate([
        ...matchStage,
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Task.aggregate([
        ...matchStage,
        { $group: { _id: '$priority', count: { $sum: 1 } } },
      ]),
      Task.aggregate([
        ...matchStage,
        {
          $group: {
            _id: '$project',
            count: { $sum: 1 },
            done: { $sum: { $cond: [{ $eq: ['$status', 'done'] }, 1, 0] } },
            totalHours: { $sum: '$estimatedHours' },
          },
        },
        {
          $lookup: {
            from: 'projects',
            localField: '_id',
            foreignField: '_id',
            as: 'project',
          },
        },
        { $unwind: { path: '$project', preserveNullAndEmptyArrays: true } },
        {
          $project: {
            projectName: { $ifNull: ['$project.name', 'Không xác định'] },
            projectCode: '$project.code',
            count: 1,
            done: 1,
            totalHours: 1,
            completion: {
              $cond: [{ $gt: ['$count', 0] }, { $multiply: [{ $divide: ['$done', '$count'] }, 100] }, 0],
            },
          },
        },
      ]),
      Task.aggregate([
        ...matchStage,
        {
          $group: {
            _id: null,
            totalEstimated: { $sum: '$estimatedHours' },
            totalActual: { $sum: '$actualHours' },
          },
        },
      ]),
    ]);

    const hours = hoursSummary[0] || { totalEstimated: 0, totalActual: 0 };

    res.json({
      success: true,
      data: {
        byStatus,
        byPriority,
        byProject: byProject.sort((a, b) => b.count - a.count),
        hours: {
          estimated: hours.totalEstimated,
          actual: hours.totalActual,
          efficiency: hours.totalEstimated > 0
            ? Math.round((hours.totalActual / hours.totalEstimated) * 100)
            : 0,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Xu hướng khối lượng công việc theo thời gian
 * @route   GET /api/analytics/workload-trend
 * @access  Private
 *
 * Query: `from`, `to` (ISO date), `granularity` = day|week, `projectId`.
 * Bỏ trống from/to thì tự lấy trọn khoảng thời gian các công việc đang chiếm.
 */
const getWorkloadTrend = async (req, res, next) => {
  try {
    const { from, to, granularity, projectId } = req.query;

    if (projectId && !mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({ success: false, message: 'ID dự án không hợp lệ' });
    }
    const parseDate = (value) => {
      if (!value) return null;
      const date = new Date(value);
      return Number.isNaN(date.getTime()) ? undefined : date;
    };
    const fromDate = parseDate(from);
    const toDate = parseDate(to);
    if (fromDate === undefined || toDate === undefined || (fromDate && toDate && fromDate > toDate)) {
      return res.status(400).json({ success: false, message: 'Khoảng thời gian không hợp lệ' });
    }

    const { taskMatch, resourceMatch } = await getUserAnalyticsScope(req.user);

    // Phạm vi của người gọi luôn áp dụng; `projectId` chỉ thu hẹp thêm. Trước đây có
    // `projectId` là bỏ hẳn phạm vi, nên đọc được giờ công của dự án công ty khác.
    const taskFilter = {
      ...taskMatch,
      status: { $in: ['todo', 'in_progress', 'review'] },
    };
    if (projectId) {
      taskFilter.project = projectId;
    }

    const [tasks, resources] = await Promise.all([
      Task.find(taskFilter).select('title estimatedHours startDate endDate assignee status').lean(),
      Resource.find(resourceMatch)
        .populate('user', 'name')
        .select('user position maxCapacity fte unavailablePeriods')
        .lean(),
    ]);

    const flatResources = resources.map((r) => ({
      _id: r._id,
      userId: r.user?._id,
      userName: r.user?.name || r.position,
      position: r.position,
      maxCapacity: r.maxCapacity,
      fte: r.fte,
      unavailablePeriods: r.unavailablePeriods || [],
    }));

    const trend = buildWorkloadTrend(tasks, flatResources, {
      from: fromDate,
      to: toDate,
      granularity,
    });

    res.json({ success: true, data: { trend } });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Optimization comparison (before vs after)
 * @route   GET /api/analytics/optimization-comparison/:id
 * @access  Private
 */
/** Độ lệch chuẩn của một mảng số — cùng công thức với metrics.workloadVariance của thuật toán */
const stdDev = (values) => {
  if (!values.length) return 0;
  const mean = values.reduce((s, v) => s + v, 0) / values.length;
  const variance = values.reduce((s, v) => s + (v - mean) ** 2, 0) / values.length;
  return Math.round(Math.sqrt(variance) * 100) / 100;
};

const getOptimizationComparison = async (req, res, next) => {
  try {
    const result = await OptimizationResult.findById(req.params.id);
    if (!result || result.status !== 'completed') {
      return res.status(404).json({ success: false, message: 'Kết quả không tìm thấy' });
    }

    // Cùng quy ước với `resultBelongsTo` bên optimization.controller: bản ghi cũ
    // thiếu `companyName` thuộc công ty mặc định.
    const userCompany = req.user?.companyName || 'Công ty Công nghệ RAO';
    if ((result.companyName || 'Công ty Công nghệ RAO') !== userCompany && req.user?.role !== 'superadmin') {
      return res.status(403).json({ success: false, message: 'Không có quyền xem kết quả tối ưu của công ty khác' });
    }

    const resources = await Resource.find({ isActive: true, companyName: userCompany })
      .populate('user', 'name')
      .select('user position maxCapacity fte currentWorkload');

    // Tải hiện tại tính theo TUẦN CAO ĐIỂM của các việc đang mở (cùng đơn vị giờ/tuần với
    // capacity và afterWorkload của thuật toán) thay vì cộng dồn tổng giờ tích lũy mọi thời điểm.
    const openTasks = await Task.find({
      status: { $in: ['todo', 'in_progress', 'review'] },
      parentTask: { $in: [null, undefined] },
      companyName: userCompany,
    }).select('assignee estimatedHours startDate endDate');
    const tasksByUser = new Map();
    openTasks.forEach((t) => {
      if (!t.assignee) return;
      const uid = t.assignee.toString();
      if (!tasksByUser.has(uid)) tasksByUser.set(uid, []);
      tasksByUser.get(uid).push(t);
    });
    const hoursByUser = {};
    for (const [uid, userTasks] of tasksByUser.entries()) {
      const { peakWeekHours, unscheduledHours } = weeklyLoadOf(userTasks);
      hoursByUser[uid] = Math.max(peakWeekHours, unscheduledHours);
    }

    // Ghép "sau tối ưu" theo resource ID, không ghép theo tên (tên có thể trùng)
    const afterByResource = {};
    (result.metrics?.resourceUtilization || []).forEach((r) => {
      if (r.resource) afterByResource[r.resource.toString()] = r;
    });

    const rows = resources.map((r) => {
      const capacity = (r.maxCapacity ?? 40) * (r.fte ?? 1);
      const userId = r.user?._id?.toString();
      const beforeWorkload = userId in hoursByUser ? hoursByUser[userId] : (r.currentWorkload || 0);
      const after = afterByResource[r._id.toString()];

      return {
        resourceId: r._id,
        resourceName: r.user?.name || r.position || 'N/A',
        position: r.position || '',
        capacity,
        beforeWorkload: Math.round(beforeWorkload * 10) / 10,
        beforeUtilization: capacity > 0 ? Math.round((beforeWorkload / capacity) * 100) : 0,
        afterWorkload: after ? after.workload : 0,
        afterUtilization: after ? after.utilization : 0,
      };
    });

    const beforeWorkloads = rows.map((r) => r.beforeWorkload);
    const metrics = {
      before: {
        stdDev: stdDev(beforeWorkloads),
        overloadedCount: rows.filter((r) => r.beforeWorkload > r.capacity).length,
        avgUtilization: rows.length
          ? Math.round(rows.reduce((s, r) => s + r.beforeUtilization, 0) / rows.length)
          : 0,
      },
      after: {
        // workloadVariance của thuật toán vốn đã là độ lệch chuẩn σ
        stdDev: result.metrics?.workloadVariance ?? 0,
        overloadedCount: result.metrics?.overallocatedResources ?? 0,
        avgUtilization: result.metrics?.averageUtilization ?? 0,
        avgSkillMatch: result.metrics?.averageSkillMatch ?? 0,
      },
    };

    res.json({
      success: true,
      data: {
        metrics,
        resources: rows,
        // Giữ lại hai mảng cũ để không phá vỡ client đang dùng shape trước đó
        current: rows.map((r) => ({
          name: r.resourceName,
          workload: r.beforeWorkload,
          capacity: r.capacity,
          utilization: r.beforeUtilization,
        })),
        optimized: rows.map((r) => ({
          name: r.resourceName,
          workload: r.afterWorkload,
          capacity: r.capacity,
          utilization: r.afterUtilization,
        })),
        improvement: {
          fitness: result.fitness,
          skillMatch: result.metrics?.averageSkillMatch || 0,
          workloadVariance: result.metrics?.workloadVariance || 0,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

const PERFORMANCE_SCOPES = ['me', 'subordinates', 'all'];

// `YYYY-MM-DD` hiểu theo ngày địa phương, và `to` lấy tới cuối ngày: `new Date('2026-10-31')`
// là nửa đêm UTC, sẽ đánh rơi việc có hạn chiều ngày 31.
const parseBound = (value, endOfDay) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  const date = m
    ? new Date(+m[1], +m[2] - 1, +m[3], ...(endOfDay ? [23, 59, 59, 999] : [0, 0, 0, 0]))
    : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

/**
 * @desc    Báo cáo kết quả theo người: đúng hạn, trễ, thất bại, quá hạn, chờ duyệt, gia hạn
 * @route   GET /api/analytics/performance?scope=me|subordinates|all&from&to
 * @access  Private — scope=all chỉ dành cho Owner/Admin
 *
 * Một việc thuộc kỳ báo cáo khi deadline (`endDate`) nằm trong [from, to]. Mặc định là
 * tháng hiện tại. Phép tính nằm ở `analytics/performanceSummary.js`.
 */
const getPerformanceReport = async (req, res, next) => {
  try {
    const scope = req.query.scope || 'me';
    if (!PERFORMANCE_SCOPES.includes(scope)) {
      return res.status(400).json({ success: false, message: 'Phạm vi không hợp lệ (me, subordinates, all)' });
    }
    // Đây là dữ liệu đánh giá nhân sự: xem cả công ty chỉ dành cho Owner/Admin. Không
    // lặng lẽ rơi về "me", để client biết mình đang không được xem.
    if (scope === 'all' && !req.user.isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Chỉ Owner hoặc Admin được xem báo cáo của toàn công ty' });
    }

    const now = new Date();
    const from = req.query.from ? parseBound(req.query.from, false) : new Date(now.getFullYear(), now.getMonth(), 1);
    const to = req.query.to ? parseBound(req.query.to, true) : new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    if (!from || !to || from > to) {
      return res.status(400).json({ success: false, message: 'Khoảng thời gian không hợp lệ' });
    }

    const company = companyOf(req.user);
    const companyName = company === DEFAULT_COMPANY ? { $in: [company, null] } : company;

    const peopleFilter = { companyName, isActive: true };
    if (scope === 'me') peopleFilter._id = req.user._id;
    else if (scope === 'subordinates') peopleFilter.manager = req.user._id;
    else peopleFilter.isGuest = { $ne: true };

    const people = await User.find(peopleFilter).select('name email avatar department').lean();
    const ids = people.map((p) => p._id);

    const [tasks, noDeadline] = await Promise.all([
      Task.find({ companyName, assignee: { $in: ids }, endDate: { $gte: from, $lte: to } })
        .select('assignee status endDate completedAt deadlineHistory')
        .lean(),
      // Việc không có deadline không xếp được vào kỳ nào. Đếm phần còn mở để người xem
      // biết báo cáo đang bỏ sót bao nhiêu, thay vì im lặng.
      Task.countDocuments({
        companyName,
        assignee: { $in: ids },
        endDate: null,
        status: { $in: ['todo', 'in_progress', 'blocked', 'review'] },
      }),
    ]);

    const report = summarizePerformance(tasks, people, now);

    res.json({
      success: true,
      data: { scope, from, to, ...report, excluded: { noDeadline } },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Lịch sử tải ĐÃ GHI NHẬN theo ngày (từ job `workload-snapshot`)
 * @route   GET /api/analytics/workload-history?from&to
 * @access  Private — cùng phạm vi nhân sự với các báo cáo analytics khác
 *
 * Khác `workload-trend`: endpoint đó suy tải từ lịch hiện tại, còn đây là con số đã được
 * chụp tại từng ngày. Ngày chưa có ảnh chụp (job chưa chạy) thì không có điểm — không nội
 * suy, để chỗ trống lộ ra là job đã không chạy. Mặc định 30 ngày gần nhất.
 */
const getWorkloadHistory = async (req, res, next) => {
  try {
    const now = new Date();
    const from = req.query.from ? parseBound(req.query.from, false) : new Date(now.getFullYear(), now.getMonth(), now.getDate() - 29);
    const to = req.query.to ? parseBound(req.query.to, true) : now;
    if (!from || !to || from > to) {
      return res.status(400).json({ success: false, message: 'Khoảng thời gian không hợp lệ' });
    }

    const { resourceMatch } = await getUserAnalyticsScope(req.user);
    const resources = await Resource.find(resourceMatch).populate('user', 'name').select('user position').lean();
    const snapshots = await WorkloadSnapshot.find({
      resource: { $in: resources.map((r) => r._id) },
      date: { $gte: from, $lte: to },
    }).sort('date').lean();

    const byResource = new Map(resources.map((r) => [String(r._id), { _id: r._id, name: r.user?.name || r.position, points: [] }]));
    const totals = new Map();
    snapshots.forEach((s) => {
      const point = { date: s.date, workload: s.workload, capacity: s.capacity, utilization: s.utilization, openTasks: s.openTasks };
      byResource.get(String(s.resource))?.points.push(point);
      const key = s.date.toISOString();
      const total = totals.get(key) || { date: s.date, workload: 0, capacity: 0 };
      total.workload = Math.round((total.workload + s.workload) * 10) / 10;
      total.capacity += s.capacity;
      totals.set(key, total);
    });

    res.json({
      success: true,
      data: {
        history: {
          from,
          to,
          resources: [...byResource.values()].filter((r) => r.points.length),
          totals: [...totals.values()],
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getWorkloadHistory,
  getDashboardOverview,
  getUtilizationBreakdown,
  getTaskAnalytics,
  getWorkloadTrend,
  getOptimizationComparison,
  getPerformanceReport,
};
