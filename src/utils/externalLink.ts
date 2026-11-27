export const EXTERNAL_LINK_REL = 'noopener noreferrer nofollow';

export const toSafeExternalUrl = (raw: string): string | null => {
  const trimmed = raw.trim();
  try {
    const { protocol } = new URL(trimmed);
    return protocol === 'http:' || protocol === 'https:' ? trimmed : null;
  } catch {
    return null;
  }
};
