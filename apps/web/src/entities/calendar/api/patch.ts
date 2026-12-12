import { API } from '@/shared/api';

import { type CalendarFilter, type CalendarScheduleType } from '../model';

export const updateCalendarFilter = (categories: CalendarScheduleType[]) => {
  return API.patch<CalendarFilter>('/api/v2/users/me/calendar-filter', {
    categories,
  });
};
