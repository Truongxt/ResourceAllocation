import dayjs from 'dayjs';

const DATE_TIME_FORMAT = 'DD/MM/YYYY HH:mm';

export function formatTaskDateTime(value) {
  if (!value) return 'Không giới hạn';
  const d = dayjs(value);
  return d.isValid() ? d.format(DATE_TIME_FORMAT) : 'Không giới hạn';
}

export function parentDateBoundsHint(parentTask) {
  if (!parentTask || (!parentTask.startDate && !parentTask.endDate)) return null;
  return `Khung thời gian công việc cha: ${formatTaskDateTime(parentTask.startDate)} → ${formatTaskDateTime(parentTask.endDate)}`;
}

export function isDateOutsideParent(current, parentTask) {
  if (!current || !parentTask) return false;
  if (parentTask.startDate && current.isBefore(dayjs(parentTask.startDate), 'day')) {
    return true;
  }
  if (parentTask.endDate && current.isAfter(dayjs(parentTask.endDate), 'day')) {
    return true;
  }
  return false;
}

export function validateSubtaskDateRange(parentTask, rangeOrDates) {
  if (!parentTask || !Array.isArray(rangeOrDates) || rangeOrDates.length < 2) return null;
  const [rawStart, rawEnd] = rangeOrDates;
  const pStart = parentTask.startDate ? dayjs(parentTask.startDate) : null;
  const pEnd = parentTask.endDate ? dayjs(parentTask.endDate) : null;
  const cStart = rawStart ? dayjs(rawStart) : null;
  const cEnd = rawEnd ? dayjs(rawEnd) : null;

  if (pStart && pStart.isValid()) {
    if (cStart && cStart.isValid() && cStart.isBefore(pStart)) {
      return `Ngày bắt đầu công việc con (${cStart.format(DATE_TIME_FORMAT)}) không được sớm hơn ngày bắt đầu công việc cha (${pStart.format(DATE_TIME_FORMAT)})`;
    }
    if (cEnd && cEnd.isValid() && cEnd.isBefore(pStart)) {
      return `Hạn chót công việc con (${cEnd.format(DATE_TIME_FORMAT)}) không được sớm hơn ngày bắt đầu công việc cha (${pStart.format(DATE_TIME_FORMAT)})`;
    }
  }

  if (pEnd && pEnd.isValid()) {
    if (cEnd && cEnd.isValid() && cEnd.isAfter(pEnd)) {
      return `Hạn chót công việc con (${cEnd.format(DATE_TIME_FORMAT)}) không được vượt quá hạn chót công việc cha (${pEnd.format(DATE_TIME_FORMAT)})`;
    }
    if (cStart && cStart.isValid() && cStart.isAfter(pEnd)) {
      return `Ngày bắt đầu công việc con (${cStart.format(DATE_TIME_FORMAT)}) không được vượt quá hạn chót công việc cha (${pEnd.format(DATE_TIME_FORMAT)})`;
    }
  }

  return null;
}

export function validateSubtaskDeadline(parentTask, newEndDate, currentStartDate) {
  if (!parentTask || !newEndDate) return null;
  return validateSubtaskDateRange(parentTask, [currentStartDate || null, newEndDate]);
}
