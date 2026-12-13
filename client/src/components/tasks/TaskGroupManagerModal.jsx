import { t as translate } from 'i18next';
import React, { useState, useEffect, useCallback } from 'react';
import {
  Modal,
  Button,
  Input,
  Space,
  Tag,
  List,
  Popconfirm,
  message,
  Typography,
  Card,
  Spin,
  Empty,
  Tooltip,
  Progress,
} from 'antd';
import {
  AppstoreOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  CheckOutlined,
  CloseOutlined,
  FolderOutlined,
} from '@ant-design/icons';
import taskGroupService from '../../services/taskGroupService';
import { useTheme } from '../../context/ThemeContext';

const { Text } = Typography;

const COLOR_PRESETS = [
  { color: '#3b82f6', get label() { return translate('tasks.blue'); } },
  { color: '#1e3a8a', label: 'Xanh Navy' },
  { color: '#10b981', get label() { return translate('tasks.green'); } },
  { color: '#f59e0b', get label() { return translate('tasks.amber'); } },
  { color: '#ef4444', get label() { return translate('tasks.red'); } },
  { color: '#ec4899', get label() { return translate('tasks.pink'); } },
  { color: '#475569', label: 'Xanh Slate' },
  { color: '#06b6d4', get label() { return translate('tasks.cyan'); } },
  { color: '#64748b', get label() { return translate('tasks.slate'); } },
];

export default function TaskGroupManagerModal({
  open,
  onClose,
  projectId,
  projectName = '',
  onGroupsUpdated,
}) {
  const { isDark } = useTheme();
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);

  // Form tạo mới
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState('#3b82f6');

  // Trạng thái sửa đổi inline
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editColor, setEditColor] = useState('#3b82f6');
  const [savingEdit, setSavingEdit] = useState(false);

  // Tải danh sách nhóm
  const loadGroups = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    try {
      const res = await taskGroupService.getByProject(projectId);
      const list = res.data?.data?.groups || [];
      setGroups(list);
      if (onGroupsUpdated) onGroupsUpdated(list);
    } catch {
      message.error(translate('tasks.unableToLoadTaskGroups'));
    } finally {
      setLoading(false);
    }
  }, [projectId, onGroupsUpdated]);

  useEffect(() => {
    if (open && projectId) {
      loadGroups();
      setNewName('');
      setNewColor('#3b82f6');
      setEditingId(null);
    }
  }, [open, projectId, loadGroups]);

  // Thêm nhóm mới
  const handleCreate = async () => {
    if (!newName.trim()) {
      message.warning(translate('tasks.enterATaskGroupName'));
      return;
    }
    setCreating(true);
    try {
      await taskGroupService.create({
        name: newName.trim(),
        color: newColor,
        project: projectId,
      });
      message.success(translate('tasks.taskGroupAdded'));
      setNewName('');
      loadGroups();
    } catch (err) {
      message.error(err.response?.data?.message || translate('tasks.unableToCreateTaskGroup'));
    } finally {
      setCreating(false);
    }
  };

  // Bắt đầu sửa inline
  const startEdit = (item) => {
    setEditingId(item._id);
    setEditName(item.name);
    setEditColor(item.color || '#3b82f6');
  };

  // Lưu sửa đổi
  const handleSaveEdit = async () => {
    if (!editName.trim()) {
      message.warning(translate('tasks.groupNameIsRequired'));
      return;
    }
    setSavingEdit(true);
    try {
      await taskGroupService.update(editingId, {
        name: editName.trim(),
        color: editColor,
      });
      message.success(translate('tasks.taskGroupUpdated'));
      setEditingId(null);
      loadGroups();
    } catch (err) {
      message.error(err.response?.data?.message || translate('tasks.unableToUpdateTaskGroup'));
    } finally {
      setSavingEdit(false);
    }
  };

  // Xóa nhóm
  const handleDelete = async (id) => {
    try {
      await taskGroupService.delete(id);
      message.success(translate('tasks.groupDeletedItsTasksAreNowUngrouped'));
      loadGroups();
    } catch (err) {
      message.error(err.response?.data?.message || translate('tasks.unableToDeleteTaskGroup'));
    }
  };

  // Đóng / Mở nhóm (Bài 60)
  const handleToggleOpen = async (item) => {
    try {
      const res = await taskGroupService.toggleOpen(item._id);
      message.success(res.data?.message || translate('tasks.groupStatusUpdated'));
      loadGroups();
    } catch (err) {
      message.error(err.response?.data?.message || translate('tasks.unableToUpdateStatus'));
    }
  };

  const subtleBg = isDark ? '#18181b' : '#f8fafc';
  const borderColor = isDark ? '#27272a' : '#e2e8f0';

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={[
        <Button key="close" type="primary" onClick={onClose}>
          {translate('common.close')}
        </Button>,
      ]}
      title={
        <Space>
          <AppstoreOutlined style={{ color: '#3b82f6' }} />
          <span>
            {translate('tasks.manageTaskGroups')} {projectName ? `— ${projectName}` : ''}
          </span>
        </Space>
      }
      width={640}
      destroyOnHidden
    >
      <div style={{ padding: '8px 0' }}>
        {/* Khối tạo nhóm mới */}
        <Card
          size="small"
          style={{
            background: subtleBg,
            borderColor,
            borderRadius: 10,
            marginBottom: 20,
          }}
        >
          <Text strong style={{ fontSize: 13, display: 'block', marginBottom: 8 }}>
            {translate('tasks.addTaskGroupToProject')}
          </Text>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 10 }}>
            <Input
              placeholder={translate('tasks.exampleUiDesignSprint1')}
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onPressEnter={handleCreate}
              style={{ flex: 1, borderRadius: 6 }}
            />
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleCreate}
              loading={creating}
              style={{ borderRadius: 6 }}
            >
              {translate('tasks.addGroup')}
            </Button>
          </div>

          {/* Preset màu sắc */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{translate('tasks.color2')}</span>
            {COLOR_PRESETS.map((p) => (
              <button
                type="button"
                key={p.color}
                onClick={() => setNewColor(p.color)}
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 6,
                  backgroundColor: p.color,
                  border: newColor === p.color ? '2px solid #fff' : '2px solid transparent',
                  outline: newColor === p.color ? `2px solid ${p.color}` : 'none',
                  cursor: 'pointer',
                  padding: 0,
                  transition: 'transform 120ms ease',
                  transform: newColor === p.color ? 'scale(1.15)' : 'scale(1)',
                }}
                title={p.label}
              />
            ))}
            <input
              type="color"
              value={newColor}
              onChange={(e) => setNewColor(e.target.value)}
              style={{
                width: 24,
                height: 24,
                padding: 0,
                border: 'none',
                borderRadius: 4,
                cursor: 'pointer',
                background: 'transparent',
              }}
              title={translate('tasks.customColor')}
            />
            <Tag color={newColor} style={{ marginLeft: 6, borderRadius: 4, fontSize: 11 }}>
              {translate('tasks.reassign.preview')}
            </Tag>
          </div>
        </Card>

        {/* Danh sách nhóm hiện có */}
        <div style={{ marginBottom: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text strong style={{ fontSize: 13 }}>
            {translate('tasks.taskGroups')}{groups.length})
          </Text>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {translate('tasks.groupsAreShownInTheirConfiguredOrder')}
          </Text>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '32px 0' }}>
            <Spin tip={translate('tasks.loadingGroups')} />
          </div>
        ) : groups.length === 0 ? (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={translate('tasks.noGroupsYetAddAGroupAbove')}
            style={{ margin: '24px 0' }}
          />
        ) : (
          <List
            size="small"
            dataSource={groups}
            renderItem={(item, index) => {
              const isEditing = editingId === item._id;

              if (isEditing) {
                return (
                  <List.Item
                    key={item._id}
                    style={{
                      background: subtleBg,
                      border: `1px solid ${borderColor}`,
                      borderRadius: 8,
                      padding: '10px 12px',
                      marginBottom: 8,
                    }}
                  >
                    <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        <Input
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          onPressEnter={handleSaveEdit}
                          style={{ flex: 1, borderRadius: 6 }}
                          autoFocus
                        />
                        <Button
                          type="primary"
                          size="small"
                          icon={<CheckOutlined />}
                          onClick={handleSaveEdit}
                          loading={savingEdit}
                        >
                          {translate('common.save')}
                        </Button>
                        <Button
                          size="small"
                          icon={<CloseOutlined />}
                          onClick={() => setEditingId(null)}
                        >
                          {translate('optimizationReview.cancel')}
                        </Button>
                      </div>

                      {/* Chọn màu khi sửa */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{translate('tasks.color')}</span>
                        {COLOR_PRESETS.map((p) => (
                          <button
                            type="button"
                            key={p.color}
                            onClick={() => setEditColor(p.color)}
                            style={{
                              width: 18,
                              height: 18,
                              borderRadius: 4,
                              backgroundColor: p.color,
                              border: editColor === p.color ? '2px solid #fff' : '1px solid transparent',
                              outline: editColor === p.color ? `2px solid ${p.color}` : 'none',
                              cursor: 'pointer',
                              padding: 0,
                            }}
                            title={p.label}
                          />
                        ))}
                        <input
                          type="color"
                          value={editColor}
                          onChange={(e) => setEditColor(e.target.value)}
                          style={{
                            width: 20,
                            height: 20,
                            padding: 0,
                            border: 'none',
                            cursor: 'pointer',
                            background: 'transparent',
                          }}
                        />
                      </div>
                    </div>
                  </List.Item>
                );
              }

              return (
                <List.Item
                  key={item._id}
                  style={{
                    background: isDark ? 'var(--surface-card)' : '#ffffff',
                    border: `1px solid ${borderColor}`,
                    borderRadius: 8,
                    padding: '8px 12px',
                    marginBottom: 6,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    opacity: item.isOpen === false ? 0.75 : 1,
                  }}
                >
                  <Space style={{ minWidth: 0, flex: 1 }}>
                    <span style={{ color: 'var(--text-muted)', fontSize: 12, width: 18 }}>
                      {index + 1}.
                    </span>
                    <span
                      style={{
                        display: 'inline-block',
                        width: 10,
                        height: 10,
                        borderRadius: 3,
                        backgroundColor: item.color || '#3b82f6',
                        flexShrink: 0,
                      }}
                    />
                    <Text strong style={{ fontSize: 13, color: item.color || '#3b82f6' }}>
                      {item.name}
                    </Text>
                    {item.isOpen === false && (
                      <Tag color="default" style={{ fontSize: 10, borderRadius: 4, margin: 0 }}>
                        {translate('tasks.closed')}
                      </Tag>
                    )}
                  </Space>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    {/* Thống kê tiến độ nhóm (Bài 25, 40) */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 140 }}>
                      <Progress
                        percent={item.progress || 0}
                        size="small"
                        style={{ width: 70, margin: 0 }}
                        strokeColor={item.color || '#3b82f6'}
                      />
                      <Text type="secondary" style={{ fontSize: 11, whiteSpace: 'nowrap' }}>
                        {item.completedTasks || 0}/{item.totalTasks || 0} {translate('resources.tasks2')}
                      </Text>
                    </div>

                    <Space size={4}>
                      {/* Đóng / Mở nhóm (Bài 60) */}
                      <Tooltip title={item.isOpen !== false ? translate('tasks.closeTaskGroup') : translate('tasks.reopenTaskGroup')}>
                        <Button
                          size="small"
                          type={item.isOpen !== false ? 'default' : 'dashed'}
                          style={{
                            fontSize: 11,
                            height: 24,
                            padding: '0 8px',
                            color: item.isOpen !== false ? '#10b981' : '#f59e0b',
                            borderColor: item.isOpen !== false ? '#86efac' : '#fcd34d',
                          }}
                          onClick={() => handleToggleOpen(item)}
                        >
                          {item.isOpen !== false ? translate('tasks.open') : translate('tasks.closeTemporarily')}
                        </Button>
                      </Tooltip>

                      <Tooltip title={translate('tasks.editNameAndColor')}>
                        <Button
                          type="text"
                          size="small"
                          icon={<EditOutlined />}
                          onClick={() => startEdit(item)}
                        />
                      </Tooltip>
                      <Popconfirm
                        title={translate('tasks.deleteThisGroup')}
                        description={translate('tasks.tasksInThisGroupWillBecomeUngrouped')}
                        okText={translate('common.delete')}
                        cancelText={translate('optimizationReview.cancel')}
                        okButtonProps={{ danger: true }}
                        onConfirm={() => handleDelete(item._id)}
                      >
                        <Tooltip title={translate('tasks.deleteGroup')}>
                          <Button
                            type="text"
                            size="small"
                            danger
                            icon={<DeleteOutlined />}
                          />
                        </Tooltip>
                      </Popconfirm>
                    </Space>
                  </div>
                </List.Item>
              );
            }}
          />
        )}
      </div>
    </Modal>
  );
}
