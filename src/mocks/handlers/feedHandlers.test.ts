import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'vitest';

import { fetchFeeds, toggleFeedLike } from '@/api/feedApi';
import axiosInstance from '@/api/axiosInstance';
import { getDb, resetDb } from '../db';
import { server } from '../server';
import { MOCK_CSRF_TOKEN } from './utils';

beforeAll(() => {
  server.listen({ onUnhandledRequest: 'error' });
});
beforeEach(() => resetDb());
afterAll(() => {
  server.close();
});

describe('피드 핸들러', () => {
  test('피드 3개 중 2개에 packId가 있다', async () => {
    const { content } = await fetchFeeds();
    expect(content).toHaveLength(3);
    expect(content.filter((feed) => feed.packId !== undefined)).toHaveLength(2);
  });

  test('packId로 거르면 그 팩의 후기만 준다', async () => {
    const { content } = await fetchFeeds(0, 100, { packId: 2 });
    expect(content.map((f) => f.feedId)).toEqual([1]);
  });

  test('categoryId로 거르면 팩이 있으면 팩의 취미로, 없으면 저장된 취미로 거른다', async () => {
    // 피드 1의 팩(2)은 캠핑(2), 피드 3은 팩이 없고 저장된 취미가 캠핑(2)이다. 피드 2의 팩(5)은 러닝(3)이다.
    getDb().feeds.find((f) => f.feedId === 1)!.categoryId = 3;
    const { content } = await fetchFeeds(0, 100, { categoryId: 2 });
    expect(content.map((f) => f.feedId)).toEqual([1, 3]);
    expect(content[0].category.categoryId).toBe(2);
  });

  test('최신순이고 size만큼 준다', async () => {
    const { content } = await fetchFeeds(0, 2);
    expect(content.map((f) => f.feedId)).toEqual([2, 1]);
  });

  test('팩이 없어진 후기는 packDeleted가 true, 팩이 없는 예전 피드는 false', async () => {
    getDb().packs = getDb().packs.filter((p) => p.id !== 2);
    const { content } = await fetchFeeds(0, 100);
    expect(content.find((f) => f.feedId === 1)?.packDeleted).toBe(true);
    expect(content.find((f) => f.feedId === 2)?.packDeleted).toBe(false);
    expect(content.find((f) => f.feedId === 3)?.packDeleted).toBe(false);
  });

  test('로그아웃 방문자에게는 좋아요를 누르지 않은 상태로 준다', async () => {
    getDb().likes.feedIds.push(1);
    const liked = async () =>
      (await fetchFeeds(0, 100)).content.find((f) => f.feedId === 1)?.isLiked;
    expect(await liked()).toBe(false);
    getDb().session = { memberId: 1 };
    expect(await liked()).toBe(true);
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
