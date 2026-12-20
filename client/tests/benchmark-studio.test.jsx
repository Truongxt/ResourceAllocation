import { afterEach, describe, expect, it, vi } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { authState, renderWithProviders } from './helpers.jsx';
import i18n from '../src/i18n';
import optimizationService from '../src/services/optimizationService';
import BenchmarkStudio from '../src/pages/benchmark/BenchmarkStudio';

vi.mock('../src/context/AuthContext', () => ({ useAuth: () => authState() }));
vi.mock('../src/services/optimizationService', () => ({ default: { runBenchmark: vi.fn() } }));

afterEach(() => i18n.changeLanguage('vi'));

async function runBenchmark(hybrid) {
  const results = { greedy: {}, csp: {}, genetic: { constraintViolations: 0 }, hybrid };
  optimizationService.runBenchmark.mockResolvedValueOnce({ data: { success: true, data: { results } } });
  renderWithProviders(<BenchmarkStudio />);
  await userEvent.click(screen.getByText(i18n.t('benchmark.runBenchmark')));
  const metric = await screen.findByText(i18n.t('benchmark.constraintViolations'));
  return within(metric.closest('tr')).getAllByRole('cell').at(-1);
}

describe('Benchmark Studio – Hybrid', () => {
  it('shows the API flag separately from the number of people over capacity', async () => {
    const cell = await runBenchmark({ constraintViolations: 1, overallocationCount: 3 });
    expect(cell).toHaveTextContent('1 (Có quá tải)');
    const row = screen.getByText(i18n.t('benchmark.peopleOverCapacity100')).closest('tr');
    expect(within(row).getAllByRole('cell').at(-1)).toHaveTextContent(/^3$/);
  });

  it('renders the reported number in English', async () => {
    await i18n.changeLanguage('en');
    expect(await runBenchmark({ constraintViolations: 1 })).toHaveTextContent('1 (Over capacity)');
  });

  it('shows zero only when the API reports zero', async () => {
    expect(await runBenchmark({ constraintViolations: 0 })).toHaveTextContent(/^0$/);
  });

  it('does not report success when the solver failed', async () => {
    expect(await runBenchmark({ error: 'timeout' })).toHaveTextContent('—');
  });
});
