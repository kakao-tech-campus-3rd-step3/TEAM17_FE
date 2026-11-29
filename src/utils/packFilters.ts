import { getPackTotal } from './packPrice';
import { getStoreCount, getStoreName } from './store';

import type { PackCondition } from '@/constants/packConditions';
import type { StarterPack } from '@/types/StarterPack';

export const matchesCondition = (
  pack: StarterPack,
  condition: PackCondition,
  reviewCount: number
): boolean => {
  switch (condition) {
    case 'oneStore':
      // 구매처를 알 수 없는 품목이 하나라도 있으면 한 곳에서 다 살 수 없다.
      return (
        getStoreCount(pack) === 1 && pack.items.every((item) => getStoreName(item.linkUrl) !== null)
      );
    case 'hasReview':
      return reviewCount > 0;
  }
};

// reviewCounts에 없는 팩은 후기 0개로 본다.
export const filterPacks = (
  packs: StarterPack[],
  conditions: PackCondition[],
  reviewCounts: ReadonlyMap<number, number>
): StarterPack[] =>
  packs.filter((pack) =>
    conditions.every((condition) =>
      matchesCondition(pack, condition, reviewCounts.get(pack.id) ?? 0)
    )
  );

export const sortByTotal = (packs: StarterPack[], order: 'asc' | 'desc'): StarterPack[] =>
  [...packs].sort((a, b) =>
    order === 'asc' ? getPackTotal(a) - getPackTotal(b) : getPackTotal(b) - getPackTotal(a)
  );
