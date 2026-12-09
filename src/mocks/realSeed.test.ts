import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { HOBBIES } from '@/constants/categories';
import { toSafeExternalUrl } from '@/utils/externalLink';
import { getStoreName } from '@/utils/store';

import type { MockDb } from './db';

// 테스트에서 db.ts의 seed.json import는 테스트 전용 fixture로 바뀌므로(vite.config.ts) 실제 시드는 파일로 직접 읽는다.
const real = JSON.parse(
  readFileSync(new URL('./fixtures/seed.json', import.meta.url), 'utf8')
) as MockDb;

describe('실제 시드', () => {
  it('모든 상품 링크가 안전한 외부 링크이고 구매처 이름이 나온다', () => {
    for (const item of real.packs.flatMap((p) => p.items ?? [])) {
      expect(toSafeExternalUrl(item.linkUrl), item.name).not.toBeNull();
      expect(getStoreName(item.linkUrl), item.name).toBeTruthy();
    }
  });

  it('팩 가격은 품목 가격의 합이다', () => {
    for (const pack of real.packs) {
      const sum = (pack.items ?? []).reduce((s, item) => s + (item.price ?? 0), 0);
      expect(pack.price, pack.name).toBe(sum);
    }
  });

  it('팩은 여섯 취미에 고르게 걸리고 id가 겹치지 않는다', () => {
    const hobbyIds = HOBBIES.map((h) => h.id);
    for (const pack of real.packs) expect(hobbyIds).toContain(pack.categoryId);
    for (const id of hobbyIds) expect(real.packs.some((p) => p.categoryId === id)).toBe(true);
    const ids = real.packs.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('임시 표기가 남아 있지 않다', () => {
    expect(JSON.stringify(real)).not.toContain('[임시]');
  });

  it('피드가 가리키는 팩은 모두 있다', () => {
    const ids = new Set(real.packs.map((p) => p.id));
    for (const feed of real.feeds)
      if (feed.packId !== undefined) expect(ids.has(feed.packId)).toBe(true);
  });

  it('팩 17개는 모두 회원 "장비빨"의 것이고 데모 계정은 팩이 없다', () => {
    const [demo, owner] = real.members;
    expect(demo).toMatchObject({ provider: 'DEMO', bio: '' });
    expect(owner).toMatchObject({ nickname: '장비빨', bio: '' });
    expect(real.packs).toHaveLength(17);
    for (const pack of real.packs)
      expect(pack, pack.name).toMatchObject({ memberId: owner.userId, authorNickname: '장비빨' });
  });
});
