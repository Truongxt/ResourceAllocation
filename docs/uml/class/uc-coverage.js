// Bước 6 của hướng dẫn: đối chiếu use case → lớp/phương thức. Báo lỗi nếu use case nào chưa có phương thức đảm nhận.
const UC = {
 1:['Đăng ký công ty (tạo Chủ sở hữu)',['Company.register']],
 2:['Đăng nhập',['User.login','User.logout','Session.rotate','Session.revoke']],
 3:['Xác minh mã xác thực hai lớp',['User.verifyTwoFactor']],
 4:['Xác thực OTP email (đăng ký, đăng nhập)',['User.verifyEmailOtp']],
 5:['Đăng nhập bằng liên kết trong email',['User.loginWithMagicLink']],
 6:['Cập nhật tiến độ và báo cáo kết quả công việc được giao',['Member.updateMyTask','Task.updateProgress','ResultReport.submit','Task.changeStatus']],
 7:['Bình luận, đính kèm, checklist công việc',['Comment.post','Attachment.upload','ChecklistItem.toggle','Comment.remove','Attachment.download','Attachment.remove']],
 8:['Xem lịch, Gantt và đường găng',['Member.viewSchedule','Project.viewGantt']],
 9:['Đăng ký lịch nghỉ cá nhân',['Member.requestLeave','LeavePeriod.register','LeavePeriod.cancel']],
 10:['Tự đánh giá năng lực kèm minh chứng',['Member.selfEvaluate','Skill.selfEvaluate']],
 11:['Xem và đánh dấu thông báo',['Notification.markAsRead']],
 12:['Xem dashboard và báo cáo',['Member.viewDashboard','Report.generateDashboard']],
 13:['Xuất báo cáo CSV / PDF',['Member.exportReport','Report.export']],
 14:['Quản lý hồ sơ cá nhân và bảo mật',['User.updateProfile','User.changePassword','User.enableTwoFactor']],
 15:['Xem báo cáo kết quả theo người',['Report.resultsByPerson']],
 16:['Xem nhật ký hoạt động của bản thân',['ActivityLog.viewByUser']],
 17:['Đánh giá kết quả công việc',['ResultReport.approve','ResultReport.reject']],
 18:['Quản lý dự án, thành viên và phân quyền dự án',['ProjectManager.createProject','Project.create','Project.update','Project.addMember','Project.removeMember','Project.setPermissions','ProjectMember.changeRole']],
 19:['Lưu trữ, nhân bản, tạo dự án từ mẫu',['Project.archive','Project.duplicate','Project.createFromTemplate']],
 20:['Quản lý trường dữ liệu tùy chỉnh của dự án',['Project.defineCustomFields']],
 21:['Quản lý công việc, nhóm công việc và phụ thuộc',['Task.create','Task.assign','Task.addDependency','Task.addSubtask','Task.moveToGroup','TaskGroup.create','TaskGroup.rename','TaskGroup.reorder','Task.addFollower']],
 22:['Nhập công việc từ Excel',['Project.importTasksFromExcel']],
 23:['Quản lý công việc lặp',['RecurringTask.schedule','RecurringTask.previewDates','RecurringTask.pause']],
 24:['Điều chỉnh lịch trên biểu đồ Gantt',['Task.changeDeadline']],
 25:['Bàn giao hàng loạt công việc và dự án',['Task.reassign','Project.bulkReassign']],
 26:['Quản lý nhân sự và ma trận kỹ năng',['Resource.updateSkills']],
 27:['Nhập nhân sự từ tệp CSV',['ProjectManager.importPeople','Resource.importFromCsv']],
 28:['Duyệt hoặc trả lại đánh giá năng lực',['ProjectManager.evaluateSkill','Skill.managerApprove','Skill.returnForRevision']],
 29:['Theo dõi tải và năng suất nhân sự',['Resource.calculateWorkload','Resource.utilizationRate','Resource.isOverloaded']],
 30:['Tạo tài khoản khách mời',['ProjectManager.createGuestAccount']],
 31:['Sửa phòng ban',['Department.rename']],
 32:['Chạy tối ưu hóa phân bổ (GA / CSP / Hybrid)',['ProjectManager.runOptimization','OptimizationRun.start','OptimizationAlgorithm.optimize','Resource.isAvailable','GeneticAlgorithm.optimize','GeneticAlgorithm.crossover','GeneticAlgorithm.mutate','CSPSolver.optimize','CSPSolver.buildFeasibleDomains','GreedyAllocator.optimize']],
 33:['So sánh các phương án',['ProjectManager.compareResults','OptimizationRun.compareWith']],
 34:['Chạy benchmark so sánh thuật toán',['BenchmarkRunner.generateDataset','BenchmarkRunner.runComparison']],
 35:['Áp dụng phương án (có xem trước)',['ProjectManager.applyResult','OptimizationRun.preview','OptimizationRun.apply']],
 36:['Hoàn tác phương án',['ProjectManager.rollbackResult','OptimizationRun.rollback']],
 37:['Quản lý người dùng và phân quyền',['Admin.createUser','Admin.assignRole']],
 38:['Đặt lại mật khẩu cho người dùng',['Admin.resetPassword']],
 39:['Tạo, xóa phòng ban',['Admin.createDepartment','Admin.deleteDepartment','Department.create','Department.delete']],
 40:['Xóa nhân sự và tính lại tải toàn hệ thống',['Admin.recalculateWorkload','Resource.remove']],
 41:['Xem và xóa nhật ký hoạt động công ty',['ActivityLog.viewByCompany','Admin.clearActivityLogs','ActivityLog.clear','ActivityLog.record']],
 42:['Cấu hình công ty',['Admin.configureCompany','Company.updateSettings']],
 43:['Xem trạng thái job định kỳ (Chủ sở hữu, Quản trị viên)',['JobRun.status']],
 44:['Phong quản trị viên, cấp quyền đặc biệt',['Owner.appointAdmin','Owner.grantPermission']],
 45:['Đổi email tài khoản',['Owner.changeEmail']],
 46:['Tắt xác thực hai lớp của người khác',['Owner.disableTwoFactor']],
 47:['Sinh công việc lặp tự động',['JobRun.run','RecurringTask.generateTask']],
 48:['Chụp tải hằng ngày của nhân sự',['JobRun.run','WorkloadSnapshot.capture']],
 49:['Gửi bản tin tổng hợp đầu ngày',['JobRun.run','Notification.sendDailyDigest']],
};
const ops = {};
for (const f of ['cls01', 'cls02', 'cls03', 'cls04', 'cls05']) for (const c of require('./' + f).classes) { if (c.stereo && /xem CLS/.test(c.stereo)) continue; ops[c.id] = c.ops.map((o) => o.replace(/^[+\-#~]\s*/, '').replace(/\(.*$/, '')); }
const miss = [];
for (const [n, [, list]] of Object.entries(UC)) for (const m of list) { const [cl, fn] = m.split('.'); if (!ops[cl] || !ops[cl].includes(fn)) miss.push(`UC-${String(n).padStart(2, '0')}: thiếu ${m}`); }
// phương thức không phục vụ use case nào
const used = new Set(Object.values(UC).flatMap(([, l]) => l)); const orphan = [];
for (const [cl, fns] of Object.entries(ops)) for (const fn of fns) if (!used.has(cl + '.' + fn)) orphan.push(cl + '.' + fn);
module.exports = { UC };
if (require.main === module) { console.log(miss.length ? 'THIẾU:\n' + miss.join('\n') : 'Cả 49 use case đều có phương thức đảm nhận'); console.log('Phương thức chưa gắn use case:', orphan.join(', ') || '(không)'); }
