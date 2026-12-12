'use client';

import { useMutation } from '@tanstack/react-query';

import {
  type CalendarScheduleType,
  updateCalendarFilter,
} from '@/entities/calendar';

import { toast } from '@/shared/model';

export const useUpdateCalendarFilterMutation = () => {
  return useMutation({
    mutationFn: (categories: CalendarScheduleType[]) =>
      updateCalendarFilter(categories),
    onError: () => {
      toast.error('일정 필터를 저장하지 못했어요.');
    },
  });
};
