import { t as translate } from 'i18next';
import { useState } from 'react';
import { Button, Input, Modal, Popconfirm, Space, Tooltip, message } from 'antd';
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  SendOutlined,
  StopOutlined,
} from '@ant-design/icons';
import taskService from '../../services/taskService';

/**
 * Ba thao tác đóng một công việc, gom vào một chỗ:
 *
 *   Báo hoàn thành   — người thực hiện. Dự án bật đánh giá thì việc dừng ở Chờ đánh
 *                      giá; tắt thì sang thẳng Hoàn thành (hành vi cũ).
 *   Duyệt / Trả lại  — chỉ hiện khi việc đang Chờ đánh giá và người xem được duyệt.
 *   Đánh dấu Thất bại — chỉ hiện khi dự án bật, và không bao giờ hiện lúc đang chờ
 *                      đánh giá: lúc đó kết quả thuộc về người đánh giá.
 *
 * Các nút cố ý hiện theo cấu hình dự án chứ không hiện hết rồi báo lỗi khi bấm —
 * một nút bấm vào chỉ để nhận thông báo từ chối là một nút sai.
 */
export default function TaskWorkflowActions({ task, perms = {}, onChanged }) {
  const [failOpen, setFailOpen] = useState(false);
  const [failReason, setFailReason] = useState('');
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectComment, setRejectComment] = useState('');
  const [busy, setBusy] = useState(false);

  if (!task) return null;

  const project = task.project || {};
  const reviewEnabled = Boolean(project.reviewConfig?.enabled);
  const failureEnabled = Boolean(project.failureConfig?.enabled);
  const isClosed = task.status === 'done' || task.status === 'failed';
  const isPendingReview = task.status === 'review';

  const run = async (fn, successMessage) => {
    setBusy(true);
    try {
      await fn();
      message.success(successMessage);
      if (onChanged) onChanged();
      return true;
    } catch (err) {
      message.error(err.response?.data?.message || translate('resources.actionFailed'));
      return false;
    } finally {
      setBusy(false);
    }
  };

  const handleComplete = () =>
    run(
      () => taskService.complete(task._id),
      reviewEnabled ? translate('tasks.review.sentForReview') : translate('tasks.taskCompleted')
    );

  const handleApprove = () =>
    run(() => taskService.review(task._id, 'approve'), translate('tasks.taskApproved'));

  const handleReject = async () => {
    if (!rejectComment.trim()) {
      message.warning(translate('tasks.review.commentRequired'));
      return;
    }
    const done = await run(
      () => taskService.review(task._id, 'reject', rejectComment.trim()),
      translate('tasks.taskReturnedToAssignee')
    );
    if (done) {
      setRejectOpen(false);
      setRejectComment('');
    }
  };

  const handleFail = async () => {
    if (!failReason.trim()) {
      message.warning(translate('tasks.failure.reasonRequired'));
      return;
    }
    const done = await run(
      () => taskService.updateStatus(task._id, 'failed', { failureReason: failReason.trim() }),
      translate('tasks.taskMarkedAsFailed')
    );
    if (done) {
      setFailOpen(false);
      setFailReason('');
    }
  };

  return (
    <>
      <Space size={8}>
        {perms.canReportResult && !isClosed && !isPendingReview && (
          <Tooltip title={reviewEnabled ? translate('tasks.submitForReview') : translate('tasks.markComplete')}>
            <Button
              type="primary"
              size="small"
              icon={reviewEnabled ? <SendOutlined /> : <CheckCircleOutlined />}
              loading={busy}
              onClick={handleComplete}
              style={{ borderRadius: 8, fontSize: 12 }}
            >
              {translate('tasks.review.complete')}
            </Button>
          </Tooltip>
        )}

        {isPendingReview && perms.canReview && (
          <>
            <Popconfirm
              title={translate('tasks.approveThisTask')}
              description={translate('tasks.theTaskWillMoveToDone')}
              onConfirm={handleApprove}
              okText={translate('tasks.review.approve')}
              cancelText={translate('optimizationReview.cancel')}
            >
              <Button
                type="primary"
                size="small"
                icon={<CheckCircleOutlined />}
                loading={busy}
                style={{ borderRadius: 8, fontSize: 12, background: '#10b981', borderColor: '#10b981' }}
              >
                {translate('tasks.review.approve')}
              </Button>
            </Popconfirm>
            <Button
              size="small"
              danger
              icon={<CloseCircleOutlined />}
              onClick={() => setRejectOpen(true)}
              style={{ borderRadius: 8, fontSize: 12 }}
            >
              {translate('tasks.review.reject')}
            </Button>
          </>
        )}

        {failureEnabled && !isClosed && !isPendingReview && perms.canMarkFailed && (
          <Tooltip title={translate('tasks.closeAsFailed')}>
            <Button
              size="small"
              danger
              icon={<StopOutlined />}
              onClick={() => setFailOpen(true)}
              style={{ borderRadius: 8, fontSize: 12 }}
            >
              {translate('enums.taskStatus.failed')}
            </Button>
          </Tooltip>
        )}
      </Space>

      <Modal
        title={translate('tasks.markTaskAsFailed')}
        open={failOpen}
        onCancel={() => setFailOpen(false)}
        onOk={handleFail}
        okText={translate('tasks.failure.mark')}
        cancelText={translate('optimizationReview.cancel')}
        okButtonProps={{ danger: true, loading: busy }}
      >
        <p style={{ color: 'var(--text-secondary, #64748b)', marginTop: 0 }}>
          {translate('tasks.theTaskWillCloseAndBeCounted')}
        </p>
        <Input.TextArea
          rows={4}
          value={failReason}
          onChange={(e) => setFailReason(e.target.value)}
          placeholder={translate('tasks.failure.reasonPlaceholder')}
          maxLength={1000}
          showCount
        />
      </Modal>

      <Modal
        title={translate('tasks.returnTask')}
        open={rejectOpen}
        onCancel={() => setRejectOpen(false)}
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
          value={rejectComment}
          onChange={(e) => setRejectComment(e.target.value)}
          placeholder={translate('tasks.review.commentPlaceholder')}
          maxLength={2000}
          showCount
        />
      </Modal>
    </>
  );
}
