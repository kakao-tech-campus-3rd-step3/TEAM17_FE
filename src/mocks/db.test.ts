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

  test('저장본의 버전이 다르면 seed로 다시 시작한다', async () => {
    const store = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
    });
    const { SEED_VERSION } = await import('./db');
    store.set(
      'jangbibbal-mock-db-v1',
      JSON.stringify({ version: SEED_VERSION - 1, db: { ...seed, packs: [] } })
    );
    vi.resetModules();

    const { getDb } = await import('./db');

    expect(getDb().packs.length).toBe(seed.packs.length);
  });

  test('버전이 같으면 저장본을 쓴다', async () => {
    const store = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
    });
    const { SEED_VERSION } = await import('./db');
    store.set(
      'jangbibbal-mock-db-v1',
      JSON.stringify({ version: SEED_VERSION, db: { ...seed, packs: [] } })
    );
    vi.resetModules();

    const { getDb } = await import('./db');

    expect(getDb().packs.length).toBe(0);
  });
});
