import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders, authState } from './helpers.jsx';
import i18n from '../src/i18n';

const mocks = vi.hoisted(() => ({ resources: vi.fn(), departments: vi.fn(), update: vi.fn() }));
vi.mock('../src/context/AuthContext', async (importOriginal) => ({
  ...(await importOriginal()),
  useAuth: () => authState(),
}));
vi.mock('../src/services/resourceService', () => ({ default: { getAll: mocks.resources, update: mocks.update,
  getPendingEvaluations: async () => ({ data: { data: { resources: [], total: 0 } } }),
  getWorkloadProductivity: async () => ({ data: { data: { departments: [], resources: [] } } }),
} }));
vi.mock('../src/services/departmentService', () => ({ default: { getAll: mocks.departments } }));
const { default: Resources } = await import('../src/pages/resources/Resources');
const person = (id, name, workload, availability = 'available', unavailablePeriods = []) => ({
  _id: id, user: { name }, position: 'Developer', maxCapacity: 40, capacity: 40, fte: 1,
  utilizationRate: workload / 40 * 100, currentWorkload: workload, isOverloaded: workload > 40,
  availability, skills: [], unavailablePeriods,
});
beforeEach(async () => {
  await i18n.changeLanguage('vi');
  mocks.update.mockReset();
  mocks.update.mockResolvedValue({ data: { success: true } });
  mocks.departments.mockResolvedValue({ data: { data: { departments: [] } } });
  mocks.resources.mockImplementation(async ({ page = 1 }) => ({ data: {
    pagination: { pages: 2 }, data: { resources: page === 1 ? [
      person('1', 'Người còn thời gian', 20),
      person('2', 'Người nghỉ', 0, 'unavailable', [
        { startDate: '2026-12-17T00:00:00.000Z', endDate: '2026-12-22T23:59:59.999Z', reason: 'em bệnh' },
      ]),
    ] : [person('3', 'Người quá tải', 48)] },
  } }));
});
describe('Resource workload filters', () => {
  it('finds overload beyond the first API page and excludes unavailable people from remaining capacity', async () => {
    renderWithProviders(<Resources />, { route: '/resources?workload=overloaded' });
    expect(await screen.findByText('Người quá tải')).toBeInTheDocument();
    expect(screen.getByText('Vượt 8 giờ so với khả năng làm việc')).toBeInTheDocument();
    expect(screen.queryByText('Người còn thời gian')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Còn khả năng nhận việc' }));
    await waitFor(() => expect(screen.getByText('Người còn thời gian')).toBeInTheDocument());
    expect(screen.queryByText('Người quá tải')).not.toBeInTheDocument();
    expect(screen.queryByText('Người nghỉ')).not.toBeInTheDocument();
  });

  it('preserves and saves leave periods when admin submits ResourceLeaveModal', async () => {
    renderWithProviders(<Resources />, { route: '/resources' });
    await userEvent.click(await screen.findByRole('tab', { name: /Nhân sự/ }));
    expect(await screen.findByText('Người nghỉ')).toBeInTheDocument();

    const row = screen.getByText('Người nghỉ').closest('tr');
    const leaveBtn = row.querySelector('button .anticon-calendar').closest('button');
    await userEvent.click(leaveBtn);

    expect(await screen.findByDisplayValue('em bệnh')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Lưu lịch nghỉ' }));

    await waitFor(() => expect(mocks.update).toHaveBeenCalledTimes(1));
    const [resourceId, payload] = mocks.update.mock.calls[0];
    expect(resourceId).toBe('2');
    expect(payload.unavailablePeriods).toHaveLength(1);
    expect(payload.unavailablePeriods[0].reason).toBe('em bệnh');
    expect(payload.unavailablePeriods[0].startDate).toBeTruthy();
    expect(payload.unavailablePeriods[0].endDate).toBeTruthy();
  });
});
