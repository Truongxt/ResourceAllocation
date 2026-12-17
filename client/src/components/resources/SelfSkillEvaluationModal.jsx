import { t as translate } from 'i18next';
import { useEffect, useState } from 'react';
import {
  Modal,
  Form,
  Space,
  Input,
  InputNumber,
  Select,
  Button,
  Typography,
  Tag,
  Alert,
  Divider,
} from 'antd';
import { PlusOutlined, MinusCircleOutlined, StarOutlined } from '@ant-design/icons';
import { requiredSkillLevelOptions } from '../../i18n/enums';
import { useTranslation } from 'react-i18next';

const { Text, Paragraph } = Typography;

export default function SelfSkillEvaluationModal({
  open,
  onClose,
  currentResource,
  onSubmit,
  submitting = false,
}) {
  const { t } = useTranslation();
  const [form] = Form.useForm();
  const skillLevelOptions = requiredSkillLevelOptions();

  useEffect(() => {
    if (open && currentResource) {
      const initialSkills = (currentResource.skills || []).map((s) => ({
        originalId: s._id || s.name,
        evidence: s.evidence || '',
        name: s.name,
        selfLevel: s.selfLevel || s.level || 1,
        managerLevel: s.managerLevel,
        yearsOfExperience: s.yearsOfExperience || 0,
        evaluationStatus: s.evaluationStatus || 'draft',
        managerFeedback: s.managerFeedback || '',
      }));
      form.setFieldsValue({ skills: initialSkills });
    }
  }, [open, currentResource, form]);

  const handleFinish = (values) => {
    onSubmit(values.skills || []);
  };

  return (
    <Modal
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <StarOutlined style={{ color: '#f59e0b' }} />
          <span>{translate('resources.skillSelfAssessment')}</span>
        </div>
      }
      open={open}
      onCancel={onClose}
      footer={null}
      width={720}
      destroyOnHidden
    >
      <Alert
        type="info"
        showIcon
        message={translate('resources.twoStepAssessment')}
        description={translate('resources.rateYourProficiencyAndExperienceForYour')}
        style={{ marginBottom: 16 }}
      />

      <Form form={form} layout="vertical" onFinish={handleFinish}>
        <Form.List name="skills">
          {(fields, { add, remove }) => (
            <>
              {fields.map(({ key, name, ...restField }) => {
                const currentItem = form.getFieldValue(['skills', name]);
                const isApproved = currentItem?.evaluationStatus === 'approved';

                return (
                  <div
                    key={key}
                    style={{
                      background: '#f8fafc',
                      padding: '12px 14px',
                      borderRadius: 8,
                      marginBottom: 10,
                      border: '1px solid #e2e8f0',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <Text strong style={{ fontSize: 13 }}>
                        {translate('resources.skill')}{name + 1}
                      </Text>
                      <Space>
                        {isApproved ? (
                          <Tag color="success">{translate('resources.approvedLevel')}{currentItem?.managerLevel}</Tag>
                        ) : (
                          <Tag color="warning">{currentItem?.evaluationStatus === 'returned' ? translate('resources.moreEvidenceRequired') : currentItem?.evaluationStatus === 'self_assessed' ? translate('overview.pending') : translate('resources.notSubmitted')}</Tag>
                        )}
                        {!currentItem?.originalId && <Button type="text" danger size="small" icon={<MinusCircleOutlined />} onClick={() => remove(name)} aria-label={translate('resources.removeNewSkill')} />}
                      </Space>
                    </div>

                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                      <Form.Item
                        {...restField}
                        name={[name, 'name']}
                        label={translate('resources.skillName')}
                        rules={[{ required: true, message: translate('tasks.form.skillNameRequired') }]}
                        style={{ flex: 2, minWidth: 160, marginBottom: 0 }}
                      >
                        <Input disabled={Boolean(currentItem?.originalId)} placeholder={translate('resources.skillNameEGReactNodeAi')} />
                      </Form.Item>

                      <Form.Item
                        {...restField}
                        name={[name, 'selfLevel']}
                        label={translate('resources.selfAssessment')}
                        rules={[{ required: true, message: translate('resources.chooseALevel') }]}
                        style={{ flex: 2, minWidth: 170, marginBottom: 0 }}
                      >
                        <Select options={skillLevelOptions} placeholder={translate('resources.chooseYourLevel')} />
                      </Form.Item>

                      <Form.Item
                        {...restField}
                        name={[name, 'yearsOfExperience']}
                        label={translate('resources.experience')}
                        style={{ flex: 1, minWidth: 110, marginBottom: 0 }}
                      >
                        <InputNumber min={0} addonAfter={translate('resources.yearsUnit')} style={{ width: '100%' }} />
                      </Form.Item>
                    </div>

                    <Form.Item name={[name, 'evidence']} label={translate('resources.evidenceOrResults')} style={{ marginTop: 12 }}>
                      <Input.TextArea maxLength={2000} showCount rows={3} placeholder={translate('resources.describeTheWorkResultsAndSupportingEvidence')} />
                    </Form.Item>
                    {currentItem?.managerFeedback && (
                      <div style={{ marginTop: 8, fontSize: 12, color: '#475569', background: '#eff6ff', padding: '6px 10px', borderRadius: 6 }}>
                        <strong>{translate('resources.managerFeedback')}</strong> {currentItem.managerFeedback}
                      </div>
                    )}
                  </div>
                );
              })}

              <Form.Item style={{ marginTop: 12 }}>
                <Button
                  type="dashed"
                  onClick={() => add({ selfLevel: 2, yearsOfExperience: 1, evaluationStatus: 'self_assessed' })}
                  block
                  icon={<PlusOutlined />}
                  style={{ borderRadius: 8 }}
                >
                  {translate('resources.addSkill2')}
                </Button>
              </Form.Item>
            </>
          )}
        </Form.List>

        <Form.Item noStyle shouldUpdate>
          {() => (form.getFieldValue('skills') || []).length === 0 ? <Alert type="warning" message={translate('resources.addAtLeastOneSkillBeforeSubmitting')} style={{ marginBottom: 12 }} /> : null}
        </Form.Item>

        <Divider style={{ margin: '14px 0' }} />

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
          <Button onClick={onClose}>{translate('optimizationReview.cancel')}</Button>
          <Button
            type="primary"
            htmlType="submit"
            loading={submitting}
            style={{ background: 'var(--brand-primary)', borderRadius: 6, fontWeight: 600 }}
          >
            {translate('resources.submitToManager')}
          </Button>
        </div>
      </Form>
    </Modal>
  );
}
