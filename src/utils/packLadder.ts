import type { StarterPack } from '@/types/StarterPack';

// 합계순으로 정렬한 목록에서 이 팩 위아래로 같은 수만큼 고른다. 한쪽 끝에 닿으면 반대쪽에서 채우고,
// 이 팩이 목록에 없으면(index -1) 앞에서부터 고른다.
export const getLadderRows = (sorted: StarterPack[], currentId: number): StarterPack[] => {
  const MAX_ROWS = 5;
  const index = sorted.findIndex((pack) => pack.id === currentId);
  const start = Math.max(0, Math.min(index - Math.floor(MAX_ROWS / 2), sorted.length - MAX_ROWS));
  return sorted.slice(start, start + MAX_ROWS);
};

export const getBarRatio = (total: number, maxTotal: number): number =>
  maxTotal <= 0 ? 0 : total / maxTotal;
