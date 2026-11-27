import { describe, expect, test } from 'vitest';

import type { StarterPack } from '@/types/StarterPack';

import { getItemCount, getMinTotal, getPackTotal, hasAllItemPrices } from './packPrice';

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
});

describe('getPackTotal', () => {
  test('품목 가격이 모두 있으면 품목 합을 합계로 쓴다', () => {
    expect(getPackTotal({ price: 1, items: [item(189000), item(76000)] })).toBe(265000);
  });

  test('품목 가격이 하나라도 없으면 팩 price를 쓴다', () => {
    expect(getPackTotal({ price: 500000, items: [item(189000), item(undefined)] })).toBe(500000);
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
