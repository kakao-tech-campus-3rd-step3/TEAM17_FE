import { http, HttpResponse } from 'msw';

import { getDb, saveDb } from '../db';
import { imageKeyOf, removeImage } from '../images';
import {
  badRequest,
  checkCsrf,
  forbidden,
  getSessionMemberId,
  notFound,
  pageOf,
  toggleId,
  unauthorized,
} from './utils';

import type { MockFeed } from '../db';

// 후기의 취미는 팩에서 읽는다. 팩이 없는 예전 피드만 저장된 취미를 쓴다(도메인 문서 7.2).
// 팩이 DB에 없거나 지워짐 표시가 있으면 packDeleted다. 좋아요는 데모 계정 하나의 것이라 세션이 있을 때만 보인다.
export const toFeedPost = ({ memberId, categoryId, ...feed }: MockFeed) => {
  const db = getDb();
  const member = db.members.find((m) => m.userId === memberId);
  const pack = feed.packId === undefined ? undefined : db.packs.find((p) => p.id === feed.packId);
  const hobbyId = pack?.categoryId ?? categoryId;
  return {
    ...feed,
    author: {
      userId: memberId,
      name: member?.nickname ?? '',
      profileImageUrl: member?.profileImageUrl ?? '',
    },
    category: {
      categoryId: hobbyId,
      categoryName: db.categories.find((c) => c.id === hobbyId)?.name ?? '',
    },
    packDeleted: feed.packId !== undefined && (!pack || pack.deleted === true),
    isLiked: getSessionMemberId() !== null && db.likes.feedIds.includes(feed.feedId),
    isBookmarked: false,
  };
};

// 후기 글은 앞뒤 공백을 뺀 뒤 1자 이상 500자 이하다. 맞지 않으면 null.
const readDescription = (value: unknown): string | null => {
  const text = typeof value === 'string' ? value.trim() : '';
  return text.length >= 1 && text.length <= 500 ? text : null;
};

// 후기가 더 쓰지 않는 목 업로드 사진을 지운다.
const dropImage = (url: string) => {
  const key = imageKeyOf(url);
  if (key) removeImage(key);
};

const findFeed = (id: unknown) => getDb().feeds.find((feed) => feed.feedId === Number(id));

// 쿼리: packId, categoryId, memberId(쓴 회원)로 거르고, 언제나 최신순, size만큼(없으면 전부). page는 쓰지 않는다.
const listFeeds = (url: URL) => {
  const packId = url.searchParams.get('packId');
  const categoryId = url.searchParams.get('categoryId');
  const memberId = url.searchParams.get('memberId');
  const size = url.searchParams.get('size');
  const posts = getDb()
    .feeds.map(toFeedPost)
    .filter((post) => packId === null || post.packId === Number(packId))
    .filter((post) => categoryId === null || post.category.categoryId === Number(categoryId))
    .filter((post) => memberId === null || post.author.userId === Number(memberId))
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0));
  return size === null ? posts : posts.slice(0, Number(size));
};

export const feedHandlers = [
  http.get('*/api/feeds', ({ request }) =>
    HttpResponse.json(pageOf(listFeeds(new URL(request.url))))
  ),

  http.post('*/api/feeds/:id/like', ({ params, request }) => {
    const csrf = checkCsrf(request);
    if (csrf) return csrf;
    if (getSessionMemberId() === null) return unauthorized();
    const feed = findFeed(params.id);
    if (!feed) return notFound();

    const isLiked = toggleId(getDb().likes.feedIds, feed.feedId);
    feed.likeCount = Math.max(0, feed.likeCount + (isLiked ? 1 : -1));
    saveDb();
    return HttpResponse.json({ success: true, likeCount: feed.likeCount, isLiked });
  }),

  http.post('*/api/feeds', async ({ request }) => {
    const csrf = checkCsrf(request);
    if (csrf) return csrf;
    const memberId = getSessionMemberId();
    if (memberId === null) return unauthorized();
    const body = (await request.json()) as {
      packId?: number;
      description?: string;
      imageUrl?: string;
    };
    const pack = getDb().packs.find((p) => p.id === Number(body.packId));
    if (!pack || pack.deleted === true) return notFound();
    const description = readDescription(body.description);
    if (description === null) return badRequest();

    const db = getDb();
    const feed: MockFeed = {
      feedId: Math.max(0, ...db.feeds.map((f) => f.feedId)) + 1,
      memberId,
      packId: pack.id,
      categoryId: pack.categoryId,
      description,
      imageUrl: typeof body.imageUrl === 'string' ? body.imageUrl : '',
      feedType: 'REVIEW',
      hashtags: [],
      likeCount: 0,
      commentCount: 0,
      bookmarkCount: 0,
      createdAt: new Date().toISOString(),
    };
    db.feeds.push(feed);
    saveDb();
    return HttpResponse.json(toFeedPost(feed));
  }),

  http.patch('*/api/feeds/:id', async ({ params, request }) => {
    const csrf = checkCsrf(request);
    if (csrf) return csrf;
    const memberId = getSessionMemberId();
    if (memberId === null) return unauthorized();
    const feed = findFeed(params.id);
    if (!feed) return notFound();
    if (feed.memberId !== memberId) return forbidden();
    const body = (await request.json()) as { description?: string; imageUrl?: string };
    const description = readDescription(body.description);
    if (description === null) return badRequest();

    feed.description = description;
    if (typeof body.imageUrl === 'string' && body.imageUrl !== feed.imageUrl) {
      dropImage(feed.imageUrl);
      feed.imageUrl = body.imageUrl;
    }
    saveDb();
    return HttpResponse.json(toFeedPost(feed));
  }),

  http.delete('*/api/feeds/:id', ({ params, request }) => {
    const csrf = checkCsrf(request);
    if (csrf) return csrf;
    const memberId = getSessionMemberId();
    if (memberId === null) return unauthorized();
    const feed = findFeed(params.id);
    if (!feed) return notFound();
    if (feed.memberId !== memberId) return forbidden();

    const db = getDb();
    db.feeds = db.feeds.filter((f) => f !== feed);
    dropImage(feed.imageUrl);
    db.likes.feedIds = db.likes.feedIds.filter((id) => id !== feed.feedId);
    saveDb();
    return new HttpResponse(null, { status: 204 });
  }),
];
