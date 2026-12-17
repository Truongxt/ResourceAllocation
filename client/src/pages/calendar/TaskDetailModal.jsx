import { t as translate } from 'i18next';
import React, { useState } from 'react';
import { Modal, Descriptions, Tag, Select, Slider, Button, Typography, Space, Avatar, message, Divider } from 'antd';
import {
  ProjectOutlined,
  CalendarOutlined,
  UserOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  SyncOutlined,
  StopOutlined,
  LinkOutlined,
  ApartmentOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import taskService from '../../services/taskService';
import { useAuth } from '../../context/AuthContext';

const { Title, Text, Paragraph } = Typography;

const STATUS_OPTIONS = [
  { value: 'todo', get label() { return translate('calendar.toDo'); }, color: 'default' },
  { value: 'in_progress', get label() { return translate('calendar.inProgress'); }, color: 'cyan' },
  { value: 'review', get label() { return translate('calendar.inReview'); }, color: 'purple' },
  { value: 'done', get label() { return translate('calendar.done'); }, color: 'success' },
  { value: 'blocked', get label() { return translate('calendar.blocked'); }, color: 'error' },
];

const PRIORITY_TAGS = {
  critical: { color: 'error', get label() { return translate('enums.priority.critical'); } },
  high: { color: 'warning', get label() { return translate('enums.priority.high'); } },
  medium: { color: 'processing', get label() { return translate('enums.priority.medium'); } },
  low: { color: 'default', get label() { return translate('enums.priority.low'); } },
};

export default function TaskDetailModal({ open, task, onClose, onUpdated }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [updating, setUpdating] = useState(false);
  const [progressVal, setProgressVal] = useState(null);

  if (!task) return null;

  const currentProgress = progressVal !== null ? progressVal : (task.progress || 0);

  // Cập nhật trạng thái Task
  const handleStatusChange = async (newStatus) => {
    setUpdating(true);
    try {
      await taskService.updateStatus(task._id, newStatus);
      message.success(translate('tasks.statusUpdated'));
      if (onUpdated) onUpdated();
    } catch {
      message.error(translate('tasks.unableToUpdateStatus'));
    } finally {
      setUpdating(false);
    }
  };

  // Cập nhật tiến độ %
  const handleProgressCommit = async (val) => {
    setUpdating(true);
    try {
      await taskService.update(task._id, { progress: val });
      message.success(translate('calendar.progressUpdatedTo', { value1: val }));
      if (onUpdated) onUpdated();
    } catch {
      message.error(translate('calendar.unableToUpdateProgress'));
    } finally {
      setUpdating(false);
    }
  };

  const priority = PRIORITY_TAGS[task.priority] || PRIORITY_TAGS.medium;
  const start = task.startDate ? dayjs(task.startDate).format('DD/MM/YYYY') : '—';
  const end = task.endDate ? dayjs(task.endDate).format('DD/MM/YYYY') : '—';

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={[
        task.project?._id && (
          <Button
            key="project"
            icon={<LinkOutlined />}
            onClick={() => {
              onClose();
              navigate(`/projects/${task.project._id}`);
            }}
          >
            {translate('calendar.viewProject')}
          </Button>
        ),
        <Button key="close" type="primary" onClick={onClose}>
          {translate('common.close')}
        </Button>,
      ]}
      width={680}
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: 'rgba(99, 102, 241, 0.12)',
              border: '1px solid rgba(99, 102, 241, 0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#0284c7',
              fontSize: 18,
            }}
          >
            <ProjectOutlined />
          </div>
          <div>
            <span style={{ fontSize: 16, fontWeight: 700 }}>
              {translate('tasks.taskDetails')}
            </span>
          </div>
        </div>
      }
    >
      <div style={{ padding: '6px 0', display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Header Task Title & Project */}
        <div>
          <Title level={4} style={{ margin: '0 0 8px 0', fontWeight: 800, letterSpacing: '-0.015em' }}>
            {task.title}
          </Title>
          <Space size="small" wrap>
            {task.project && (
              <Tag color="indigo" style={{ borderRadius: 6, fontWeight: 600, padding: '2px 8px' }}>
                <ApartmentOutlined style={{ marginRight: 4 }} />
                {task.project.name}
              </Tag>
            )}
            <Tag color={priority.color} style={{ borderRadius: 6, fontWeight: 600, padding: '2px 8px' }}>
              {translate('calendar.priority')} {priority.label}
            </Tag>
          </Space>
        </div>

        {/* Nhanh: Đổi trạng thái & Tiến độ Bento-card */}
        <div
          className="bento-card"
          style={{
            padding: '16px 18px',
            background: 'var(--surface-card)',
            border: '1px solid rgba(99, 102, 241, 0.2)',
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
            <Text strong style={{ fontSize: 13, color: 'var(--text-primary)' }}>
              {translate('calendar.status')}
            </Text>
            <Select
              value={task.status}
              onChange={handleStatusChange}
              loading={updating}
              style={{ width: 220 }}
              options={STATUS_OPTIONS}
            />
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <Text strong style={{ fontSize: 13, color: 'var(--text-primary)' }}>
                {translate('tasks.progress2')} <span className="tabular-nums" style={{ color: '#0284c7', fontWeight: 700 }}>{currentProgress}%</span>
              </Text>
            </div>
            <Slider
              min={0}
              max={100}
              value={currentProgress}
              onChange={(val) => setProgressVal(val)}
              onAfterChange={handleProgressCommit}
              disabled={updating}
              marks={{
                0: '0%',
                25: '25%',
                50: '50%',
                75: '75%',
                100: '100%',
              }}
            />
          </div>
        </div>

        {/* Thông tin chi tiết */}
        <Descriptions column={{ xs: 1, sm: 2 }} bordered size="middle" style={{ borderRadius: 10, overflow: 'hidden' }}>
          <Descriptions.Item label={translate('projects.form.dateRange')}>
            <CalendarOutlined style={{ marginRight: 6, color: '#0284c7' }} />
            <span className="tabular-nums">{start} — {end}</span>
          </Descriptions.Item>

          <Descriptions.Item label={translate('calendar.estimatedActualHours')}>
            <ClockCircleOutlined style={{ marginRight: 6, color: '#f59e0b' }} />
            <span className="tabular-nums">{task.estimatedHours || 0}h / {task.actualHours || 0}h</span>
          </Descriptions.Item>

          <Descriptions.Item label={translate('tasks.csv.assignee')} span={2}>
            {task.assignee ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Avatar
                  size="default"
                  icon={<UserOutlined />}
                  style={{ backgroundColor: '#0284c7', fontWeight: 700 }}
                >
                  {task.assignee.name ? task.assignee.name[0].toUpperCase() : 'U'}
                </Avatar>
                <div>
                  <Text strong style={{ color: 'var(--text-primary)' }}>{task.assignee.name}</Text>
                  {task.assignee.email && (
                    <Text type="secondary" style={{ fontSize: 12, marginLeft: 8 }}>
                      ({task.assignee.email})
                    </Text>
                  )}
                </div>
              </div>
            ) : (
              <Text type="secondary">{translate('calendar.unassigned')}</Text>
            )}
          </Descriptions.Item>

          {task.requiredSkills && task.requiredSkills.length > 0 && (
            <Descriptions.Item label={translate('optimization.requiredSkills')} span={2}>
              <Space size={[0, 6]} wrap>
                {task.requiredSkills.map((sk, idx) => (
                  <Tag key={idx} color="purple" style={{ borderRadius: 6, fontWeight: 500 }}>
                    {sk.name} (Lv.{sk.level})
                  </Tag>
                ))}
              </Space>
            </Descriptions.Item>
          )}

          {task.description && (
            <Descriptions.Item label={translate('calendar.taskDescription')} span={2}>
              <Paragraph style={{ margin: 0, whiteSpace: 'pre-line', lineHeight: 1.6, color: 'var(--text-secondary)' }}>
                {task.description}
              </Paragraph>
            </Descriptions.Item>
          )}
        </Descriptions>
      </div>
    </Modal>
  );
}

