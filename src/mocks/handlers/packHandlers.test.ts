import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';

import axiosInstance from '@/api/axiosInstance';
import {
  createPackComment,
  fetchPackComments,
  fetchStarterPack,
  fetchStarterPackById,
  fetchStarterPackByCategory,
  togglePackCommentLike,
  toggleStarterPackBookmark,
  toggleStarterPackLike,
} from '@/api/starterPackApi';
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
});
