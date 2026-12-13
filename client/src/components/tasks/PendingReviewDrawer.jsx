import { t as translate } from 'i18next';
import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Avatar,
  Button,
  Drawer,
  Empty,
  Input,
  Modal,
  Skeleton,
  Space,
  Tag,
  Tooltip,
  Typography,
  message,
} from 'antd';
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  UserOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import taskService from '../../services/taskService';

const { Text, Title } = Typography;

/**
 * Hàng đợi công việc chờ người dùng hiện tại đánh giá.
 *
 * Server đã lọc sẵn theo quyền duyệt, nên danh sách này luôn là "việc của tôi" —
 * không có ô lọc theo người, vì một hàng đợi hiện cả việc mình không duyệt được thì
 * không còn là hàng đợi.
 *
 * Việc quá hạn SLA nổi lên đầu và được đánh dấu đỏ: đó là con số duy nhất ở đây mà
 * người xem phải làm gì đó ngay.
 */
export default function PendingReviewDrawer({ open, onClose, onSelectTask, onReviewed }) {
  const [loading, setLoading] = useState(false);
  const [tasks, setTasks] = useState([]);
  const [overdue, setOverdue] = useState(0);
  const [rejecting, setRejecting] = useState(null);
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await taskService.getPendingReviews();
      const list = res.data?.data?.tasks || [];
      // Quá hạn trước, rồi tới việc chờ lâu nhất.
      setTasks(
        [...list].sort((a, b) => {
          if (a.isOverdueReview !== b.isOverdueReview) return a.isOverdueReview ? -1 : 1;
          return (b.waitingHours || 0) - (a.waitingHours || 0);
        })
      );
      setOverdue(res.data?.data?.overdue || 0);
    } catch (err) {
      message.error(err.response?.data?.message || translate('tasks.unableToLoadPendingReviews'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (open) load();
  }, [open, load]);

  const afterChange = () => {
    load();
    if (onReviewed) onReviewed();
  };

  const handleApprove = async (task) => {
    setBusy(true);
    try {
      await taskService.review(task._id, 'approve');
      message.success(translate('tasks.approved', { value1: task.title }));
      afterChange();
    } catch (err) {
      message.error(err.response?.data?.message || translate('tasks.unableToApproveTask'));
    } finally {
      setBusy(false);
    }
  };

  const handleReject = async () => {
    if (!comment.trim()) {
      message.warning(translate('tasks.review.commentRequired'));
      return;
    }
    setBusy(true);
    try {
      await taskService.review(rejecting._id, 'reject', comment.trim());
      message.success(translate('tasks.returned', { value1: rejecting.title }));
      setRejecting(null);
      setComment('');
      afterChange();
    } catch (err) {
      message.error(err.response?.data?.message || translate('tasks.unableToReturnTask'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Drawer
        open={open}
        onClose={onClose}
        size={560}
        title={(
          <Space>
            <CheckCircleOutlined style={{ color: '#f59e0b' }} />
            <span>{translate('tasks.review.pendingList')}</span>
            {tasks.length > 0 && <Tag color="warning">{tasks.length}</Tag>}
          </Space>
        )}
      >
        {loading ? (
          <Skeleton active paragraph={{ rows: 6 }} />
        ) : tasks.length === 0 ? (
          <Empty description={translate('tasks.noTasksAwaitingYourReview')} style={{ marginTop: 48 }} />
        ) : (
          <>
            {overdue > 0 && (
              <Alert
                type="error"
                showIcon
                icon={<WarningOutlined />}
                style={{ marginBottom: 16, borderRadius: 10 }}
                message={translate('tasks.tasksPastTheReviewDeadline', { value1: overdue })}
                description={translate('tasks.assigneesHaveSubmittedTheirWorkForYour')}
              />
            )}

            <Space orientation="vertical" style={{ width: '100%' }} size={12}>
              {tasks.map((task) => (
                <div
                  key={task._id}
                  style={{
                    padding: 14,
                    borderRadius: 10,
                    border: `1px solid ${task.isOverdueReview ? '#ef4444' : 'var(--border-color, #e2e8f0)'}`,
                    background: task.isOverdueReview ? 'rgba(239, 68, 68, 0.04)' : 'transparent',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <Title
                        level={5}
                        style={{ margin: 0, cursor: onSelectTask ? 'pointer' : 'default' }}
                        onClick={() => onSelectTask && onSelectTask(task._id)}
                      >
                        {task.title}
                      </Title>
                      <Space size={10} wrap style={{ marginTop: 6 }}>
                        {task.project?.name && <Tag>{task.project.name}</Tag>}
                        <Space size={4}>
                          <Avatar size={20} src={task.assignee?.avatar} icon={<UserOutlined />} />
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            {task.assignee?.name || translate('optimizationReview.unassigned')}
                          </Text>
                        </Space>
                        <Tooltip title={translate('tasks.reviewPeriodOfHours', { value1: task.slaHours })}>
                          <Text
                            type={task.isOverdueReview ? 'danger' : 'secondary'}
                            style={{ fontSize: 12 }}
                          >
                            <ClockCircleOutlined style={{ marginRight: 4 }} />
                            {task.reviewRequestedAt
                              ? translate('tasks.waitingSince', { value1: dayjs(task.reviewRequestedAt).format('DD/MM HH:mm') })
                              : translate('tasks.unknownTime')}
                          </Text>
                        </Tooltip>
                      </Space>
                    </div>
                  </div>

                  {task.resultReport?.summary && (
                    <div
                      style={{
                        marginTop: 10,
                        padding: '8px 10px',
                        borderRadius: 8,
                        background: 'var(--bg-secondary, #f8fafc)',
                        fontSize: 13,
                      }}
                    >
                      {task.resultReport.summary}
                    </div>
                  )}

                  <Space style={{ marginTop: 12 }}>
                    <Button
                      type="primary"
                      size="small"
                      icon={<CheckCircleOutlined />}
                      loading={busy}
                      onClick={() => handleApprove(task)}
                      style={{ background: '#10b981', borderColor: '#10b981' }}
                    >
                      {translate('tasks.review.approve')}
                    </Button>
                    <Button
                      size="small"
                      danger
                      icon={<CloseCircleOutlined />}
                      onClick={() => setRejecting(task)}
                    >
                      {translate('tasks.review.reject')}
                    </Button>
                  </Space>
                </div>
              ))}
            </Space>
          </>
        )}
      </Drawer>

      <Modal
        title={rejecting ? translate('tasks.return', { value1: rejecting.title }) : translate('tasks.returnTask')}
        open={Boolean(rejecting)}
        onCancel={() => setRejecting(null)}
        onOk={handleReject}
        okText={translate('tasks.review.reject')}
        cancelText={translate('optimizationReview.cancel')}
        okButtonProps={{ danger: true, loading: busy }}
      >
        <p style={{ color: 'var(--text-secondary, #64748b)', marginTop: 0 }}>
          {translate('tasks.theTaskWillReturnToInProgress')}
        </p>
        <Input.TextArea
          rows={4}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder={translate('tasks.review.commentPlaceholder')}
          maxLength={2000}
          showCount
        />
      </Modal>
    </>
  );
}
