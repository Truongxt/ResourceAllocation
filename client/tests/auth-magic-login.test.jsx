import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, waitFor, fireEvent } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import { renderWithProviders } from './helpers';

const mockAuth = {
  loginWithMagicToken: vi.fn(),
};

vi.mock('../src/context/AuthContext', () => ({
  useAuth: () => mockAuth,
}));

vi.mock('../src/components/common/AppLogo', () => ({
  default: () => <span>OptiWork</span>,
}));

import MagicLogin from '../src/pages/auth/MagicLogin';

describe('Trang đăng nhập nhanh từ email cấp tài khoản (MagicLogin)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('Tự động đăng nhập và chuyển thẳng vào trang chủ khi token hợp lệ', async () => {
    const validToken = 'a'.repeat(64);
    mockAuth.loginWithMagicToken.mockResolvedValueOnce({
      success: true,
      message: 'Đăng nhập nhanh thành công!',
    });

    renderWithProviders(
      <Routes>
        <Route path="/auth/magic-login" element={<MagicLogin />} />
        <Route path="/" element={<div>Trang chủ Dashboard</div>} />
      </Routes>,
      { route: `/auth/magic-login?token=${validToken}` }
    );

    await waitFor(() => {
      expect(mockAuth.loginWithMagicToken).toHaveBeenCalledTimes(1);
      expect(mockAuth.loginWithMagicToken).toHaveBeenCalledWith(validToken);
    });
    await waitFor(() => {
      expect(screen.getByText('Trang chủ Dashboard')).toBeInTheDocument();
    });
  });

  it('Hiển thị lỗi rõ ràng và nút về trang đăng nhập khi liên kết hết hạn hoặc đã dùng', async () => {
    const expiredToken = 'b'.repeat(64);
    mockAuth.loginWithMagicToken.mockResolvedValueOnce({
      success: false,
      message: 'Liên kết đăng nhập đã được sử dụng hoặc hết hạn.',
    });

    renderWithProviders(
      <Routes>
        <Route path="/auth/magic-login" element={<MagicLogin />} />
        <Route path="/login" element={<div>Trang đăng nhập</div>} />
      </Routes>,
      { route: `/auth/magic-login?token=${expiredToken}` }
    );

    await waitFor(() => {
      expect(screen.getByText('Không thể đăng nhập bằng liên kết này')).toBeInTheDocument();
    });
    expect(screen.getByText('Liên kết đăng nhập đã được sử dụng hoặc hết hạn.')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Đi tới trang đăng nhập/i }));
    await waitFor(() => {
      expect(screen.getByText('Trang đăng nhập')).toBeInTheDocument();
    });
  });

  it('Báo lỗi ngay mà không gọi API khi URL thiếu token', async () => {
    renderWithProviders(
      <Routes>
        <Route path="/auth/magic-login" element={<MagicLogin />} />
      </Routes>,
      { route: '/auth/magic-login' }
    );

    await waitFor(() => {
      expect(screen.getByText(/thiếu mã xác thực/i)).toBeInTheDocument();
    });
    expect(mockAuth.loginWithMagicToken).not.toHaveBeenCalled();
  });
});
