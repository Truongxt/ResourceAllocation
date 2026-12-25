import { t as translate } from 'i18next';
import React, { useState, useEffect } from 'react';
import { Modal, Form, Input, Select, InputNumber, DatePicker, Segmented, Button, message } from 'antd';
import {
  CheckSquareOutlined,
  ProjectOutlined,
  TeamOutlined,
  PlusOutlined,
} from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../context/ThemeContext';
import projectService from '../../services/projectService';
import taskService from '../../services/taskService';
import resourceService from '../../services/resourceService';
import departmentService from '../../services/departmentService';

const { Option } = Select;
const { TextArea } = Input;

export default function QuickCreateModal({ open, onClose, defaultType = 'task', onSuccess }) {
  const { t } = useTranslation();
  const { isDark } = useTheme();
  const [form] = Form.useForm();

  const [createType, setCreateType] = useState(defaultType);
  const [loading, setLoading] = useState(false);
  const [projects, setProjects] = useState([]);
  const [resources, setResources] = useState([]);
  const [departments, setDepartments] = useState([]);

  useEffect(() => {
    if (open) {
      setCreateType(defaultType);
      form.resetFields();
      loadMetadata();
    }
  }, [open, defaultType]);

  const loadMetadata = async () => {
    try {
      const [projRes, resRes, deptRes] = await Promise.allSettled([
        projectService.getAll(),
        resourceService.getAll(),
        departmentService.getAll(),
      ]);

      if (projRes.status === 'fulfilled' && projRes.value?.data) {
        const list = Array.isArray(projRes.value.data) ? projRes.value.data : projRes.value.data.data?.projects || projRes.value.data.projects || [];
        setProjects(list);
      }
      if (resRes.status === 'fulfilled' && resRes.value?.data) {
        const list = Array.isArray(resRes.value.data) ? resRes.value.data : resRes.value.data.data?.resources || resRes.value.data.resources || [];
        setResources(list);
      }
      if (deptRes.status === 'fulfilled' && deptRes.value?.data) {
        const list = Array.isArray(deptRes.value.data) ? deptRes.value.data : deptRes.value.data.data?.departments || deptRes.value.data.departments || [];
        setDepartments(list.filter((d) => d.isActive !== false));
      }
    } catch (err) {
      console.error('Error loading metadata for quick create', err);
    }
  };

  const handleFinish = async (values) => {
    setLoading(true);
    try {
      if (createType === 'task') {
        const payload = {
          title: values.title,
          description: values.description,
          project: values.projectId,
          priority: values.priority || 'medium',
          estimatedHours: values.estimatedHours || 8,
          assignee: values.assignee || undefined,
          endDate: values.dueDate ? values.dueDate.toISOString() : undefined,
        };
        await taskService.create(payload);
        message.success(translate('common.taskCreated'));
      } else if (createType === 'project') {
        const payload = {
          name: values.name,
          code: values.code || undefined,
          description: values.description,
          startDate: values.dateRange?.[0]?.toISOString(),
          endDate: values.dateRange?.[1]?.toISOString(),
          budget: values.budget || 0,
        };
        await projectService.create(payload);
        message.success(translate('common.projectCreated'));
      } else if (createType === 'resource') {
        const selectedDept = values.department || departments[0]?.name || 'Engineering';
        const payload = {
          position: values.role || 'Developer',
          department: selectedDept,
          maxCapacity: Number(values.maxCapacity) || 40,
          fte: 1,
          hourlyRate: 0,
          newUser: {
            name: values.name,
            email: values.email,
            role: 'member',
          },
        };
        const res = await resourceService.create(payload);
        if (res.data?.data?.emailStatus?.sent === false) message.warning(translate('resources.inviteNotSent', { name: values.name }), 8);
        else message.success(translate('common.resourceCreated'));
      }

      onClose();
      if (onSuccess) onSuccess();
    } catch (err) {
      message.error(err.response?.data?.message || translate('common.unableToCreateItem'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onCancel={onClose}
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 16, fontWeight: 700 }}>
          <PlusOutlined style={{ color: 'var(--brand-primary, #0284c7)' }} />
          <span>{translate('common.quickCreate')}</span>
        </div>
      }
      footer={null}
      destroyOnHidden
      width={540}
    >
      <div style={{ marginBottom: 20, textAlign: 'center' }}>
        <Segmented
          value={createType}
          onChange={(val) => {
            setCreateType(val);
            form.resetFields();
          }}
          options={[
            { label: translate('common.task2'), value: 'task', icon: <CheckSquareOutlined /> },
            { label: translate('common.project3'), value: 'project', icon: <ProjectOutlined /> },
            { label: translate('common.resource'), value: 'resource', icon: <TeamOutlined /> },
          ]}
          block
          size="middle"
        />
      </div>

      <Form form={form} layout="vertical" onFinish={handleFinish}>
        {/* Task Form */}
        {createType === 'task' && (
          <>
            <Form.Item
              name="title"
              label={translate('tasks.form.title')}
              rules={[{ required: true, message: translate('common.enterTheTaskName') }]}
            >
              <Input placeholder={translate('common.exampleDesignTheDatabaseAndApi')} />
            </Form.Item>

            <Form.Item
              name="projectId"
              label={translate('common.project2')}
              rules={[{ required: true, message: translate('tasks.form.projectRequired') }]}
            >
              <Select
                placeholder={translate('tasks.form.projectPlaceholder')}
                showSearch
                optionFilterProp="label"
                options={projects.map((p) => ({
                  value: p._id,
                  label: `${p.name}${p.code ? ` (${p.code})` : ''}`,
                }))}
              />
            </Form.Item>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Form.Item name="priority" label={translate('common.priority2')} initialValue="medium">
                <Select>
                  <Option value="low">{translate('common.low')}</Option>
                  <Option value="medium">{translate('common.medium')}</Option>
                  <Option value="high">{translate('enums.priority.high')}</Option>
                  <Option value="urgent">{translate('common.urgent')}</Option>
                </Select>
              </Form.Item>

              <Form.Item name="estimatedHours" label={translate('common.estimatedHours')} initialValue={8}>
                <InputNumber min={1} max={500} style={{ width: '100%' }} />
              </Form.Item>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Form.Item name="assignee" label={translate('common.assigneeOptional')}>
                <Select
                  placeholder={translate('optimizationReview.unassigned')}
                  allowClear
                  showSearch
                  optionFilterProp="label"
                  options={resources.map((r) => {
                    const userName = r.user?.name || r.name || r.userName || translate('optimizationReview.person');
                    const userRole = r.position || r.user?.role || translate('enums.role.member');
                    const userId = r.user?._id || r.userId || r._id;
                    return {
                      value: userId,
                      label: `${userName} (${userRole})`,
                    };
                  })}
                />
              </Form.Item>

              <Form.Item name="dueDate" label={translate('common.deadline')}>
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </div>

            <Form.Item name="description" label={translate('tasks.form.description')}>
              <TextArea rows={3} placeholder={translate('common.describeRequirementsAndAcceptanceCriteria')} />
            </Form.Item>
          </>
        )}

        {/* Project Form */}
        {createType === 'project' && (
          <>
            <Form.Item
              name="name"
              label={translate('projects.form.name')}
              rules={[{ required: true, message: translate('projects.form.nameRequired') }]}
            >
              <Input placeholder={translate('common.exampleUpgradeEnterpriseErp')} />
            </Form.Item>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Form.Item name="code" label={translate('common.projectCode')}>
                <Input placeholder="ERP-2026" />
              </Form.Item>

              <Form.Item name="budget" label={translate('common.budgetVnd')} initialValue={50000000}>
                <InputNumber
                  min={0}
                  step={10000000}
                  formatter={(val) => `${val}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(val) => val.replace(/\$\s?|(,*)/g, '')}
                  style={{ width: '100%' }}
                />
              </Form.Item>
            </div>

            <Form.Item name="dateRange" label={translate('common.startAndEndDates')}>
              <DatePicker.RangePicker style={{ width: '100%' }} />
            </Form.Item>

            <Form.Item name="description" label={translate('common.projectGoals')}>
              <TextArea rows={3} placeholder={translate('common.describeTheScopeAndGoals')} />
            </Form.Item>
          </>
        )}

        {/* Resource Form */}
        {createType === 'resource' && (
          <>
            <Form.Item
              name="name"
              label={translate('common.fullName')}
              rules={[{ required: true, message: translate('common.enterAName') }]}
            >
              <Input placeholder={translate('common.exampleAlexNguyen')} />
            </Form.Item>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Form.Item
                name="email"
                label="Email"
                rules={[
                  { required: true, message: translate('auth.required.email') },
                  { type: 'email', message: translate('auth.required.emailInvalid') },
                ]}
              >
                <Input placeholder="nguyenvana@company.com" />
              </Form.Item>

              <Form.Item name="role" label={translate('common.jobTitle')} initialValue="Developer">
                <Select>
                  <Option value="Frontend Developer">Frontend Developer</Option>
                  <Option value="Backend Developer">Backend Developer</Option>
                  <Option value="Fullstack Developer">Fullstack Developer</Option>
                  <Option value="DevOps Engineer">DevOps Engineer</Option>
                  <Option value="QA Engineer">QA Engineer</Option>
                  <Option value="AI / ML Engineer">AI / ML Engineer</Option>
                  <Option value="Project Manager">Project Manager</Option>
                </Select>
              </Form.Item>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Form.Item
                name="department"
                label={translate('resources.dept.tab')}
                initialValue={departments[0]?.name || 'Engineering'}
                rules={[{ required: true, message: translate('resources.deptRequired') }]}
              >
                <Select
                  placeholder={translate('resources.pickDepartment')}
                  options={
                    departments.length > 0
                      ? departments.map((d) => ({ value: d.name, label: d.name }))
                      : [
                          { value: 'Engineering', label: 'Engineering' },
                          { value: 'Product & Design', label: 'Product & Design' },
                          { value: 'Quality Assurance', label: 'Quality Assurance' },
                          { value: 'AI & Research', label: 'AI & Research' },
                        ]
                  }
                />
              </Form.Item>

              <Form.Item name="maxCapacity" label={translate('common.weeklyCapacityHours')} initialValue={40}>
                <InputNumber min={10} max={60} style={{ width: '100%' }} />
              </Form.Item>
            </div>
          </>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 24 }}>
          <Button onClick={onClose}>{translate('optimizationReview.cancel')}</Button>
          <Button type="primary" htmlType="submit" loading={loading}>
            {translate('common.create2')}
          </Button>
        </div>
      </Form>
    </Modal>
  );
}
