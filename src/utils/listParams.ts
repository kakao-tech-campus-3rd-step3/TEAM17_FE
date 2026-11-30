import { HOBBIES, getHobbyBySlug } from '@/constants/categories';
import { PACK_CONDITIONS } from '@/constants/packConditions';

import type { Hobby } from '@/constants/categories';
import type { PackCondition } from '@/constants/packConditions';

export type ListSort = 'asc' | 'desc';

export interface ListParams {
  hobby: Hobby;
  conditions: PackCondition[];
  sort: ListSort;
}

const pickConditions = (selected: readonly string[]): PackCondition[] =>
  PACK_CONDITIONS.map((c) => c.key).filter((key) => selected.includes(key));

export const parseListParams = (params: URLSearchParams): ListParams => ({
  hobby: getHobbyBySlug(params.get('category')) ?? HOBBIES[0],
  conditions: pickConditions(params.getAll('cond')),
  sort: params.get('sort') === 'desc' ? 'desc' : 'asc',
});

export const buildListPath = (
  hobby: Hobby,
  conditions: PackCondition[] = [],
  sort: ListSort = 'asc'
): string => {
  const query = [`category=${hobby.slug}`, ...pickConditions(conditions).map((c) => `cond=${c}`)];
  if (sort === 'desc') query.push('sort=desc');
  return `/starterpack?${query.join('&')}`;
};
