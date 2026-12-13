import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders, authState } from './helpers.jsx';
import i18n from '../src/i18n';

const state = vi.hoisted(() => ({ auth: null, getDashboard: vi.fn(), getProductivitySummary: vi.fn() }));
vi.mock('../src/context/AuthContext', () => ({ useAuth: () => state.auth }));
vi.mock('../src/services/analyticsService', () => ({ default: { getDashboard: state.getDashboard } }));
// Cảnh báo job có bộ test riêng (job-stale-alert); ở đây cho mọi job đúng hạn.
vi.mock('../src/services/jobService', () => ({
  default: { getStatus: () => Promise.resolve({ data: { data: { jobs: [] } } }) },
}));
vi.mock('../src/services/resourceService', () => ({ default: { getProductivitySummary: state.getProductivitySummary } }));
const { default: Dashboard } = await import('../src/pages/dashboard/Dashboard');

const data = {
  projects: { total: 4, active: 2 },
  tasks: { total: 9, inProgress: 3, done: 2, blocked: 1, overdue: 2, unassigned: 3 },
  resources: { total: 5, available: 2, avgUtilization: 80, overloaded: 1 },
  recentTasks: [{ _id: 'task-1', title: 'Kiểm tra thanh toán', status: 'blocked', updatedAt: new Date().toISOString() }],
};
beforeEach(async () => {
  state.auth = authState();
  state.getDashboard.mockReset().mockResolvedValue({ data: { data } });
  state.getProductivitySummary.mockReset().mockResolvedValue({ data: { data: { personnel: [], departments: [] } } });
  await i18n.changeLanguage('vi');
});

describe('Dashboard working view', () => {
  it('updates labels and counts in place without translating project or department names', async () => {
    state.getDashboard.mockResolvedValueOnce({ data: { data: {
      ...data, projects: { total: 1 }, tasks: { total: 2, done: 1 },
      projectProgress: [{ _id: 'p', name: 'Dự án Alpha', total: 2, done: 1, taskProgress: 50, overdue: 1 }],
    } } });
    state.getProductivitySummary.mockResolvedValueOnce({ data: { data: {
      departments: [{ name: 'Kỹ thuật', personnelCount: 1, utilizationRate: 50, totalCapacity: 40, totalWorkload: 20 }],
      personnel: [{ _id: 'u', name: 'Nguyễn An', capacity: 40, utilizationRate: 30, department: 'Kỹ thuật' }],
    } } });
    renderWithProviders(<Dashboard />);
    await screen.findByText('Toàn cảnh điều hành');
    await act(() => i18n.changeLanguage('en'));
    for (const text of ['Live', 'Guide', '1 project in your scope', '1 task completed', 'Team overview',
      '1 project at risk', '1 person', 'Project progress', 'Workload by department', '1 overdue',
      'No approved skills yet', 'Dự án Alpha', 'Kỹ thuật', 'Nguyễn An']) {
      expect(document.body).toHaveTextContent(text);
    }
    expect(document.body).not.toHaveTextContent(/Hướng dẫn|Tiến độ|phòng ban|Thời gian thực|quá tải/);
    await userEvent.click(screen.getByRole('button', { name: 'Guide' }));
    expect(await screen.findByText('Review alerts:')).toBeVisible();
    await act(() => i18n.changeLanguage('vi'));
    expect(screen.getByText('Toàn cảnh điều hành')).toBeVisible();
  });

  it('links each exception to the matching filter and opens recent task details', async () => {
    renderWithProviders(<Dashboard />);
    expect(await screen.findByRole('heading', { name: 'Cần xử lý' })).toBeInTheDocument();
    // Kiểm đích đến và con số riêng rẽ. Trước đây gộp cả hai vào một chuỗi tên
    // ("2 Công việc trễ hạn") nên chỉ cần đổi thứ tự số với nhãn trong DOM là test
    // đỏ, dù liên kết vẫn trỏ đúng chỗ.
    const exceptions = [
      ['Công việc trễ hạn', '/tasks?timeFilter=overdue', '2'],
      ['Công việc bị chặn', '/tasks?status=blocked', '1'],
      ['Chưa phân công', '/tasks?unassigned=true', '3'],
      ['Nhân sự quá tải', '/resources?workload=overloaded', '1'],
    ];
    for (const [name, href, count] of exceptions) {
      const row = screen.getByRole('link', { name: new RegExp(name) });
      expect(row).toHaveAttribute('href', href);
      expect(row).toHaveTextContent(count);
    }
    expect(screen.getByRole('link', { name: 'Kiểm tra thanh toán' })).toHaveAttribute('href', '/tasks?taskId=task-1');
  });

  it('shows a retry instead of misleading zero metrics after a failed load', async () => {
    state.getDashboard.mockRejectedValueOnce(new Error('offline'));
    renderWithProviders(<Dashboard />);
    const error = await screen.findByRole('alert');
    expect(error).toHaveTextContent('Không tải được dữ liệu');
    expect(screen.queryByRole('heading', { name: 'Cần xử lý' })).not.toBeInTheDocument();
    await userEvent.click(error.querySelector('button'));
    expect(await screen.findByRole('heading', { name: 'Cần xử lý' })).toBeInTheDocument();
  });

  it('does not offer restricted resource or optimization pages to members', async () => {
    state.auth = { ...authState({ role: 'member' }), hasAppAccess: () => false };
    renderWithProviders(<Dashboard />);
    await screen.findByRole('heading', { name: 'Cần xử lý' });
    expect(screen.queryByRole('link', { name: /Nhân sự quá tải/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Lập phương án phân bổ' })).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Tổng quan điều hành' })).not.toBeInTheDocument();
    expect(state.getProductivitySummary).not.toHaveBeenCalled();
  });

  it('shows project-wide progress and department workload for managers', async () => {
    state.getDashboard.mockResolvedValueOnce({ data: { data: { ...data, projectProgress: [
      { _id: 'p1', name: 'Dự án Alpha', total: 10, done: 4, taskProgress: 40, overdue: 2, blocked: 0, unassigned: 1, inProgress: 3, review: 1 },
    ] } } });
    state.getProductivitySummary.mockResolvedValueOnce({ data: { data: {
      personnel: [{ _id: 'r1', name: 'An', statusCode: 'red', utilizationRate: 120 }, { _id: 'r2', name: 'Bình', statusCode: 'yellow', utilizationRate: 35 }],
      departments: [{ name: 'Thiết kế', utilizationRate: 108, totalWorkload: 54, totalCapacity: 50, overloadedCount: 1, personnelCount: 2, statusCode: 'red', statusLabel: 'Phòng ban quá tải' }],
    } } });
    renderWithProviders(<Dashboard />);
    const overview = await screen.findByRole('region', { name: 'Tổng quan điều hành' });
    expect(overview).toHaveTextContent('Dự án Alpha');
    expect(overview).toHaveTextContent('Thiết kế');
    expect(overview).toHaveTextContent('4/10 việc hoàn thành');
    expect(overview).toHaveTextContent('1 nhân sự cần san tải');
    expect(overview).not.toHaveTextContent(/undefined|\{\{count\}\}/);
  });
});
