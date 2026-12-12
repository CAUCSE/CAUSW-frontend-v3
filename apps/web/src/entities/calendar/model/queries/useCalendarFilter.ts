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
  });
};
