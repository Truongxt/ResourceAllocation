import { t as translate } from 'i18next';
import { useEffect, useState } from 'react';
import {
  Modal,
  Form,
  Input,
  Select,
  Alert,
  Space,
  Avatar,
  Typography,
  Divider,
  Tag,
  message,
} from 'antd';
import {
  ApartmentOutlined,
  UserOutlined,
  BgColorsOutlined,
  InfoCircleOutlined,
} from '@ant-design/icons';
import departmentService from '../../services/departmentService';
import resourceService from '../../services/resourceService';
import authService from '../../services/authService';

const { Text } = Typography;
const { TextArea } = Input;

const COLOR_PRESETS = [
  { label: 'Navy', value: '#1e3a8a' },
  { label: 'Blue', value: '#3b82f6' },
  { label: 'Teal', value: '#06b6d4' },
  { label: 'Emerald', value: '#10b981' },
  { label: 'Amber', value: '#f59e0b' },
  { label: 'Orange', value: '#f97316' },
  { label: 'Rose', value: '#f43f5e' },
  { label: 'Slate', value: '#475569' },
  { label: 'Slate', value: '#64748b' },
];

export default function DepartmentModal({ open, department, onCancel, onSuccess }) {
  const [form] = Form.useForm();
  const [users, setUsers] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [selectedColor, setSelectedColor] = useState('#0284c7');

  useEffect(() => {
    if (!open) return;

    // Tải danh sách người dùng để gắn tag Quản lý phân nhóm
    const loadUsers = async () => {
      try {
        if (authService.getUsers) {
          const res = await authService.getUsers().catch(() => null);
          if (res?.data?.users) {
            setUsers(res.data.users);
            return;
          }
        }
        const resRes = await resourceService.getAll();
        const extracted = (resRes.data?.data?.resources || resRes.data?.resources || [])
          .map((r) => r.user || { _id: r._id, name: r.name, email: r.email, avatar: r.avatar })
          .filter(Boolean);
        setUsers(extracted);
      } catch {
        /* ignore */
      }
    };

    loadUsers();

    if (department) {
      const color = department.color || '#0284c7';
      setSelectedColor(color);
      form.setFieldsValue({
        name: department.name,
        code: department.code || '',
        description: department.description || '',
        color,
        managers: Array.isArray(department.managers)
          ? department.managers.map((m) => m._id || m)
          : [],
      });
    } else {
      setSelectedColor('#0284c7');
      form.resetFields();
      form.setFieldsValue({
        color: '#0284c7',
        managers: [],
      });
    }
  }, [open, department, form]);

  const handleSubmit = async (values) => {
    setSubmitting(true);
    try {
      const payload = {
        name: values.name.trim(),
        code: values.code ? values.code.trim().toUpperCase() : undefined,
        description: values.description ? values.description.trim() : '',
        managers: values.managers || [],
        color: selectedColor,
      };

      if (department) {
        await departmentService.update(department._id, payload);
        message.success(translate('departments.departmentUpdated'));
      } else {
        await departmentService.create(payload);
        message.success(translate('departments.departmentCreated'));
      }

      onSuccess?.();
    } catch (err) {
      message.error(err.response?.data?.message || translate('departments.unableToSaveDepartment'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      title={
        <Space>
          <ApartmentOutlined style={{ color: selectedColor, fontSize: 18 }} />
          <span>{department ? translate('departments.editDepartment') : translate('departments.newDepartment')}</span>
        </Space>
      }
      open={open}
      onCancel={onCancel}
      onOk={() => form.submit()}
      confirmLoading={submitting}
      okText={department ? translate('common.saveChanges') : translate('departments.createDepartment')}
      cancelText={translate('optimizationReview.cancel')}
      width={600}
      destroyOnHidden
    >
      <Alert
        type="info"
        showIcon
        icon={<InfoCircleOutlined />}
        style={{ marginBottom: 16 }}
        message={translate('departments.baseWeworkFormat')}
        description={translate('departments.departmentsGroupRelatedProjectsUnderOneParent')}
      />

      <Form form={form} layout="vertical" onFinish={handleSubmit}>
        <Form.Item
          name="name"
          label={<Text strong>{translate('departments.departmentName')}</Text>}
          rules={[
            { required: true, message: translate('departments.enterADepartmentName') },
            { max: 120, message: translate('departments.useUpTo120Characters') },
          ]}
        >
          <Input placeholder={translate('departments.exampleEngineeringSales')} />
        </Form.Item>

        <Form.Item
          name="code"
          label={<Text strong>{translate('departments.departmentCode')}</Text>}
          rules={[{ max: 12, message: translate('departments.useUpTo12Characters') }]}
        >
          <Input placeholder={translate('departments.exampleItSalesTech')} style={{ textTransform: 'uppercase' }} />
        </Form.Item>

        <Form.Item
          name="managers"
          label={
            <Space>
              <Text strong>{translate('departments.departmentManager')}</Text>
              <Text type="secondary" style={{ fontSize: 12 }}>{translate('departments.tagAManagerWithUsername')}</Text>
            </Space>
          }
        >
          <Select
            mode="multiple"
            placeholder={translate('departments.selectADepartmentManager')}
            showSearch
            optionFilterProp="label"
            options={users.map((u) => ({
              value: u._id,
              label: `${u.name} (${u.email})`,
              user: u,
            }))}
            optionRender={(opt) => {
              const u = opt.data.user;
              return (
                <Space>
                  <Avatar size="small" src={u?.avatar} icon={<UserOutlined />} style={{ backgroundColor: '#0284c7' }} />
                  <div>
                    <Text strong style={{ fontSize: 13, display: 'block' }}>{u?.name}</Text>
                    <Text type="secondary" style={{ fontSize: 11 }}>{u?.email}</Text>
                  </div>
                </Space>
              );
            }}
          />
        </Form.Item>

        <Form.Item label={<Text strong><BgColorsOutlined /> {translate('departments.color')}</Text>}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            {COLOR_PRESETS.map((p) => {
              const active = selectedColor === p.value;
              return (
                <div
                  key={p.value}
                  onClick={() => setSelectedColor(p.value)}
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    backgroundColor: p.value,
                    cursor: 'pointer',
                    border: active ? '3px solid #ffffff' : '2px solid transparent',
                    boxShadow: active ? `0 0 0 2px ${p.value}` : 'none',
                    transition: 'background-color 160ms var(--ease-out), border-color 160ms var(--ease-out)',
                  }}
                  title={p.label}
                />
              );
            })}
          </div>
        </Form.Item>

        <Form.Item name="description" label={<Text strong>{translate('departments.descriptionAndGoals')}</Text>}>
          <TextArea rows={3} placeholder={translate('departments.describeTheDepartmentSPurposeAndResponsibilities')} />
        </Form.Item>
      </Form>
    </Modal>
  );
}
