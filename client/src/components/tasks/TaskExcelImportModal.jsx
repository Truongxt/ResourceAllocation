import { t as translate } from 'i18next';
import { useState } from 'react';
import {
  Modal,
  Upload,
  Button,
  Select,
  Typography,
  Space,
  Table,
  Tag,
  Alert,
  Divider,
  Steps,
  message,
} from 'antd';
import {
  InboxOutlined,
  DownloadOutlined,
  FileExcelOutlined,
  CheckCircleOutlined,
  ArrowRightOutlined,
} from '@ant-design/icons';
import taskService from '../../services/taskService';

const { Text, Title, Paragraph } = Typography;
const { Dragger } = Upload;

export default function TaskExcelImportModal({ open, onClose, projects = [], onImportSuccess }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedProject, setSelectedProject] = useState(null);
  const [fileList, setFileList] = useState([]);
  const [previewItems, setPreviewItems] = useState([]);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [importing, setImporting] = useState(false);

  // Tải file mẫu Excel
  const handleDownloadTemplate = async () => {
    try {
      // Đã chọn dự án thì mẫu có thêm cột trường tùy chỉnh của dự án đó, đúng tên để nhập lại.
      const res = await taskService.downloadExcelTemplate(selectedProject || undefined);
      const blob = new Blob([res.data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'Mau_Cong_Viec_Base_Wework.xlsx';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      message.success(translate('tasks.excelTemplateDownloaded'));
    } catch {
      message.error(translate('tasks.unableToDownloadTemplate'));
    }
  };

  // Upload và xem nhanh dữ liệu
  const handleUploadFile = async (file) => {
    if (!file) return false;
    setLoadingPreview(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await taskService.previewExcel(formData);
      setPreviewItems(res.data.data.items || []);
      setFileList([file]);
      setCurrentStep(1);
      message.success(translate('tasks.parsedTaskRows', { value1: res.data.data.count }));
    } catch (err) {
      message.error(err.response?.data?.message || translate('tasks.unableToParseExcelFile'));
      setFileList([]);
    } finally {
      setLoadingPreview(false);
    }
    return false; // Ngăn Ant Design tự submit mặc định
  };

  // Thực hiện import
  const handleConfirmImport = async () => {
    if (!selectedProject) {
      message.warning(translate('tasks.chooseTheDestinationProject'));
      return;
    }
    if (!fileList[0]) {
      message.warning(translate('tasks.uploadAnExcelFileFirst'));
      return;
    }

    setImporting(true);
    const formData = new FormData();
    formData.append('file', fileList[0]);
    formData.append('projectId', selectedProject);

    try {
      const res = await taskService.importExcel(formData);
      message.success(res.data.message || translate('tasks.tasksImported'));
      handleClose();
      if (onImportSuccess) onImportSuccess();
    } catch (err) {
      message.error(err.response?.data?.message || translate('tasks.unableToImportTasksFromExcel'));
    } finally {
      setImporting(false);
    }
  };

  const handleClose = () => {
    setCurrentStep(0);
    setFileList([]);
    setPreviewItems([]);
    setSelectedProject(null);
    onClose();
  };

  const columns = [
    {
      title: translate('tasks.row'),
      dataIndex: 'rowIndex',
      key: 'rowIndex',
      width: 65,
      render: (v) => <Text type="secondary">#{v}</Text>,
    },
    {
      title: translate('tasks.csv.group'),
      dataIndex: 'groupName',
      key: 'groupName',
      width: 140,
      render: (v) => <Tag color="blue">{v || 'Chung'}</Tag>,
    },
    {
      title: translate('tasks.hierarchy'),
      key: 'level',
      width: 110,
      render: (_, r) => {
        if (r.subtaskLevel === 2) return <Tag color="purple">{translate('tasks.level2Subtask')}</Tag>;
        if (r.subtaskLevel === 1) return <Tag color="cyan">{translate('tasks.level1Subtask')}</Tag>;
        return <Tag color="geekblue">{translate('tasks.parentTask2')}</Tag>;
      },
    },
    {
      title: translate('tasks.form.title'),
      dataIndex: 'title',
      key: 'title',
      render: (v, r) => (
        <span style={{ paddingLeft: r.subtaskLevel * 14, fontWeight: r.isSubtask ? 400 : 600 }}>
          {r.subtaskLevel > 0 ? '↳ ' : ''}
          {v}
        </span>
      ),
    },
    {
      title: translate('tasks.assignee'),
      dataIndex: 'assigneeEmail',
      key: 'assigneeEmail',
      width: 150,
      render: (v) => v || <Text type="secondary" italic>{translate('tasks.unassigned')}</Text>,
    },
    {
      title: translate('tasks.filterPriority'),
      dataIndex: 'priority',
      key: 'priority',
      width: 90,
      render: (v) => {
        const colors = { critical: 'red', high: 'orange', medium: 'blue', low: 'default' };
        return <Tag color={colors[v] || 'default'}>{v}</Tag>;
      },
    },
    {
      title: translate('tasks.csv.estimatedHours'),
      dataIndex: 'estimatedHours',
      key: 'estimatedHours',
      width: 90,
      render: (v) => `${v}h`,
    },
  ];

  return (
    <Modal
      open={open}
      onCancel={handleClose}
      footer={null}
      title={
        <Space>
          <FileExcelOutlined style={{ color: '#10b981', fontSize: 22 }} />
          <span>{translate('tasks.importTasksFromExcelXlsx')}</span>
        </Space>
      }
      width={860}
      destroyOnHidden
    >
      <Steps
        current={currentStep}
        onChange={setCurrentStep}
        style={{ marginBottom: 20, marginTop: 8 }}
        items={[
          { title: translate('tasks.templateAndInstructions') },
          { title: translate('tasks.previewData') },
        ]}
      />

      {currentStep === 0 && (
        <div>
          <Alert
            type="info"
            showIcon
            message={translate('tasks.excelFormattingRules')}
            description={
              <ul style={{ margin: '6px 0 0 0', paddingLeft: 18, fontSize: 13 }}>
                <li>
                  <strong>{translate('tasks.taskGroup')}</strong> {translate('tasks.useABoldRowEndingWith')} <code>:</code> {translate('tasks.example')} <code>{translate('tasks.uiUxDesign')}</code>).
                </li>
                <li>
                  <strong>{translate('tasks.subtasks4')}</strong> {translate('tasks.placeDirectlyBelowTheParentTaskUse')} <code># </code> {translate('tasks.forLevel1And')} <code>## </code> {translate('tasks.forLevel2')}
                </li>
                <li>
                  <strong>{translate('tasks.assigneesAndFollowers')}</strong> {translate('tasks.enterAnExactEmailAddressOrFull')}
                </li>
              </ul>
            }
            style={{ marginBottom: 16 }}
          />

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: 'var(--bg-secondary, rgba(255,255,255,0.03))',
              padding: '14px 18px',
              borderRadius: 8,
              border: '1px solid var(--border-color, rgba(255,255,255,0.08))',
              marginBottom: 16,
            }}
          >
            <div>
              <Text strong style={{ fontSize: 14 }}>{translate('tasks.excelTemplateXlsx')}</Text>
              <div>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  {translate('tasks.downloadAPreconfiguredTemplateWithSampleRows')}
                </Text>
              </div>
            </div>
            <Space>
              <Select
                placeholder={translate('tasks.projectOptional')}
                allowClear
                style={{ width: 200 }}
                value={selectedProject}
                onChange={(val) => setSelectedProject(val || null)}
                options={projects.map((p) => ({
                  value: p._id,
                  label: `${p.name} (${p.code || 'PRJ'})`,
                }))}
              />
              <Button type="primary" icon={<DownloadOutlined />} onClick={handleDownloadTemplate}>
                {translate('tasks.downloadTemplate')}
              </Button>
            </Space>
          </div>

          <div style={{ marginBottom: 16 }}>
            <Text strong style={{ display: 'block', marginBottom: 8 }}>
              {translate('tasks.uploadYourExcelTaskFile')}
            </Text>
            <Dragger
              accept=".xlsx,.xls"
              beforeUpload={handleUploadFile}
              fileList={fileList}
              showUploadList={false}
              disabled={loadingPreview}
              style={{ padding: '24px 0' }}
            >
              <p className="ant-upload-drag-icon">
                <InboxOutlined style={{ color: '#0284c7', fontSize: 44 }} />
              </p>
              <p className="ant-upload-text" style={{ fontWeight: 600 }}>
                {translate('tasks.dropAnExcelFileHereOrClick')}
              </p>
              <p className="ant-upload-hint" style={{ color: '#888' }}>
                {translate('tasks.supportsXlsxAndXls')}
              </p>
            </Dragger>
          </div>
        </div>
      )}

      {currentStep === 1 && (
        <div>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center', marginBottom: 16 }}>
            <div style={{ flex: 1 }}>
              <Text strong style={{ display: 'block', marginBottom: 6 }}>
                {translate('tasks.destinationProjectRequired')}
              </Text>
              <Select
                placeholder={translate('tasks.chooseProject')}
                style={{ width: '100%' }}
                value={selectedProject}
                onChange={setSelectedProject}
                options={projects.map((p) => ({
                  value: p._id,
                  label: `${p.name} (${p.code || 'PRJ'})`,
                }))}
              />
            </div>
            <div>
              <Text type="secondary" style={{ display: 'block', marginBottom: 6 }}>
                {translate('tasks.rowsParsed')}
              </Text>
              <Tag color="success" style={{ fontSize: 14, padding: '4px 10px' }}>
                {previewItems.length} {translate('overview.taskUnit')}
              </Tag>
            </div>
          </div>

          <Table
            dataSource={previewItems}
            columns={columns}
            rowKey="rowIndex"
            pagination={{ pageSize: 6 }}
            size="small"
            scroll={{ x: 750 }}
            style={{ marginBottom: 16 }}
          />

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Button onClick={() => setCurrentStep(0)}>{translate('tasks.uploadADifferentFile')}</Button>
            <Space>
              <Button onClick={handleClose}>{translate('common.close')}</Button>
              <Button
                type="primary"
                icon={<CheckCircleOutlined />}
                loading={importing}
                disabled={!selectedProject || previewItems.length === 0}
                onClick={handleConfirmImport}
                style={{
                  
                  fontWeight: 600,
                }}
              >
                {translate('tasks.importTasks')}
              </Button>
            </Space>
          </div>
        </div>
      )}
    </Modal>
  );
}
