import { useState } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { authState, renderWithProviders } from './helpers.jsx';
import i18n from '../src/i18n';
import authService from '../src/services/authService';
import AppAdminModal from '../src/components/settings/AppAdminModal';
import AppPermissionsTab from '../src/components/settings/AppPermissionsTab';

const apps = [
  { key: 'work', name: 'Base Work+', color: '#2563eb' },
  { key: 'optimize', name: 'Base Optimize+', color: '#8b5cf6' },
];
const member = { _id: 'u2', name: 'An', role: 'member', appAdmins: ['work'] };

vi.mock('../src/context/AuthContext', () => ({
  useAuth: () => ({ user: { ...authState().user, isOwner: true } }),
}));
vi.mock('../src/services/authService', () => ({
  default: {
    getPermissionsMatrix: vi.fn(),
    getUsers: vi.fn(),
    getGuests: vi.fn().mockResolvedValue({ data: { guests: [] } }),
    updateUserAppAdmin: vi.fn(),
  },
}));
vi.mock('../src/services/companySettingService', () => ({
  default: { getSettings: vi.fn().mockResolvedValue({ data: {} }) },
}));

beforeEach(async () => {
  await i18n.changeLanguage('vi');
  authService.getPermissionsMatrix.mockResolvedValue({ data: { matrix: [], catalog: apps } });
  authService.getUsers.mockResolvedValue({ data: { users: [member] } });
  authService.updateUserAppAdmin.mockReset();
});

async function openDialog() {
  await userEvent.click(await screen.findByRole('button', { name: /Phân quyền/ }));
  return within(await screen.findByRole('dialog'));
}

describe('App Admin', () => {
  it('saves a grant and a revocation, then reopens with the confirmed selection', async () => {
    authService.updateUserAppAdmin.mockResolvedValue({ data: { user: { ...member, appAdmins: ['optimize'] } } });
    renderWithProviders(<AppPermissionsTab />);
    await userEvent.click(screen.getByText('Quản trị Ứng dụng (App Admin)'));
    const dialog = await openDialog();
    const work = dialog.getByRole('checkbox', { name: 'Base Work+' });
    expect(work).toBeChecked();
    await userEvent.click(work);
    await userEvent.click(dialog.getByText('Base Optimize+'));
    expect(work).not.toBeChecked();
    expect(dialog.getByRole('checkbox', { name: 'Base Optimize+' })).toBeChecked();
    await userEvent.click(dialog.getByRole('button', { name: 'Lưu quyền App Admin' }));
    expect(authService.updateUserAppAdmin).toHaveBeenCalledWith('u2', ['optimize']);
    const reopened = await openDialog();
    expect(reopened.getByRole('checkbox', { name: 'Base Work+' })).not.toBeChecked();
    expect(reopened.getByRole('checkbox', { name: 'Base Optimize+' })).toBeChecked();
    await userEvent.click(reopened.getByText('Base Work+'));
    await userEvent.click(reopened.getByText('Hủy'));
    expect((await openDialog()).getByRole('checkbox', { name: 'Base Work+' })).not.toBeChecked();
    expect(authService.updateUserAppAdmin).toHaveBeenCalledTimes(1);
  });

  it('refreshes the role when returning from the directory and shows inherited checks without saving grants', async () => {
    function Tabs() {
      const [active, setActive] = useState(true);
      return <>
        <button onClick={() => setActive(!active)}>Switch</button>
        <AppPermissionsTab active={active} />
      </>;
    }
    renderWithProviders(<Tabs />);
    await userEvent.click(screen.getByText('Quản trị Ứng dụng (App Admin)'));
    await screen.findByRole('button', { name: /Phân quyền/ });
    await userEvent.click(screen.getByText('Switch'));
    authService.getUsers.mockResolvedValue({ data: { users: [{ ...member, role: 'admin', appAdmins: [] }] } });
    await userEvent.click(screen.getByText('Switch'));
    expect(await screen.findByText('Tất cả ứng dụng theo vai trò')).toBeInTheDocument();
    const dialog = await openDialog();
    for (const app of apps) {
      const checkbox = dialog.getByRole('checkbox', { name: app.name });
      expect(checkbox).toBeChecked();
      expect(checkbox).toBeDisabled();
    }
    expect(dialog.queryByText('Lưu quyền App Admin')).not.toBeInTheDocument();
    expect(authService.updateUserAppAdmin).not.toHaveBeenCalled();
  });

  it('keeps the draft on failure and confirms only after a successful retry', async () => {
    const onSaved = vi.fn();
    const onClose = vi.fn();
    const updated = { ...member, appAdmins: [] };
    authService.updateUserAppAdmin
      .mockRejectedValueOnce({ response: { data: { message: 'Không lưu được quyền' } } })
      .mockResolvedValueOnce({ data: { user: updated } });
    renderWithProviders(<AppAdminModal user={member} apps={apps} isOwner onSaved={onSaved} onClose={onClose} />);
    const work = screen.getByRole('checkbox', { name: 'Base Work+' });
    const save = screen.getByRole('button', { name: 'Lưu quyền App Admin' });
    await userEvent.click(work);
    await userEvent.click(save);
    await screen.findByText('Không lưu được quyền');
    expect(work).not.toBeChecked();
    expect(onSaved).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
    await userEvent.click(save);
    expect(authService.updateUserAppAdmin).toHaveBeenLastCalledWith('u2', []);
    expect(onSaved).toHaveBeenCalledWith(updated);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('shows all apps for an owner even without explicit assignments', () => {
    renderWithProviders(<AppAdminModal user={{ ...member, isOwner: true, appAdmins: [] }} apps={apps} isOwner />);
    for (const checkbox of screen.getAllByRole('checkbox')) {
      expect(checkbox).toBeChecked();
      expect(checkbox).toBeDisabled();
    }
  });

  it('shows only explicit assignments to a viewer who cannot grant access', async () => {
    await i18n.changeLanguage('en');
    renderWithProviders(<AppAdminModal user={{ ...member, role: 'project_manager' }} apps={apps} isOwner={false} />);
    expect(screen.getByRole('checkbox', { name: 'Base Work+' })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'Base Optimize+' })).not.toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'Base Work+' })).toBeDisabled();
    expect(screen.queryByText('Save permissions')).not.toBeInTheDocument();
  });
});
