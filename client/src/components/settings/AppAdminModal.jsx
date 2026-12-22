import React, { useState } from 'react';
import { Button, Checkbox, Modal, Tag, Typography, message } from 'antd';
import { useTranslation } from 'react-i18next';
import authService from '../../services/authService';

// System-wide access does not create individual grants in User.appAdmins.
export const hasSystemAdminRole = (user) => user.isOwner || user.role === 'admin';

export default function AppAdminModal({ user, apps, isOwner, onSaved, onClose }) {
  const { t } = useTranslation();
  const [selected, setSelected] = useState(() => user.appAdmins || []);
  const [saving, setSaving] = useState(false);
  const inherited = hasSystemAdminRole(user);
  const editable = isOwner && !inherited;
  const dirty = apps.some(({ key }) => selected.includes(key) !== Boolean(user.appAdmins?.includes(key)));

  const save = async () => {
    if (!editable || !dirty || saving) return;
    setSaving(true);
    try {
      const { data } = await authService.updateUserAppAdmin(user._id, selected);
      onSaved(data.user);
      message.success(t('settings.appAdministratorPermissionsUpdatedFor', { value1: user.name }));
      onClose();
    } catch (error) {
      message.error(error.response?.data?.message || t('settings.unableToUpdateAppAdministratorPermissions'));
      setSaving(false);
    }
  };

  return (
    <Modal
      open
      width={560}
      title={t('settings.assignAppAdministratorPermissionsTo', { value1: user.name })}
      onCancel={() => { if (!saving) onClose(); }}
      onOk={save}
      confirmLoading={saving}
      okButtonProps={{ disabled: !dirty }}
      okText={t('settings.savePermissions')}
      cancelText={t('common.cancel')}
      footer={editable ? undefined : <Button onClick={onClose}>{t('common.close')}</Button>}
    >
      <Typography.Paragraph type="secondary">
        {inherited
          ? t('settings.appAdminInheritedHint', { role: user.isOwner ? 'Owner' : 'Admin' })
          : isOwner ? t('settings.appAdminSelectionHint') : t('settings.appAdminOwnerOnly')}
      </Typography.Paragraph>
      <div style={{ display: 'grid', gap: 10 }}>
        {apps.map((app) => {
          const checked = inherited || selected.includes(app.key);
          return (
            <Checkbox
              key={app.key}
              aria-label={app.name}
              checked={checked}
              disabled={!editable || saving}
              onChange={({ target }) => setSelected((keys) => target.checked
                ? [...keys, app.key]
                : keys.filter((key) => key !== app.key))}
              style={{
                display: 'flex', alignItems: 'center', padding: '12px 16px', borderRadius: 10,
                border: checked ? '1px solid #2563eb' : '1px solid #94a3b866',
                background: checked ? 'rgba(37, 99, 235, 0.08)' : undefined,
              }}
            >
              <Typography.Text strong>{app.name}</Typography.Text>
              <Tag color={checked ? 'success' : 'default'} style={{ marginInlineStart: 8 }}>
                {inherited ? t('settings.appAdminViaRole') : checked ? t('settings.selected') : t('settings.notAssigned')}
              </Tag>
              <Typography.Text type="secondary" style={{ display: 'block', fontSize: 12 }}>
                {app.tagline}
              </Typography.Text>
            </Checkbox>
          );
        })}
      </div>
    </Modal>
  );
}
