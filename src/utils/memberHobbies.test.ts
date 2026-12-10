import { describe, expect, test } from 'vitest';

import { hobbiesOf } from './memberHobbies';

const packs = (...ids: number[]) => ids.map((categoryId) => ({ categoryId }));
const reviews = (...ids: number[]) => ids.map((categoryId) => ({ category: { categoryId } }));
const names = (...args: Parameters<typeof hobbiesOf>) => hobbiesOf(...args).map((h) => h.name);

describe('hobbiesOf', () => {
  test('글이 많은 취미가 먼저다', () => {
    expect(names(packs(2, 2, 3), reviews(3, 3, 1))).toEqual(['러닝', '캠핑', '베이킹']);
  });

  test('글 수가 같으면 취미 상수의 순서다', () => {
    expect(names(packs(1, 3, 2), [])).toEqual(['캠핑', '러닝', '베이킹']);
  });

  test('모르는 취미 번호는 버리고, 글이 없으면 빈 배열이다', () => {
    expect(names(packs(99), [])).toEqual([]);
    expect(names([], [])).toEqual([]);
  });
});
