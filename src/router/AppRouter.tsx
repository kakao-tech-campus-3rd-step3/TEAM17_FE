import { Routes, Route } from 'react-router-dom';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import { ROUTE_PATHS } from '@/constants/routePaths';

import Home from '@/pages/Home';
import SignupProfile from '@/pages/SignupProfile';
import SignupAccount from '@/pages/SignupAccount';
import StarterListPageSuspense from '@/pages/suspense/StarterListPageSuspense';
import StarterPackDetailPageSuspense from '@/pages/suspense/StarterPackDetailPageSuspense';
import FeedPageSuspense from '@/pages/suspense/FeedPageSuspense';
import FeedDetailPageSuspense from '@/pages/suspense/FeedDetailPageSuspense';
import Layout from '@/components/common/Layout';
import LegacyPageContainer from '@/components/common/LegacyPageContainer';
import Login from '@/pages/Login';
import MyPage from '@/pages/MyPage';
import PackWriting from '@/pages/PackWriting';
import FeedWriting from '@/pages/FeedWriting';
import ErrorPage from '@/pages/404Page';

export const AppRouter = () => (
  <Routes>
    <Route element={<Layout />}>
      <Route element={<LegacyPageContainer />}>
        <Route path={ROUTE_PATHS.home} element={<Home />} />
        <Route path={ROUTE_PATHS.signupProfile} element={<SignupProfile />} />
        <Route path={ROUTE_PATHS.signupAccount} element={<SignupAccount />} />
        <Route path={ROUTE_PATHS.login} element={<Login />} />
        <Route path={ROUTE_PATHS.starterPacks} element={<StarterListPageSuspense />} />
        <Route
          path={`${ROUTE_PATHS.starterPacks}/:id`}
          element={<StarterPackDetailPageSuspense />}
        />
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

        <Route path={ROUTE_PATHS.feeds} element={<FeedPageSuspense />} />
        <Route path={`${ROUTE_PATHS.feeds}/:id`} element={<FeedDetailPageSuspense />} />
        <Route path={ROUTE_PATHS.packWriting} element={<PackWriting />} />
        <Route path={ROUTE_PATHS.feedWriting} element={<FeedWriting />} />
        <Route path="*" element={<ErrorPage />} />
      </Route>
    </Route>
  </Routes>
);
