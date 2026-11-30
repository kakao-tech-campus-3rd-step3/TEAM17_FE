import { describe, expect, test } from 'vitest';

import { toStarterPack, toStarterPackList } from './starterPackAdapter';

import type { RawStarterPack } from './starterPackAdapter';

const raw = (overrides: Partial<RawStarterPack> = {}): RawStarterPack => ({
  id: 1,
  name: 'p',
  description: '',
  categoryId: 1,
  categoryName: 'c',
  price: 1000,
  mainImageUrl: '',
  items: [],
  hashtags: [],
  authorNickname: 'a',
  memberId: 1,
  ...overrides,
});

describe('toStarterPack', () => {
  test('items가 없거나 null이면 빈 배열로 만든다', () => {
    expect(toStarterPack(raw({ items: undefined })).items).toEqual([]);
    expect(toStarterPack(raw({ items: null })).items).toEqual([]);
  });

  test('hashtags가 없거나 null이면 빈 배열로 만든다', () => {
    expect(toStarterPack(raw({ hashtags: undefined })).hashtags).toEqual([]);
    expect(toStarterPack(raw({ hashtags: null })).hashtags).toEqual([]);
  });

  test('BE 모양의 interactionStatusResponseDto를 읽는다', () => {
    const pack = toStarterPack(
      raw({ interactionStatusResponseDto: { isLiked: true, isBookmarked: false } })
    );
    expect(pack.isLiked).toBe(true);
    expect(pack.isBookmarked).toBe(false);
  });

  test('null이거나 없으면 false로 둔다', () => {
    expect(
      toStarterPack(raw({ interactionStatusResponseDto: { isLiked: null, isBookmarked: null } }))
    ).toMatchObject({ isLiked: false, isBookmarked: false });
    expect(toStarterPack(raw())).toMatchObject({ isLiked: false, isBookmarked: false });
  });

  test('옛 모양(stats, interactionStatus)도 읽는다', () => {
    const pack = toStarterPack(
      raw({ stats: { likeCount: 3 }, interactionStatus: { isLiked: true } })
    );
    expect(pack.likeCount).toBe(3);
    expect(pack.isLiked).toBe(true);
  });

  test('품목 price가 null이면 undefined로 바꾼다', () => {
    const pack = toStarterPack(
      raw({
        items: [
          { name: 'a', linkUrl: 'u', price: null },
          { name: 'b', linkUrl: 'u', price: 500 },
        ],
      })
    );
    expect(pack.items[0].price).toBeUndefined();
    expect(pack.items[1].price).toBe(500);
  });
});

describe('toStarterPackList', () => {
  test('{ packs: [...] } 모양을 읽는다', () => {
    expect(toStarterPackList({ packs: [raw({ id: 1 }), raw({ id: 2 })] })).toHaveLength(2);
  });

  test('카테고리별로 묶인 옛 모양도 읽는다', () => {
    expect(toStarterPackList({ 캠핑: [raw({ id: 1 })], 러닝: [raw({ id: 2 })] })).toHaveLength(2);
  });
});
