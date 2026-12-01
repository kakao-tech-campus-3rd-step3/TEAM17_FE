import { expect, test } from 'vitest';

import { HOBBIES, OPTIONS, getHobbyById, getHobbyBySlug, getSubtleIconColor } from './categories';

test('HOBBIES는 GNB 순서와 주소 값을 갖는다', () => {
  expect(HOBBIES.map((h) => h.name)).toEqual(['캠핑', '러닝', '헬스', '베이킹', '요리', '독서']);
  expect(HOBBIES.map((h) => h.slug)).toEqual([
    'camping',
    'running',
    'fitness',
    'baking',
    'cooking',
    'reading',
  ]);
});

test('OPTIONS는 작성 화면이 쓰던 값·순서 그대로다', () => {
  expect(OPTIONS).toEqual([
    { id: 1, name: '베이킹' },
    { id: 2, name: '캠핑' },
    { id: 3, name: '러닝' },
    { id: 4, name: '독서' },
    { id: 5, name: '헬스' },
    { id: 6, name: '요리' },
  ]);
});

test('id와 주소 값으로 취미를 찾는다', () => {
  expect(getHobbyById(2)?.name).toBe('캠핑');
  expect(getHobbyById(1)).toMatchObject({ color: 'peach', iconColor: 'orange' });
  expect(getHobbyBySlug('reading')?.id).toBe(4);
  expect(getHobbyBySlug('nope')).toBeUndefined();
  expect(getHobbyBySlug(null)).toBeUndefined();
});

test('회색 바탕 위 아이콘 색은 취미 색이고, 흐린 peach와 apricot만 orange다', () => {
  const byColor = (c: string) => HOBBIES.find((h) => h.color === c)!;
  expect(getSubtleIconColor(byColor('peach'))).toBe('orange');
  expect(getSubtleIconColor(byColor('apricot'))).toBe('orange');
  ['orange', 'cobalt', 'tangerine', 'ink'].forEach((c) =>
    expect(getSubtleIconColor(byColor(c))).toBe(c)
  );
});
