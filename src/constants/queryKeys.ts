export const QUERY_KEYS = {
  auth: {
    all: ['auth'] as const,
    login: ['auth', 'login'] as const,
    demo: ['auth', 'demo'] as const,
    signup: ['auth', 'signup'] as const,
    user: ['auth', 'user'] as const,
    logout: ['auth', 'logout'] as const,
    withdraw: ['auth', 'withdraw'] as const,
    updateProfile: ['auth', 'updateProfile'] as const,
  },

  members: {
    all: ['members'] as const,
    detail: (id: number) => ['members', 'detail', id] as const,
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
    // 'feeds','list'로 시작해서 lists 범위의 무효화와 좋아요 낙관적 갱신이 닿는다.
    reviews: (filter: { packId?: number; categoryId?: number; memberId?: number; size: number }) =>
      ['feeds', 'list', 'reviews', filter] as const,
  },
} as const;
