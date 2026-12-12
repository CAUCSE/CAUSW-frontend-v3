'use client';

import { useQuery } from '@tanstack/react-query';

import { homeEventQueryOptions } from '../../config';
import { type HomeEvent } from '../types';

const selectHttpsEvents = (events: HomeEvent[]) =>
  events.filter(({ landingUrl }) => landingUrl.startsWith('https://'));

export const useHomeEvents = () => {
  return useQuery({
    ...homeEventQueryOptions.list(),
    select: selectHttpsEvents,
  });
};
