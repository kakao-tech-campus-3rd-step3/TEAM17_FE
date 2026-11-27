import { STORE_DOMAINS } from '@/constants/stores';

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
