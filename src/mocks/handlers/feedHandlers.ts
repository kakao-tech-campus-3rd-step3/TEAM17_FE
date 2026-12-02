import { http, HttpResponse } from 'msw';

import { getDb, saveDb } from '../db';
import { checkCsrf, getSessionMemberId, notFound, pageOf, toggleId, unauthorized } from './utils';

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
    packDeleted:
      feed.packId !== undefined && (!pack || (pack as { deleted?: boolean }).deleted === true),
    isLiked: getSessionMemberId() !== null && db.likes.feedIds.includes(feed.feedId),
    isBookmarked: false,
  };
};

const findFeed = (id: unknown) => getDb().feeds.find((feed) => feed.feedId === Number(id));

// 쿼리: packId, categoryId로 거르고, 언제나 최신순, size만큼(없으면 전부). page는 쓰지 않는다.
const listFeeds = (url: URL) => {
  const packId = url.searchParams.get('packId');
  const categoryId = url.searchParams.get('categoryId');
  const size = url.searchParams.get('size');
  const posts = getDb()
    .feeds.map(toFeedPost)
    .filter((post) => packId === null || post.packId === Number(packId))
    .filter((post) => categoryId === null || post.category.categoryId === Number(categoryId))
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
];
