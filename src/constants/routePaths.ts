export const ROUTE_PATHS = {
  home: '/',
  login: '/login',
  signup: '/signup',
  starterPacks: '/starterpack',
  starterPackDetail: (id: number) => `/starterpack/${id}`,
  myPage: '/mypage',
  myPageEdit: '/mypage/edit',
  member: (id: number) => `/members/${id}`,
  packNew: '/starterpack/new',
  packEdit: (id: number) => `/starterpack/${id}/edit`,
} as const;

// 팩 상세로 갈 때 넘기는 이동 상태. writeReview면 후기 섹션이 새 후기 입력칸을 연 채로 시작한다(마이페이지 설계 6.3).
export type PackDetailState = { writeReview?: boolean };
