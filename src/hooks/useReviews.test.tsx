// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, renderHook, screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, test, vi } from 'vitest';

import { useReviewActions, useReviews } from '@/hooks/useReviews';
import { useStarterPackById } from '@/hooks/useStarterPacks';
import { server } from '@/mocks/server';
import { DEMO_AUTH, setupMockServer, signInMock } from '@/test/mockServer';
import { renderWithProviders } from '@/test/renderWithProviders';

import { resizeImage } from '@/utils/image';

import type { ReactNode } from 'react';
import type { ReviewDraft } from '@/hooks/useReviews';

// jsdom에는 캔버스가 없으므로 줄이기는 받은 파일을 그대로 돌려준다.
vi.mock('@/utils/image', () => ({
  resizeImage: vi.fn((file: File) => Promise.resolve(file)),
}));

setupMockServer();

function Probe({ action }: { action?: (actions: ReturnType<typeof useReviewActions>) => void }) {
  const { reviews, loaded } = useReviews({ packId: 5, size: 100 });
  const pack = useStarterPackById(5).starterPack;
  const actions = useReviewActions();
  return (
    <>
      <output data-testid="ids">
        {loaded ? reviews.map((r) => r.feedId).join(',') : 'loading'}
      </output>
      <output data-testid="first">{reviews[0]?.imageUrl}</output>
      <output data-testid="count">{pack?.reviewCount}</output>
      <button onClick={() => action?.(actions)}>실행</button>
    </>
  );
}

const draft = (overrides: Partial<ReviewDraft> = {}): ReviewDraft => ({
  description: '새 후기',
  imageUrl: '',
  file: null,
  ...overrides,
});

describe('useReviews', () => {
  // 앱의 QueryClient(main.tsx)는 기본값이라 실패하면 다시 시도한다. 후기는 팩 목록처럼 다시 시도하지 않고 바로 실패를 알린다.
  test('앱 기본 QueryClient에서도 후기를 받지 못하면 다시 시도 없이 바로 실패한다', async () => {
    let calls = 0;
    server.use(
      http.get('*/api/feeds', () => {
        calls += 1;
        return HttpResponse.json({}, { status: 500 });
      })
    );
    const client = new QueryClient();
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    const { result } = renderHook(() => useReviews({ packId: 5, size: 100 }), { wrapper });
    await waitFor(() => expect(result.current.error).not.toBeNull(), { timeout: 500 });
    expect(calls).toBe(1);
  });

  test('packId로 그 팩의 후기만 받는다', async () => {
    renderWithProviders(<Probe />);
    await waitFor(() => expect(screen.getByTestId('ids')).toHaveTextContent(/^2$/));
  });

  test('후기를 쓰면 같은 팩의 후기 목록과 팩의 reviewCount가 다시 받아진다', async () => {
    signInMock();
    renderWithProviders(
      <Probe action={({ create }) => create.mutate({ packId: 5, draft: draft() })} />,
      { auth: DEMO_AUTH }
    );
    await waitFor(() => expect(screen.getByTestId('count')).toHaveTextContent('1'));

    fireEvent.click(screen.getByRole('button', { name: '실행' }));
    await waitFor(() => expect(screen.getByTestId('count')).toHaveTextContent('2'));
    expect(screen.getByTestId('ids').textContent?.split(',')).toHaveLength(2);
  });

  test('사진 파일이 있으면 올리고 그 주소로 후기를 쓴다', async () => {
    signInMock();
    const file = new File(['abc'], 'a.jpg', { type: 'image/jpeg' });
    renderWithProviders(
      <Probe action={({ create }) => create.mutate({ packId: 5, draft: draft({ file }) })} />,
      { auth: DEMO_AUTH }
    );
    await waitFor(() => expect(screen.getByTestId('ids')).toHaveTextContent(/^2$/));

    fireEvent.click(screen.getByRole('button', { name: '실행' }));
    await waitFor(() =>
      expect(screen.getByTestId('first')).toHaveTextContent(
        /^https:\/\/mock-uploads\.local\/files\//
      )
    );
  });

  test('사진을 줄이지 못하는 형식(HEIC 등)이면 원본을 그대로 올린다', async () => {
    vi.mocked(resizeImage).mockRejectedValueOnce(new Error('decode failed'));
    signInMock();
    const file = new File(['heic'], 'a.heic', { type: 'image/heic' });
    renderWithProviders(
      <Probe action={({ create }) => create.mutate({ packId: 5, draft: draft({ file }) })} />,
      { auth: DEMO_AUTH }
    );
    await waitFor(() => expect(screen.getByTestId('ids')).toHaveTextContent(/^2$/));

    fireEvent.click(screen.getByRole('button', { name: '실행' }));
    await waitFor(() =>
      expect(screen.getByTestId('first')).toHaveTextContent(
        /^https:\/\/mock-uploads\.local\/files\//
      )
    );
  });

  test('고치기에서 file 없이 imageUrl을 주면 업로드 요청 없이 그 주소를 그대로 보낸다', async () => {
    signInMock();
    const requests: { url: string; body: unknown }[] = [];
    server.events.on('request:start', async ({ request }) => {
      const body = request.method === 'PATCH' ? await request.clone().json() : null;
      requests.push({ url: `${request.method} ${request.url}`, body });
    });
    const kept = 'https://mock-uploads.local/files/feed/1';
    renderWithProviders(
      <Probe
        action={({ update }) =>
          update.mutate({ feedId: 2, draft: draft({ description: '바꾼 글', imageUrl: kept }) })
        }
      />,
      { auth: DEMO_AUTH }
    );
    await waitFor(() => expect(screen.getByTestId('ids')).toHaveTextContent(/^2$/));

    fireEvent.click(screen.getByRole('button', { name: '실행' }));
    await waitFor(() => expect(screen.getByTestId('first')).toHaveTextContent(kept));
    expect(requests.some((r) => r.url.includes('presigned-urls'))).toBe(false);
    expect(requests.find((r) => r.url.startsWith('PATCH'))?.body).toEqual({
      description: '바꾼 글',
      imageUrl: kept,
    });
    server.events.removeAllListeners();
  });

  test('지우면 목록에서 빠지고 팩의 reviewCount가 준다', async () => {
    signInMock();
    renderWithProviders(<Probe action={({ remove }) => remove.mutate({ feedId: 2 })} />, {
      auth: DEMO_AUTH,
    });
    await waitFor(() => expect(screen.getByTestId('count')).toHaveTextContent('1'));

    fireEvent.click(screen.getByRole('button', { name: '실행' }));
    await waitFor(() => expect(screen.getByTestId('count')).toHaveTextContent('0'));
    expect(screen.getByTestId('ids')).toBeEmptyDOMElement();
  });
});
