'use client';

import { useEffect, useMemo, useRef } from 'react';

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
  const latestSaveIdRef = useRef(0);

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

  const toggleCategory = async (
    category: CalendarScheduleType,
    isChecked: boolean,
  ) => {
    const otherCategories = selectedCategories.filter(
      (selected) => selected !== category,
    );
    const nextCategories = isChecked
      ? [...otherCategories, category]
      : otherCategories;

    const filterQueryKey = calendarQueryKeys.filter(userId);
    latestSaveIdRef.current += 1;
    const saveId = latestSaveIdRef.current;

    // 저장 실패로 되돌리는 재조회가 새 선택을 덮어쓰지 않도록 먼저 취소한다
    await queryClient.cancelQueries({ queryKey: filterQueryKey });
    queryClient.setQueryData<CalendarFilter>(filterQueryKey, {
      categories: nextCategories,
    });
    saveCategoriesDebounced(nextCategories, {
      onError: () => {
        // 더 새로운 선택이 있으면 그 저장이 전체 목록을 다시 보내므로 되돌리지 않는다
        if (saveId !== latestSaveIdRef.current) return;
        void queryClient.invalidateQueries({ queryKey: filterQueryKey });
      },
    });
  };

  return {
    selectedCategories,
    isFilterPending,
    // 서버 값을 모르는 채로 저장하면 기존 선택을 덮어쓰므로 받은 뒤에만 바꿀 수 있다
    isFilterLoaded: savedFilter !== undefined,
    toggleCategory,
  };
};
