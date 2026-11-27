import { STORE_DOMAINS } from '@/constants/stores';

import type { StarterPack, StarterPackItem } from '@/types/StarterPack';

export const getStoreName = (url: string): string | null => {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;

  const host = parsed.hostname.toLowerCase();
  const domain = Object.keys(STORE_DOMAINS).find((d) => host === d || host.endsWith(`.${d}`));
  return domain ? STORE_DOMAINS[domain] : host.replace(/^www\./, '');
};

export const getStoreNames = (items: Pick<StarterPackItem, 'linkUrl'>[]): string[] => {
  const names = items.map((item) => getStoreName(item.linkUrl));
  return [...new Set(names.filter((name): name is string => name !== null))];
};

export const getStoreCount = (pack: Pick<StarterPack, 'items'>): number =>
  getStoreNames(pack.items).length;
