import { currentLocale } from '../../i18n/format';
import { t as translate } from 'i18next';
import { Collapse, Empty, Table, Typography } from 'antd';

const labels = { get submitted() { return translate('resources.submitSelfAssessment'); }, get approved() { return translate('resources.approve'); }, get returned() { return translate('resources.requestMoreInformation'); } };
const level = value => value == null ? translate('resources.notApprovedYet') : translate('resources.level2', { value1: value });

export default function SkillEvaluationHistory({ history = [] }) {
  return <Collapse style={{ marginTop: 16 }} items={[{
    key: 'history', label: translate('resources.reviewHistory', { value1: history.length }),
    children: history.length ? [...history].reverse().map((event, index) => <section key={event._id || index} style={{ marginBottom: 20 }}>
      <Typography.Paragraph strong>{labels[event.action]} · {event.actorName || translate('projectDetail.manager')} · {new Date(event.at).toLocaleString(currentLocale(), { timeZone: 'Asia/Ho_Chi_Minh' })}</Typography.Paragraph>
      <Table size="small" pagination={false} rowKey="name" dataSource={event.changes} scroll={{ x: 560 }} columns={[
        { title: translate('workspace.skills'), dataIndex: 'name' },
        { title: translate('resources.selfRating'), dataIndex: 'selfLevel', render: value => value == null ? '—' : translate('resources.level2', { value1: value }) },
        { title: translate('resources.officialLevelBeforeAfter'), render: (_, row) => `${level(row.previousLevel)} → ${level(row.approvedLevel)}` },
        { title: translate('resources.evidence'), dataIndex: 'evidence', render: value => value || '—' },
        { title: translate('resources.feedback'), dataIndex: 'feedback', render: value => value || '—' },
      ]} />
    </section>) : <Empty description={translate('resources.noAssessmentHistory')} />,
  }]} />;
}
