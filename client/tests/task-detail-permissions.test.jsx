import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders, authState } from './helpers.jsx';

const state = vi.hoisted(() => ({
  task: null,
  subtasks: [],
  user: null,
}));

vi.mock('../src/services/taskService', () => ({
  default: {
    getById: vi.fn(async () => ({ data: { data: { task: state.task } } })),
    getSubtasks: vi.fn(async () => ({ data: { data: { subtasks: state.subtasks } } })),
  },
}));

vi.mock('../src/context/AuthContext', () => ({
  useAuth: () => ({ ...authState({ role: state.user?.role || 'member' }), user: state.user, canManageModule: () => true }),
}));

const { default: TaskDetailDrawer } = await import('../src/components/tasks/TaskDetailDrawer');

const MEMBER = { _id: 'u-member', name: 'Thành viên', role: 'member' };
const ASSIGNEE = { _id: 'u-assignee', name: 'Kha Chấn Tùng', role: 'member' };

const makeTask = (permissions = { allowAssigneeEditDeadline: true }) => ({
  _id: 't1',
  title: 'Kiểm tra quyền gia hạn',
  status: 'todo',
  priority: 'medium',
  startDate: '2026-12-10T08:00:00.000Z',
  endDate: '2026-12-12T08:48:00.000Z',
  createdBy: { _id: 'u-pm', name: 'PM' },
  assignee: { _id: 'u-assignee', name: 'Kha Chấn Tùng' },
  followers: [],
  checklist: [{ _id: 'c1', title: 'Mục 1', isCompleted: false }],
  comments: [],
  project: {
    _id: 'p1',
    name: 'Ecolar',
    manager: 'u-pm',
    members: [
      { user: 'u-member', role: 'developer' },
      { user: 'u-assignee', role: 'developer' },
    ],
    permissions,
  },
});

const renderDrawer = async (user) => {
  state.user = user;
  renderWithProviders(
    <TaskDetailDrawer open taskId="t1" onClose={() => {}} currentUser={user} />
  );
  await screen.findByText('Kiểm tra quyền gia hạn');
};

beforeEach(() => {
  Element.prototype.scrollIntoView = Element.prototype.scrollIntoView || vi.fn();
  Element.prototype.scrollBy = Element.prototype.scrollBy || vi.fn();
  state.subtasks = [];
  state.task = makeTask({ allowAssigneeEditDeadline: true });
});

describe('Phân quyền trong TaskDetailDrawer', () => {
  it('thành viên không phải người thực hiện: ẩn nút gia hạn ở cả Thông tin và Lịch sử hạn', async () => {
    await renderDrawer(MEMBER);

    expect(screen.getByText('Thành viên')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Gia hạn/ })).toBeNull();

    await userEvent.click(screen.getByRole('tab', { name: /Lịch sử hạn/ }));
    expect(screen.queryByRole('button', { name: /Gia hạn thời hạn/ })).toBeNull();

    await userEvent.click(screen.getByRole('tab', { name: /Kết quả/ }));
    expect(screen.queryByRole('button', { name: /Báo cáo kết quả/ })).toBeNull();

    await userEvent.click(screen.getByRole('tab', { name: /Checklist/ }));
    expect(screen.queryByPlaceholderText(/Thêm mục checklist/)).toBeNull();
    expect(screen.getByRole('checkbox')).toBeDisabled();
  });

  it('người thực hiện được gia hạn khi dự án bật allowAssigneeEditDeadline', async () => {
    await renderDrawer(ASSIGNEE);

    expect(screen.getAllByText('Người thực hiện').length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: 'Gia hạn' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('tab', { name: /Lịch sử hạn/ }));
    expect(screen.getByRole('button', { name: /Gia hạn thời hạn/ })).toBeInTheDocument();
  });

  it('người thực hiện bị ẩn nút gia hạn khi dự án tắt allowAssigneeEditDeadline', async () => {
    state.task = makeTask({ allowAssigneeEditDeadline: false });
    await renderDrawer(ASSIGNEE);

    expect(screen.queryByRole('button', { name: 'Gia hạn' })).toBeNull();

    await userEvent.click(screen.getByRole('tab', { name: /Lịch sử hạn/ }));
    expect(screen.queryByRole('button', { name: /Gia hạn thời hạn/ })).toBeNull();
  });
});
