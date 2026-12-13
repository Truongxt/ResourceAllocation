import { shortWeekday } from '../../i18n/format';
import { t as translate } from 'i18next';
import { useState, useEffect } from 'react';
import {
  Modal,
  Tabs,
  Form,
  Input,
  Select,
  InputNumber,
  DatePicker,
  Checkbox,
  Button,
  Table,
  Tag,
  Space,
  Typography,
  Card,
  Popconfirm,
  List,
  Alert,
  message,
} from 'antd';
import {
  SyncOutlined,
  PlusOutlined,
  PlayCircleOutlined,
  DeleteOutlined,
  CalendarOutlined,
  ClockCircleOutlined,
  UnorderedListOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import recurringTaskService from '../../services/recurringTaskService';

const { Text } = Typography;
const { TextArea } = Input;

export default function RecurringTaskModal({ open, onClose, projects = [], resources = [], onTaskGenerated }) {
  const [activeTab, setActiveTab] = useState('list');
  const [recurringTasks, setRecurringTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [previewDates, setPreviewDates] = useState([]);
  const [form] = Form.useForm();

  const frequencyVal = Form.useWatch('frequency', form);
  const selectedProject = Form.useWatch('project', form);

  const loadRecurringTasks = async () => {
    setLoading(true);
    try {
      const res = await recurringTaskService.getAll();
      setRecurringTasks(res.data.data.recurringTasks || []);
    } catch {
      message.error(translate('tasks.unableToLoadRecurringTasks'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      loadRecurringTasks();
      form.setFieldsValue({
        frequency: 'weekly',
        interval: 1,
        daysOfWeek: [1], // Thứ 2 mặc định
        dayOfMonth: 1,
        durationHours: 8,
        priority: 'medium',
        estimatedHours: 8,
        startDate: dayjs(),
      });
      setPreviewDates([]);
    }
  }, [open, form]);

  // Cập nhật xem trước 10 lần sinh kế tiếp
  const handleCalculatePreview = async () => {
    try {
      const values = await form.validateFields();
      const payload = {
        frequency: values.frequency,
        interval: Number(values.interval) || 1,
        daysOfWeek: values.daysOfWeek || [],
        dayOfMonth: Number(values.dayOfMonth) || 1,
        startDate: values.startDate ? values.startDate.toISOString() : new Date().toISOString(),
        endDate: values.endDate ? values.endDate.toISOString() : null,
      };
      const res = await recurringTaskService.preview(payload);
      setPreviewDates(res.data.data.dates || []);
    } catch (err) {
      // Form validation error
    }
  };

  const handleCreateSubmit = async (values) => {
    setSubmitting(true);
    try {
      const payload = {
        ...values,
        startDate: values.startDate ? values.startDate.toISOString() : new Date().toISOString(),
        endDate: values.endDate ? values.endDate.toISOString() : null,
      };

      await recurringTaskService.create(payload);
      message.success(translate('tasks.recurringTaskSaved'));
      form.resetFields();
      setActiveTab('list');
      loadRecurringTasks();
    } catch (err) {
      message.error(err.response?.data?.message || translate('tasks.unableToSaveSchedule'));
    } finally {
      setSubmitting(false);
    }
  };

  // Kích hoạt sinh ngay lập tức
  const handleRunNow = async (id) => {
    try {
      const res = await recurringTaskService.runNow(id);
      message.success(res.data.message || translate('tasks.taskGenerated'));
      loadRecurringTasks();
      if (onTaskGenerated) onTaskGenerated();
    } catch {
      message.error(translate('tasks.unableToGenerateTask'));
    }
  };

  // Xóa cấu hình
  const handleDelete = async (id) => {
    try {
      await recurringTaskService.remove(id);
      message.success(translate('tasks.scheduleRemoved'));
      loadRecurringTasks();
    } catch {
      message.error(translate('tasks.unableToDeleteSchedule'));
    }
  };

  const listColumns = [
    {
      title: translate('tasks.csv.title'),
      dataIndex: 'title',
      key: 'title',
      render: (v) => <strong>{v}</strong>,
    },
    {
      title: translate('common.project'),
      dataIndex: 'project',
      key: 'project',
      render: (p) => p?.name || '---',
    },
    {
      title: translate('tasks.frequency'),
      key: 'frequency',
      render: (_, r) => {
        const map = {
          daily: translate('tasks.daily'),
          weekly: translate('tasks.weekly2', { value1: r.daysOfWeek?.map(shortWeekday).join(', ') || shortWeekday(1) }),
          monthly: translate('tasks.monthlyDay', { value1: r.dayOfMonth }),
          quarterly: translate('tasks.quarterlyDay', { value1: r.dayOfMonth }),
          yearly: translate('tasks.yearly'),
        };
        return <Tag color="blue">{map[r.frequency] || r.frequency}</Tag>;
      },
    },
    {
      title: translate('tasks.assignee'),
      dataIndex: 'assignee',
      key: 'assignee',
      render: (a) => a?.name || <Text type="secondary">{translate('tasks.unassigned')}</Text>,
    },
    {
      title: translate('tasks.nextOccurrence'),
      dataIndex: 'nextRunDate',
      key: 'nextRunDate',
      render: (d) => (d ? dayjs(d).format('DD/MM/YYYY HH:mm') : <Text type="secondary">{translate('tasks.expired')}</Text>),
    },
    {
      title: translate('settings.actions'),
      key: 'action',
      render: (_, r) => (
        <Space size="middle">
          <Button
            size="small"
            type="primary"
            icon={<PlayCircleOutlined />}
            onClick={() => handleRunNow(r._id)}
          >
            Sinh ngay
          </Button>
          <Popconfirm
            title={translate('tasks.deleteThisSchedule')}
            onConfirm={() => handleDelete(r._id)}
          >
            <Button size="small" type="text" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      title={
        <Space>
          <SyncOutlined style={{ color: '#0284c7', fontSize: 20 }} />
          <span>{translate('tasks.manageRecurringTasks')}</span>
        </Space>
      }
      width={840}
      destroyOnHidden
    >
      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        items={[
          {
            key: 'list',
            label: (
              <Space>
                <UnorderedListOutlined />
                <span>{translate('tasks.schedules')}{recurringTasks.length})</span>
              </Space>
            ),
            children: (
              <div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
                  <Button
                    type="primary"
                    icon={<PlusOutlined />}
                    onClick={() => setActiveTab('create')}
                    style={{ background: '#0284c7' }}
                  >
                    {translate('tasks.addRecurringTask')}
                  </Button>
                </div>
                <Table
                  dataSource={recurringTasks}
                  columns={listColumns}
                  rowKey="_id"
                  loading={loading}
                  pagination={{ pageSize: 5 }}
                  size="small"
                />
              </div>
            ),
          },
          {
            key: 'create',
            label: (
              <Space>
                <PlusOutlined />
                <span>{translate('tasks.newSchedule')}</span>
              </Space>
            ),
            children: (
              <Form form={form} layout="vertical" onFinish={handleCreateSubmit}>
                <Form.Item
                  name="title"
                  label={<span style={{ fontWeight: 600 }}>{translate('tasks.recurringTaskNameRequired')}</span>}
                  rules={[{ required: true, message: translate('common.enterTheTaskName') }]}
                >
                  <Input placeholder={translate('tasks.exampleWeeklySurveyReport')} />
                </Form.Item>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <Form.Item
                    name="project"
                    label={<span style={{ fontWeight: 600 }}>{translate('tasks.projectRequired')}</span>}
                    rules={[{ required: true, message: translate('tasks.form.projectRequired') }]}
                  >
                    <Select
                      placeholder={translate('tasks.chooseProject')}
                      options={projects.map((p) => ({ value: p._id, label: p.name }))}
                    />
                  </Form.Item>

                  <Form.Item name="assignee" label={<span style={{ fontWeight: 600 }}>{translate('tasks.csv.assignee')}</span>}>
                    <Select
                      allowClear
                      placeholder={translate('tasks.chooseAssignee')}
                      options={resources.map((r) => ({
                        value: r.user?._id || r.userId || r._id,
                        label: r.user?.name || r.userName || r.position,
                      }))}
                    />
                  </Form.Item>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
                  <Form.Item name="frequency" label={<span style={{ fontWeight: 600 }}>{translate('tasks.repeat')}</span>}>
                    <Select
                      options={[
                        { value: 'daily', label: translate('tasks.daily') },
                        { value: 'weekly', label: translate('tasks.weekly') },
                        { value: 'monthly', label: translate('tasks.monthly') },
                        { value: 'quarterly', label: translate('tasks.quarterly') },
                        { value: 'yearly', label: translate('tasks.yearly') },
                      ]}
                    />
                  </Form.Item>

                  <Form.Item
                    name="interval"
                    label={<span style={{ fontWeight: 600 }}>{translate('tasks.repeatEveryNPeriods')}</span>}
                  >
                    <InputNumber min={1} style={{ width: '100%' }} />
                  </Form.Item>

                  <Form.Item
                    name="durationHours"
                    label={<span style={{ fontWeight: 600 }}>{translate('tasks.hoursUntilDue')}</span>}
                  >
                    <InputNumber min={1} style={{ width: '100%' }} placeholder="VD: 8" />
                  </Form.Item>
                </div>

                {frequencyVal === 'weekly' && (
                  <Form.Item
                    name="daysOfWeek"
                    label={<span style={{ fontWeight: 600 }}>{translate('tasks.repeatOn')}</span>}
                  >
                    <Checkbox.Group
                      options={[
                        { label: translate('tasks.monday'), value: 1 },
                        { label: translate('tasks.tuesday'), value: 2 },
                        { label: translate('tasks.wednesday'), value: 3 },
                        { label: translate('tasks.thursday'), value: 4 },
                        { label: translate('tasks.friday'), value: 5 },
                        { label: translate('tasks.saturday'), value: 6 },
                        { label: translate('tasks.sunday'), value: 0 },
                      ]}
                    />
                  </Form.Item>
                )}

                {['monthly', 'quarterly'].includes(frequencyVal) && (
                  <Form.Item
                    name="dayOfMonth"
                    label={<span style={{ fontWeight: 600 }}>{translate('tasks.dayOfMonth131')}</span>}
                  >
                    <InputNumber min={1} max={31} style={{ width: '100%' }} />
                  </Form.Item>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <Form.Item
                    name="startDate"
                    label={<span style={{ fontWeight: 600 }}>{translate('tasks.startDateRequired')}</span>}
                    rules={[{ required: true, message: translate('tasks.chooseStartDate') }]}
                  >
                    <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
                  </Form.Item>

                  <Form.Item name="endDate" label={<span style={{ fontWeight: 600 }}>{translate('tasks.endDateOptional')}</span>}>
                    <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" placeholder={translate('tasks.optional')} />
                  </Form.Item>
                </div>

                <div style={{ marginBottom: 16 }}>
                  <Button icon={<CalendarOutlined />} onClick={handleCalculatePreview}>
                    {translate('tasks.previewNext10Occurrences')}
                  </Button>
                </div>

                {previewDates.length > 0 && (
                  <Card
                    size="small"
                    title={<span style={{ fontSize: 13, color: '#0284c7' }}>{translate('tasks.next10ScheduledOccurrences')}</span>}
                    style={{ marginBottom: 16, background: 'var(--bg-secondary)' }}
                  >
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      {previewDates.map((d, i) => (
                        <Tag key={i} color="geekblue" style={{ padding: '4px 8px' }}>
                          #{i + 1}: {dayjs(d).format('DD/MM/YYYY')} (07:00)
                        </Tag>
                      ))}
                    </div>
                  </Card>
                )}

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
                  <Button onClick={() => setActiveTab('list')}>{translate('common.back')}</Button>
                  <Button
                    type="primary"
                    htmlType="submit"
                    loading={submitting}
                    style={{ background: '#0284c7' }}
                  >
                    {translate('tasks.saveSchedule')}
                  </Button>
                </div>
              </Form>
            ),
          },
        ]}
      />
    </Modal>
  );
}
