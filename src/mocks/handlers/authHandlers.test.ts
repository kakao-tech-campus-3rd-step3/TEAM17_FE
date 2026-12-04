import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'vitest';

import { demoLogin, getUser, login, logout, withdraw } from '@/api/auth';
import { getDb, resetDb } from '../db';
import { server } from '../server';
import { MOCK_CSRF_TOKEN } from './utils';

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
beforeEach(() => resetDb());
afterAll(() => server.close());

const credentials = { email: 'demo@example.com', password: 'unused' };

const deleteMe = (headers?: Record<string, string>) =>
  fetch('http://localhost/api/auth/me', { method: 'DELETE', headers });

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

  test('me는 계약의 다섯 칸만 준다', async () => {
    const me = await demoLogin();
    expect(Object.keys(me).sort()).toEqual([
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
});
