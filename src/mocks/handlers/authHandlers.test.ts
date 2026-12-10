import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'vitest';

import { demoLogin, getUser, login, logout, withdraw } from '@/api/auth';
import { createPackComment } from '@/api/starterPackApi';
import { getDb, resetDb } from '../db';
import { MOCK_UPLOAD_ORIGIN } from '../images';
import { server } from '../server';
import { MOCK_CSRF_TOKEN } from './utils';

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
beforeEach(() => resetDb());
afterAll(() => server.close());

const credentials = { email: 'demo@example.com', password: 'unused' };

const deleteMe = (headers?: Record<string, string>) =>
  fetch('http://localhost/api/auth/me', { method: 'DELETE', headers });

const CSRF = { 'X-XSRF-TOKEN': MOCK_CSRF_TOKEN };
const SAME = { nickname: '데모 계정', bio: '', profileImageUrl: '' };
const patchMe = (body: Record<string, string>, headers: Record<string, string> = CSRF) =>
  fetch('http://localhost/api/auth/me', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });
const addMember = (userId: number, nickname: string) =>
  getDb().members.push({
    userId,
    email: null,
    nickname,
    profileImageUrl: '',
    provider: 'EMAIL',
    bio: '',
  });

describe('인증 핸들러', () => {
  test('csrf-token 요청에 X-XSRF-TOKEN 헤더로 토큰을 준다', async () => {
    const res = await fetch('http://localhost/api/auth/csrf-token');
    expect(res.headers.get('x-xsrf-token')).toBe(MOCK_CSRF_TOKEN);
  });

  test('로그인 전에는 me가 401로 거절된다', async () => {
    await expect(getUser()).rejects.toBeNull();
  });

  test('로그인하면 데모 회원을 돌려주고 로그아웃하면 다시 401이다', async () => {
    const user = await login(credentials);
    expect(user.nickname).toBe('데모 계정');
    expect(getDb().session).toEqual({ memberId: user.userId });

    await logout();
    await expect(getUser()).rejects.toBeNull();
  });

  test('CSRF 토큰 없이 로그인하면 403이다', async () => {
    const res = await fetch('http://localhost/api/auth/login', { method: 'POST' });
    expect(res.status).toBe(403);
    expect(getDb().session).toBeNull();
  });

  test('refresh는 200이다', async () => {
    const res = await fetch('http://localhost/api/auth/refresh', {
      method: 'POST',
      headers: { 'X-XSRF-TOKEN': MOCK_CSRF_TOKEN },
    });
    expect(res.status).toBe(200);
  });

  test('demo는 데모 회원으로 로그인시키고 본문이 없다', async () => {
    const res = await fetch('http://localhost/api/auth/demo', {
      method: 'POST',
      headers: { 'X-XSRF-TOKEN': MOCK_CSRF_TOKEN },
    });
    expect(res.status).toBe(200);
    expect(await res.text()).toBe('');
    expect((await getUser()).provider).toBe('DEMO');
  });

  test('demo는 CSRF 토큰이 없으면 403이다', async () => {
    const res = await fetch('http://localhost/api/auth/demo', { method: 'POST' });
    expect(res.status).toBe(403);
    expect(getDb().session).toBeNull();
  });

  test('demoLogin은 데모 회원을 돌려준다', async () => {
    const user = await demoLogin();
    expect(user.provider).toBe('DEMO');
    expect(getDb().session).toEqual({ memberId: user.userId });
  });

  test('me는 계약의 여섯 칸만 주고 소개가 없으면 빈 글자다', async () => {
    const me = await demoLogin();
    expect(me.bio).toBe('');
    expect(Object.keys(me).sort()).toEqual([
      'bio',
      'email',
      'nickname',
      'profileImageUrl',
      'provider',
      'userId',
    ]);
  });

  test('데모 회원은 탈퇴할 수 없다(403)', async () => {
    await demoLogin();
    const res = await deleteMe({ 'X-XSRF-TOKEN': MOCK_CSRF_TOKEN });
    expect(res.status).toBe(403);
    expect(getDb().session).not.toBeNull();
  });

  test('다른 회원은 탈퇴하면 세션이 끝난다(204, 이어서 me 401)', async () => {
    const db = getDb();
    db.members.push({
      userId: 2,
      email: 'minsu@example.com',
      nickname: '민수',
      profileImageUrl: '',
      provider: 'EMAIL',
      bio: '',
    });
    db.session = { memberId: 2 };

    await withdraw();

    expect(getDb().session).toBeNull();
    await expect(getUser()).rejects.toBeNull();
    // 탈퇴한 회원으로는 다시 세션이 생겨도 me가 401이다
    getDb().session = { memberId: 2 };
    await expect(getUser()).rejects.toBeNull();
  });

  test('탈퇴는 CSRF 토큰이 없으면 403, 로그인 안 했으면 401', async () => {
    expect((await deleteMe({ 'X-XSRF-TOKEN': MOCK_CSRF_TOKEN })).status).toBe(401);
    await demoLogin();
    expect((await deleteMe()).status).toBe(403);
    expect(getDb().session).not.toBeNull();
  });

  test('내 정보를 고치면 바뀐 회원을 돌려주고 me에도 보인다', async () => {
    await demoLogin();
    const photo = `${MOCK_UPLOAD_ORIGIN}/files/profile/1-1`;
    const res = await patchMe({
      nickname: '새이름',
      bio: ' 주말마다 달립니다 ',
      profileImageUrl: photo,
    });

    expect(res.status).toBe(200);
    const expected = { nickname: '새이름', bio: '주말마다 달립니다', profileImageUrl: photo };
    expect(await res.json()).toMatchObject({ userId: 1, provider: 'DEMO', ...expected });
    expect(await getUser()).toMatchObject(expected);
  });

  test('닉네임을 그대로 두면 규칙을 검사하지 않는다', async () => {
    await demoLogin();
    const res = await patchMe({ ...SAME, bio: '소개만 고침' });
    expect(res.status).toBe(200);
    expect((await getUser()).bio).toBe('소개만 고침');
  });

  test('닉네임 규칙에 맞지 않으면 400, 다른 회원이 쓰고 있으면 409', async () => {
    addMember(2, '장비빨');
    await demoLogin();

    for (const nickname of ['a', '새 이름', '가'.repeat(21)])
      expect((await patchMe({ ...SAME, nickname })).status, nickname).toBe(400);

    const taken = await patchMe({ ...SAME, nickname: '장비빨' });
    expect(taken.status).toBe(409);
    expect(await taken.json()).toEqual({ message: '이미 사용 중인 닉네임입니다.' });
    expect((await getUser()).nickname).toBe('데모 계정');
  });

  test('소개가 50자를 넘거나 줄바꿈이 있으면 400', async () => {
    await demoLogin();
    expect((await patchMe({ ...SAME, bio: '가'.repeat(51) })).status).toBe(400);
    expect((await patchMe({ ...SAME, bio: '첫 줄\n둘째 줄' })).status).toBe(400);
    expect((await patchMe({ ...SAME, bio: '가'.repeat(50) })).status).toBe(200);
  });

  test('profile 폴더에 올린 주소가 아니면 400', async () => {
    await demoLogin();
    for (const profileImageUrl of [
      'https://evil.example/a.jpg',
      `${MOCK_UPLOAD_ORIGIN}/files/packs/1-1`,
    ])
      expect((await patchMe({ ...SAME, profileImageUrl })).status, profileImageUrl).toBe(400);
  });

  test('닉네임과 사진을 바꾸면 그 회원의 팩과 댓글의 작성자도 바뀐다', async () => {
    addMember(2, '장비빨');
    await demoLogin();
    const db = getDb();
    db.packs[1].memberId = 2;
    db.packs[1].authorNickname = '장비빨';
    const comment = await createPackComment(1, '댓글');
    const photo = `${MOCK_UPLOAD_ORIGIN}/files/profile/1-1`;

    await patchMe({ nickname: '새이름', bio: '', profileImageUrl: photo });

    expect(db.packs[0]).toMatchObject({ authorNickname: '새이름', authorProfileImageUrl: photo });
    expect(db.packs[1].authorNickname).toBe('장비빨');
    expect(db.packComments.find((c) => c.id === comment.id)?.author).toMatchObject({
      name: '새이름',
      profileImageUrl: photo,
    });
  });

  test('내 정보 고치기는 CSRF 토큰이 없으면 403, 로그인 안 했으면 401', async () => {
    expect((await patchMe(SAME)).status).toBe(401);
    await demoLogin();
    expect((await patchMe(SAME, {})).status).toBe(403);
  });
});
