export const EXTERNAL_LINK_REL = 'noopener noreferrer nofollow';

export const toSafeExternalUrl = (raw: string | null | undefined): string | null => {
  const trimmed = (raw ?? '').trim();
  try {
    const { protocol, href } = new URL(trimmed);
    return protocol === 'http:' || protocol === 'https:' ? href : null;
  } catch {
    return null;
  }
};
