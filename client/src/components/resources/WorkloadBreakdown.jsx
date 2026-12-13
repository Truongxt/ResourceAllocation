import { currentLocale } from '../../i18n/format';
import { t as translate } from 'i18next';
import { Alert, Card, Drawer, Table, Tag, Typography } from 'antd';

const statusLabels = { get todo() { return translate('enums.taskStatus.todo'); }, get in_progress() { return translate('enums.projectStatus.in_progress'); }, get review() { return translate('tasks.review.pending'); } };
const dateLabel = value => value && !Number.isNaN(new Date(value).getTime())
  ? new Intl.DateTimeFormat(currentLocale(), { timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date(value)) : translate('resources.noDate');

export default function WorkloadBreakdown({ selection, period, onClose }) {
  return <Drawer open={Boolean(selection)} onClose={onClose} title={translate('resources.hoursBreakdown', { value1: selection?.name || '' })} width={820}>
    <Typography.Paragraph>{dateLabel(period?.from)} → {dateLabel(period?.to)} {translate('resources.vietnamTimeStartAndEndDatesIncluded')}</Typography.Paragraph>
    <Alert type="info" showIcon style={{ marginBottom: 16 }} title={translate('resources.estimatedHoursCoverTheEntireTask')}
      description={translate('resources.anEstimateOf8HMeansThe')} />
    <Typography.Paragraph type="secondary">{translate('resources.onlyOpenTasksInToDoIn')}</Typography.Paragraph>
    {(selection?.people || []).map(person => <Card key={person._id} title={person.name} size="small" style={{ marginBottom: 16 }}>
      <Typography.Paragraph strong>{translate('resources.openWorkload')} {person.workload}{translate('resources.hCapacity')} {person.capacity}{translate('resources.hInThisPeriod')}</Typography.Paragraph>
      <Typography.Paragraph type="secondary">{translate('resources.capacity')} {person.baseWeeklyCapacity}{translate('resources.hWeekFte')} {person.fte} {translate('resources.5')} {person.availableDays} {translate('resources.days')} {person.capacity}{translate('resources.hOnlyWeekdaysAfterTimeOffAre')}</Typography.Paragraph>
      {person.noCapacity && <Alert type="warning" title={translate('resources.noCapacityForThisPeriodUtilizationIs')} />}
      {person.unscheduledWorkload > 0 && <Alert type="warning" title={translate('resources.hWithoutAValidScheduleAreExcluded', { value1: person.unscheduledWorkload })} />}
      <Table rowKey="taskId" size="small" pagination={false} dataSource={person.breakdown || []} locale={{ emptyText: translate('resources.noOpenTasksHaveHoursAllocatedIn') }} scroll={{ x: 680 }} columns={[
        { title: translate('resources.tasksAndSchedules'), dataIndex: 'title', render: (value, row) => <>
          <Typography.Text strong>{value}</Typography.Text>
          <div><Tag color={row.status === 'review' ? 'orange' : 'blue'}>{statusLabels[row.status] || row.status}</Tag></div>
          <Typography.Text type="secondary">{dateLabel(row.startDate)} → {dateLabel(row.endDate)}</Typography.Text>
        </> },
        { title: translate('reports.totalEstimatedHours'), dataIndex: 'estimatedHours', render: value => `${value}h` },
        { title: translate('resources.hoursCalculation'), render: (_, row) => row.scheduled ? <>
          <Typography.Text strong>{translate('resources.hDaysDaysH', { value1: row.estimatedHours, value2: row.workingDays, value3: row.periodDays, value4: row.periodHours })}</Typography.Text>
          <div><Typography.Text type="secondary">{row.periodDays} / {row.workingDays}</Typography.Text></div>
          <Typography.Text type="secondary">{row.distributionBasis === 'calendar_days' ? translate('resources.calendarDaysInPeriodTotalCalendarDays') : translate('resources.workingDaysInPeriodTotalWorkingDays')}</Typography.Text>
        </> : translate('resources.unscheduledHoursExcluded') },
        { title: translate('resources.hoursInPeriod'), dataIndex: 'periodHours', render: (value, row) => row.scheduled ? `${value}h` : '—' },
      ]} />
    </Card>)}
    <Typography.Text type="secondary">{translate('resources.rowsAreRoundedToTwoDecimalPlaces')}</Typography.Text>
  </Drawer>;
}
