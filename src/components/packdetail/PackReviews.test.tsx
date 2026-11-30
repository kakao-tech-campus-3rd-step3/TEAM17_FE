// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';

import PackReviews from '@/components/packdetail/PackReviews';

import type { FeedPost } from '@/types/Feed';

// 목 seed의 피드 1(팩 2에 연결된 후기)과 같은 값이다. 목 피드에는 사진이 없다.
const review: FeedPost = {
  feedId: 1,
  author: { userId: 1, name: '데모 계정', profileImageUrl: '' },
  description: '[임시] 피드 1',
  imageUrl: '',
  feedType: 'INFO',
  category: { categoryId: 2, categoryName: '캠핑' },
  likeCount: 0,
  commentCount: 0,
  bookmarkCount: 0,
  isLiked: false,
  isBookmarked: false,
  createdAt: '2026-11-20T09:00:00',
  packId: 2,
};

const PHOTO = 'https://example.com/review.jpg';

describe('PackReviews', () => {
  test('후기 카드: 내용과 작성자, 사진은 있을 때만 그린다', () => {
    const { container, rerender } = render(<PackReviews reviews={[review]} />);

    expect(
      screen.getByRole('heading', { level: 2, name: '이 조합으로 시작한 사람들' })
    ).toBeInTheDocument();
    expect(screen.getByText('[임시] 피드 1')).toBeInTheDocument();
    expect(screen.getByText('데모 계정')).toBeInTheDocument();
    // 사진이 없으면 그림은 작성자 프로필 사진 하나뿐이다.
    expect(container.querySelectorAll('img')).toHaveLength(1);

    rerender(<PackReviews reviews={[{ ...review, imageUrl: PHOTO }]} />);
    expect(container.querySelector(`img[src="${PHOTO}"]`)).not.toBeNull();
  });

  test('후기가 없으면 그리지 않는다', () => {
    expect(render(<PackReviews reviews={[]} />).container).toBeEmptyDOMElement();
  });
});
