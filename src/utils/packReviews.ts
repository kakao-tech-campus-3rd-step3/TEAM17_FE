import type { FeedPost } from '@/types/Feed';

export function countReviewsByPack(
  feeds: readonly Pick<FeedPost, 'packId'>[]
): Map<number, number> {
  const counts = new Map<number, number>();
  for (const { packId } of feeds) {
    if (typeof packId === 'number') counts.set(packId, (counts.get(packId) ?? 0) + 1);
  }
  return counts;
}

export function getLinkedReviews(feeds: readonly FeedPost[], packId?: number): FeedPost[] {
  return feeds
    .filter((f) => typeof f.packId === 'number' && (packId === undefined || f.packId === packId))
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0));
}
