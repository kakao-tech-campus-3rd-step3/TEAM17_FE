import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';

import axiosInstance from '@/api/axiosInstance';
import { fetchFeeds } from '@/api/feedApi';
import {
  createPackComment,
  createStarterPack,
  deleteStarterPack,
  fetchPackComments,
  fetchStarterPack,
  fetchStarterPackById,
  fetchStarterPackByCategory,
  togglePackCommentLike,
  toggleStarterPackBookmark,
  toggleStarterPackLike,
  updateStarterPack,
} from '@/api/starterPackApi';

import type { PackRequest } from '@/types/StarterPack';
import { getDb, resetDb } from '../db';
import { server } from '../server';
import { MOCK_CSRF_TOKEN } from './utils';

beforeAll(() => {
  server.listen({ onUnhandledRequest: 'error' });
});
beforeEach(() => resetDb());
afterEach(() => {
  server.resetHandlers();
  vi.restoreAllMocks();
});
afterAll(() => {
  server.close();
});

describe('팩 핸들러', () => {
  test('팩 9개가 오고 isLiked가 boolean이다', async () => {
    const packs = await fetchStarterPack();
    expect(packs).toHaveLength(9);
    expect(packs.every((pack) => typeof pack.isLiked === 'boolean')).toBe(true);
  });

  test('팩 응답에 그 팩의 후기 수가 있다', async () => {
    const packs = await fetchStarterPack();
    expect(packs.find((p) => p.id === 2)?.reviewCount).toBe(1);
    expect(packs.find((p) => p.id === 1)?.reviewCount).toBe(0);
    expect((await fetchStarterPackById(5)).reviewCount).toBe(1);
  });

  test('카테고리 2(캠핑)는 팩 6개다', async () => {
    expect(await fetchStarterPackByCategory(2)).toHaveLength(6);
  });

  test('없는 id로 상세를 부르면 404다', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    await expect(fetchStarterPackById(9999)).rejects.toMatchObject({
      response: { status: 404 },
    });
  });

  test('세션 없이 좋아요를 누르면 401이다', async () => {
    await expect(axiosInstance.post('/api/starterPack/packs/1/like')).rejects.toMatchObject({
      response: { status: 401 },
    });
  });

  test('세션이 있으면 좋아요가 토글되고 상세에 반영된다', async () => {
    getDb().session = { memberId: 1 };
    const before = (await fetchStarterPackById(1)).likeCount;

    const { data } = await axiosInstance.post('/api/starterPack/packs/1/like');

    expect(data).toMatchObject({ isLiked: true, likeCount: before + 1 });
    expect(await fetchStarterPackById(1)).toMatchObject({ isLiked: true, likeCount: before + 1 });
  });

  test('세션이 없으면 데모 계정이 누른 저장·좋아요도 누르지 않은 상태로 온다', async () => {
    getDb().session = { memberId: 1 };
    await toggleStarterPackLike(1);
    await toggleStarterPackBookmark(1);
    const comment = await createPackComment(1, '첫 댓글');
    await togglePackCommentLike(comment.id);
    expect(await fetchStarterPackById(1)).toMatchObject({ isLiked: true, isBookmarked: true });

    getDb().session = null;
    const unpressed = { isLiked: false, isBookmarked: false };
    expect(await fetchStarterPackById(1)).toMatchObject(unpressed);
    expect((await fetchStarterPack()).find((pack) => pack.id === 1)).toMatchObject(unpressed);
    expect((await fetchStarterPackByCategory(2)).find((pack) => pack.id === 1)).toMatchObject(
      unpressed
    );
    // 좋아요 수는 그대로 세고, 눌렀는지만 숨긴다.
    expect((await fetchPackComments(1)).content[0]).toMatchObject({ likeCount: 1, isLiked: false });
  });

  test('팩에 작성일·수정일이 있다', async () => {
    expect(await fetchStarterPackById(3)).toMatchObject({
      createdAt: '2026-10-01T08:00:00',
      updatedAt: '2026-10-28T21:10:00',
    });
  });

  test('댓글 좋아요는 로그인해야 하고 누를 때마다 뒤집힌다', async () => {
    getDb().session = { memberId: 1 };
    const comment = await createPackComment(1, '첫 댓글');
    expect(await togglePackCommentLike(comment.id)).toEqual({ likeCount: 1, isLiked: true });
    expect(await togglePackCommentLike(comment.id)).toEqual({ likeCount: 0, isLiked: false });
    getDb().session = null;
    // togglePackCommentLike는 실패를 console.error로 남긴다. 예상한 401이라 출력하지 않는다.
    vi.spyOn(console, 'error').mockImplementation(() => {});
    await expect(togglePackCommentLike(comment.id)).rejects.toMatchObject({
      response: { status: 401 },
    });
  });

  test('CSRF 토큰 없이 쓰기 요청을 보내면 세션 검사보다 먼저 403이다', async () => {
    const res = await fetch('http://localhost/api/starterPack/packs/1/like', { method: 'POST' });
    expect(res.status).toBe(403);

    const withToken = await fetch('http://localhost/api/starterPack/packs/1/like', {
      method: 'POST',
      headers: { 'X-XSRF-TOKEN': MOCK_CSRF_TOKEN },
    });
    expect(withToken.status).toBe(401);
  });

  describe('올리기·고치기·지우기', () => {
    const body = (overrides: Partial<PackRequest> = {}): PackRequest => ({
      categoryId: 3,
      name: '러닝 첫 구성',
      description: '',
      mainImageUrl: '',
      hashtagNames: ['입문'],
      items: [
        { name: '러닝화', price: 89000, linkUrl: 'https://www.coupang.com/vp/products/1' },
        { name: '양말', price: 0, linkUrl: '' },
      ],
      ...overrides,
    });
    const status = (promise: Promise<unknown>) =>
      promise.then(
        () => 200,
        (error: { response?: { status: number } }) => error.response?.status
      );
    const addOtherMember = () => {
      const db = getDb();
      db.members.push({ ...db.members[0], userId: 2, nickname: '다른 회원' });
      db.packs.find((p) => p.id === 1)!.memberId = 2;
    };

    test('팩을 올리면 합계가 품목 합이고 작성자는 세션 회원이며 목록에 나온다', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      getDb().session = { memberId: 1 };
      const created = await createStarterPack(body());
      expect(created).toMatchObject({
        name: '러닝 첫 구성',
        categoryId: 3,
        categoryName: '러닝',
        price: 89000,
        memberId: 1,
        authorNickname: '데모 계정',
        likeCount: 0,
      });
      expect(created.hashtags.map((t) => t.hashtagName)).toEqual(['입문']);
      expect(created.id).toBe(Math.max(...getDb().packs.map((p) => p.id)));
      expect((await fetchStarterPack()).map((p) => p.id)).toContain(created.id);
    });

    test('세션 없이 401, 규칙에 어긋나면 400', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      expect(await status(createStarterPack(body()))).toBe(401);
      getDb().session = { memberId: 1 };
      expect(await status(createStarterPack(body({ name: 'a'.repeat(41) })))).toBe(400);
      expect(await status(createStarterPack(body({ items: [] })))).toBe(400);
      expect(
        await status(createStarterPack(body({ items: [{ name: '양말', price: -1, linkUrl: '' }] })))
      ).toBe(400);
      expect(
        await status(
          createStarterPack(
            body({ items: [{ name: '양말', price: 1, linkUrl: 'javascript:alert(1)' }] })
          )
        )
      ).toBe(400);
      expect(await status(createStarterPack(body({ categoryId: 999 })))).toBe(400);
      const wrongType = (patch: Record<string, unknown>) => body(patch as Partial<PackRequest>);
      expect(await status(createStarterPack(wrongType({ name: 123 })))).toBe(400);
      expect(await status(createStarterPack(wrongType({ description: null })))).toBe(400);
      expect(await status(createStarterPack(wrongType({ items: [null] })))).toBe(400);
      expect(await status(createStarterPack(wrongType({ mainImageUrl: 123 })))).toBe(400);
      const nullBody = { headers: { 'Content-Type': 'application/json' } };
      expect(await status(axiosInstance.post('/api/starterPack/packs', 'null', nullBody))).toBe(
        400
      );
    });

    test('남의 팩을 고치거나 지우면 403', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      addOtherMember();
      getDb().session = { memberId: 1 };
      expect(await status(updateStarterPack(1, body()))).toBe(403);
      expect(await status(deleteStarterPack(1))).toBe(403);
    });

    test('고치면 바뀐 값과 새 updatedAt, createdAt은 그대로', async () => {
      getDb().session = { memberId: 1 };
      const before = getDb().packs.find((p) => p.id === 1)!;
      const createdAt = before.createdAt;
      const updated = await updateStarterPack(1, body({ name: '고친 이름', categoryId: 2 }));
      expect(updated).toMatchObject({ id: 1, name: '고친 이름', price: 89000, createdAt });
      expect(updated.updatedAt).not.toBe(createdAt);
    });

    test('지우면 목록·취미별 목록에서 빠지고 상세는 404, 그 팩의 후기는 packDeleted', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      getDb().session = { memberId: 1 };
      await deleteStarterPack(2);
      expect((await fetchStarterPack()).map((p) => p.id)).not.toContain(2);
      expect((await fetchStarterPackByCategory(2)).map((p) => p.id)).not.toContain(2);
      expect(await status(fetchStarterPackById(2))).toBe(404);
      expect(getDb().packs.find((p) => p.id === 2)?.deleted).toBe(true);
      const { content } = await fetchFeeds(0, 100, { packId: 2 });
      expect(content[0].packDeleted).toBe(true);
    });

    test('지운 팩을 다시 지우거나 고치면 404', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      getDb().session = { memberId: 1 };
      await deleteStarterPack(2);
      expect(await status(deleteStarterPack(2))).toBe(404);
      expect(await status(updateStarterPack(2, body()))).toBe(404);
    });
  });
});
