import { http, HttpResponse } from 'msw';

import { getDb, saveDb } from '../db';
import { MOCK_CSRF_TOKEN, checkCsrf, getSessionMemberId, unauthorized } from './utils';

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

  http.get('*/api/auth/me', () => {
    const memberId = getSessionMemberId();
    const member = getDb().members.find((m) => m.userId === memberId);
    return member ? HttpResponse.json(member) : unauthorized();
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
