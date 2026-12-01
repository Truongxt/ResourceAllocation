/**
 * ============================================================================
 * MODAL TẠO MỚI / CHỈNH SỬA CÔNG VIỆC (Task Form Modal Component)
 * ============================================================================
 *
 * Mục đích:
 *   - Cho phép nhập đầy đủ thông số cho một công việc trong dự án:
 *     1. Tiêu đề, Dự án, Trạng thái, Độ ưu tiên, Người thực hiện.
 *     2. Kỹ năng yêu cầu (Required Skills) kèm trọng số (dùng cho thuật toán GA / CSP).
 *     3. Ràng buộc công việc tiền nhiệm (Dependencies - Ràng buộc cứng H2 của CSP).
 *     4. Giờ ước tính, giờ thực tế, tiến độ (%), và khoảng thời gian thực hiện (RangePicker).
 */

import { useMemo, useRef, useState } from 'react';
import {
  Modal,
  Form,
  Input,
  Row,
  Col,
  Select,
  Avatar,
  Tag,
  Space,
  AutoComplete,
  InputNumber,
  Button,
  DatePicker,
  Alert,
} from 'antd';
import {
  UserOutlined,
  PlusOutlined,
  MinusCircleOutlined,
  FolderOutlined,
} from '@ant-design/icons';
import {
  taskStatusOptions,
  priorityOptions,
  requiredSkillLevelOptions,
} from '../../../i18n/enums';
import { getTaskPermissions } from '../../../utils/taskPermissions';
import { canCreateTaskIn } from '../../../utils/projectAccess';
import CustomFieldInputs from '../../../components/tasks/CustomFieldInputs';
import {
  isDateOutsideParent,
  parentDateBoundsHint,
  validateSubtaskDateRange,
} from '../../../utils/taskDates';
import './TaskFormModal.css';

const { TextArea } = Input;

const DEPENDENCY_TYPE_OPTIONS = [
  { value: 'finish_to_start', label: 'FS — xong trước, mới bắt đầu' },
  { value: 'start_to_start', label: 'SS — bắt đầu cùng lúc' },
  { value: 'finish_to_finish', label: 'FF — kết thúc cùng lúc' },
  { value: 'start_to_finish', label: 'SF — bắt đầu trước, mới kết thúc' },
];

const TASK_DIFFICULTY_OPTIONS = [
  { value: 'easy', label: 'Dễ (Cấp 1 — Junior)' },
  { value: 'medium', label: 'Vừa (Cấp 2 — Tiêu chuẩn)' },
  { value: 'hard', label: 'Khó (Cấp 3 — Senior)' },
  { value: 'expert', label: 'Rất khó (Cấp 4 — Chuyên gia)' },
];

export default function TaskFormModal({
  open,
  onClose,
  editingTask,
  form,
  canManageTasks = false,
  currentUser = null,
  projects = [],
  resources = [],
  knownSkillOptions = [],
  dependencyOptions = [],
  selectedProject,
  projectTasks = [],
  taskGroups = [],
  onManageTaskGroups,
  onSubmit,
  submitting = false,
  t,
}) {
  const selectedAssigneeId = Form.useWatch('assignee', form);
  const selectedDifficulty = Form.useWatch('difficulty', form) || 'medium';
  const selectedRequiredSkills = Form.useWatch('requiredSkills', form) || [];
  const selectedParentTaskId = Form.useWatch('parentTask', form);
  const [isMultiAssign, setIsMultiAssign] = useState(false);
  const advancedRef = useRef(null);

  const selectedParentTask = useMemo(() => {
    if (!selectedParentTaskId) return null;
    const fromProject = (projectTasks || []).find((item) => item._id === selectedParentTaskId);
    if (fromProject) return fromProject;
    const editingParent = editingTask?.parentTask;
    if (editingParent && (editingParent._id || editingParent) === selectedParentTaskId && typeof editingParent === 'object') {
      return editingParent;
    }
    return null;
  }, [selectedParentTaskId, projectTasks, editingTask]);

  const currentProj = useMemo(() => {
    const projId = selectedProject || editingTask?.project?._id || editingTask?.project;
    return (projects || []).find((p) => (p._id || p.id) === projId) || editingTask?.project;
  }, [selectedProject, editingTask, projects]);

  const taskPerms = useMemo(() => {
    if (!editingTask) return null;
    return getTaskPermissions(editingTask, currentProj, currentUser);
  }, [editingTask, currentProj, currentUser]);

  // Tạo mới: chỉ cho chọn dự án người dùng tạo việc được (khớp createDeniedReason ở server) — liệt
  // kê dự án khác thì bấm Tạo mới chỉ để nhận 403. Sửa việc: giữ nguyên danh sách để còn hiện dự án
  // hiện tại; đổi dự án lúc sửa là "chuyển việc", chỉ người quản lý được.
  const projectOptions = useMemo(
    () => (editingTask
      ? projects
      : (projects || []).filter((p) => !p.isArchived && !p.isTemplate && canCreateTaskIn(currentUser, p))),
    [editingTask, projects, currentUser]
  );

  const canEditDeadline = canManageTasks || (taskPerms?.canEditDeadline ?? false);
  const canEditTitleDesc = canManageTasks || (taskPerms?.canEditDetails ?? false);
  const canChangeAssignee = canManageTasks || (taskPerms?.canChangeAssignee ?? false);

  const assigneeResource = useMemo(() => {
    if (!selectedAssigneeId) return null;
    return (
      resources.find(
        (r) => (r.user?._id || r.userId || r._id)?.toString() === selectedAssigneeId.toString()
      ) || null
    );
  }, [selectedAssigneeId, resources]);

  const difficultyMap = { easy: 1, medium: 2, hard: 3, expert: 4 };
  const diffLevel = difficultyMap[selectedDifficulty] || 2;

  const competencyAssessment = useMemo(() => {
    if (!assigneeResource) return null;
    const skills = (assigneeResource.skills || []).filter((skill) => skill.evaluationStatus !== 'self_assessed' || skill.managerLevel);
    const maxSkillLevel = Math.max(0, ...skills.map((s) => s.managerLevel || s.level || 0));
    const missingSkills = selectedRequiredSkills.filter((required) => {
      if (!required?.name) return false;
      const matched = skills.find((skill) => skill.name?.toLowerCase() === required.name.toLowerCase());
      return !matched || (matched.managerLevel || matched.level || 0) < Number(required.level || 1);
    });
    const isOverloaded =
      assigneeResource.isOverloaded ||
      (assigneeResource.utilizationRate && assigneeResource.utilizationRate > 100);

    let type = 'success';
    let message = 'Năng lực phù hợp với độ khó công việc';

    if (isOverloaded) {
      type = 'error';
      message = `Cảnh báo quá tải: Nhân sự này đang hoạt động ở mức ${assigneeResource.utilizationRate || '>100'}% công suất. Đề xuất san tải hoặc chọn nhân sự khác đang rảnh!`;
    } else if (missingSkills.length > 0) {
      type = 'warning';
      message = `Chưa đạt kỹ năng yêu cầu đã duyệt: ${missingSkills.map((skill) => skill.name).join(', ')}. Hãy kiểm tra người được giao hoặc điều chỉnh yêu cầu.`;
    } else if (diffLevel > maxSkillLevel) {
      type = 'warning';
      message = `Cảnh báo năng lực: Độ khó công việc (Level ${diffLevel}) vượt mức kỹ năng cao nhất của nhân sự (Level ${maxSkillLevel}). Cần người có kinh nghiệm kèm cặp!`;
    } else if (maxSkillLevel >= diffLevel) {
      type = 'success';
      message = `Phù hợp lý tưởng: Trình độ kỹ năng (Level ${maxSkillLevel}) đáp ứng trọn vẹn độ khó công việc (Level ${diffLevel}).`;
    }

    return { type, message, isOverloaded };
  }, [assigneeResource, diffLevel, selectedRequiredSkills]);

  const permissionFeatures = [];
  if (canEditDeadline) permissionFeatures.push('Gia hạn / Sửa thời hạn');
  if (canEditTitleDesc) permissionFeatures.push('Sửa tiêu đề & mô tả');
  if (canChangeAssignee) permissionFeatures.push('Bàn giao công việc');

  return (
    <Modal
      title={
        editingTask
          ? t('tasks.editTitle') || 'Chỉnh sửa công việc'
          : t('tasks.createTitle') || 'Tạo công việc mới'
      }
      open={open}
      onCancel={onClose}
      footer={null}
      width={720}
      className="task-form-modal"
      destroyOnHidden
    >
      {!canManageTasks && (
        <Alert
          type="info"
          showIcon
          style={{ marginTop: 8 }}
          message={t('tasks.memberNotice.title') || 'Thông báo phân quyền'}
          description={
            editingTask
              ? `Bạn đang cập nhật công việc với vai trò ${taskPerms?.roleLabel || 'Thành viên'}. Quyền hạn được cấp trong dự án: Tiến độ & giờ thực tế${permissionFeatures.length > 0 ? `, ${permissionFeatures.join(', ')}` : ''}.`
              : (t('tasks.memberNotice.body') || 'Bạn đang đăng nhập với quyền thành viên. Bạn chỉ có thể cập nhật tiến độ công việc được giao.')
          }
        />
      )}

      <Form
        form={form}
        layout="vertical"
        onFinish={onSubmit}
        onFinishFailed={({ errorFields }) => {
          if (errorFields.some(({ name }) => ['requiredSkills', 'dependencies'].includes(name[0]))) {
            advancedRef.current.open = true;
          }
          // Wait for the disclosure to lay out before scrolling/focusing the first error.
          requestAnimationFrame(() => {
            if (errorFields[0]) form.scrollToField(errorFields[0].name, { focus: true });
          });
        }}
        style={{ marginTop: 16 }}
      >
        <h3 className="task-form-section-title">Thông tin chính</h3>
        <p className="task-form-section-hint">Nhập thông tin công việc. Chỉ mở cấu hình nâng cao khi cần thêm yêu cầu phân bổ.</p>
        {/* Tiêu đề công việc */}
        <Form.Item
          name="title"
          label={t('tasks.form.title') || 'Tiêu đề công việc'}
          rules={[{ required: true, message: t('tasks.form.titleRequired') || 'Vui lòng nhập tiêu đề' }]}
        >
          <Input placeholder="Thiết kế giao diện bảng Kanban..." disabled={!canEditTitleDesc} />
        </Form.Item>

        {/* Dự án & Trạng thái */}
        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Form.Item
              name="project"
              label={t('common.project') || 'Thuộc dự án'}
              rules={[{ required: true, message: t('tasks.form.projectRequired') || 'Vui lòng chọn dự án' }]}
            >
              <Select
                placeholder={t('tasks.form.projectPlaceholder') || 'Chọn dự án...'}
                disabled={Boolean(editingTask) && !canManageTasks}
                options={projectOptions.map((p) => ({
                  value: p._id,
                  label: `${p.code ? p.code + ' - ' : ''}${p.name}`,
                }))}
              />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item name="status" label={t('common.status') || 'Trạng thái'} rules={[{ required: true }]}>
              <Select options={taskStatusOptions().map((s) => ({ value: s.key, label: s.label }))} />
            </Form.Item>
          </Col>
        </Row>

        {/* Phân công nhân sự, Độ ưu tiên & Độ khó công việc */}
        <Row gutter={16}>
          <Col xs={24} sm={24} md={10}>
            {isMultiAssign && !editingTask ? (
              <Form.Item
                name="assignees"
                label={
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                    <span>Giao nhiều người (Base Wework)</span>
                    <Button
                      type="link"
                      size="small"
                      style={{ padding: 0, height: 'auto', fontSize: 11 }}
                      onClick={() => {
                        setIsMultiAssign(false);
                        form.setFieldsValue({ assignees: undefined });
                      }}
                    >
                      ← Giao 1 người
                    </Button>
                  </div>
                }
                rules={[{ required: true, message: 'Vui lòng chọn ít nhất 1 nhân sự' }]}
                extra="Hệ thống sẽ tự động tạo việc riêng cho từng người."
              >
                <Select
                  mode="multiple"
                  placeholder="Tick chọn các nhân sự..."
                  allowClear
                  maxTagCount="responsive"
                  options={resources.map((r) => ({
                    value: r.user?._id || r.userId || r._id,
                    label: (
                      <Space>
                        <Avatar size="small" icon={<UserOutlined />} style={{ backgroundColor: r.isOverloaded ? '#ef4444' : '#0284c7' }} />
                        <span>{r.user?.name || r.userName || r.position}</span>
                        <Tag color={r.isOverloaded ? 'error' : 'blue'} style={{ fontSize: 10, margin: 0 }}>
                          {r.position} {r.utilizationRate ? `(${r.utilizationRate}%)` : ''}
                        </Tag>
                      </Space>
                    ),
                  }))}
                />
              </Form.Item>
            ) : (
              <Form.Item
                name="assignee"
                label={
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                    <span>{t('projectDetail.assignee') || 'Phân công nhân sự'}</span>
                    {!editingTask && (
                      <Button
                        type="link"
                        size="small"
                        style={{ padding: 0, height: 'auto', fontSize: 11 }}
                        onClick={() => {
                          setIsMultiAssign(true);
                          form.setFieldsValue({ assignee: undefined });
                        }}
                      >
                        + Giao nhiều người
                      </Button>
                    )}
                  </div>
                }
              >
                <Select
                  placeholder={t('tasks.form.assigneePlaceholder') || 'Chọn nhân sự phụ trách...'}
                  allowClear
                  disabled={!canChangeAssignee}
                  options={resources.map((r) => ({
                    value: r.user?._id || r.userId || r._id,
                    label: (
                      <Space>
                        <Avatar size="small" icon={<UserOutlined />} style={{ backgroundColor: r.isOverloaded ? '#ef4444' : '#0284c7' }} />
                        <span>{r.user?.name || r.userName || r.position}</span>
                        <Tag color={r.isOverloaded ? 'error' : 'blue'} style={{ fontSize: 10, margin: 0 }}>
                          {r.position} {r.utilizationRate ? `(${r.utilizationRate}%)` : ''}
                        </Tag>
                      </Space>
                    ),
                  }))}
                />
              </Form.Item>
            )}
          </Col>
          <Col xs={24} sm={12} md={7}>
            <Form.Item name="priority" label={t('common.priority') || 'Độ ưu tiên'} rules={[{ required: true }]}>
              <Select options={priorityOptions()} disabled={!canManageTasks} />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} md={7}>
            <Form.Item name="difficulty" label="Độ khó công việc" initialValue="medium">
              <Select options={TASK_DIFFICULTY_OPTIONS} disabled={!canManageTasks} />
            </Form.Item>
          </Col>
        </Row>

        {/* Cảnh báo tương thích Năng lực & Quá tải (Competency Fit Indicator) */}
        {competencyAssessment && (
          <Alert
            type={competencyAssessment.type}
            showIcon
            message={competencyAssessment.message}
            style={{ marginBottom: 14, fontSize: 12.5, borderRadius: 8 }}
          />
        )}

        {/* Mô tả và trường tùy chỉnh bắt buộc luôn hiển thị. */}
        <Form.Item name="description" label={t('tasks.form.description') || 'Mô tả chi tiết'}>
          <TextArea rows={3} placeholder="Mô tả công việc..." disabled={!canEditTitleDesc} />
        </Form.Item>
        <CustomFieldInputs project={currentProj} disabled={!canEditTitleDesc} />

        <Form.Item
          name="dateRange"
          label={t('projects.form.dateRange') || 'Thời gian thực hiện'}
          dependencies={['parentTask']}
          extra={parentDateBoundsHint(selectedParentTask)}
          rules={[
            {
              validator: (_, value) => {
                const err = validateSubtaskDateRange(selectedParentTask, value);
                return err ? Promise.reject(new Error(err)) : Promise.resolve();
              },
            },
          ]}
        >
          <DatePicker.RangePicker
            showTime={{ format: 'HH:mm' }}
            format="DD/MM/YYYY HH:mm"
            style={{ width: '100%' }}
            disabled={!canEditDeadline}
            disabledDate={(current) => isDateOutsideParent(current, selectedParentTask)}
            placeholder={['Ngày & giờ bắt đầu', 'Hạn chót & giờ hoàn thành']}
          />
        </Form.Item>

        <Row gutter={16}>
          <Col xs={24} sm={8}>
            <Form.Item name="progress" label={t('tasks.form.progress') || 'Tiến độ (%)'}>
              <InputNumber min={0} max={100} style={{ width: '100%' }} />
            </Form.Item>
          </Col>
          <Col xs={24} sm={8}>
            <Form.Item name="estimatedHours" label={t('tasks.form.estimatedHours') || 'Giờ ước tính'} extra={t('tasks.form.estimatedHoursHelp')}>
              <InputNumber min={0} style={{ width: '100%' }} disabled={!canManageTasks} />
            </Form.Item>
          </Col>
          <Col xs={24} sm={8}>
            <Form.Item name="actualHours" label={t('tasks.form.actualHours') || 'Giờ thực tế'} extra={t('tasks.form.actualHoursHelp')}>
              <InputNumber min={0} style={{ width: '100%' }} />
            </Form.Item>
          </Col>
        </Row>

        {/* Native disclosure keeps every advanced field mounted and registered for validation. */}
        <details className="task-form-advanced" ref={advancedRef}>
          <summary>
            <span className="task-form-section-title">Cấu hình nâng cao</span>
            <span className="task-form-section-hint">Nhóm việc, người theo dõi, kỹ năng & công việc tiền nhiệm</span>
          </summary>
          <div className="task-form-advanced-content">
        {/* Base Wework: Nhóm công việc & Công việc cha */}
        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Form.Item
              name="taskGroup"
              label={
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                  <span>Nhóm công việc (Task Group)</span>
                  {selectedProject && onManageTaskGroups && (
                    <Button
                      type="link"
                      size="small"
                      style={{ padding: 0, height: 'auto', fontSize: 12, fontWeight: 500 }}
                      onClick={(e) => {
                        e.preventDefault();
                        onManageTaskGroups(selectedProject);
                      }}
                    >
                      + Quản lý nhóm
                    </Button>
                  )}
                </div>
              }
              extra={
                !selectedProject
                  ? 'Chọn dự án trước để chọn nhóm công việc'
                  : taskGroups.length === 0
                  ? 'Dự án này chưa có nhóm nào. Bấm "+ Quản lý nhóm" ở trên để tạo.'
                  : undefined
              }
            >
              <Select
                placeholder={taskGroups.length === 0 ? 'Chưa có nhóm nào...' : 'Chọn nhóm công việc...'}
                allowClear
                disabled={!canManageTasks || !selectedProject}
                options={(taskGroups || []).map((g) => ({
                  value: g._id,
                  label: (
                    <span style={{ color: g.color || '#3b82f6', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <FolderOutlined /> {g.name}
                    </span>
                  ),
                }))}
              />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item
              name="parentTask"
              label="Công việc cha (Nếu là việc con)"
              extra={selectedProject ? undefined : 'Chọn dự án trước'}
            >
              <Select
                placeholder="Chọn công việc cha (Subtask)..."
                allowClear
                disabled={!canManageTasks || !selectedProject}
                options={dependencyOptions}
                optionFilterProp="label"
              />
            </Form.Item>
          </Col>
        </Row>

        {/* Base Wework: Người theo dõi (Followers) */}
        <Form.Item
          name="followers"
          label="Người theo dõi (Followers)"
          extra="Những người nhận thông báo khi có bình luận hoặc tiến độ cập nhật"
        >
          <Select
            mode="multiple"
            placeholder="Chọn người theo dõi..."
            allowClear
            maxTagCount="responsive"
            options={resources.map((r) => ({
              value: r.user?._id || r.userId || r._id,
              label: r.user?.name || r.userName || r.position,
            }))}
          />
        </Form.Item>


        {/* Kỹ năng yêu cầu cho thuật toán tối ưu */}
        <Form.Item
          label={t('tasks.form.requiredSkills') || 'Kỹ năng yêu cầu cho thuật toán phân bổ AI'}
          extra={
            t('tasks.form.requiredSkillsHint') ||
            'Thuật toán GA / CSP sẽ dựa vào kỹ năng này để tìm nhân sự phù hợp nhất'
          }
          style={{ marginBottom: 12 }}
        >
          <Form.List name="requiredSkills">
            {(fields, { add, remove }) => (
              <>
                {fields.map(({ key, name, ...restField }) => (
                  <div key={key} className="task-form-skill-row">
                    <Form.Item
                      {...restField}
                      name={[name, 'name']}
                      rules={[{ required: true, message: t('tasks.form.skillNameRequired') || 'Nhập tên kỹ năng' }]}
                      label="Tên kỹ năng"

                    >
                      <AutoComplete
                        placeholder="React, Nodejs, SQL..."
                        options={knownSkillOptions}
                        filterOption={(input, option) =>
                          option.value.toLowerCase().includes(input.toLowerCase())
                        }
                      />
                    </Form.Item>

                    <Form.Item
                      {...restField}
                      name={[name, 'level']}
                      label="Cấp độ yêu cầu"
                    >
                      <Select
                        options={requiredSkillLevelOptions()}
                        placeholder="Cấp độ yêu cầu"
                      />
                    </Form.Item>

                    <Form.Item
                      {...restField}
                      name={[name, 'weight']}
                      label="Trọng số (0–1)"
                    >
                      <InputNumber
                        min={0}
                        max={1}
                        step={0.1}

                        style={{ width: '100%' }}
                      />
                    </Form.Item>

                    <Button
                      type="text"
                      htmlType="button"
                      danger
                      className="task-form-remove"
                      icon={<MinusCircleOutlined />}
                      aria-label={`Xóa kỹ năng ${name + 1}`}
                      onClick={() => remove(name)}
                    />
                  </div>
                ))}
                <Button
                  type="dashed"
                  onClick={() => add({ level: 3, weight: 1 })}
                  block
                  icon={<PlusOutlined />}
                >
                  {t('tasks.form.addSkill') || 'Thêm kỹ năng'}
                </Button>
              </>
            )}
          </Form.List>
        </Form.Item>

        {/* Công việc tiền nhiệm + loại quan hệ (CSP H4 và đường găng) */}
        {canManageTasks && (
          <Form.Item
            label={t('tasks.form.dependencies') || 'Công việc tiền nhiệm'}
            extra={
              selectedProject
                ? 'Loại quan hệ quyết định mốc nào phải xảy ra trước mốc nào — ảnh hưởng tới đường găng trên sơ đồ Gantt'
                : 'Vui lòng chọn dự án trước'
            }
          >
            <Form.List name="dependencies">
              {(fields, { add, remove }) => (
                <>
                  {fields.map((field) => (
                    <div key={field.key} className="task-form-dependency-row">
                      <Form.Item
                        {...field}
                        name={[field.name, 'task']}
                        rules={[{ required: true, message: 'Chọn công việc tiền nhiệm' }]}
                        label="Công việc tiền nhiệm"
                      >
                        <Select
                          showSearch

                          disabled={!selectedProject}
                          placeholder="Công việc tiền nhiệm..."
                          options={dependencyOptions}
                          optionFilterProp="label"
                        />
                      </Form.Item>
                      <Form.Item
                        {...field}
                        name={[field.name, 'type']}
                        initialValue="finish_to_start"
                        label="Loại quan hệ"
                      >
                        <Select

                          options={DEPENDENCY_TYPE_OPTIONS}
                        />
                      </Form.Item>
                      <Button
                        type="text"
                        danger
                        className="task-form-remove"
                        aria-label={`Xóa công việc tiền nhiệm ${field.name + 1}`}
                        onClick={() => remove(field.name)}
                      >Xóa</Button>
                    </div>
                  ))}
                  <Button
                    type="dashed"
                    onClick={() => add({ type: 'finish_to_start' })}
                    disabled={!selectedProject}
                    style={{ width: '100%' }}
                  >
                    Thêm công việc tiền nhiệm
                  </Button>
                </>
              )}
            </Form.List>
          </Form.Item>
        )}

          </div>
        </details>

        {/* Nút hành động */}
        <div className="task-form-actions">
          <Space>
            <Button onClick={onClose}>{t('common.cancel') || 'Hủy'}</Button>
            <Button
              type="primary"
              htmlType="submit"
              loading={submitting}
            >
              {editingTask
                ? t('common.saveChanges') || 'Lưu thay đổi'
                : t('tasks.create') || 'Tạo công việc'}
            </Button>
          </Space>
        </div>
      </Form>
    </Modal>
  );
}
