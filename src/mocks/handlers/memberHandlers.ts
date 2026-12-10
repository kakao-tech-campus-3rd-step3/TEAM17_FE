import { http, HttpResponse } from 'msw';

import { getDb } from '../db';
import { notFound } from './utils';

export const memberHandlers = [
  // 누구나 보는 회원 정보. 이메일과 가입 방법은 주지 않는다. 탈퇴한 회원은 없는 회원이다.
  http.get('*/api/members/:id', ({ params }) => {
    const member = getDb().members.find((m) => m.userId === Number(params.id) && !m.withdrawn);
    if (!member) return notFound();
    const { userId, nickname, profileImageUrl, bio } = member;
    return HttpResponse.json({ userId, nickname, profileImageUrl, bio: bio ?? '' });
  }),
];
