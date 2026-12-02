import { http, HttpResponse } from 'msw';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';

import { MOCK_CSRF_TOKEN } from '@/mocks/handlers/utils';
import { server } from '@/mocks/server';

import type { PackRequest } from '@/types/StarterPack';

let csrfRequests = 0;
let seenTokens: Array<string | null> = [];

const record = (request: Request) => {
  seenTokens.push(request.headers.get('X-XSRF-TOKEN'));
  return HttpResponse.json({});
};

beforeAll(() => {
  server.listen({ onUnhandledRequest: 'error' });
});
beforeEach(() => {
  csrfRequests = 0;
  seenTokens = [];
  server.use(
    http.get('*/api/auth/csrf-token', () => {
      csrfRequests += 1;
      return new HttpResponse(null, { headers: { 'X-XSRF-TOKEN': MOCK_CSRF_TOKEN } });
    }),
    http.post('*/api/starterPack/packs/:id/like', ({ request }) => record(request)),
    http.patch('*/api/starterPack/packs/:id', ({ request }) => record(request)),
    http.get('*/api/starterPack/packs', () => HttpResponse.json({ packs: [] }))
  );
  // 토큰 캐시가 빈 새 모듈로 시작한다.
  vi.resetModules();
});
afterEach(() => {
  server.resetHandlers();
  vi.restoreAllMocks();
});
afterAll(() => {
  server.close();
});

describe('요청 인터셉터의 CSRF 처리', () => {
  test('토큰이 없으면 csrf-token을 한 번 먼저 받고 쓰기 요청에 헤더를 붙인다', async () => {
    const { toggleStarterPackLike } = await import('@/api/starterPackApi');

    await toggleStarterPackLike(1);

    expect(csrfRequests).toBe(1);
    expect(seenTokens).toEqual([MOCK_CSRF_TOKEN]);
  });

  test('PATCH에도 헤더를 붙인다', async () => {
    const { updateStarterPack } = await import('@/api/starterPackApi');

    await updateStarterPack(1, {} as PackRequest);

    expect(seenTokens).toEqual([MOCK_CSRF_TOKEN]);
  });

  test('쓰기 요청 3개를 동시에 보내도 csrf-token 요청은 한 번뿐이다', async () => {
    const { toggleStarterPackLike } = await import('@/api/starterPackApi');

    await Promise.all([
      toggleStarterPackLike(1),
      toggleStarterPackLike(2),
      toggleStarterPackLike(3),
    ]);

    expect(csrfRequests).toBe(1);
    expect(seenTokens).toEqual([MOCK_CSRF_TOKEN, MOCK_CSRF_TOKEN, MOCK_CSRF_TOKEN]);
  });

  test('GET 요청은 csrf-token을 부르지 않는다', async () => {
    const { fetchStarterPack } = await import('@/api/starterPackApi');

    await fetchStarterPack();

    expect(csrfRequests).toBe(0);
  });

  test('토큰 요청이 실패하면 다음 쓰기 요청이 다시 시도한다', async () => {
    const { toggleStarterPackLike } = await import('@/api/starterPackApi');
    vi.spyOn(console, 'error').mockImplementation(() => {});
    server.use(http.get('*/api/auth/csrf-token', () => new HttpResponse(null, { status: 500 })));

    await expect(toggleStarterPackLike(1)).rejects.toThrow();

    server.resetHandlers();
    server.use(
      http.get('*/api/auth/csrf-token', () => {
        csrfRequests += 1;
        return new HttpResponse(null, { headers: { 'X-XSRF-TOKEN': MOCK_CSRF_TOKEN } });
      }),
      http.post('*/api/starterPack/packs/:id/like', ({ request }) => record(request))
    );
    await toggleStarterPackLike(1);

    expect(csrfRequests).toBe(1);
  });
});
