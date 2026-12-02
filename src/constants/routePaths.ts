export const ROUTE_PATHS = {
  home: '/',
  login: '/login',
  signupProfile: '/signup/profile',
  signupAccount: '/signup/account',
  starterPacks: '/starterpack',
  starterPackDetail: (id: number) => `/starterpack/${id}`,
  myPage: '/mypage',
  userPage: (userId: number) => `/mypage/${userId}`,
  packNew: '/starterpack/new',
  packEdit: (id: number) => `/starterpack/${id}/edit`,
} as const;
