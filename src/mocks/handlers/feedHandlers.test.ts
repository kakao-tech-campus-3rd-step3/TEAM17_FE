import { afterAll, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';

import { fetchFeedById, fetchFeeds, toggleFeedLike } from '@/api/feedApi';
import axiosInstance from '@/api/axiosInstance';
import { getDb, resetDb } from '../db';
import { server } from '../server';
import { MOCK_CSRF_TOKEN } from './utils';

beforeAll(() => {
  vi.stubGlobal('document', { cookie: '' });
  server.listen({ onUnhandledRequest: 'error' });
});
beforeEach(() => resetDb());
afterAll(() => {
  server.close();
  vi.unstubAllGlobals();
});

describe('피드 핸들러', () => {
  test('피드 3개 중 2개에 packId가 있다', async () => {
    const { content } = await fetchFeeds();
    expect(content).toHaveLength(3);
    expect(content.filter((feed) => feed.packId !== undefined)).toHaveLength(2);
  });

  test('상세는 imageUrl 배열과 작성자를 준다', async () => {
    const feed = await fetchFeedById(1);
    expect(Array.isArray(feed.imageUrl)).toBe(true);
    expect(feed.author.nickname).toBe('데모 계정');
  });

  test('세션 없이 좋아요를 누르면 401이고, 세션이 있으면 토글된다', async () => {
    await expect(axiosInstance.post('/api/feeds/1/like')).rejects.toMatchObject({
      response: { status: 401 },
    });

    getDb().session = { memberId: 1 };
    expect(await toggleFeedLike(1)).toMatchObject({ isLiked: true, likeCount: 1 });
  });

  test('CSRF 토큰 없이 쓰기 요청을 보내면 세션 검사보다 먼저 403이다', async () => {
    const res = await fetch('http://localhost/api/feeds/1/like', { method: 'POST' });
    expect(res.status).toBe(403);

    const withToken = await fetch('http://localhost/api/feeds/1/like', {
      method: 'POST',
      headers: { 'X-XSRF-TOKEN': MOCK_CSRF_TOKEN },
    });
    expect(withToken.status).toBe(401);
  });
});
