'use client';

import { useEffect, useMemo } from 'react';

import { useQueryClient } from '@tanstack/react-query';
import { debounce } from 'es-toolkit';

import {
  type CalendarFilter,
  calendarQueryKeys,
  type CalendarScheduleType,
  useCalendarFilter,
} from '@/entities/calendar';

import { useUpdateCalendarFilterMutation } from '../mutations';

const SAVE_DEBOUNCE_MS = 500;

interface UseCalendarCategoryFilterParams {
  userId: string;
  allowedCategories: readonly CalendarScheduleType[];
}

export const useCalendarCategoryFilter = ({
  userId,
  allowedCategories,
}: UseCalendarCategoryFilterParams) => {
  const queryClient = useQueryClient();
  const { data: savedFilter, isPending: isFilterPending } =
    useCalendarFilter(userId);
  const { mutate: saveCategories } = useUpdateCalendarFilterMutation();

  const saveCategoriesDebounced = useMemo(
    () => debounce(saveCategories, SAVE_DEBOUNCE_MS),
    [saveCategories],
  );

  // 저장을 기다리는 중에 화면을 벗어나도 마지막 선택은 저장한다
  useEffect(
    () => () => saveCategoriesDebounced.flush(),
    [saveCategoriesDebounced],
  );

  // 조회에 실패하면 선택 없음(전체 보기)으로 동작한다
  const selectedCategories = (savedFilter?.categories ?? []).filter(
    (category) => allowedCategories.includes(category),
  );

  const toggleCategory = (
    category: CalendarScheduleType,
    isChecked: boolean,
  ) => {
    const otherCategories = selectedCategories.filter(
      (selected) => selected !== category,
    );
    const nextCategories = isChecked
      ? [...otherCategories, category]
      : otherCategories;

    queryClient.setQueryData<CalendarFilter>(calendarQueryKeys.filter(userId), {
      categories: nextCategories,
    });
    saveCategoriesDebounced(nextCategories);
  };

  return { selectedCategories, isFilterPending, toggleCategory };
};
