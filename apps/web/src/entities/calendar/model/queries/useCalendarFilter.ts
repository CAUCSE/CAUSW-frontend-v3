import { useQuery } from '@tanstack/react-query';

import { QUERY_STALE_TIME } from '@/shared/constants';

import { getCalendarFilter } from '../../api';
import { calendarQueryKeys } from '../../config';

export const useCalendarFilter = (userId: string) => {
  return useQuery({
    queryKey: calendarQueryKeys.filter(userId),
    queryFn: getCalendarFilter,
    // 저장 전의 선택을 재조회 결과가 덮어쓰지 않도록 캐시를 유지
    staleTime: QUERY_STALE_TIME.INFINITY,
    // 실패하면 기다리지 않고 바로 전체 보기로 넘어간다
    retry: false,
  });
};
