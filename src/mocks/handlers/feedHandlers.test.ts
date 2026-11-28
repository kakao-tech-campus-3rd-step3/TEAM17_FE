import { afterAll, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';

import { fetchFeedById, fetchFeeds, toggleFeedLike } from '@/api/feedApi';
import axiosInstance from '@/api/axiosInstance';
import { getDb, resetDb } from '../db';
import { server } from '../server';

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
    axiosInstance.defaults.headers.common['X-XSRF-TOKEN'] = 'test';
    expect(await toggleFeedLike(1)).toMatchObject({ isLiked: true, likeCount: 1 });
  });
});
