import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'vitest';

import { fetchFeeds, toggleFeedLike } from '@/api/feedApi';
import axiosInstance from '@/api/axiosInstance';
import { getDb, resetDb } from '../db';
import { server } from '../server';
import { MOCK_CSRF_TOKEN } from './utils';
import { fetchStarterPackById } from '@/api/starterPackApi';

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

  test('memberId로 거르면 그 회원이 쓴 후기만 최신순으로 준다', async () => {
    const db = getDb();
    db.members.push({ ...db.members[0], userId: 2, nickname: '다른 회원' });
    db.feeds.find((f) => f.feedId === 3)!.memberId = 2;
    const { content } = await fetchFeeds(0, 100, { memberId: 1 });
    expect(content.map((f) => f.feedId)).toEqual([2, 1]);
    expect(content.every((f) => f.author.userId === 1)).toBe(true);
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

  describe('쓰기·고치기·지우기', () => {
    const write = (body: object) => axiosInstance.post('/api/feeds', body);
    const status = (promise: Promise<unknown>) =>
      promise.then(
        () => 200,
        (error: { response?: { status: number } }) => error.response?.status
      );

    test('후기를 쓰면 최신순 맨 앞에 오고, 팩의 후기 수가 늘고, 취미는 팩의 취미다', async () => {
      getDb().session = { memberId: 1 };
      const { data } = await write({ packId: 5, description: '  첫 후기  ', imageUrl: '' });
      expect(data).toMatchObject({ packId: 5, description: '첫 후기', feedType: 'REVIEW' });
      expect(data.category.categoryId).toBe(3);

      const { content } = await fetchFeeds(0, 100);
      expect(content[0].feedId).toBe(data.feedId);
      expect((await fetchStarterPackById(5)).reviewCount).toBe(2);
    });

    test('세션 없이 쓰면 401, 없는 팩이면 404, 공백뿐이거나 501자면 400', async () => {
      expect(await status(write({ packId: 5, description: '글', imageUrl: '' }))).toBe(401);
      getDb().session = { memberId: 1 };
      expect(await status(write({ packId: 999, description: '글', imageUrl: '' }))).toBe(404);
      expect(await status(write({ packId: 5, description: '   ', imageUrl: '' }))).toBe(400);
      expect(await status(write({ packId: 5, description: 'a'.repeat(501), imageUrl: '' }))).toBe(
        400
      );
      expect(await status(write({ packId: 5, description: 'a'.repeat(500), imageUrl: '' }))).toBe(
        200
      );
    });

    test('남의 후기를 고치거나 지우면 403', async () => {
      const db = getDb();
      db.members.push({ ...db.members[0], userId: 2, nickname: '다른 회원' });
      db.feeds.find((f) => f.feedId === 2)!.memberId = 2;
      db.session = { memberId: 1 };
      expect(
        await status(axiosInstance.patch('/api/feeds/2', { description: '바꿈', imageUrl: '' }))
      ).toBe(403);
      expect(await status(axiosInstance.delete('/api/feeds/2'))).toBe(403);
      expect(await status(axiosInstance.delete('/api/feeds/999'))).toBe(404);
    });

    test('고치면 글과 사진이 바뀌고, 지우면 목록과 좋아요에서 빠진다', async () => {
      const db = getDb();
      db.session = { memberId: 1 };
      db.likes.feedIds.push(1);
      const { data } = await axiosInstance.patch('/api/feeds/1', {
        description: '바꾼 글',
        imageUrl: 'https://mock-uploads.local/files/feed/1',
      });
      expect(data).toMatchObject({
        description: '바꾼 글',
        imageUrl: 'https://mock-uploads.local/files/feed/1',
      });

      expect((await axiosInstance.delete('/api/feeds/1')).status).toBe(204);
      expect((await fetchFeeds(0, 100)).content.map((f) => f.feedId)).not.toContain(1);
      expect(db.likes.feedIds).not.toContain(1);
    });
  });
});
