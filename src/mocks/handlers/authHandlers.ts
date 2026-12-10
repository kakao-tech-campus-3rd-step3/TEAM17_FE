import { http, HttpResponse } from 'msw';

import { getDb, saveDb } from '../db';
import { MOCK_UPLOAD_ORIGIN } from '../images';
import {
  MOCK_CSRF_TOKEN,
  badRequest,
  checkCsrf,
  forbidden,
  getSessionMemberId,
  unauthorized,
} from './utils';

import type { MockMember } from '../db';
import type { ProfileUpdateRequest } from '@/types/AuthTypes';

// 세션의 회원. 탈퇴한 회원은 없는 것으로 본다.
const sessionMember = () => {
  const memberId = getSessionMemberId();
  return getDb().members.find((m) => m.userId === memberId && !m.withdrawn);
};

// 계약의 여섯 칸. 소개 칸이 생기기 전에 만든 회원은 소개가 없다.
const toMe = ({ userId, email, nickname, profileImageUrl, provider, bio }: MockMember) => ({
  userId,
  email,
  nickname,
  profileImageUrl,
  provider,
  bio: bio ?? '',
});

const NICKNAME_RULE = /^[가-힣a-zA-Z0-9]{2,20}$/;
const PROFILE_PHOTO_PREFIX = `${MOCK_UPLOAD_ORIGIN}/files/profile/`;

export const authHandlers = [
  http.get(
    '*/api/auth/csrf-token',
    () => new HttpResponse(null, { headers: { 'X-XSRF-TOKEN': MOCK_CSRF_TOKEN } })
  ),

  // 요청 본문은 보지 않고 데모 회원으로 로그인시킨다.
  http.post('*/api/auth/login', ({ request }) => {
    const csrfError = checkCsrf(request);
    if (csrfError) return csrfError;

    const db = getDb();
    db.session = { memberId: db.members[0].userId };
    saveDb();
    return new HttpResponse(null, { status: 200 });
  }),

  http.post('*/api/auth/demo', ({ request }) => {
    const csrfError = checkCsrf(request);
    if (csrfError) return csrfError;

    const db = getDb();
    const demo = db.members.find((m) => m.provider === 'DEMO');
    if (!demo) return unauthorized();
    db.session = { memberId: demo.userId };
    saveDb();
    return new HttpResponse(null, { status: 200 });
  }),

  http.get('*/api/auth/me', () => {
    const member = sessionMember();
    return member ? HttpResponse.json(toMe(member)) : unauthorized();
  }),

  // 실제 서버와 같은 순서: CSRF 403, 로그인 401, 규칙 400, 닉네임 겹침 409.
  // 닉네임은 바꿀 때만 검사한다(데모 계정의 닉네임에는 빈칸이 있다).
  http.patch('*/api/auth/me', async ({ request }) => {
    const csrfError = checkCsrf(request);
    if (csrfError) return csrfError;

    const member = sessionMember();
    if (!member) return unauthorized();

    const body = (await request.json()) as Partial<ProfileUpdateRequest>;
    const { nickname, profileImageUrl } = body;
    const bio = body.bio?.trim();
    if (nickname === undefined || bio === undefined || profileImageUrl === undefined)
      return badRequest();
    if (bio.length > 50 || /[\r\n]/.test(bio)) return badRequest();
    const photoKept = profileImageUrl === '' || profileImageUrl === member.profileImageUrl;
    if (!photoKept && !profileImageUrl.startsWith(PROFILE_PHOTO_PREFIX)) return badRequest();

    const db = getDb();
    if (nickname !== member.nickname) {
      if (!NICKNAME_RULE.test(nickname)) return badRequest();
      if (db.members.some((m) => m !== member && !m.withdrawn && m.nickname === nickname))
        return HttpResponse.json({ message: '이미 사용 중인 닉네임입니다.' }, { status: 409 });
    }

    Object.assign(member, { nickname, bio, profileImageUrl });
    // 목 DB는 팩과 댓글에 작성자를 복사해 둔다. 후기는 읽을 때 회원에서 찾는다.
    for (const pack of db.packs) {
      if (pack.memberId !== member.userId) continue;
      pack.authorNickname = nickname;
      pack.authorProfileImageUrl = profileImageUrl;
    }
    for (const comment of db.packComments) {
      if (comment.author.id !== member.userId) continue;
      comment.author = { ...comment.author, name: nickname, profileImageUrl };
    }
    saveDb();
    return HttpResponse.json(toMe(member));
  }),

  // 실제 서버와 같은 순서: CSRF 403, 로그인 401, 데모 계정 403.
  http.delete('*/api/auth/me', ({ request }) => {
    const csrfError = checkCsrf(request);
    if (csrfError) return csrfError;

    const member = sessionMember();
    if (!member) return unauthorized();
    if (member.provider === 'DEMO') return forbidden();

    member.withdrawn = true;
    getDb().session = null;
    saveDb();
    return new HttpResponse(null, { status: 204 });
  }),

  http.post('*/api/auth/logout', ({ request }) => {
    const csrfError = checkCsrf(request);
    if (csrfError) return csrfError;

    getDb().session = null;
    saveDb();
    return new HttpResponse(null, { status: 200 });
  }),

  http.post('*/api/auth/refresh', ({ request }) => checkCsrf(request) ?? HttpResponse.json({})),
];
