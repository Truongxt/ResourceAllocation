/**
 * Màn Báo cáo đọc đúng tên trường của `GET /analytics/utilization`: `utilization` là số,
 * `department` là chuỗi. Bản trước đọc `utilizationRate` và `department.name` nên ai cũng
 * 0% và mọi phòng ban bị gộp thành "Chung".
 */
import React from 'react';
import { screen, fireEvent } from '@testing-library/react-native';
import { renderWithTheme } from './helpers';

jest.mock('../src/api/analyticsApi', () => ({
  __esModule: true,
  default: { getDashboard: jest.fn(), getUtilization: jest.fn() },
}));

import analyticsApi from '../src/api/analyticsApi';
import ReportsScreen from '../src/screens/reports/ReportsScreen';

const row = (id, department, workload, utilization) => ({
  _id: id, name: `Người ${id}`, department, position: 'Dev',
  capacity: 40, workload, utilization, burnoutRisk: 'low', unscheduledWorkload: 0,
});

beforeEach(() => {
  analyticsApi.getDashboard.mockReset().mockResolvedValue({ data: { data: {} } });
  analyticsApi.getUtilization.mockReset().mockResolvedValue({
    data: { data: { resources: [row('a', 'Kỹ thuật', 30, 75), row('b', 'Thiết kế', 10, 25)] } },
  });
});

test('tính tải trung bình và tách phòng ban từ dữ liệu máy chủ', async () => {
  renderWithTheme(<ReportsScreen navigation={{ navigate: jest.fn() }} />);
  await screen.findByText('Người a');
  expect(screen.getByText('50%')).toBeTruthy();

  fireEvent.press(screen.getByText('Theo Phòng ban (2)'));
  expect(screen.getByText('Kỹ thuật')).toBeTruthy();
  expect(screen.getByText('75% tải')).toBeTruthy();
  expect(screen.getByText('25% tải')).toBeTruthy();
});
