import { afterEach, describe, expect, test, vi } from 'vitest';

import seed from './fixtures/seed.test.json';

const STORAGE_KEY = 'jangbibbal-mock-db-v1';

// localStorage 대신 쓰는 메모리 저장소. 모듈을 다시 불러와도(vi.resetModules) 내용이 남는다.
const memoryStorage = () => {
  const store = new Map<string, string>();
  return {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  };
};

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
    const storage = memoryStorage();
    vi.stubGlobal('localStorage', storage);
    const { SEED_VERSION } = await import('./db');
    storage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: SEED_VERSION - 1, db: { ...seed, packs: [] } })
    );
    vi.resetModules();

    const { getDb } = await import('./db');

    expect(getDb().packs.length).toBe(seed.packs.length);
  });

  test('버전이 같으면 저장본을 쓴다', async () => {
    const storage = memoryStorage();
    vi.stubGlobal('localStorage', storage);
    const { SEED_VERSION } = await import('./db');
    storage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: SEED_VERSION, db: { ...seed, packs: [] } })
    );
    vi.resetModules();

    const { getDb } = await import('./db');

    expect(getDb().packs.length).toBe(0);
  });

  test('저장한 상태는 다시 불러와도 남는다', async () => {
    vi.stubGlobal('localStorage', memoryStorage());
    const before = await import('./db');
    before.getDb().session = { memberId: 1 };
    before.saveDb();
    vi.resetModules();

    const { getDb } = await import('./db');

    expect(getDb().session).toEqual({ memberId: 1 });
  });

  test('버전 없이 db만 저장한 1단계 저장본은 버리고 seed로 다시 시작한다', async () => {
    const storage = memoryStorage();
    vi.stubGlobal('localStorage', storage);
    storage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...seed, packs: seed.packs.slice(0, 7), session: { memberId: 1 } })
    );

    const { getDb } = await import('./db');

    expect(getDb().packs.length).toBe(seed.packs.length);
    expect(getDb().session).toBeNull();
  });
});
