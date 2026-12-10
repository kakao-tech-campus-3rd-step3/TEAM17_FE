export interface SignupRequest {
  email: string;
  password: string;
  nickname: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

// GET /api/auth/me와 가입 응답의 회원(백엔드 계약). 카카오 회원은 이메일이 없다.
export interface User {
  userId: number;
  email: string | null;
  nickname: string;
  profileImageUrl: string;
  provider: 'EMAIL' | 'KAKAO' | 'DEMO';
  // 한 줄 소개. 없으면 빈 글자다.
  bio: string;
}

// GET /api/members/{userId}의 회원. 누구나 보는 정보라 이메일과 가입 방법이 없다.
export type MemberProfile = Pick<User, 'userId' | 'nickname' | 'profileImageUrl' | 'bio'>;

// PATCH /api/auth/me의 요청. 셋을 늘 함께 보낸다. 사진이 없으면 빈 글자다.
export interface ProfileUpdateRequest {
  nickname: string;
  bio: string;
  profileImageUrl: string;
}

export interface RefreshResponse {
  accessToken: string;
}
