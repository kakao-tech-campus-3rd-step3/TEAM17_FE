import { afterEach, describe, expect, test, vi } from 'vitest';

import seed from './fixtures/seed.json';

describe('mock db', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  test('localStorage가 예외를 던져도 seed로 시작하고 저장은 조용히 실패한다', async () => {
    const fail = () => {
      throw new Error('storage blocked');
    };
    vi.stubGlobal('localStorage', { getItem: fail, setItem: fail, removeItem: fail });

    const { getDb, saveDb } = await import('./db');

    expect(getDb().packs.length).toBe(seed.packs.length);
    expect(() => saveDb()).not.toThrow();
  });
});
