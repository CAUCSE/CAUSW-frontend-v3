import {
  type CalendarFilter,
  type CalendarScheduleType,
} from '@/entities/calendar';

import { API } from '@/shared/api';

export const updateCalendarFilter = (categories: CalendarScheduleType[]) => {
  return API.patch<CalendarFilter>('/api/v2/users/me/calendar-filter', {
    categories,
  });
};
