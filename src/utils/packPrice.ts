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
