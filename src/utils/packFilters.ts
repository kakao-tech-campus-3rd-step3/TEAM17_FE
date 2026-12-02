import { getPackTotal } from './packPrice';
import { getStoreCount, getStoreName } from './store';

import type { PackCondition } from '@/constants/packConditions';
import type { StarterPack } from '@/types/StarterPack';

export const matchesCondition = (pack: StarterPack, condition: PackCondition): boolean => {
  switch (condition) {
    case 'oneStore':
      // 구매처를 알 수 없는 품목이 하나라도 있으면 한 곳에서 다 살 수 없다.
      return (
        getStoreCount(pack) === 1 && pack.items.every((item) => getStoreName(item.linkUrl) !== null)
      );
    case 'hasReview':
      return pack.reviewCount > 0;
  }
};

// 후기 수는 팩 응답의 reviewCount다.
export const filterPacks = (packs: StarterPack[], conditions: PackCondition[]): StarterPack[] =>
  packs.filter((pack) => conditions.every((condition) => matchesCondition(pack, condition)));

// 합계가 같으면 asc·desc 모두 id 오름차순
export const sortByTotal = (packs: StarterPack[], order: 'asc' | 'desc'): StarterPack[] =>
  [...packs].sort((a, b) => {
    const diff = getPackTotal(a) - getPackTotal(b);
    return (order === 'asc' ? diff : -diff) || a.id - b.id;
  });
