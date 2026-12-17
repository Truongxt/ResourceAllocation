import { t as translate } from 'i18next';
import dayjs from 'dayjs';

const DATE_TIME_FORMAT = 'DD/MM/YYYY HH:mm';

export function formatTaskDateTime(value) {
  if (!value) return translate('taskDates.unlimited');
  const d = dayjs(value);
  return d.isValid() ? d.format(DATE_TIME_FORMAT) : translate('taskDates.unlimited');
}

export function parentDateBoundsHint(parentTask) {
  if (!parentTask || (!parentTask.startDate && !parentTask.endDate)) return null;
  return translate('taskDates.parentTaskDates', { value1: formatTaskDateTime(parentTask.startDate), value2: formatTaskDateTime(parentTask.endDate) });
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
      return translate('taskDates.subtaskStartCannotPrecedeParentStart', { value1: cStart.format(DATE_TIME_FORMAT), value2: pStart.format(DATE_TIME_FORMAT) });
    }
    if (cEnd && cEnd.isValid() && cEnd.isBefore(pStart)) {
      return translate('taskDates.subtaskDeadlineCannotPrecedeParentStart', { value1: cEnd.format(DATE_TIME_FORMAT), value2: pStart.format(DATE_TIME_FORMAT) });
    }
  }

  if (pEnd && pEnd.isValid()) {
    if (cEnd && cEnd.isValid() && cEnd.isAfter(pEnd)) {
      return translate('taskDates.subtaskDeadlineCannotExceedParentDeadline', { value1: cEnd.format(DATE_TIME_FORMAT), value2: pEnd.format(DATE_TIME_FORMAT) });
    }
    if (cStart && cStart.isValid() && cStart.isAfter(pEnd)) {
      return translate('taskDates.subtaskStartCannotExceedParentDeadline', { value1: cStart.format(DATE_TIME_FORMAT), value2: pEnd.format(DATE_TIME_FORMAT) });
    }
  }

  return null;
}

export function validateSubtaskDeadline(parentTask, newEndDate, currentStartDate) {
  if (!parentTask || !newEndDate) return null;
  return validateSubtaskDateRange(parentTask, [currentStartDate || null, newEndDate]);
}
