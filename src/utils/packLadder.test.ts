import { describe, expect, test } from 'vitest';

import { toStarterPack } from '@/adapters/starterPackAdapter';
import seed from '@/mocks/fixtures/seed.test.json';

import { getBarRatio, getLadderRows } from './packLadder';

// id만 다른 팩 6개를 합계 낮은 순으로 정렬해 둔 목록처럼 쓴다.
const sorted = [2, 1, 4, 3, 8, 9].map((id) => ({ ...toStarterPack(seed.packs[0]), id }));

const rowIds = (packs: typeof sorted, currentId: number) =>
  getLadderRows(packs, currentId).map((pack) => pack.id);

describe('getLadderRows', () => {
  test('5개 이하면 전부', () => {
    expect(rowIds(sorted.slice(0, 5), 8)).toEqual([2, 1, 4, 3, 8]);
    expect(rowIds(sorted.slice(0, 2), 1)).toEqual([2, 1]);
  });

  test('이 팩 위아래로 2개씩, 한쪽 끝이면 반대쪽에서 채운다', () => {
    expect(rowIds(sorted, 1)).toEqual([2, 1, 4, 3, 8]);
    expect(rowIds(sorted, 9)).toEqual([1, 4, 3, 8, 9]);
    expect(rowIds(sorted, 3)).toEqual([1, 4, 3, 8, 9]);
  });

  test('이 팩이 목록에 없으면 앞에서 5개', () => {
    expect(rowIds(sorted, 99)).toEqual([2, 1, 4, 3, 8]);
  });
});

describe('getBarRatio', () => {
  test('합계를 가장 비싼 합계로 나눈다', () => {
    expect(getBarRatio(195000, 420000)).toBeCloseTo(195000 / 420000);
  });

  test('가장 비싼 합계가 0원이면 0', () => {
    expect(getBarRatio(0, 0)).toBe(0);
  });
});
