import { describe, it, expect, vi } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import dayjs from 'dayjs';
import { renderWithProviders } from './helpers.jsx';
import SubtaskFormModal from '../src/components/tasks/SubtaskFormModal';
import resourceService from '../src/services/resourceService';
import {
  isDateOutsideParent,
  parentDateBoundsHint,
  validateSubtaskDateRange,
} from '../src/utils/taskDates';

vi.mock('../src/services/resourceService', () => ({
  default: { getAll: vi.fn().mockResolvedValue({ data: { data: { resources: [] } } }) },
}));

describe('Subtask & Parent task temporal constraints', () => {
  const parentTask = {
    _id: 'parent-1',
    title: 'Phân tích yêu cầu',
    startDate: '2026-12-01T00:00:00.000Z',
    endDate: '2026-12-25T00:00:00.000Z',
    priority: 'medium',
  };

  it('loads approved skills beyond page one and allows a custom subtask requirement', async () => {
    resourceService.getAll
      .mockResolvedValueOnce({ data: { data: { resources: [] }, pagination: { pages: 2 } } })
      .mockResolvedValueOnce({ data: { data: { resources: [
        { skills: [{ name: 'SQL', evaluationStatus: 'approved' }] },
      ] } } });
    const onSubmit = vi.fn();
    renderWithProviders(
      <SubtaskFormModal open parentTask={parentTask} onSubmit={onSubmit}
        editingSubtask={{ _id: 's1', title: 'Tạo báo cáo' }} />
    );
    await userEvent.click(screen.getByText('Thêm kỹ năng yêu cầu'));
    await userEvent.click(screen.getByRole('combobox', { name: 'Tên kỹ năng' }));
    expect(await screen.findByTitle('SQL')).toBeVisible();
    await userEvent.click(screen.getByText('Nhập kỹ năng khác…'));
    const name = screen.getByRole('textbox', { name: 'Tên kỹ năng' });
    await userEvent.type(name, '  Power BI  ');
    await userEvent.click(screen.getByRole('button', { name: 'Lưu thay đổi' }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
    expect(onSubmit.mock.calls[0][0].requiredSkills).toEqual([{ name: 'Power BI', level: 3, weight: 1 }]);
  });

  it('detects dates outside parent bounds accurately', () => {
    expect(validateSubtaskDateRange(parentTask, [dayjs('2026-12-05T00:00'), dayjs('2026-12-20T00:00')])).toBeNull();
    expect(validateSubtaskDateRange(parentTask, [dayjs('2027-01-21T00:00'), dayjs('2027-01-22T00:00')]))
      .toMatch(/vượt quá hạn chót công việc cha/);
    expect(validateSubtaskDateRange(parentTask, [dayjs('2026-11-20T00:00'), dayjs('2026-12-10T00:00')]))
      .toMatch(/sớm hơn ngày bắt đầu công việc cha/);
    expect(isDateOutsideParent(dayjs('2027-01-21'), parentTask)).toBe(true);
    expect(isDateOutsideParent(dayjs('2026-12-15'), parentTask)).toBe(false);
    expect(parentDateBoundsHint(parentTask)).toMatch(/Khung thời gian công việc cha:/);
  });

  it('rejects editing a legacy out-of-range subtask in SubtaskFormModal before calling onSubmit', async () => {
    const onSubmit = vi.fn();
    renderWithProviders(
      <SubtaskFormModal
        open
        parentTask={parentTask}
        editingSubtask={{
          _id: 'sub-1',
          title: 'Interview khách hàng',
          status: 'todo',
          priority: 'medium',
          startDate: '2027-01-21T00:00:00.000Z',
          endDate: '2027-01-22T00:00:00.000Z',
        }}
        onClose={() => {}}
        onSubmit={onSubmit}
      />
    );

    expect(await screen.findByText(/Khung thời gian công việc cha:/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Lưu thay đổi' }));
    expect(await screen.findByText(/không được vượt quá hạn chót công việc cha/)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('allows submitting a subtask within the parent timeframe', async () => {
    const onSubmit = vi.fn();
    renderWithProviders(
      <SubtaskFormModal
        open
        parentTask={parentTask}
        editingSubtask={{
          _id: 'sub-2',
          title: 'Phỏng vấn nội bộ',
          status: 'todo',
          priority: 'medium',
          startDate: '2026-12-10T00:00:00.000Z',
          endDate: '2026-12-20T00:00:00.000Z',
        }}
        onClose={() => {}}
        onSubmit={onSubmit}
      />
    );

    await userEvent.click(screen.getByRole('button', { name: 'Lưu thay đổi' }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
  });
});
