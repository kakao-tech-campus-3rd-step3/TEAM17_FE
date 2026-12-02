import { http, HttpResponse } from 'msw';

import { getDb, saveDb } from '../db';
import { imageKeyOf, removeImage } from '../images';
import { HOBBIES } from '@/constants/categories';
import { packFormSchema } from '@/utils/packForm';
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

import type { RawStarterPack } from '@/adapters/starterPackAdapter';
import type { MockPack, StoredComment } from '../db';
import type { PackRequest } from '@/types/StarterPack';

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

// 지운 팩은 없는 팩과 같다(목록에서 빠지고, 상세·좋아요·저장·댓글은 404).
const livePacks = () => getDb().packs.filter((pack) => !pack.deleted);
const findPack = (id: unknown) => livePacks().find((pack) => pack.id === Number(id));

// 요청이 입력 규칙(팩 작성 설계 5.2)을 지키는지 본다. 폼과 같은 스키마를 쓴다.
// 값을 글자로 바꾸지 않고 넘겨서, 숫자 이름처럼 타입이 틀린 요청도 400이 되게 한다.
const isValidRequest = (raw: unknown): raw is PackRequest => {
  if (typeof raw !== 'object' || raw === null) return false;
  const body = raw as Partial<PackRequest>;
  if (body.mainImageUrl !== undefined && typeof body.mainImageUrl !== 'string') return false;
  const items: unknown[] = Array.isArray(body.items) ? body.items : [];
  return packFormSchema.safeParse({
    categoryId: body.categoryId,
    name: body.name,
    description: body.description,
    items: items.map((item) => {
      const { name, price, linkUrl } = (item ?? {}) as Partial<PackRequest['items'][number]>;
      const validPrice = typeof price === 'number' && Number.isInteger(price) && price >= 0;
      return { name, price: validPrice ? String(price) : 'x', linkUrl };
    }),
    hashtags: body.hashtagNames,
  }).success;
};

// 요청 본문을 목 팩 필드로. 합계는 품목 합이다.
const toPackFields = (body: PackRequest) => {
  const db = getDb();
  let nextTagId = Math.max(0, ...db.packs.flatMap((p) => (p.hashtags ?? []).map((t) => t.id))) + 1;
  return {
    categoryId: body.categoryId,
    categoryName: HOBBIES.find((hobby) => hobby.id === body.categoryId)?.name ?? '',
    name: body.name.trim(),
    description: body.description.trim(),
    mainImageUrl: body.mainImageUrl ?? '',
    items: body.items.map((item) => ({
      name: item.name.trim(),
      price: item.price,
      linkUrl: item.linkUrl,
      description: '',
      imageUrl: '',
    })),
    hashtags: body.hashtagNames.map((hashtagName) => ({ id: nextTagId++, hashtagName })),
    price: body.items.reduce((sum, item) => sum + item.price, 0),
  };
};

// 팩이 더 쓰지 않는 목 업로드 사진을 지운다.
const dropImage = (url: string | undefined) => {
  const key = imageKeyOf(url ?? '');
  if (key) removeImage(key);
};

// 쓰기 요청의 공통 검사: CSRF 403 → 세션 401 → (대상이 있으면) 없음·지워짐 404 → 남의 팩 403.
const guard = (request: Request, id?: unknown) => {
  const csrf = checkCsrf(request);
  if (csrf) return { error: csrf };
  const memberId = getSessionMemberId();
  if (memberId === null) return { error: unauthorized() };
  if (id === undefined) return { memberId };
  const pack = findPack(id);
  if (!pack) return { error: notFound() };
  if (pack.memberId !== memberId) return { error: forbidden() };
  return { memberId, pack };
};

export const packHandlers = [
  http.get('*/api/starterPack/packs', () =>
    HttpResponse.json({ packs: livePacks().map(withStatus) })
  ),

  http.post('*/api/starterPack/packs', async ({ request }) => {
    const checked = guard(request);
    if (checked.error) return checked.error;
    const body: unknown = await request.json();
    if (!isValidRequest(body)) return badRequest();

    const db = getDb();
    const member = db.members.find((m) => m.userId === checked.memberId);
    const now = new Date().toISOString();
    const pack: MockPack = {
      id: Math.max(0, ...db.packs.map((p) => p.id)) + 1,
      ...toPackFields(body),
      likeCount: 0,
      bookmarkCount: 0,
      commentCount: 0,
      memberId: checked.memberId,
      authorNickname: member?.nickname ?? '',
      authorProfileImageUrl: member?.profileImageUrl ?? undefined,
      createdAt: now,
      updatedAt: now,
    };
    db.packs.push(pack);
    saveDb();
    return HttpResponse.json(withStatus(pack));
  }),

  http.patch('*/api/starterPack/packs/:id', async ({ params, request }) => {
    const checked = guard(request, params.id);
    if (checked.error) return checked.error;
    const body: unknown = await request.json();
    if (!isValidRequest(body)) return badRequest();

    const pack = checked.pack!;
    const fields = toPackFields(body);
    if (fields.mainImageUrl !== pack.mainImageUrl) dropImage(pack.mainImageUrl);
    Object.assign(pack, fields, { updatedAt: new Date().toISOString() });
    saveDb();
    return HttpResponse.json(withStatus(pack));
  }),

  http.delete('*/api/starterPack/packs/:id', ({ params, request }) => {
    const checked = guard(request, params.id);
    if (checked.error) return checked.error;

    const pack = checked.pack!;
    pack.deleted = true;
    dropImage(pack.mainImageUrl);
    saveDb();
    return new HttpResponse(null, { status: 204 });
  }),

  http.get('*/api/starterPack/categories/:id/packs', ({ params }) =>
    HttpResponse.json({
      packs: livePacks()
        .filter((pack) => pack.categoryId === Number(params.id))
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
