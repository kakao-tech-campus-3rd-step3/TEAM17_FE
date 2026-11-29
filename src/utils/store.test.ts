import { describe, expect, test } from 'vitest';

import { getStoreCount, getStoreName, getStoreNames } from './store';

describe('getStoreName', () => {
  test.each([
    ['https://www.coupang.com/vp/products/1', '쿠팡'],
    ['https://link.coupang.com/a/abc', '쿠팡'],
    ['https://coupa.ng/xyz', '쿠팡'],
    ['https://WWW.COUPANG.COM/vp/1', '쿠팡'],
    ['https://smartstore.naver.com/shop/products/1', '네이버'],
    ['https://naver.me/abc', '네이버'],
    ['https://www.example-shop.kr/item/1', 'example-shop.kr'],
    ['https://notcoupang.com/x', 'notcoupang.com'],
    ['\u00A0https://www.coupang.com/x', '쿠팡'],
    ['\u3000https://smartstore.naver.com/x', '네이버'],
    ['not a url', null],
    ['javascript:alert(1)', null],
    ['ftp://coupang.com/x', null],
  ])('getStoreName(%s) → %s', (url, name) => {
    expect(getStoreName(url)).toBe(name);
  });
});

test('링크가 null이면 null이고 구매처 수에서 빠진다', () => {
  expect(getStoreName(null)).toBeNull();
  const items = [
    { name: 'x', linkUrl: null as unknown as string },
    { name: 'y', linkUrl: 'https://www.coupang.com/a' },
  ];
  expect(getStoreCount({ items })).toBe(1);
});

describe('getStoreNames / getStoreCount', () => {
  const items = [
    { name: '상품', linkUrl: 'https://www.coupang.com/vp/products/1' },
    { name: '상품', linkUrl: 'https://link.coupang.com/a/abc' },
    { name: '상품', linkUrl: 'https://naver.me/abc' },
    { name: '상품', linkUrl: 'not a url' },
  ];

  test('구매처 이름은 중복 없이 처음 나온 순서대로 돌려준다', () => {
    expect(getStoreNames(items)).toEqual(['쿠팡', '네이버']);
  });

  test('구매처 수는 중복과 잘못된 URL을 뺀다', () => {
    expect(getStoreCount({ items })).toBe(2);
  });

  test('아이템이 없으면 0이다', () => {
    expect(getStoreCount({ items: [] })).toBe(0);
  });
});
