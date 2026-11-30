import { useLocation, useNavigate } from 'react-router-dom';

import { useAuth } from '@/hooks/useAuth';
import { ROUTE_PATHS } from '@/constants/routePaths';

// 쓰기 동작을 감싼다. 세션 확인 중에는 아무 일도 하지 않고, 로그아웃이면 로그인으로 보낸다.
export function useRequireLogin(): (action: () => void) => void {
  const { isLogin, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  return (action) => {
    if (loading) return;
    if (!isLogin) {
      navigate(ROUTE_PATHS.login, { state: { from: location } });
      return;
    }
    action();
  };
}
