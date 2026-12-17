import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import LandingHero from '../src/pages/landing/components/LandingHero';

describe('LandingHero public introduction view', () => {
  it('renders product introduction without exposing employee names or personal workloads', () => {
    const navigate = vi.fn();
    const scrollToSection = vi.fn();

    render(
      <LandingHero
        isAuthenticated={false}
        navigate={navigate}
        scrollToSection={scrollToSection}
      />
    );

    expect(screen.getByText(/Điều phối nguồn lực\./)).toBeTruthy();
    expect(screen.getByText('48/40 h')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Đề xuất' }));
    expect(screen.queryByText('48/40 h')).toBeNull();
    expect(screen.getByText('40/40 h')).toBeTruthy();
    expect(screen.getAllByText('32/40 h')).toHaveLength(2);
    fireEvent.click(screen.getByRole('button', { name: 'Hiện tại' }));
    expect(screen.getByText('24/40 h')).toBeTruthy();
    expect(screen.getByText(/Dữ liệu nhân sự và dự án chỉ hiển thị sau khi đăng nhập tài khoản nội bộ/i)).toBeTruthy();

    // Không hiển thị tên nhân viên hay cảnh báo quá tải cá nhân ngoài trang chủ công khai
    expect(screen.queryByText(/Minh Anh/i)).toBeNull();
    expect(screen.queryByText(/Hoàng Nam/i)).toBeNull();
    expect(screen.queryByText(/Thu Hà/i)).toBeNull();
    expect(screen.queryByText(/nhân sự quá tải/i)).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: /Đăng nhập hệ thống/i }));
    expect(navigate).toHaveBeenCalledWith('/login');

    fireEvent.click(screen.getByRole('button', { name: /Khám phá tính năng/i }));
    expect(scrollToSection).toHaveBeenCalledWith('features');
  });

  it('routes authenticated users directly to workspace dashboard', () => {
    const navigate = vi.fn();

    render(
      <LandingHero
        isAuthenticated={true}
        navigate={navigate}
        scrollToSection={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Mở không gian làm việc/i }));
    expect(navigate).toHaveBeenCalledWith('/dashboard');
  });
});
