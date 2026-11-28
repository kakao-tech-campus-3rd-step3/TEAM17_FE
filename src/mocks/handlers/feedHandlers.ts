import { http, HttpResponse } from 'msw';

import { getDb, saveDb } from '../db';
import { checkCsrf, getSessionMemberId, notFound, pageOf, toggleId, unauthorized } from './utils';

import type { MockFeed } from '../db';

const toFeedPost = ({ memberId, categoryId, ...feed }: MockFeed) => {
  const db = getDb();
  const member = db.members.find((m) => m.userId === memberId);
  return {
    ...feed,
    imageUrl: feed.imageUrl[0] ?? '',
    author: {
      userId: memberId,
      name: member?.nickname ?? '',
      profileImageUrl: member?.profileImageUrl ?? '',
    },
    category: {
      categoryId,
      categoryName: db.categories.find((c) => c.id === categoryId)?.name ?? '',
    },
    isLiked: db.likes.feedIds.includes(feed.feedId),
    isBookmarked: db.bookmarks.feedIds.includes(feed.feedId),
  };
};

const findFeed = (id: unknown) => getDb().feeds.find((feed) => feed.feedId === Number(id));

export const feedHandlers = [
  http.get('*/api/feeds', () => HttpResponse.json(pageOf(getDb().feeds.map(toFeedPost)))),

  http.get('*/api/feeds/:id', ({ params }) => {
    const feed = findFeed(params.id);
    const author = getDb().members.find((m) => m.userId === feed?.memberId);
    if (!feed || !author) return notFound();

    return HttpResponse.json({
      ...toFeedPost(feed),
      imageUrl: feed.imageUrl,
      author,
      comments: [],
    });
  }),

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
