'use client';

import { useMutation } from '@tanstack/react-query';

import { type CalendarScheduleType } from '@/entities/calendar';

import { toast } from '@/shared/model';

import { updateCalendarFilter } from '../../api';

export const useUpdateCalendarFilterMutation = () => {
  return useMutation({
    mutationFn: (categories: CalendarScheduleType[]) =>
      updateCalendarFilter(categories),
    // 저장 요청이 보낸 순서대로 처리되게 한다
    scope: { id: 'calendar-filter' },
    onError: () => {
      toast.error('일정 필터를 저장하지 못했어요.');
    },
  });
};
