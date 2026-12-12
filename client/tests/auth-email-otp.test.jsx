import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { renderWithProviders } from './helpers';

const mockAuth = {
  login: vi.fn(),
  register: vi.fn(),
  verify2FALogin: vi.fn(),
  verifyEmailOTP: vi.fn(),
  resendEmailOTP: vi.fn(),
  clearError: vi.fn(),
  error: null,
};

vi.mock('../src/context/AuthContext', () => ({
  useAuth: () => mockAuth,
}));

vi.mock('../src/components/common/AppLogo', () => ({
  default: () => <span>OptiWork</span>,
}));

import Login from '../src/pages/auth/Login';
import Register from '../src/pages/auth/Register';

describe('Luồng xác thực Email OTP khi đăng ký và đăng nhập', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAuth.error = null;
  });

  it('Đăng nhập: yêu cầu xác thực OTP email, hỗ trợ gửi lại mã và chỉ vào hệ thống sau khi xác thực xong', async () => {
    mockAuth.login.mockResolvedValueOnce({
      success: true,
      requiresEmailOTP: true,
      otpPurpose: 'login',
      tempToken: 'login-temp-1',
      email: 'user@optiwork.vn',
      expiresInSeconds: 300,
      resendCooldownSeconds: 0,
      message: 'Mã OTP đã được gửi',
    });
    mockAuth.resendEmailOTP.mockResolvedValueOnce({
      success: true,
      tempToken: 'login-temp-2',
      resendCooldownSeconds: 60,
      message: 'Đã gửi lại mã OTP mới',
    });
    mockAuth.verifyEmailOTP.mockResolvedValueOnce({
      success: true,
      message: 'Xác thực OTP đăng nhập thành công',
    });

    const { container } = renderWithProviders(
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<div>Trang chủ hệ thống</div>} />
      </Routes>,
      { route: '/login' }
    );

    const emailInput = container.querySelector('input#email');
    const passwordInput = container.querySelector('input#password');
    fireEvent.change(emailInput, { target: { value: 'user@optiwork.vn' } });
    fireEvent.change(passwordInput, { target: { value: '123456' } });

    const submitBtn = container.querySelector('button[type="submit"]');
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText('Xác thực OTP đăng nhập')).toBeInTheDocument();
    });
    expect(screen.queryByText('Trang chủ hệ thống')).not.toBeInTheDocument();
    expect(screen.getByText('user@optiwork.vn')).toBeInTheDocument();

    // Bấm gửi lại mã OTP để cập nhật tempToken mới
    const resendBtn = screen.getByRole('button', { name: /Gửi lại mã OTP/i });
    fireEvent.click(resendBtn);
    await waitFor(() => {
      expect(mockAuth.resendEmailOTP).toHaveBeenCalledWith('login-temp-1');
    });

    // Nhập 6 chữ số OTP vào Input.OTP như người dùng thật
    const user = userEvent.setup();
    const otpInputs = container.querySelectorAll('.ant-otp-input');
    expect(otpInputs.length).toBe(6);
    await user.click(otpInputs[0]);
    await user.keyboard('654321');

    const verifyBtn = screen.getByRole('button', { name: /Xác thực & Vào hệ thống/i });
    fireEvent.click(verifyBtn);

    await waitFor(() => {
      expect(mockAuth.verifyEmailOTP).toHaveBeenCalledWith('login-temp-2', '654321');
    });
    await waitFor(() => {
      expect(screen.getByText('Trang chủ hệ thống')).toBeInTheDocument();
    });
  });

  it('Đăng ký: không điều hướng vào hệ thống ngay mà chuyển sang bước xác thực OTP email trước', async () => {
    mockAuth.register.mockResolvedValueOnce({
      success: true,
      requiresEmailOTP: true,
      otpPurpose: 'register',
      tempToken: 'register-temp-1',
      email: 'newuser@optiwork.vn',
      expiresInSeconds: 300,
      resendCooldownSeconds: 0,
      message: 'Đăng ký thành công, vui lòng xác thực OTP',
    });
    mockAuth.verifyEmailOTP.mockResolvedValueOnce({
      success: true,
      message: 'Xác thực email thành công',
    });

    const { container } = renderWithProviders(
      <Routes>
        <Route path="/register" element={<Register />} />
        <Route path="/" element={<div>Trang chủ hệ thống</div>} />
      </Routes>,
      { route: '/register' }
    );

    fireEvent.change(container.querySelector('input#name'), { target: { value: 'Nguyễn Văn Mới' } });
    fireEvent.change(container.querySelector('input#email'), { target: { value: 'newuser@optiwork.vn' } });
    fireEvent.change(container.querySelector('input#phone'), { target: { value: '0901234567' } });
    fireEvent.change(container.querySelector('input#companyName'), { target: { value: 'Công ty Mới' } });
    fireEvent.change(container.querySelector('input#password'), { target: { value: '123456' } });
    fireEvent.change(container.querySelector('input#confirmPassword'), { target: { value: '123456' } });

    const submitBtn = container.querySelector('button[type="submit"]');
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText('Xác thực Email đăng ký')).toBeInTheDocument();
    });
    expect(screen.queryByText('Trang chủ hệ thống')).not.toBeInTheDocument();
    expect(screen.getByText('newuser@optiwork.vn')).toBeInTheDocument();

    const user = userEvent.setup();
    const otpInputs = container.querySelectorAll('.ant-otp-input');
    expect(otpInputs.length).toBe(6);
    await user.click(otpInputs[0]);
    await user.keyboard('123456');

    const verifyBtn = screen.getByRole('button', { name: /Xác thực & Vào hệ thống/i });
    fireEvent.click(verifyBtn);

    await waitFor(() => {
      expect(mockAuth.verifyEmailOTP).toHaveBeenCalledWith('register-temp-1', '123456');
    });
    await waitFor(() => {
      expect(screen.getByText('Trang chủ hệ thống')).toBeInTheDocument();
    });
  });
});
