export const homeEventQueryKeys = {
  all: ['home-events'] as const,
  list: () => [...homeEventQueryKeys.all, 'list'] as const,
};
