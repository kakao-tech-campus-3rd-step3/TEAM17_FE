import { http, HttpResponse } from 'msw';

import { getDb, saveDb } from '../db';
import { MOCK_CSRF_TOKEN, checkCsrf, forbidden, getSessionMemberId, unauthorized } from './utils';

// 세션의 회원. 탈퇴한 회원은 없는 것으로 본다.
const sessionMember = () => {
  const memberId = getSessionMemberId();
  return getDb().members.find((m) => m.userId === memberId && !m.withdrawn);
};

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

  // 계약의 다섯 칸만 준다.
  http.get('*/api/auth/me', () => {
    const member = sessionMember();
    if (!member) return unauthorized();
    const { userId, email, nickname, profileImageUrl, provider } = member;
    return HttpResponse.json({ userId, email, nickname, profileImageUrl, provider });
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
