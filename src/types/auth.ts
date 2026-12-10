import type { User } from '@/types/AuthTypes';

/**
 * 로그인한 사용자의 최소 정보 (전역 상태에서 관리)
 */
export type AuthUser = Pick<
  User,
  'userId' | 'email' | 'nickname' | 'profileImageUrl' | 'provider' | 'bio'
>;

/**
 * AuthContext 전역 상태 타입
 */
export type AuthContextType = {
  user: AuthUser | null;
  isLogin: boolean;
  login: (userData: AuthUser) => void;
  logout: () => void;
  // 서버를 부르지 않고 화면의 로그인 상태만 지운다(탈퇴처럼 서버의 세션이 이미 끝났을 때).
  clearSession: () => void;
  loading: boolean;
};
