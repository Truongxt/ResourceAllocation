import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders, authState } from './helpers.jsx';
import i18n from '../src/i18n';
import OptimizationCompareView from '../src/components/optimization/OptimizationCompareView';

const mocks = vi.hoisted(() => ({
  getAllProjects: vi.fn(),
  getHistory: vi.fn(),
  getReadiness: vi.fn(),
  compare: vi.fn(),
}));

vi.mock('../src/context/AuthContext', () => ({ useAuth: () => authState() }));
vi.mock('../src/services/projectService', () => ({ default: { getAll: mocks.getAllProjects } }));
vi.mock('../src/services/optimizationService', () => ({
  default: {
    getHistory: mocks.getHistory,
    getReadiness: mocks.getReadiness,
    compare: mocks.compare,
  },
}));

const { default: Optimization } = await import('../src/pages/optimization/Optimization');

const comparisonPayload = {
  results: [
    {
      _id: 'r1',
      algorithm: 'genetic',
      status: 'completed',
      createdAt: '2026-11-28T00:00:00.000Z',
      taskCount: 2,
      resourceCount: 2,
      isApplied: false,
    },
    {
      _id: 'r2',
      algorithm: 'hybrid',
      status: 'completed',
      createdAt: '2026-11-28T01:00:00.000Z',
      taskCount: 2,
      resourceCount: 2,
      isApplied: false,
    },
  ],
  metrics: [
    { key: 'fitness', digits: 4, higherIsBetter: true, values: [0.8123, 0.9012], bestIndex: 1 },
  ],
  assignments: {
    total: 1,
    comparable: 1,
    agreed: 0,
    agreementRate: 0,
    rows: [
      {
        task: 't1',
        taskTitle: 'Thiết kế API',
        comparable: true,
        agreed: false,
        cells: [
          { resource: 'u1', resourceName: 'An', skillMatch: 80 },
          { resource: 'u2', resourceName: 'Bình', skillMatch: 95 },
        ],
      },
    ],
  },
  warnings: [],
};

beforeEach(async () => {
  await i18n.changeLanguage('vi');
  mocks.getAllProjects.mockResolvedValue({ data: { data: { projects: [{ _id: 'p1', name: 'Ecolar' }] } } });
  mocks.getHistory.mockResolvedValue({
    data: {
      data: {
        results: comparisonPayload.results.map((r) => ({ ...r, fitness: r.algorithm === 'hybrid' ? 0.9012 : 0.8123 })),
      },
    },
  });
  mocks.getReadiness.mockResolvedValue({ data: { data: { totalTasks: 2, unassignedTasks: 1, totalResources: 2 } } });
  mocks.compare.mockResolvedValue({ data: { data: { comparison: comparisonPayload } } });
});

describe('Optimization compare flow', () => {
  it('handles nested { comparison } response when comparing runs without crashing', async () => {
    renderWithProviders(<Optimization />);
    await userEvent.click(await screen.findByText(/Lịch sử chạy/));

    const checkboxes = await screen.findAllByRole('checkbox');
    await userEvent.click(checkboxes[1]);
    await userEvent.click(checkboxes[2]);

    await userEvent.click(screen.getByRole('button', { name: /So sánh đối sánh \(2\)/ }));
    await waitFor(() => expect(mocks.compare).toHaveBeenCalledWith(['r1', 'r2']));
    expect(await screen.findByText('Thiết kế API')).toBeInTheDocument();
    expect(screen.getByText('Bình')).toBeInTheDocument();
  });

  it('does not crash when OptimizationCompareView receives empty or nested comparison object', () => {
    const { rerender } = renderWithProviders(<OptimizationCompareView benchmark={{}} t={(k) => k} />);
    expect(screen.getByText('optimization.benchmarkHint')).toBeInTheDocument();

    rerender(<OptimizationCompareView benchmark={{ comparison: comparisonPayload }} t={(k) => k} />);
    expect(screen.getByText('Thiết kế API')).toBeInTheDocument();
  });
});
