import { startTransition, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '@/contexts/AuthContext';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { demoLogin, login, signup, logout, getUser, withdraw } from '@/api/auth';
import { QUERY_KEYS } from '@/constants/queryKeys';
import { ROUTE_PATHS } from '@/constants/routePaths';

import type { LoginRequest, SignupRequest, User } from '@/types/AuthTypes';

export const useSignup = () => {
  return useMutation({
    mutationKey: QUERY_KEYS.auth.signup,
    mutationFn: (data: SignupRequest) => signup(data),
  });
};

export const useLogin = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: QUERY_KEYS.auth.login,
    mutationFn: (data: LoginRequest) => login(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.auth.user });
    },
  });
};

export const useDemoLogin = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: QUERY_KEYS.auth.demo,
    mutationFn: () => demoLogin(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.auth.user });
    },
  });
};

export const useUser = () => {
  const { isLogin } = useAuth();

  return useQuery<User>({
    queryKey: QUERY_KEYS.auth.user,
    queryFn: getUser,
    enabled: isLogin,
    retry: false,
  });
};

export const useLogout = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: QUERY_KEYS.auth.logout,
    mutationFn: () => logout(),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: QUERY_KEYS.auth.user });
    },
  });
};

// 탈퇴하면 화면의 로그인 상태를 지우고 홈으로 간다.
export const useWithdraw = () => {
  const queryClient = useQueryClient();
  const { clearSession } = useAuth();
  const navigate = useNavigate();
  return useMutation({
    mutationKey: QUERY_KEYS.auth.withdraw,
    mutationFn: () => withdraw(),
    // mutate에 넘긴 onSuccess는 화면을 떠나면 돌지 않는다. 계정은 이미 지워졌으니 여기서 비운다.
    // 라우터의 이동은 transition이라 늦게 그려진다. 세션 비우기를 같은 transition에 넣지 않으면
    // 그 사이에 ProtectedRoute가 로그인 화면으로 먼저 보낸다.
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: QUERY_KEYS.auth.user });
      startTransition(() => {
        navigate(ROUTE_PATHS.home, { replace: true });
        clearSession();
      });
    },
  });
};

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth는 AuthProvider 안에서만 사용해야 합니다');
  }
  return context;
}
