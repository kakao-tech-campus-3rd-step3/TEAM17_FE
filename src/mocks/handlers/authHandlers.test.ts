import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'vitest';

import { getUser, login, logout } from '@/api/auth';
import { getDb, resetDb } from '../db';
import { server } from '../server';
import { MOCK_CSRF_TOKEN } from './utils';

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
beforeEach(() => resetDb());
afterAll(() => server.close());

const credentials = { email: 'demo@example.com', password: 'unused' };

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
});
