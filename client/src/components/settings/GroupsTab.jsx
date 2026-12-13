import { t as translate } from 'i18next';
import React, { useState, useEffect } from 'react';
import { Table, Button, Tag, Space, Typography, Modal, Form, Input, message, Popconfirm, Row, Col } from 'antd';
import {
  ApartmentOutlined,
  PlusOutlined,
  TeamOutlined,
  ReloadOutlined,
  EditOutlined,
  DeleteOutlined,
} from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../context/ThemeContext';
import departmentService from '../../services/departmentService';

const { Title, Text } = Typography;
const { TextArea } = Input;

export default function GroupsTab() {
  const { t } = useTranslation();
  const { isDark } = useTheme();
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [form] = Form.useForm();

  useEffect(() => {
    loadDepartments();
  }, []);

  const loadDepartments = async () => {
    setLoading(true);
    try {
      const res = await departmentService.getAll();
      setDepartments(res.data?.data?.departments || res.data?.departments || []);
    } catch (err) {
      console.error('Lỗi khi tải phòng ban:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (values) => {
    try {
      if (editingDept) {
        await departmentService.update(editingDept._id, values);
        message.success(translate('settings.groupOrDepartmentUpdated'));
      } else {
        await departmentService.create(values);
        message.success(translate('settings.groupOrDepartmentCreated'));
      }
      setModalOpen(false);
      form.resetFields();
      setEditingDept(null);
      loadDepartments();
    } catch (err) {
      message.error(err.response?.data?.message || translate('settings.unableToSaveDepartment'));
    }
  };

  const handleDelete = async (id) => {
    try {
      await departmentService.remove(id);
      message.success(translate('settings.departmentDeleted'));
      loadDepartments();
    } catch (err) {
      message.error(err.response?.data?.message || translate('settings.removeAllMembersBeforeDeletingThisDepartment'));
    }
  };

  const columns = [
    {
      title: translate('settings.groupOrDepartmentName2'),
      key: 'name',
      render: (_, record) => (
        <Space size={12}>
          <div style={{ width: 36, height: 36, borderRadius: 8, background: 'rgba(37, 99, 235, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ApartmentOutlined style={{ color: '#2563eb', fontSize: 18 }} />
          </div>
          <div>
            <Text strong style={{ fontSize: 13.5, display: 'block' }}>
              {record.name}
            </Text>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {record.description || translate('settings.noDescription')}
            </Text>
          </div>
        </Space>
      ),
    },
    {
      title: translate('settings.memberCount'),
      dataIndex: 'memberCount',
      key: 'memberCount',
      width: 140,
      render: (count) => (
        <Tag color="blue" icon={<TeamOutlined />}>
          {count || 0} {translate('overview.peopleUnit')}
        </Tag>
      ),
    },
    {
      title: translate('common.status'),
      dataIndex: 'isActive',
      key: 'isActive',
      width: 130,
      render: (isActive) =>
        isActive !== false ? <Tag color="success">{translate('settings.active')}</Tag> : <Tag color="default">{translate('enums.projectStatus.on_hold')}</Tag>,
    },
    {
      title: translate('settings.actions'),
      key: 'actions',
      width: 140,
      render: (_, record) => (
        <Space size={4}>
          <Button
            type="text"
            size="small"
            icon={<EditOutlined style={{ color: '#3b82f6' }} />}
            onClick={() => {
              setEditingDept(record);
              form.setFieldsValue({
                name: record.name,
                description: record.description || '',
              });
              setModalOpen(true);
            }}
          />
          <Popconfirm
            title={translate('settings.deleteThisDepartment')}
            description={translate('settings.onlyEmptyDepartmentsCanBeDeleted')}
            onConfirm={() => handleDelete(record._id)}
            okText={translate('common.delete')}
            cancelText={translate('optimizationReview.cancel')}
          >
            <Button type="text" size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: '8px 0' }}>
      <div
        className="saas-card"
        style={{
          padding: 24,
          background: isDark ? 'rgba(15, 23, 42, 0.7)' : '#ffffff',
          border: isDark ? '1px solid #1e293b' : '1px solid #e2e8f0',
          borderRadius: 14,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
          <div>
            <Title level={5} style={{ margin: '0 0 4px 0', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
              <ApartmentOutlined style={{ color: '#2563eb' }} />
              <span>{translate('settings.groupsAndDepartments')}</span>
            </Title>
            <Text type="secondary" style={{ fontSize: 13 }}>
              {translate('settings.organizePeopleIntoTeamsAndDepartments')}
            </Text>
          </div>

          <Space>
            <Button icon={<ReloadOutlined />} onClick={loadDepartments}>
              {translate('common.reload')}
            </Button>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => {
                setEditingDept(null);
                form.resetFields();
                setModalOpen(true);
              }}
              style={{ background: '#2563eb' }}
            >
              {translate('settings.addGroupOrDepartment')}
            </Button>
          </Space>
        </div>

        <Table
          columns={columns}
          dataSource={departments}
          rowKey="_id"
          loading={loading}
          pagination={false}
          size="middle"
        />
      </div>

      <Modal
        open={modalOpen}
        onCancel={() => {
          setModalOpen(false);
          setEditingDept(null);
        }}
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 16, fontWeight: 700 }}>
            <ApartmentOutlined style={{ color: '#2563eb' }} />
            <span>{editingDept ? translate('settings.editDepartment') : translate('settings.newGroupOrDepartment')}</span>
          </div>
        }
        footer={null}
        destroyOnHidden
        width={480}
      >
        <Form form={form} layout="vertical" onFinish={handleSave} style={{ marginTop: 16 }}>
          <Form.Item name="name" label={translate('settings.groupOrDepartmentName')} rules={[{ required: true, message: translate('resources.dept.nameRequired') }]}>
            <Input placeholder={translate('settings.exampleEngineeringAndTechnology')} />
          </Form.Item>

          <Form.Item name="description" label={translate('resources.dept.description')}>
            <TextArea rows={3} placeholder={translate('settings.describeResponsibilitiesAndExpertise')} />
          </Form.Item>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
            <Button onClick={() => setModalOpen(false)}>{translate('optimizationReview.cancel')}</Button>
            <Button type="primary" htmlType="submit" style={{ background: '#2563eb' }}>
              {editingDept ? translate('common.saveChanges') : translate('common.create')}
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
}
