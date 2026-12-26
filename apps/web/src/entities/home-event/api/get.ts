import { API } from '@/shared/api';

import { type HomeEvent } from '../model';

export const getHomeEvents = () => {
  return API.get<HomeEvent[]>('/api/v2/events');
};
