import { queryOptions } from '@tanstack/react-query';

import { QUERY_STALE_TIME } from '@/shared/constants';

import { getHomeEvents } from '../../api';

import { homeEventQueryKeys } from './homeEventQueryKeys';

export const homeEventQueryOptions = {
  list: () =>
    queryOptions({
      queryKey: homeEventQueryKeys.list(),
      queryFn: () => getHomeEvents(),
      staleTime: QUERY_STALE_TIME.DEFAULT,
    }),
};
