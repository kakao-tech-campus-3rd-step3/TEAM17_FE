import { describe, expect, test } from 'vitest';

import { countReviewsByPack, getLinkedReviews } from './packReviews';

import type { FeedPost } from '@/types/Feed';

const feed = (feedId: number, createdAt: string, packId?: number): FeedPost => ({
  feedId,
  author: { userId: 1, name: 'tester', profileImageUrl: '' },
  description: '',
  imageUrl: '',
  feedType: 'REVIEW',
  category: { categoryId: 1, categoryName: 'camping' },
  likeCount: 0,
  commentCount: 0,
  bookmarkCount: 0,
  isLiked: false,
  isBookmarked: false,
  createdAt,
  packId,
});

describe('packReviews', () => {
  test('팩마다 연결된 후기 수를 센다', () => {
    const counts = countReviewsByPack([
      { packId: 2 },
      { packId: 2 },
      { packId: 5 },
      {},
      { packId: null as unknown as number },
    ]);
    expect([...counts.entries()]).toEqual([
      [2, 2],
      [5, 1],
    ]);
  });

  test('연결된 후기만 최신순으로 고르고, 팩을 주면 그 팩 것만 고른다', () => {
    const f1 = feed(1, '2026-11-20T09:00:00', 2);
    const f2 = feed(2, '2026-11-25T18:30:00', 5);
    const f3 = feed(3, '2026-11-10T12:00:00');
    const input = [f1, f2, f3];
    expect(getLinkedReviews(input).map((f) => f.feedId)).toEqual([2, 1]);
    expect(getLinkedReviews(input, 2).map((f) => f.feedId)).toEqual([1]);
    expect(input.map((f) => f.feedId)).toEqual([1, 2, 3]);
  });
});
