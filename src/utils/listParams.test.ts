import { expect, test } from 'vitest';

import { getHobbyBySlug } from '@/constants/categories';

import { buildListPath, parseListParams } from './listParams';

test('비어 있으면 캠핑·조건 없음·낮은 순', () => {
  expect(parseListParams(new URLSearchParams(''))).toMatchObject({
    hobby: { slug: 'camping' },
    conditions: [],
    sort: 'asc',
  });
});

test('조건은 정해진 순서로 중복 없이, desc만 높은 순', () => {
  const p = parseListParams(
    new URLSearchParams('category=reading&cond=hasReview&cond=oneStore&cond=hasReview&sort=desc')
  );
  expect(p).toMatchObject({
    hobby: { slug: 'reading' },
    conditions: ['oneStore', 'hasReview'],
    sort: 'desc',
  });
});

test('모르는 값은 기본값으로', () => {
  expect(
    parseListParams(new URLSearchParams('category=nope&cond=bogus&sort=sideways'))
  ).toMatchObject({ hobby: { slug: 'camping' }, conditions: [], sort: 'asc' });
});

test('목록 주소를 만든다', () => {
  expect(buildListPath(getHobbyBySlug('running')!)).toBe('/starterpack?category=running');
  expect(buildListPath(getHobbyBySlug('camping')!, ['hasReview', 'oneStore'], 'desc')).toBe(
    '/starterpack?category=camping&cond=oneStore&cond=hasReview&sort=desc'
  );
});
