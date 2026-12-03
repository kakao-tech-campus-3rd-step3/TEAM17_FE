// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, test } from 'vitest';

import { QUERY_KEYS } from '@/constants/queryKeys';
import { AuthProvider } from '@/contexts/Authprovider';
import { useAuth } from '@/hooks/useAuth';
import { getDb } from '@/mocks/db';
import { DEMO_AUTH, setupMockServer, signInMock } from '@/test/mockServer';

setupMockServer();

function Buttons() {
  const { login, logout, loading } = useAuth();
  return (
    <>
      <output data-testid="loading">{String(loading)}</output>
      <button onClick={() => login(DEMO_AUTH.user!)}>로그인</button>
      <button onClick={() => logout()}>로그아웃</button>
    </>
  );
}

const renderAuth = () => {
  const queryClient = new QueryClient();
  queryClient.setQueryData(QUERY_KEYS.starterPacks.list, []);
  queryClient.setQueryData(QUERY_KEYS.feeds.reviews({ size: 3 }), { content: [] });
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <AuthProvider>
          <Buttons />
        </AuthProvider>
      </MemoryRouter>
    </QueryClientProvider>
  );
  return queryClient;
};

// 로그아웃 상태에서 받은 팩에는 저장 표시가 없어서, 남겨 두면 로그인 직후 저장한 팩이 잠깐 비어 보인다.
describe('AuthProvider', () => {
  // 새로 고침 때의 세션 확인은 로그인 상태가 바뀐 게 아니므로 받아 둔 목록을 그대로 쓴다.
  test('세션을 확인하는 것만으로는 받아 둔 팩·후기 목록을 버리지 않는다', async () => {
    signInMock();
    const queryClient = renderAuth();
    await waitFor(() => expect(screen.getByTestId('loading')).toHaveTextContent('false'));
    expect(queryClient.getQueryData(QUERY_KEYS.starterPacks.list)).toEqual([]);
    expect(queryClient.getQueryData(QUERY_KEYS.feeds.reviews({ size: 3 }))).toEqual({
      content: [],
    });
  });

  test('로그인하면 받아 둔 팩·후기 목록을 버린다', async () => {
    const queryClient = renderAuth();
    fireEvent.click(screen.getByRole('button', { name: '로그인' }));
    await waitFor(() =>
      expect(queryClient.getQueryData(QUERY_KEYS.starterPacks.list)).toBeUndefined()
    );
    expect(queryClient.getQueryData(QUERY_KEYS.feeds.reviews({ size: 3 }))).toBeUndefined();
  });

  test('로그아웃해도 받아 둔 팩·후기 목록을 버린다', async () => {
    signInMock();
    const queryClient = renderAuth();
    fireEvent.click(screen.getByRole('button', { name: '로그아웃' }));
    await waitFor(() =>
      expect(queryClient.getQueryData(QUERY_KEYS.starterPacks.list)).toBeUndefined()
    );
    expect(queryClient.getQueryData(QUERY_KEYS.feeds.reviews({ size: 3 }))).toBeUndefined();
  });
});

function Session() {
  const { user, login, clearSession } = useAuth();
  return (
    <>
      <output data-testid="who">{user?.nickname ?? '없음'}</output>
      <button onClick={() => login(DEMO_AUTH.user!)}>들어가기</button>
      <button onClick={clearSession}>화면만 비우기</button>
    </>
  );
}

// 탈퇴처럼 서버의 세션이 이미 끝났을 때 쓴다.
test('clearSession은 서버를 부르지 않고 화면의 로그인 상태와 받아 둔 목록을 지운다', async () => {
  signInMock();
  const queryClient = new QueryClient();
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <AuthProvider>
          <Session />
        </AuthProvider>
      </MemoryRouter>
    </QueryClientProvider>
  );
  await waitFor(() => expect(screen.getByTestId('who')).toHaveTextContent('데모 계정'));
  queryClient.setQueryData(QUERY_KEYS.starterPacks.list, []);

  fireEvent.click(screen.getByRole('button', { name: '화면만 비우기' }));

  await waitFor(() => expect(screen.getByTestId('who')).toHaveTextContent('없음'));
  expect(queryClient.getQueryData(QUERY_KEYS.starterPacks.list)).toBeUndefined();
  expect(getDb().session).not.toBeNull();
});
