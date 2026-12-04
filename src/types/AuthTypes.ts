export interface SignupRequest {
  email: string;
  password: string;
  name: string;
  birthDate: string;
  gender: 'MALE' | 'FEMALE';
  phoneNumber: string;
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
}

export interface RefreshResponse {
  accessToken: string;
}
