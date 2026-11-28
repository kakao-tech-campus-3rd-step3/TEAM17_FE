export const ROUTE_PATHS = {
  home: '/',
  login: '/login',
  signupProfile: '/signup/profile',
  signupAccount: '/signup/account',
  starterPacks: '/starterpack',
  starterPackDetail: (id: number) => `/starterpack/${id}`,
  feeds: '/feed',
  feedDetail: (id: number) => `/feed/${id}`,
  myPage: '/mypage',
  userPage: (userId: number) => `/mypage/${userId}`,
  packWriting: '/pack-writing',
  feedWriting: '/feed-writing',
} as const;
