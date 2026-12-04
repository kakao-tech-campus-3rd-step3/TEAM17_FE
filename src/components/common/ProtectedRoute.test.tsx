// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, test } from 'vitest';

import ProtectedRoute from '@/components/common/ProtectedRoute';
import { AuthContext } from '@/contexts/AuthContext';

import type { AuthContextType } from '@/types/auth';

afterEach(cleanup);

const renderAt = (auth: Pick<AuthContextType, 'isLogin' | 'loading'>) =>
  render(
    <AuthContext.Provider
      value={{ user: null, login: () => {}, logout: () => {}, clearSession: () => {}, ...auth }}
    >
      <MemoryRouter initialEntries={['/mypage']}>
        <Routes>
          <Route path="/login" element={<div>로그인 페이지</div>} />
          <Route
            path="/mypage"
            element={
              <ProtectedRoute>
                <div>마이페이지</div>
              </ProtectedRoute>
            }
          />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );

describe('ProtectedRoute', () => {
  test('세션을 확인하는 동안 스켈레톤을 보여 주고 이동하지 않는다', () => {
    const { container, queryByText } = renderAt({ isLogin: false, loading: true });
    expect(container.querySelector('[aria-busy="true"]')).not.toBeNull();
    expect(queryByText('로그인 페이지')).toBeNull();
  });

  test('로그인하지 않았으면 /login으로 이동한다', () => {
    const { getByText } = renderAt({ isLogin: false, loading: false });
    expect(getByText('로그인 페이지')).toBeTruthy();
  });

  test('로그인했으면 children을 렌더한다', () => {
    const { getByText } = renderAt({ isLogin: true, loading: false });
    expect(getByText('마이페이지')).toBeTruthy();
  });
});
