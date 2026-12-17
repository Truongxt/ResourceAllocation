import { t as translate } from 'i18next';
/**
 * ============================================================================
 * THẺ QUẢN LÝ LỊCH NGHỈ PHÉP CÁ NHÂN (My Leaves Card Component)
 * ============================================================================
 *
 * Mục đích:
 *   - Cho phép tất cả thành viên (kể cả role 'member') tự theo dõi danh sách ngày nghỉ
 *     và đăng ký các kỳ nghỉ phép / công tác sắp tới.
 *   - Khi có lịch nghỉ được đăng ký, thuật toán CSP Solver sẽ sử dụng ràng buộc cứng H3
 *     để tự động loại trừ, không phân công công việc vào các ngày nhân sự vắng mặt.
 *
 * Chức năng chính:
 *   - Bảng danh sách các kỳ nghỉ (Khoảng ngày, Số ngày, Lý do, Trạng thái).
 *   - Modal đăng ký kỳ nghỉ mới với DatePicker.RangePicker.
 *   - Hủy đăng ký kỳ nghỉ với xác nhận Popconfirm.
 */

import { useEffect, useState } from 'react';
import {
  Table,
  Button,
  Typography,
  Space,
  Tag,
  Alert,
  Modal,
  Form,
  DatePicker,
  Input,
  Popconfirm,
  message,
} from 'antd';
import {
  CalendarOutlined,
  PlusOutlined,
  DeleteOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import resourceService from '../../services/resourceService';

const { Title, Text } = Typography;

export default function MyLeavesCard() {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form] = Form.useForm();

  /**
   * Tải danh sách các kỳ nghỉ phép của user hiện tại
   */
  const loadLeaves = async () => {
    setLoading(true);
    try {
      const res = await resourceService.getMyLeaves();
      if (res.data?.success) {
        setLeaves(res.data.data?.leaves || []);
      }
    } catch {
      // Bỏ qua lỗi kết nối ban đầu
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeaves();
  }, []);

  /**
   * Đăng ký kỳ nghỉ phép mới
   * @param {Object} values - { dateRange: [dayjs, dayjs], reason: string }
   */
  const handleAddLeave = async (values) => {
    if (!values.dateRange || values.dateRange.length < 2) {
      message.error(translate('settings.selectTheLeavePeriod'));
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        startDate: values.dateRange[0].startOf('day').toISOString(),
        endDate: values.dateRange[1].endOf('day').toISOString(),
        reason: values.reason?.trim() || translate('resources.onLeave'),
      };
      const res = await resourceService.addMyLeave(payload);
      if (res.data?.success) {
        message.success(translate('settings.leaveRegistered'));
        setModalOpen(false);
        form.resetFields();
        setLeaves(res.data.data?.leaves || []);
      }
    } catch (err) {
      message.error(err.response?.data?.message || translate('settings.unableToRegisterLeave'));
    } finally {
      setSubmitting(false);
    }
  };

  /**
   * Hủy kỳ nghỉ phép đã đăng ký
   * @param {string} leaveId - ID kỳ nghỉ
   */
  const handleDeleteLeave = async (leaveId) => {
    try {
      const res = await resourceService.deleteMyLeave(leaveId);
      if (res.data?.success) {
        message.success(translate('settings.leaveCanceled'));
        setLeaves(res.data.data?.leaves || []);
      }
    } catch (err) {
      message.error(err.response?.data?.message || translate('settings.unableToCancelLeave'));
    }
  };

  return (
    <div className="saas-card" style={{ padding: 24, marginTop: 24 }}>
      {/* Tiêu đề & Nút đăng ký */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div>
          <Title level={5} style={{ margin: '0 0 4px 0', fontWeight: 700, display: 'flex', alignItems: 'center' }}>
            <CalendarOutlined style={{ marginRight: 8, color: '#06b6d4' }} />
            <span>{translate('settings.timeOffAndAbsenceRequests')}</span>
          </Title>
          <Text type="secondary" style={{ fontSize: 13 }}>
            {translate('settings.recordLeaveOrBusinessTravelToReflect')}
          </Text>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setModalOpen(true)}
          style={{
            background: 'var(--brand-primary)',
            borderRadius: 8,
            fontWeight: 600,
          }}
        >
          {translate('settings.registerLeave')}
        </Button>
      </div>

      {/* Thông điệp giải thích tính năng học thuật */}
      <Alert
        type="info"
        showIcon
        style={{ marginBottom: 16, borderRadius: 8 }}
        message={translate('settings.hardConstraintH3CspSolver')}
        description={translate('settings.theSolverConsidersRegisteredAbsencesWhenAssigning')}
      />

      {/* Bảng danh sách các kỳ nghỉ */}
      <Table
        dataSource={leaves}
        rowKey={(record) => record._id || `${record.startDate}_${record.endDate}`}
        loading={loading}
        pagination={{ pageSize: 5 }}
        size="middle"
        columns={[
          {
            title: translate('settings.leavePeriod'),
            key: 'range',
            render: (_, r) => (
              <Space>
                <CalendarOutlined style={{ color: '#06b6d4' }} />
                <Text strong>
                  {dayjs(r.startDate).format('DD/MM/YYYY')} — {dayjs(r.endDate).format('DD/MM/YYYY')}
                </Text>
              </Space>
            ),
          },
          {
            title: translate('settings.duration'),
            key: 'days',
            render: (_, r) => {
              const days = Math.max(1, dayjs(r.endDate).diff(dayjs(r.startDate), 'day') + 1);
              return <Tag color="blue">{days} {translate('common.days')}</Tag>;
            },
          },
          {
            title: translate('settings.reasonOrNotes'),
            dataIndex: 'reason',
            key: 'reason',
            render: (reason) => reason || translate('resources.onLeave'),
          },
          {
            title: translate('common.status'),
            key: 'status',
            render: (_, r) => {
              const now = dayjs();
              const start = dayjs(r.startDate).startOf('day');
              const end = dayjs(r.endDate).endOf('day');
              if (now.isAfter(start) && now.isBefore(end)) {
                return <Tag color="error">{translate('settings.onLeave')}</Tag>;
              }
              if (now.isBefore(start)) {
                return <Tag color="warning">{translate('settings.upcoming')}</Tag>;
              }
              return <Tag color="default">{translate('settings.ended')}</Tag>;
            },
          },
          {
            title: translate('settings.actions'),
            key: 'actions',
            align: 'center',
            render: (_, r) => (
              <Popconfirm
                title={translate('settings.cancelThisLeave')}
                description={translate('settings.areYouSureYouWantToCancel')}
                onConfirm={() => handleDeleteLeave(r._id)}
                okText={translate('settings.cancelLeave')}
                cancelText={translate('settings.keepLeave')}
              >
                <Button type="text" danger icon={<DeleteOutlined />}>
                  {translate('optimizationReview.cancel')}
                </Button>
              </Popconfirm>
            ),
          },
        ]}
      />

      {/* Modal đăng ký nghỉ phép mới */}
      <Modal
        title={
          <Space size={8}>
            <CalendarOutlined style={{ color: '#06b6d4' }} />
            <span>{translate('settings.registerLeaveOrAbsence')}</span>
          </Space>
        }
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        destroyOnHidden
      >
        <Form form={form} layout="vertical" onFinish={handleAddLeave} style={{ marginTop: 16 }}>
          <Form.Item
            name="dateRange"
            label={translate('settings.leavePeriod')}
            rules={[{ required: true, message: translate('settings.selectStartAndEndDates') }]}
          >
            <DatePicker.RangePicker
              style={{ width: '100%', borderRadius: 8 }}
              format="DD/MM/YYYY"
              placeholder={[translate('activityLogs.startDate'), translate('activityLogs.endDate')]}
            />
          </Form.Item>

          <Form.Item
            name="reason"
            label={translate('settings.reasonForAbsence')}
            rules={[{ required: true, message: translate('settings.enterAReason') }]}
          >
            <Input
              placeholder={translate('settings.exampleAnnualLeaveFamilyCommitmentsOrBusiness')}
              style={{ borderRadius: 8 }}
            />
          </Form.Item>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 24 }}>
            <Button onClick={() => setModalOpen(false)}>{translate('optimizationReview.cancel')}</Button>
            <Button
              type="primary"
              htmlType="submit"
              loading={submitting}
              style={{
                background: 'var(--brand-primary)',
                borderRadius: 8,
              }}
            >
              {translate('settings.confirm')}
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
}
