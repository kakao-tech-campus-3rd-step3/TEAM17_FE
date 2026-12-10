import { afterAll, afterEach, beforeAll, beforeEach, vi } from 'vitest';

import { getDb, resetDb } from '@/mocks/db';
import { server } from '@/mocks/server';

import type { AuthContextType } from '@/types/auth';

// 목 seed의 데모 계정(memberId 1)
export const DEMO_AUTH: Partial<AuthContextType> = {
  isLogin: true,
  loading: false,
  user: {
    userId: 1,
    email: 'demo@example.com',
    nickname: '데모 계정',
    profileImageUrl: '',
    provider: 'DEMO',
    bio: '',
  },
};

export const setupMockServer = (): void => {
  beforeAll(() => {
    server.listen({ onUnhandledRequest: 'error' });
  });
  beforeEach(resetDb);
  afterEach(() => {
    server.resetHandlers();
    vi.restoreAllMocks();
  });
  afterAll(() => {
    server.close();
  });
};

// 목 서버에 데모 계정 세션을 만든다. 화면의 로그인 상태는 renderWithProviders의 auth로 따로 준다.
export const signInMock = (): void => {
  getDb().session = { memberId: 1 };
};
