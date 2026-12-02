// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, test } from 'vitest';

import { QUERY_KEYS } from '@/constants/queryKeys';
import { AuthProvider } from '@/contexts/Authprovider';
import { useAuth } from '@/hooks/useAuth';
import { DEMO_AUTH, setupMockServer, signInMock } from '@/test/mockServer';

setupMockServer();

function Buttons() {
  const { login, logout } = useAuth();
  return (
    <>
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
