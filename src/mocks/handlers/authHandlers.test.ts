import { afterAll, beforeAll, describe, expect, test } from 'vitest';

import { server } from '../server';
import { MOCK_CSRF_TOKEN } from './authHandlers';

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterAll(() => server.close());

describe('인증 핸들러', () => {
  test('csrf-token 요청에 X-XSRF-TOKEN 헤더로 토큰을 준다', async () => {
    const res = await fetch('http://localhost/api/auth/csrf-token');
    expect(res.headers.get('x-xsrf-token')).toBe(MOCK_CSRF_TOKEN);
  });
});
