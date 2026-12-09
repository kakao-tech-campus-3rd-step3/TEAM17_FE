import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'vitest';

import { getDb, resetDb } from '../db';
import { server } from '../server';

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
beforeEach(() => resetDb());
afterAll(() => server.close());

const getMember = (id: number | string) => fetch(`http://localhost/api/members/${id}`);

describe('회원 핸들러', () => {
  test('로그인 없이 회원 한 명의 네 칸을 준다', async () => {
    getDb().members[0].bio = '주말마다 달립니다';

    const res = await getMember(1);

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      userId: 1,
      nickname: '데모 계정',
      profileImageUrl: '',
      bio: '주말마다 달립니다',
    });
  });

  test('소개가 없는 회원은 빈 글자로 준다', async () => {
    expect((await (await getMember(1)).json()).bio).toBe('');
  });

  test('없는 번호와 탈퇴한 회원은 404', async () => {
    expect((await getMember(999)).status).toBe(404);
    getDb().members[0].withdrawn = true;
    expect((await getMember(1)).status).toBe(404);
  });
});
