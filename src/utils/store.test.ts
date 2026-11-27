import { describe, expect, test } from 'vitest';

import { getStoreName } from './store';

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
    ['not a url', null],
    ['javascript:alert(1)', null],
    ['ftp://coupang.com/x', null],
  ])('getStoreName(%s) → %s', (url, name) => {
    expect(getStoreName(url)).toBe(name);
  });
});
