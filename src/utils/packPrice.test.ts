import { describe, expect, test } from 'vitest';

import type { StarterPack, StarterPackItem } from '@/types/StarterPack';

import {
  formatPriceBasis,
  formatStartingPrice,
  getItemCount,
  getMinTotal,
  getNearestPacks,
  getPackTotal,
  hasAllItemPrices,
} from './packPrice';

const item = (price?: number) => ({ name: 'x', linkUrl: 'https://www.coupang.com/a', price });

const pack = (id: number, total: number): StarterPack => ({
  id,
  name: 'p' + id,
  description: '',
  categoryId: 1,
  categoryName: 'c',
  price: total,
  mainImageUrl: '',
  items: [],
  hashtags: [],
  likeCount: 0,
  bookmarkCount: 0,
  commentCount: 0,
  authorNickname: 'a',
  memberId: 1,
  isLiked: false,
  isBookmarked: false,
});

describe('getPackTotal', () => {
  test('품목 가격이 모두 있으면 품목 합을 합계로 쓴다', () => {
    expect(getPackTotal({ price: 1, items: [item(189000), item(76000)] })).toBe(265000);
  });

  test('품목 가격이 하나라도 없으면 팩 price를 쓴다', () => {
    expect(getPackTotal({ price: 500000, items: [item(189000), item(undefined)] })).toBe(500000);
  });

  test('품목 가격이 null이면 없는 것으로 보고 팩 price를 쓴다', () => {
    const nullItem = { ...item(1000), price: null } as unknown as StarterPackItem;
    expect(getPackTotal({ price: 500000, items: [item(189000), nullItem] })).toBe(500000);
  });

  test('품목이 없으면 팩 price를 쓴다', () => {
    expect(getPackTotal({ price: 0, items: [] })).toBe(0);
  });
});

describe('hasAllItemPrices', () => {
  test('품목이 비었거나 가격이 빠진 품목이 있으면 false', () => {
    expect(hasAllItemPrices([])).toBe(false);
    expect(hasAllItemPrices([item(1000), item()])).toBe(false);
    expect(hasAllItemPrices([item(1000), item(2000)])).toBe(true);
  });
});

test('구성품 수는 품목 개수', () => {
  expect(getItemCount({ items: [item(1), item(2), item(3)] })).toBe(3);
});

describe('getMinTotal', () => {
  test('팩이 없으면 null', () => {
    expect(getMinTotal([])).toBeNull();
  });

  test('가장 낮은 합계를 돌려준다', () => {
    expect(getMinTotal([pack(1, 501000), pack(2, 312000), pack(3, 455000)])).toBe(312000);
  });
});

describe('getNearestPacks', () => {
  const target = pack(1, 501000);
  const others = [pack(2, 312000), pack(3, 455000), pack(4, 501000), pack(5, 684000)];

  test('가장 가까운 더 싼·비싼 팩을 찾는다', () => {
    const { cheaper, pricier } = getNearestPacks(target, [target, ...others]);
    expect(cheaper?.id).toBe(3);
    expect(pricier?.id).toBe(5);
  });

  test('같은 총액은 둘 다 아니다', () => {
    const { cheaper, pricier } = getNearestPacks(target, [pack(4, 501000)]);
    expect(cheaper).toBeNull();
    expect(pricier).toBeNull();
  });
});

test('시작 가격 표기', () => {
  expect(formatStartingPrice(312000)).toBe('31만원부터');
  expect(formatStartingPrice(80000)).toBe('8만원부터');
  expect(formatStartingPrice(9500)).toBe('9,500원부터');
});

test('가격 기준: 수정일 우선, 시간대와 무관하게 문자열의 연월', () => {
  expect(
    formatPriceBasis({ createdAt: '2025-10-02T10:00:00', updatedAt: '2025-11-30T23:30:00' })
  ).toBe('2025년 11월 가격');
  expect(formatPriceBasis({ createdAt: '2025-01-31T23:59:59' })).toBe('2025년 1월 가격');
  expect(formatPriceBasis({})).toBeNull();
});
