import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders, authState } from './helpers.jsx';
import i18n from '../src/i18n';
import RouteErrorBoundary from '../src/components/common/RouteErrorBoundary';

const state = vi.hoisted(() => ({
  auth: null,
  getAllPages: vi.fn(),
  getProjects: vi.fn(),
}));

vi.mock('../src/context/AuthContext', () => ({ useAuth: () => state.auth }));
vi.mock('../src/services/taskService', () => ({
  SCREEN_MAX_PAGES: 10,
  default: { getAllPages: state.getAllPages, update: vi.fn() },
}));
vi.mock('../src/services/projectService', () => ({
  default: { getAll: state.getProjects },
}));

const { default: GanttChart } = await import('../src/pages/gantt/GanttChart');

beforeEach(async () => {
  state.auth = authState();
  state.getAllPages.mockReset().mockResolvedValue({
    tasks: [
      {
        _id: 't1',
        title: 'Thiết kế hệ thống',
        status: 'in_progress',
        priority: 'high',
        progress: 40,
        startDate: '2026-12-01T00:00:00.000Z',
        endDate: '2026-12-06T00:00:00.000Z',
        project: { _id: 'p1', name: 'Ecolar', code: 'ECO' },
        assignee: { _id: 'u1', name: 'Lan' },
        dependencies: [],
      },
      {
        _id: 't2',
        title: 'Mốc nghiệm thu',
        status: 'todo',
        priority: 'critical',
        progress: 0,
        startDate: '2026-12-05T00:00:00.000Z',
        endDate: '2026-12-05T00:00:00.000Z',
        dependencies: [{ task: 't1', type: 'finish_to_start' }],
      },
    ],
    total: 2,
  });
  state.getProjects.mockReset().mockResolvedValue({
    data: { data: { projects: [{ _id: 'p1', name: 'Ecolar', code: 'ECO' }] } },
  });
  await i18n.changeLanguage('vi');
});

describe('GanttChart page', () => {
  it('renders tasks, dependencies and CPM toggle cleanly', async () => {
    renderWithProviders(<GanttChart />);
    const titleMatches = await screen.findAllByText('Thiết kế hệ thống');
    expect(titleMatches.length).toBeGreaterThan(0);
    expect(screen.getAllByText('Mốc nghiệm thu').length).toBeGreaterThan(0);

    await userEvent.click(screen.getByRole('checkbox', { name: /Đường găng/i }));
    expect(screen.getByText(/độ dài \d+ ngày/i)).toBeInTheDocument();
  });

  it('handles malformed dates without throwing RangeError', async () => {
    state.getAllPages.mockResolvedValueOnce({
      tasks: [
        {
          _id: 't-bad',
          title: 'Task lỗi ngày',
          status: 'todo',
          priority: 'medium',
          startDate: 'not-a-date',
          endDate: 'also-invalid',
        },
      ],
      total: 1,
    });
    renderWithProviders(<GanttChart />);
    const matches = await screen.findAllByText('Task lỗi ngày');
    expect(matches.length).toBeGreaterThan(0);
  });

  it('RouteErrorBoundary renders fallback instead of blank screen when child throws', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const Broken = () => {
      throw new Error('Synthetic crash');
    };
    try {
      render(
        <RouteErrorBoundary>
          <Broken />
        </RouteErrorBoundary>
      );
      expect(screen.getByText('Không thể hiển thị trang này')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Tải lại trang' })).toBeInTheDocument();
    } finally {
      spy.mockRestore();
    }
  });
});
