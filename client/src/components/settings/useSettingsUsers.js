import { useCallback, useEffect, useRef, useState } from 'react';
import { message } from 'antd';
import { t } from 'i18next';
import authService from '../../services/authService';

// Ant Design keeps both settings tabs mounted. Refresh on return so a role or
// delegation changed in the other tab isn't read from a previous visit.
export default function useSettingsUsers(active) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const request = useRef(0);

  const loadUsers = useCallback(async () => {
    const id = ++request.current;
    setLoading(true);
    try {
      const res = await authService.getUsers();
      if (id === request.current) setUsers(res.data.users);
    } catch (error) {
      if (id !== request.current) return;
      setUsers([]);
      message.error(error.response?.data?.message || t('settings.unableToLoadAccounts'));
    } finally {
      if (id === request.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (active) loadUsers();
    return () => { request.current += 1; };
  }, [active, loadUsers]);

  const updateAppAdmins = ({ _id, appAdmins }) => {
    setUsers((list) => list.map((user) => user._id === _id ? { ...user, appAdmins } : user));
  };

  return { users, loading, loadUsers, updateAppAdmins };
}
