import { lazy, Suspense } from 'react';
import { Navigate, Routes, Route, useLocation } from 'react-router-dom';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import { ROUTE_PATHS } from '@/constants/routePaths';

import Home from '@/pages/Home';
import HobbyPackListPage from '@/pages/HobbyPackListPage';
import PackDetailPage from '@/pages/PackDetailPage';
import SignupProfile from '@/pages/SignupProfile';
import SignupAccount from '@/pages/SignupAccount';
import Layout from '@/components/common/Layout';
import LegacyPageContainer from '@/components/common/LegacyPageContainer';
import Login from '@/pages/Login';
import MyPage from '@/pages/MyPage';
import PackEditPage from '@/pages/PackEditPage';
import PackWritePage from '@/pages/PackWritePage';
import ErrorPage from '@/pages/404Page';

// 개발 서버에서만 연다. 배포 빌드에서는 import.meta.env.DEV가 false로 바뀌어 페이지 코드가 묶음에서 빠진다.
const DesignShowcase = import.meta.env.DEV
  ? lazy(() => import('@/pages/dev/DesignShowcase'))
  : null;

// 예전 팩 작성 주소는 새 주소로 보낸다. 쿼리(?category=)는 그대로 넘긴다.
function ToPackNew() {
  const { search } = useLocation();
  return <Navigate to={{ pathname: ROUTE_PATHS.packNew, search }} replace />;
}

export const AppRouter = () => (
  <Routes>
    <Route element={<Layout />}>
      <Route path={ROUTE_PATHS.home} element={<Home />} />
      <Route path={ROUTE_PATHS.starterPacks} element={<HobbyPackListPage />} />
      <Route path={ROUTE_PATHS.packNew} element={<PackWritePage />} />
      <Route path={`${ROUTE_PATHS.starterPacks}/:id`} element={<PackDetailPage />} />
      <Route path={`${ROUTE_PATHS.starterPacks}/:id/edit`} element={<PackEditPage />} />
      <Route path="/pack-writing" element={<ToPackNew />} />
      {DesignShowcase && (
        <Route
          path="/dev/design"
          element={
            <Suspense fallback={null}>
              <DesignShowcase />
            </Suspense>
          }
        />
      )}
      <Route element={<LegacyPageContainer />}>
        <Route path={ROUTE_PATHS.signupProfile} element={<SignupProfile />} />
        <Route path={ROUTE_PATHS.signupAccount} element={<SignupAccount />} />
        <Route path={ROUTE_PATHS.login} element={<Login />} />
        <Route
          path={`${ROUTE_PATHS.myPage}/:userId`}
          element={<MyPage />} // 다른 사람 페이지는 로그인 없어도 조회 가능
        />
        <Route
          path={`${ROUTE_PATHS.myPage}/*`}
          element={
            <ProtectedRoute>
              <MyPage />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<ErrorPage />} />
      </Route>
    </Route>
  </Routes>
);
