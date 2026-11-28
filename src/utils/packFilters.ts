import { FEW_ITEMS_LIMIT, UNDER_100K_LIMIT, UNDER_300K_LIMIT } from '@/constants/packConditions';

import { getItemCount, getPackTotal } from './packPrice';
import { getStoreCount } from './store';

import type { PackCondition } from '@/constants/packConditions';
import type { StarterPack } from '@/types/StarterPack';

export const matchesCondition = (pack: StarterPack, condition: PackCondition): boolean => {
  switch (condition) {
    case 'under100k':
      return getPackTotal(pack) <= UNDER_100K_LIMIT;
    case 'under300k':
      return getPackTotal(pack) <= UNDER_300K_LIMIT;
    case 'oneStore':
      return getStoreCount(pack) === 1;
    case 'fewItems':
      return getItemCount(pack) <= FEW_ITEMS_LIMIT;
  }
};

export const filterPacks = (packs: StarterPack[], conditions: PackCondition[]): StarterPack[] =>
  packs.filter((pack) => conditions.every((condition) => matchesCondition(pack, condition)));

export const sortByTotal = (packs: StarterPack[], order: 'asc' | 'desc'): StarterPack[] =>
  [...packs].sort((a, b) =>
    order === 'asc' ? getPackTotal(a) - getPackTotal(b) : getPackTotal(b) - getPackTotal(a)
  );
