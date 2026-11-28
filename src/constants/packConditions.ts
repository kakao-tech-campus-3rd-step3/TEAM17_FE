export type PackCondition = 'under100k' | 'under300k' | 'oneStore' | 'fewItems';

export const PACK_CONDITIONS: ReadonlyArray<{ key: PackCondition; label: string }> = [
  { key: 'under100k', label: '10만원 이하' },
  { key: 'under300k', label: '30만원 이하' },
  { key: 'oneStore', label: '한 곳에서 다 사기' },
  { key: 'fewItems', label: '구성품 5개 이하' },
];

export const UNDER_100K_LIMIT = 100000;
export const UNDER_300K_LIMIT = 300000;
export const FEW_ITEMS_LIMIT = 5;
