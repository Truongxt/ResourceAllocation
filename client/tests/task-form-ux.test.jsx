import { useEffect } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Form } from 'antd';
import dayjs from 'dayjs';
import { renderWithProviders } from './helpers.jsx';
import TaskFormModal from '../src/pages/tasks/components/TaskFormModal';
import { approvedSkillOptions } from '../src/utils/taskSkills';

const PROJECT = {
  _id: 'p1',
  name: 'Dự án mẫu',
  customFields: [{ key: 'channel', name: 'Kênh bắt buộc', type: 'text', required: true }],
};
const VALUES = {
  title: 'Thiết kế giao diện',
  project: 'p1',
  status: 'todo',
  priority: 'medium',
  description: 'Mô tả ban đầu',
  progress: 25,
  estimatedHours: 8,
  actualHours: 2,
  customValues: { channel: 'Web' },
};
const ADVANCED = {
  taskGroup: 'g1',
  parentTask: 't1',
  followers: ['u1'],
  requiredSkills: [{ name: 'React', level: 3, weight: 0.7 }],
  dependencies: [{ task: 't1', type: 'start_to_start' }],
};

function Harness({ values = VALUES, captureForm, ...props }) {
  const [form] = Form.useForm();
  useEffect(() => {
    form.setFieldsValue(values);
    captureForm?.(form);
  }, [form, values, captureForm]);
  return (
    <TaskFormModal
      open
      form={form}
      canManageTasks
      currentUser={{ _id: 'u1', role: 'admin' }}
      projects={[PROJECT]}
      selectedProject="p1"
      taskGroups={[{ _id: 'g1', name: 'Thiết kế' }]}
      resources={[{ _id: 'u1', userName: 'Người thực hiện' }]}
      dependencyOptions={[{ value: 't1', label: 'Công việc trước' }]}
      onClose={() => {}}
      onSubmit={() => {}}
      t={() => ''}
      {...props}
    />
  );
}

const disclosure = () => screen.getByText('Cấu hình nâng cao').closest('details');
const toggle = () => userEvent.click(screen.getByText('Cấu hình nâng cao'));

describe('Task form — focused UX', () => {
  it('lists approved names once and saves the selected name with its level and weight', async () => {
    const onSubmit = vi.fn();
    const options = approvedSkillOptions([
      { skills: [
        { name: ' React ', evaluationStatus: 'approved' },
        { name: 'react', managerLevel: 2 },
        { name: 'SQL', evaluationStatus: 'self_assessed', managerLevel: 3 },
        { name: 'Figma', evaluationStatus: 'self_assessed' },
        { name: 'Rust', evaluationStatus: 'returned' },
      ] },
      { isActive: false, skills: [{ name: 'Vue', evaluationStatus: 'approved' }] },
    ]);
    expect(options.map(o => o.value)).toEqual(['React', 'SQL']);
    renderWithProviders(<Harness knownSkillOptions={options} onSubmit={onSubmit} />);
    await toggle();
    await userEvent.click(screen.getByText('Thêm kỹ năng'));
    await userEvent.click(screen.getByRole('combobox', { name: 'Tên kỹ năng' }));
    expect(await screen.findByText('Kỹ năng đã duyệt')).toBeVisible();
    await userEvent.click(screen.getByTitle('React'));
    await userEvent.click(screen.getByRole('button', { name: 'Tạo công việc' }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
    expect(onSubmit.mock.calls[0][0].requiredSkills).toEqual([{ name: 'React', level: 3, weight: 1 }]);
  });

  it('lets a manager use a new name from search without changing the approved list', async () => {
    const onSubmit = vi.fn();
    const options = [{ value: 'SQL', label: 'SQL' }];
    renderWithProviders(<Harness knownSkillOptions={options} onSubmit={onSubmit} />);
    await toggle();
    await userEvent.click(screen.getByText('Thêm kỹ năng'));
    const field = screen.getByRole('combobox', { name: 'Tên kỹ năng' });
    await userEvent.type(field, 'sql');
    expect(screen.queryByText('Dùng “sql”')).toBeNull();
    await userEvent.clear(field);
    await userEvent.type(field, 'Go');
    await userEvent.click(await screen.findByText('Dùng “Go”'));
    expect(screen.getByLabelText('Tên kỹ năng')).toHaveValue('Go');
    await userEvent.click(screen.getByRole('button', { name: 'Tạo công việc' }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
    expect(onSubmit.mock.calls[0][0].requiredSkills[0].name).toBe('Go');
    expect(options).toHaveLength(1);
  });

  it('keeps typed text when leaving the field and matches approved names', async () => {
    const onSubmit = vi.fn();
    renderWithProviders(<Harness knownSkillOptions={[{ value: 'SQL', label: 'SQL' }]} onSubmit={onSubmit} />);
    await toggle();
    await userEvent.click(screen.getByText('Thêm kỹ năng'));
    await userEvent.type(screen.getByRole('combobox', { name: 'Tên kỹ năng' }), 'React');
    await userEvent.click(screen.getByLabelText('Tiêu đề công việc'));
    await waitFor(() => expect(screen.getByRole('textbox', { name: 'Tên kỹ năng' })).toHaveValue('React'));

    await userEvent.click(screen.getByText('Thêm kỹ năng'));
    await userEvent.type(screen.getByRole('combobox', { name: 'Tên kỹ năng' }), 'sql');
    await userEvent.click(screen.getByLabelText('Tiêu đề công việc'));
    await waitFor(() => expect(document.querySelector('.ant-select-content[title="SQL"]')).toBeInTheDocument());
    await userEvent.click(screen.getByRole('button', { name: 'Tạo công việc' }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
    expect(onSubmit.mock.calls[0][0].requiredSkills.map(s => s.name)).toEqual(['React', 'SQL']);
  });

  it('prefers the picked option over the typed text', async () => {
    const onSubmit = vi.fn();
    renderWithProviders(<Harness knownSkillOptions={[{ value: 'SQL', label: 'SQL' }]} onSubmit={onSubmit} />);
    await toggle();
    await userEvent.click(screen.getByText('Thêm kỹ năng'));
    const field = screen.getByRole('combobox', { name: 'Tên kỹ năng' });
    await userEvent.type(field, 'sq');
    await userEvent.click(await screen.findByTitle('SQL'));
    await userEvent.click(screen.getByLabelText('Tiêu đề công việc'));
    await userEvent.click(screen.getByRole('button', { name: 'Tạo công việc' }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
    expect(onSubmit.mock.calls[0][0].requiredSkills[0].name).toBe('SQL');
  });

  it('can replace an old custom name with an approved skill without resetting its weight', async () => {
    const onSubmit = vi.fn();
    renderWithProviders(<Harness
      values={{ ...VALUES, requiredSkills: ADVANCED.requiredSkills }}
      knownSkillOptions={[{ value: 'SQL', label: 'SQL' }]}
      onSubmit={onSubmit}
    />);
    await toggle();
    await userEvent.click(screen.getByRole('button', { name: 'Chọn từ danh sách đã duyệt' }));
    await userEvent.click(screen.getByRole('combobox', { name: 'Tên kỹ năng' }));
    await userEvent.click(await screen.findByTitle('SQL'));
    await userEvent.click(screen.getByRole('button', { name: 'Tạo công việc' }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
    expect(onSubmit.mock.calls[0][0].requiredSkills).toEqual([{ name: 'SQL', level: 3, weight: 0.7 }]);
  });

  it('starts with advanced fields collapsed but mounted, and required custom fields visible', async () => {
    renderWithProviders(<Harness values={{ ...VALUES, ...ADVANCED }} />);
    expect(disclosure()).not.toHaveAttribute('open');
    expect(screen.getByLabelText('Tên kỹ năng')).toHaveValue('React');
    expect(disclosure()).toContainElement(screen.getByLabelText('Tên kỹ năng'));
    await waitFor(() => expect(screen.getByLabelText('Kênh bắt buộc')).toBeVisible());
    expect(disclosure()).not.toContainElement(screen.getByLabelText('Giờ thực tế'));
    expect(disclosure()).not.toContainElement(screen.getByLabelText('Thời gian thực hiện').closest('.ant-form-item'));
  });

  it('submits all existing advanced values unchanged while collapsed when editing', async () => {
    const onSubmit = vi.fn();
    const values = {
      ...VALUES,
      ...ADVANCED,
      difficulty: 'hard',
      dateRange: [dayjs('2026-11-01T09:00'), dayjs('2026-11-02T17:00')],
    };
    renderWithProviders(<Harness values={values} editingTask={{ _id: 'edit-1', project: 'p1' }} onSubmit={onSubmit} />);
    await userEvent.click(screen.getByRole('button', { name: 'Lưu thay đổi' }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
    expect(onSubmit.mock.calls[0][0]).toEqual(expect.objectContaining(values));
    expect(disclosure()).not.toHaveAttribute('open');
  });

  it('preserves edited values across collapse and expands hidden validation errors before focusing', async () => {
    const onSubmit = vi.fn();
    const scrollToField = vi.fn();
    renderWithProviders(
      <Harness
        values={{ ...VALUES, ...ADVANCED }}
        onSubmit={onSubmit}
        captureForm={(form) => { form.scrollToField = scrollToField; }}
      />
    );
    await toggle();
    const name = screen.getByRole('textbox', { name: 'Tên kỹ năng' });
    await userEvent.clear(name);
    await toggle();
    expect(disclosure()).not.toHaveAttribute('open');
    expect(screen.getByLabelText('Tên kỹ năng')).toHaveValue('');
    await userEvent.click(screen.getByRole('button', { name: 'Tạo công việc' }));
    expect(await screen.findByText('Nhập tên kỹ năng')).toBeVisible();
    expect(disclosure()).toHaveAttribute('open');
    expect(onSubmit).not.toHaveBeenCalled();
    await waitFor(() => expect(scrollToField).toHaveBeenCalledWith(['requiredSkills', 0, 'name'], { focus: true }));
  });

  it('also reveals an invalid dependency in a closed section', async () => {
    renderWithProviders(
      <Harness values={{ ...VALUES, dependencies: [{ type: 'finish_to_start' }] }} captureForm={(form) => { form.scrollToField = vi.fn(); }} />
    );
    await userEvent.click(screen.getByRole('button', { name: 'Tạo công việc' }));
    expect(await screen.findByText('Chọn công việc tiền nhiệm')).toBeVisible();
    expect(disclosure()).toHaveAttribute('open');
  });

  it('removes a skill by keyboard without submitting and preserves the remaining skill payload', async () => {
    const onSubmit = vi.fn();
    const remaining = { name: 'SQL', level: 2, weight: 0.4 };
    renderWithProviders(
      <Harness values={{ ...VALUES, requiredSkills: [...ADVANCED.requiredSkills, remaining] }} onSubmit={onSubmit} />
    );
    await toggle();
    const remove = screen.getByRole('button', { name: 'Xóa kỹ năng 1' });
    remove.focus();
    await userEvent.keyboard('{Enter}');
    expect(screen.queryByDisplayValue('React')).toBeNull();
    expect(screen.getByDisplayValue('SQL')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
    await toggle();
    await userEvent.click(screen.getByRole('button', { name: 'Tạo công việc' }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
    expect(onSubmit.mock.calls[0][0].requiredSkills).toEqual([remaining]);
  });

  it('keeps existing member restrictions after opening advanced configuration', async () => {
    renderWithProviders(<Harness canManageTasks={false} currentUser={{ _id: 'member', role: 'member' }} />);
    expect(screen.getByLabelText('Tiêu đề công việc')).toBeDisabled();
    expect(screen.getByRole('combobox', { name: 'Độ ưu tiên' })).toBeDisabled();
    expect(screen.getByLabelText('Giờ thực tế')).not.toBeDisabled();
    await toggle();
    expect(screen.getByRole('combobox', { name: /Nhóm công việc/ })).toBeDisabled();
    expect(screen.queryByRole('button', { name: 'Thêm công việc tiền nhiệm' })).toBeNull();
  });
});
