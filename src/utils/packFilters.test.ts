import { describe, expect, test } from 'vitest';

import type { StarterPack } from '@/types/StarterPack';

import { matchesCondition } from './packFilters';

const makePack = (overrides: Partial<StarterPack> = {}): StarterPack => ({
  id: 1,
  name: 'p',
  description: '',
  categoryId: 1,
  categoryName: 'c',
  price: 0,
  mainImageUrl: '',
  items: [],
  hashtags: [],
  likeCount: 0,
  bookmarkCount: 0,
  commentCount: 0,
  authorNickname: 'a',
  memberId: 1,
  ...overrides,
});

const withTotal = (price: number) => makePack({ price });

const withLinks = (...linkUrls: string[]) =>
  makePack({ items: linkUrls.map((linkUrl) => ({ name: 'x', linkUrl })) });

const withItemCount = (count: number) =>
  withLinks(...Array.from({ length: count }, () => 'https://www.coupang.com/a'));

describe('matchesCondition', () => {
  test('under100k는 합계 100000까지 포함한다', () => {
    expect(matchesCondition(withTotal(100000), 'under100k')).toBe(true);
    expect(matchesCondition(withTotal(100001), 'under100k')).toBe(false);
  });

  test('under300k는 합계 300000까지 포함한다', () => {
    expect(matchesCondition(withTotal(300000), 'under300k')).toBe(true);
    expect(matchesCondition(withTotal(300001), 'under300k')).toBe(false);
  });

  test('oneStore는 구매처가 1곳일 때만 true다', () => {
    expect(matchesCondition(withLinks('https://www.coupang.com/a'), 'oneStore')).toBe(true);
    expect(matchesCondition(withLinks('nope', 'ftp://x.com'), 'oneStore')).toBe(false);
    expect(
      matchesCondition(
        withLinks('https://www.coupang.com/a', 'https://www.11st.co.kr/b'),
        'oneStore'
      )
    ).toBe(false);
  });

  test('fewItems는 품목 5개까지 true다', () => {
    expect(matchesCondition(withItemCount(5), 'fewItems')).toBe(true);
    expect(matchesCondition(withItemCount(6), 'fewItems')).toBe(false);
  });
});
