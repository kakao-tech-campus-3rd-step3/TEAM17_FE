import { useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from './AuthContext';
import { getUser, logout } from '@/api/auth';
import type { ReactNode } from 'react';
import type { AuthUser } from '@/types/auth';
import axiosInstance from '@/api/axiosInstance';
import { QUERY_KEYS } from '@/constants/queryKeys';
/**
 * AuthProvider: 앱 전역에서 로그인 상태를 관리
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLogin, setIsLogin] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // 로그인 회원이 바뀌면 받아 둔 팩·후기 목록을 버리고 다시 받는다(마이페이지 설계 6.4).
  // 로그아웃 상태에서 받은 팩에는 저장 표시가 없어서, 남겨 두면 로그인 직후 저장한 팩이 잠깐 비어 보인다.
  const resetLists = () => {
    queryClient.resetQueries({ queryKey: QUERY_KEYS.starterPacks.all });
    queryClient.resetQueries({ queryKey: QUERY_KEYS.feeds.all });
  };

  //  첫 마운트 시 세션 확인 (/api/auth/me)
  useEffect(() => {
    const checkSession = async () => {
      try {
        const userData = await getUser();
        setUser(userData);
        setIsLogin(true);
      } catch (error) {
        if (axios.isAxiosError(error) && error.response?.status === 401) {
          setUser(null);
          setIsLogin(false);
        }
      } finally {
        setLoading(false);
      }
    };
    checkSession();
  }, []);

  // 로그인 시 Context 업데이트
  const handleLogin = (userData: AuthUser) => {
    setUser(userData);
    setIsLogin(true);
    resetLists();
  };

  const clearSession = () => {
    setUser(null);
    setIsLogin(false);
    resetLists();
  };

  // 로그아웃 시 Context 및 세션 초기화
  const handleLogout = async () => {
    try {
      await logout();

      delete axiosInstance.defaults.headers.common['Authorization'];
    } catch (error) {
      console.error('로그아웃 중 오류 발생:', error);
    } finally {
      clearSession();
      navigate('/login', { replace: true });
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLogin,
        login: handleLogin,
        logout: handleLogout,
        clearSession,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
