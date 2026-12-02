// @vitest-environment jsdom
import { onlineManager } from '@tanstack/react-query';
import { act, screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, onTestFinished, test, vi } from 'vitest';

import { useReviews } from '@/hooks/useReviews';
import { useStarterPack, useStarterPackById } from '@/hooks/useStarterPacks';
import { server } from '@/mocks/server';
import { setupMockServer } from '@/test/mockServer';
import { renderWithProviders } from '@/test/renderWithProviders';

setupMockServer();

// 세 훅의 loaded를 "팩 목록,팩 하나,피드" 순서로 보인다.
function LoadedProbe() {
  const loaded = [
    useStarterPack().loaded,
    useStarterPackById(1).loaded,
    useReviews({ size: 3 }).loaded,
  ];
  return <output data-testid="loaded">{loaded.join(',')}</output>;
}

describe('팩·피드 훅의 loaded', () => {
  test('응답을 받기 전에는 false이고(오프라인으로 멈춘 첫 요청 포함), 받으면 true다', async () => {
    onlineManager.setOnline(false);
    onTestFinished(() => onlineManager.setOnline(true));
    renderWithProviders(<LoadedProbe />);

    // 멈춘 요청은 isLoading도 false라서, 받은 것이 있는지는 loaded로만 알 수 있다.
    await act(async () => {});
    expect(screen.getByTestId('loaded')).toHaveTextContent('false,false,false');

    act(() => onlineManager.setOnline(true));
    await waitFor(() => expect(screen.getByTestId('loaded')).toHaveTextContent('true,true,true'));
  });

  test('받은 뒤에 다시 받기에 실패해도 true로 남는다', async () => {
    // API 함수는 실패를 console.error로 남긴다. 기록 전체를 비교해서 다른 오류가 가려지지 않게 한다.
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    renderWithProviders(<LoadedProbe />);
    await waitFor(() => expect(screen.getByTestId('loaded')).toHaveTextContent('true,true,true'));

    server.use(
      http.get('*/api/starterPack/packs', () => HttpResponse.json({}, { status: 500 })),
      http.get('*/api/starterPack/packs/:id', () => HttpResponse.json({}, { status: 500 })),
      http.get('*/api/feeds', () => HttpResponse.json({}, { status: 500 }))
    );
    // 재연결로 세 쿼리를 다시 받게 한다.
    act(() => onlineManager.setOnline(false));
    act(() => onlineManager.setOnline(true));
    await waitFor(() => expect(consoleError).toHaveBeenCalledTimes(3));

    expect(screen.getByTestId('loaded')).toHaveTextContent('true,true,true');
    expect(consoleError.mock.calls.map(([message]) => message).sort()).toEqual([
      'Failed to fetch feeds:',
      'Failed to fetch starter pack 1:',
      'Failed to fetch starter packs:',
    ]);
  });
});
