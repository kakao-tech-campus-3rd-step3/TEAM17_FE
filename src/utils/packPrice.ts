import type { StarterPack, StarterPackItem } from '@/types/StarterPack';

export const hasAllItemPrices = (items: StarterPackItem[]): boolean =>
  items.length > 0 && items.every((item) => item.price !== undefined);

// 품목 가격이 모두 있으면 품목 합, 아니면 팩에 저장된 price
export const getPackTotal = (pack: Pick<StarterPack, 'items' | 'price'>): number =>
  hasAllItemPrices(pack.items)
    ? pack.items.reduce((sum, item) => sum + (item.price ?? 0), 0)
    : pack.price;

export const getItemCount = (pack: Pick<StarterPack, 'items'>): number => pack.items.length;

export const getMinTotal = (packs: StarterPack[]): number | null =>
  packs.length === 0 ? null : Math.min(...packs.map(getPackTotal));

// 비교 기준 팩보다 싼 쪽·비싼 쪽에서 총액이 가장 가까운 팩 (같은 총액은 제외)
export const getNearestPacks = (
  target: StarterPack,
  packs: StarterPack[]
): { cheaper: StarterPack | null; pricier: StarterPack | null } => {
  const targetTotal = getPackTotal(target);
  let cheaper: StarterPack | null = null;
  let pricier: StarterPack | null = null;

  for (const pack of packs) {
    if (pack.id === target.id) continue;
    const total = getPackTotal(pack);
    if (total < targetTotal && (!cheaper || total > getPackTotal(cheaper))) cheaper = pack;
    if (total > targetTotal && (!pricier || total < getPackTotal(pricier))) pricier = pack;
  }

  return { cheaper, pricier };
};

// 1만원 이상은 만원 단위로 내림 (31만원부터), 미만은 천 단위 구분 (9,500원부터)
export const formatStartingPrice = (amount: number): string =>
  amount >= 10000
    ? `${Math.floor(amount / 10000)}만원부터`
    : `${amount.toLocaleString('ko-KR')}원부터`;

// 수정일(없으면 등록일) 문자열의 연·월을 그대로 읽는다. Date를 쓰면 시간대에 따라 달이 바뀔 수 있다.
export const formatPriceBasis = (
  pack: Pick<StarterPack, 'createdAt' | 'updatedAt'>
): string | null => {
  const match = /^(\d{4})-(\d{2})/.exec(pack.updatedAt ?? pack.createdAt ?? '');
  return match ? `${match[1]}년 ${Number(match[2])}월 가격` : null;
};
