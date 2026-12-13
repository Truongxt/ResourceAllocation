import { t as translate } from 'i18next';
import SkillEvaluationHistory from '../resources/SkillEvaluationHistory';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Button, Card, Empty, Space, Table, Tag, Typography, message } from 'antd';
import { EditOutlined, ReloadOutlined } from '@ant-design/icons';
import resourceService from '../../services/resourceService';
import SelfSkillEvaluationModal from '../resources/SelfSkillEvaluationModal';

export default function MySkillAssessmentTab() {
  const [resource, setResource] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await resourceService.getMyEvaluation();
      setResource(response.data.data.resource);
    } catch (err) {
      setError(err.response?.data?.message || translate('settings.unableToLoadYourSkillProfile'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const submit = async (skills) => {
    setSubmitting(true);
    try {
      await resourceService.selfEvaluate(skills, resource.evaluationVersion || 0);
      message.success(translate('settings.selfAssessmentSubmittedForReview'));
      setOpen(false);
      await load();
    } catch (err) {
      message.error(err.response?.data?.message || translate('settings.unableToSubmitSelfAssessment'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card loading={loading} title={translate('settings.mySkills')} extra={<Button icon={<ReloadOutlined />} onClick={load}>{translate('optimizationReview.refresh')}</Button>}>
      <Typography.Paragraph type="secondary">
        {translate('settings.rateYourSkillsHereYourManagerReviews')}
      </Typography.Paragraph>
      {error ? <Alert type="warning" showIcon message={error} style={{ marginBottom: 16 }} /> : null}
      {resource ? (
        <>
          <Space wrap style={{ marginBottom: 16 }}>
            <Tag>{resource.position || translate('settings.noPosition')}</Tag>
            <Tag color="blue">{resource.department || translate('settings.noDepartment')}</Tag>
            <Button type="primary" icon={<EditOutlined />} onClick={() => setOpen(true)}>{translate('nav.skillSelfAssessment')}</Button>
          </Space>
          <Table
            size="small"
            rowKey={(skill) => skill._id || skill.name}
            dataSource={resource.skills || []}
            locale={{ emptyText: <Empty description={translate('settings.noSkillsYetStartYourSelfAssessment')} /> }}
            pagination={false}
            scroll={{ x: 580 }}
            columns={[
              { title: translate('workspace.skills'), dataIndex: 'name' },
              { title: translate('resources.selfAssessment'), dataIndex: 'selfLevel', render: (value, row) => row.evaluationStatus === 'draft' ? '—' : translate('resources.level2', { value1: value || '—' }) },
              { title: translate('settings.approvedByManager'), dataIndex: 'managerLevel', render: (value) => value ? translate('resources.level2', { value1: value }) : translate('resources.notApprovedYet') },
              { title: translate('common.status'), dataIndex: 'evaluationStatus', render: (value) => <Tag color={value === 'approved' ? 'success' : 'warning'}>{value === 'approved' ? translate('overview.approved') : value === 'self_assessed' ? translate('settings.pendingReview') : value === 'returned' ? translate('resources.moreInformationNeeded') : translate('settings.notAssessed')}</Tag> },
              { title: translate('resources.feedback'), dataIndex: 'managerFeedback', render: (value) => value || '—' },
            ]}
          />
          <SkillEvaluationHistory history={resource.skillEvaluationHistory} />
          <SelfSkillEvaluationModal open={open} onClose={() => setOpen(false)} currentResource={resource} onSubmit={submit} submitting={submitting} />
        </>
      ) : !loading && !error ? <Empty description={translate('settings.noSkillProfile')} /> : null}
    </Card>
  );
}
