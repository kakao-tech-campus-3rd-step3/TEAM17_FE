import { http, HttpResponse } from 'msw';

import { getDb, saveDb } from '../db';
import { checkCsrf, getSessionMemberId, notFound, pageOf, toggleId, unauthorized } from './utils';

import type { RawStarterPack } from '@/adapters/starterPackAdapter';
import type { StoredComment } from '../db';

// 목의 저장·좋아요는 데모 계정 하나의 것이다. 세션이 없는 방문자에게는 누르지 않은 상태로 답한다.
// 후기 수는 이 팩을 가리키는 후기의 수다.
const withStatus = (pack: RawStarterPack): RawStarterPack => {
  const { likes, bookmarks, feeds } = getDb();
  const signedIn = getSessionMemberId() !== null;
  return {
    ...pack,
    reviewCount: feeds.filter((feed) => feed.packId === pack.id).length,
    interactionStatusResponseDto: {
      isLiked: signedIn && likes.packIds.includes(pack.id),
      isBookmarked: signedIn && bookmarks.packIds.includes(pack.id),
    },
  };
};

const toCommentResponse = (comment: StoredComment, memberId: number | null): StoredComment => ({
  ...comment,
  isMine: comment.author.id === memberId,
  isLiked: memberId !== null && comment.isLiked,
});

const findPack = (id: unknown) => getDb().packs.find((pack) => pack.id === Number(id));

export const packHandlers = [
  http.get('*/api/starterPack/packs', () =>
    HttpResponse.json({ packs: getDb().packs.map(withStatus) })
  ),

  http.get('*/api/starterPack/categories/:id/packs', ({ params }) =>
    HttpResponse.json({
      packs: getDb()
        .packs.filter((pack) => pack.categoryId === Number(params.id))
        .map(withStatus),
    })
  ),

  http.get('*/api/starterPack/packs/:id', ({ params }) => {
    const pack = findPack(params.id);
    return pack ? HttpResponse.json(withStatus(pack)) : notFound();
  }),

  http.post('*/api/starterPack/packs/:id/like', ({ params, request }) => {
    const csrf = checkCsrf(request);
    if (csrf) return csrf;
    if (getSessionMemberId() === null) return unauthorized();
    const pack = findPack(params.id);
    if (!pack) return notFound();

    const isLiked = toggleId(getDb().likes.packIds, pack.id);
    pack.likeCount = Math.max(0, (pack.likeCount ?? 0) + (isLiked ? 1 : -1));
    saveDb();
    return HttpResponse.json({ success: true, likeCount: pack.likeCount, isLiked });
  }),

  http.post('*/api/starterPack/packs/:id/bookmark', ({ params, request }) => {
    const csrf = checkCsrf(request);
    if (csrf) return csrf;
    if (getSessionMemberId() === null) return unauthorized();
    const pack = findPack(params.id);
    if (!pack) return notFound();

    const isBookmarked = toggleId(getDb().bookmarks.packIds, pack.id);
    pack.bookmarkCount = Math.max(0, (pack.bookmarkCount ?? 0) + (isBookmarked ? 1 : -1));
    saveDb();
    return HttpResponse.json({ isBookmarked, bookmarkCount: pack.bookmarkCount });
  }),

  http.get('*/api/starterPack/:packId/comments', ({ params }) => {
    const memberId = getSessionMemberId();
    const comments = getDb()
      .packComments.filter((comment) => comment.packId === Number(params.packId))
      .map((comment) => toCommentResponse(comment, memberId));
    return HttpResponse.json(pageOf(comments));
  }),

  http.post('*/api/starterPack/:packId/comments', async ({ params, request }) => {
    const csrf = checkCsrf(request);
    if (csrf) return csrf;
    const memberId = getSessionMemberId();
    if (memberId === null) return unauthorized();
    const pack = findPack(params.packId);
    if (!pack) return notFound();

    const db = getDb();
    const member = db.members.find((m) => m.userId === memberId);
    if (!member) return unauthorized();

    const { content, parentId } = (await request.json()) as {
      content: string;
      parentId?: number | null;
    };
    const now = new Date().toISOString();
    const comment: StoredComment = {
      id: Math.max(0, ...db.packComments.map((c) => c.id)) + 1,
      packId: pack.id,
      parentId: parentId ?? null,
      content,
      isDeleted: false,
      createdAt: now,
      updatedAt: now,
      author: { id: member.userId, name: member.nickname, profileImageUrl: member.profileImageUrl },
      isMine: true,
      likeCount: 0,
      isLiked: false,
    };
    db.packComments.push(comment);
    pack.commentCount = (pack.commentCount ?? 0) + 1;
    saveDb();

    return HttpResponse.json(toCommentResponse(comment, memberId));
  }),

  http.post('*/api/starterPack/comments/:commentId/like', ({ params, request }) => {
    const csrf = checkCsrf(request);
    if (csrf) return csrf;
    if (getSessionMemberId() === null) return unauthorized();
    const comment = getDb().packComments.find((c) => c.id === Number(params.commentId));
    if (!comment) return notFound();

    comment.isLiked = !comment.isLiked;
    comment.likeCount = Math.max(0, comment.likeCount + (comment.isLiked ? 1 : -1));
    saveDb();
    return HttpResponse.json({ likeCount: comment.likeCount, isLiked: comment.isLiked });
  }),
];
