export const QUERY_KEYS = {
  auth: {
    all: ['auth'] as const,
    login: ['auth', 'login'] as const,
    signup: ['auth', 'signup'] as const,
    user: ['auth', 'user'] as const,
    logout: ['auth', 'logout'] as const,
  },

  starterPacks: {
    all: ['starterPacks'] as const,
    list: ['starterPacks', 'list'] as const,
    detail: (id: number) => ['starterPacks', 'detail', id] as const,
  },

  products: {
    all: ['products'] as const,
    list: ['products', 'list'] as const,
    detail: (id: number) => ['products', 'detail', id] as const,
  },

  feeds: {
    all: ['feeds'] as const,
    lists: ['feeds', 'list'] as const,
    list: (page: number, size: number, sort?: string) =>
      ['feeds', 'list', { page, size, sort: sort ?? null }] as const,
    // 'feeds','list'로 시작해서 lists 범위의 무효화와 좋아요 낙관적 갱신이 닿는다.
    reviews: (filter: { packId?: number; categoryId?: number; size: number }) =>
      ['feeds', 'list', 'reviews', filter] as const,
    detail: (id: number) => ['feeds', 'detail', id] as const,
    likers: (feedId: number) => ['feeds', 'detail', feedId, 'likers'] as const,
    comments: (feedId: number, page?: number, size?: number, sort?: string) =>
      ['feeds', 'detail', feedId, 'comments', { page, size, sort: sort ?? null }] as const,
  },

  user: {
    all: ['user'] as const,
    profile: (userId: number | string) => [...QUERY_KEYS.user.all, 'profile', userId] as const,
  },
} as const;
