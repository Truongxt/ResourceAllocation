import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders, authState } from './helpers.jsx';
import i18n from '../src/i18n';

const state = vi.hoisted(() => ({
  auth: null,
  getUtilization: vi.fn(),
  getTaskAnalytics: vi.fn(),
  getWorkloadTrend: vi.fn(),
  getPerformance: vi.fn(),
}));

vi.mock('../src/context/AuthContext', () => ({ useAuth: () => state.auth }));
vi.mock('../src/services/analyticsService', () => ({
  default: {
    getUtilization: state.getUtilization,
    getTaskAnalytics: state.getTaskAnalytics,
    getWorkloadTrend: state.getWorkloadTrend,
    getPerformance: state.getPerformance,
  },
}));
vi.mock('../src/services/optimizationService', () => ({
  default: { getHistory: vi.fn().mockResolvedValue({ data: { data: { results: [] } } }) },
}));

const { default: Reports } = await import('../src/pages/reports/Reports');

beforeEach(async () => {
  state.auth = authState();
  state.getUtilization.mockReset().mockResolvedValue({
    data: {
      data: {
        summary: { totalResources: 3, avgUtilization: 45, overloaded: 0, highBurnout: 0 },
        resources: [
          { id: 'r1', name: 'Lan', department: 'IT', position: 'PM', capacity: 40, workload: 10, utilization: 25, burnoutRisk: 'low', taskCount: 1 },
        ],
        departments: [{ name: 'IT', count: 1, utilization: 25 }],
      },
    },
  });
  state.getTaskAnalytics.mockReset().mockResolvedValue({
    data: {
      data: {
        byProject: [{ projectId: 'p1', _id: 'p1', projectName: 'Ecolar', count: 2, done: 0, totalHours: 16, completion: 0 }],
        byStatus: [{ _id: 'todo', count: 2 }],
        hours: { estimated: 16, actual: 0, efficiency: 0 },
      },
    },
  });
  state.getWorkloadTrend.mockReset().mockResolvedValue({
    data: {
      data: {
        trend: {
          granularity: 'week',
          buckets: [{ key: '2026-W49', start: '2026-11-30' }],
          totals: [{ load: 10, capacity: 40 }],
          resources: [{ _id: 'r1', name: 'Lan', position: 'PM', peakUtilization: 25, load: [10], capacity: [40] }],
          excluded: { unscheduledHours: 0, unassignedHours: 0 },
        },
      },
    },
  });
  state.getPerformance.mockReset().mockResolvedValue({
    data: { data: { resources: [], totals: { total: 0, onTimeRate: null, late: 0, overdue: 0, failed: 0 } } },
  });
  await i18n.changeLanguage('vi');
});

// Spin phủ `pointer-events: none` lên cả trang và gỡ ra sau khi số liệu đã hiện, nên thấy chữ chưa chắc đã bấm được tab.
const openTab = async (name) => {
  await waitFor(() => expect(document.querySelector('.ant-spin-spinning')).not.toBeInTheDocument());
  await userEvent.click(screen.getByRole('tab', { name }));
};

describe('Reports page', () => {
  it('renders utilization, departments, projects, trend and performance tabs cleanly', async () => {
    renderWithProviders(<Reports />);
    expect(await screen.findByText('Lan')).toBeInTheDocument();

    await openTab(/Phân bổ theo Phòng ban/i);
    expect((await screen.findAllByText(/25%/)).length).toBeGreaterThan(0);

    await openTab(/Báo cáo Dự án/i);
    expect((await screen.findAllByText('Ecolar')).length).toBeGreaterThan(0);

    await openTab(/Xu hướng theo thời gian/i);
    expect((await screen.findAllByText('Lan')).length).toBeGreaterThan(0);
  });

  it('survives malformed trend buckets/excluded or missing fields without crashing', async () => {
    state.getWorkloadTrend.mockResolvedValueOnce({
      data: {
        data: {
          trend: {
            granularity: 'week',
            buckets: [{ key: 'b1', start: 'bad-date' }],
            totals: [{ load: 5, capacity: 0 }],
            resources: [{ _id: 'r1', name: 'Lan', load: [5], capacity: [0] }],
          },
        },
      },
    });
    renderWithProviders(<Reports />);
    expect(await screen.findByText('Lan')).toBeInTheDocument();
    await openTab(/Xu hướng theo thời gian/i);
    expect((await screen.findAllByText('Lan')).length).toBeGreaterThan(1);
  });
});

describe('Reports page CSV export', () => {
  const originalUrl = { create: URL.createObjectURL, revoke: URL.revokeObjectURL };
  let files;

  const readText = (blob) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsText(blob);
  });
  const exportButton = () => screen.getByRole('button', { name: /Xuất CSV/ });

  beforeEach(() => {
    files = [];
    URL.createObjectURL = (blob) => { files.push(blob); return 'blob:report'; };
    URL.revokeObjectURL = () => {};
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  });

  afterEach(() => {
    URL.createObjectURL = originalUrl.create;
    URL.revokeObjectURL = originalUrl.revoke;
    vi.restoreAllMocks();
  });

  it('exports the department breakdown shown on the departments tab', async () => {
    renderWithProviders(<Reports />);
    await screen.findByText('Lan');
    await openTab(/Phân bổ theo Phòng ban/i);
    await userEvent.click(exportButton());

    expect(files).toHaveLength(1);
    expect(await readText(files[0])).toContain('"IT",1,25');
  });

  it('exports each person on the performance tab', async () => {
    state.getPerformance.mockResolvedValue({
      data: {
        data: {
          people: [{
            user: { _id: 'u1', name: 'Minh' }, department: 'IT', total: 6, onTime: 3, late: 1, failed: 0,
            overdue: 2, pendingReview: 0, extensions: 1, onTimeRate: 75,
          }],
          totals: { total: 6, onTimeRate: 75, late: 1, overdue: 2, failed: 0 },
        },
      },
    });
    renderWithProviders(<Reports />);
    await screen.findByText('Lan');
    await openTab(/Kết quả theo người/i);
    await screen.findByText('Minh');
    await userEvent.click(exportButton());

    expect(files).toHaveLength(1);
    expect(await readText(files[0])).toContain('"Minh","IT",6,3,1,0,2,0,1,75');
  });

  it('keeps the button disabled until the open tab has data', async () => {
    let finishLoading;
    const response = await state.getUtilization();
    state.getUtilization.mockReturnValue(new Promise((resolve) => { finishLoading = () => resolve(response); }));
    renderWithProviders(<Reports />);
    expect(exportButton()).toBeDisabled();

    finishLoading();
    await waitFor(() => expect(exportButton()).toBeEnabled());

    // Tab kết quả theo người ở đây không có ai trong kỳ, nên không có gì để xuất
    await openTab(/Kết quả theo người/i);
    await waitFor(() => expect(exportButton()).toBeDisabled());
  });
});
