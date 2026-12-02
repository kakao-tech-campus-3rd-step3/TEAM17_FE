import { describe, expect, test } from 'vitest';

import type { StarterPack } from '@/types/StarterPack';

import { filterPacks, matchesCondition, sortByTotal } from './packFilters';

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
  reviewCount: 0,
  authorNickname: 'a',
  memberId: 1,
  isLiked: false,
  isBookmarked: false,
  ...overrides,
});

const withTotal = (price: number) => makePack({ price });

const withLinks = (...linkUrls: string[]) =>
  makePack({ items: linkUrls.map((linkUrl) => ({ name: 'x', linkUrl })) });

describe('matchesCondition', () => {
  test('oneStore는 구매처가 1곳일 때만 true다', () => {
    expect(
      matchesCondition(
        withLinks('\u00A0https://www.coupang.com/a', 'https://www.coupang.com/b'),
        'oneStore'
      )
    ).toBe(true);
    expect(matchesCondition(withLinks('https://www.coupang.com/a'), 'oneStore')).toBe(true);
    expect(matchesCondition(withLinks('nope', 'ftp://x.com'), 'oneStore')).toBe(false);
    expect(matchesCondition(withLinks('https://www.coupang.com/a', 'nope'), 'oneStore')).toBe(
      false
    );
    expect(
      matchesCondition(
        withLinks('https://www.coupang.com/a', 'https://www.11st.co.kr/b'),
        'oneStore'
      )
    ).toBe(false);
  });

  test('hasReview는 후기가 1개 이상일 때만 true다', () => {
    expect(matchesCondition(makePack({ id: 7, reviewCount: 1 }), 'hasReview')).toBe(true);
    expect(matchesCondition(makePack({ id: 7, reviewCount: 0 }), 'hasReview')).toBe(false);
  });
});

describe('filterPacks', () => {
  test('빈 조건이면 그대로 돌려준다', () => {
    const packs = [makePack({ id: 1 }), makePack({ id: 2 })];
    expect(filterPacks(packs, [])).toEqual(packs);
  });

  test('여러 조건은 모두 만족하는 팩만 남긴다', () => {
    const coupang = 'https://www.coupang.com/a';
    const oneStoreReviewed = makePack({
      id: 1,
      reviewCount: 2,
      items: [{ name: 'x', linkUrl: coupang }],
    });
    const oneStoreOnly = makePack({ id: 2, items: [{ name: 'x', linkUrl: coupang }] });
    const multiReviewed = makePack({
      id: 3,
      reviewCount: 1,
      items: [
        { name: 'x', linkUrl: coupang },
        { name: 'y', linkUrl: 'https://www.11st.co.kr/b' },
      ],
    });
    const all = [oneStoreReviewed, oneStoreOnly, multiReviewed];
    expect(filterPacks(all, ['oneStore', 'hasReview'])).toEqual([oneStoreReviewed]);
    expect(filterPacks([oneStoreOnly], ['hasReview'])).toEqual([]);
  });
});

describe('sortByTotal', () => {
  const a = withTotal(300);
  const b = withTotal(100);
  const c = withTotal(200);

  test('asc는 합계가 낮은 순, desc는 높은 순으로 정렬한다', () => {
    expect(sortByTotal([a, b, c], 'asc')).toEqual([b, c, a]);
    expect(sortByTotal([a, b, c], 'desc')).toEqual([a, c, b]);
  });

  test('합계가 같으면 asc·desc 모두 id 오름차순이다', () => {
    const p3 = makePack({ id: 3, price: 100 });
    const p1 = makePack({ id: 1, price: 100 });
    const p2 = makePack({ id: 2, price: 200 });
    expect(sortByTotal([p3, p2, p1], 'asc').map((p) => p.id)).toEqual([1, 3, 2]);
    expect(sortByTotal([p3, p2, p1], 'desc').map((p) => p.id)).toEqual([2, 1, 3]);
  });

  test('입력 배열의 순서는 바꾸지 않는다', () => {
    const input = [a, b, c];
    sortByTotal(input, 'asc');
    expect(input).toEqual([a, b, c]);
  });
});
