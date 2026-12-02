import type { PackFormValues } from '@/utils/packForm';

// 팩 올리기 자동 보관(팩 작성 설계 6.2). 그 브라우저에 회원별로 둔다. 대표 사진은 보관하지 않는다.
// 저장소를 못 쓰거나 보관본이 깨졌으면 조용히 넘어간다.
const keyOf = (userId: number) => `jangbibbal-pack-draft:${userId}`;

const isString = (v: unknown): v is string => typeof v === 'string';

const isDraft = (v: unknown): v is PackFormValues => {
  if (typeof v !== 'object' || v === null) return false;
  const d = v as Record<string, unknown>;
  return (
    (d.categoryId === null || typeof d.categoryId === 'number') &&
    isString(d.name) &&
    isString(d.description) &&
    Array.isArray(d.hashtags) &&
    d.hashtags.every(isString) &&
    Array.isArray(d.items) &&
    d.items.every(
      (item) =>
        typeof item === 'object' &&
        item !== null &&
        isString((item as Record<string, unknown>).name) &&
        isString((item as Record<string, unknown>).price) &&
        isString((item as Record<string, unknown>).linkUrl)
    )
  );
};

export const loadPackDraft = (userId: number): PackFormValues | null => {
  try {
    const stored = localStorage.getItem(keyOf(userId));
    if (!stored) return null;
    const parsed: unknown = JSON.parse(stored);
    return isDraft(parsed) ? parsed : null;
  } catch {
    return null;
  }
};

export const savePackDraft = (userId: number, values: PackFormValues): void => {
  try {
    localStorage.setItem(keyOf(userId), JSON.stringify(values));
  } catch {
    // 저장소를 못 쓰면 보관하지 않는다.
  }
};

export const clearPackDraft = (userId: number): void => {
  try {
    localStorage.removeItem(keyOf(userId));
  } catch {
    // 저장소를 못 쓰면 넘어간다.
  }
};
