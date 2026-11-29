export type PackCondition = 'oneStore' | 'hasReview';

export const PACK_CONDITIONS: ReadonlyArray<{ key: PackCondition; label: string }> = [
  { key: 'oneStore', label: '한 곳에서 다 사기' },
  { key: 'hasReview', label: '후기 있는 팩' },
];
