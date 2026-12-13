// Both calendar grids start on Monday, regardless of the display language.
export const startOfCalendarWeek = (date) =>
  date.startOf('day').subtract((date.day() + 6) % 7, 'day');
