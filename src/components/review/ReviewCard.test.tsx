// @vitest-environment jsdom
import { screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';

import { toStarterPack } from '@/adapters/starterPackAdapter';
import { ReviewCard } from '@/components/review/ReviewCard';
import seed from '@/mocks/fixtures/seed.test.json';
import { renderWithProviders } from '@/test/renderWithProviders';

import type { FeedPost } from '@/types/Feed';

const pack2 = toStarterPack(seed.packs[1]);

const review = (overrides: Partial<FeedPost> = {}): FeedPost => ({
  feedId: 1,
  author: { userId: 1, name: '데모 계정', profileImageUrl: '' },
  description: '후기 글',
  imageUrl: '',
  feedType: 'REVIEW',
  category: { categoryId: 2, categoryName: '캠핑' },
  likeCount: 3,
  commentCount: 0,
  bookmarkCount: 0,
  isLiked: false,
  isBookmarked: false,
  createdAt: '2026-12-01T09:00:00',
  packId: 2,
  packDeleted: false,
  ...overrides,
});

// 카드는 <li>라서 목록 안에서 그린다.
const renderCard = (ui: React.ReactElement) => renderWithProviders(<ul>{ui}</ul>);

describe('ReviewCard', () => {
  test('팩이 있으면 팩 상세로 가는 알약에 팩 이름과 합계가 있다', () => {
    renderCard(<ReviewCard review={review()} pack={pack2} />);
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', '/starterpack/2');
    expect(link).toHaveTextContent(pack2.name);
    expect(link).toHaveTextContent('원');
  });

  test('팩이 지워졌으면 "삭제된 팩이에요"이고 링크가 아니다', () => {
    renderCard(<ReviewCard review={review({ packDeleted: true })} pack={undefined} />);
    expect(screen.getByText('삭제된 팩이에요')).toBeInTheDocument();
    expect(screen.queryByRole('link')).toBeNull();
  });

  test('팩이 없는 예전 피드와 아직 못 찾은 팩은 알약이 없다', () => {
    const legacy = renderCard(
      <ReviewCard review={review({ packId: undefined })} pack={undefined} />
    );
    expect(legacy.queryByRole('link')).toBeNull();
    expect(legacy.queryByText('삭제된 팩이에요')).toBeNull();
    legacy.unmount();

    renderCard(<ReviewCard review={review()} pack={undefined} />);
    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.queryByText('삭제된 팩이에요')).toBeNull();
  });

  test('좋아요 수를 보이고 누를 것은 아니다', () => {
    renderCard(<ReviewCard review={review({ likeCount: 3 })} pack={pack2} />);
    expect(screen.getByLabelText('좋아요 3')).toBeInTheDocument();
    expect(screen.queryByRole('button')).toBeNull();
  });

  test('hobbyTag일 때만 취미 태그가 있다', () => {
    const withTag = renderCard(<ReviewCard review={review()} pack={pack2} hobbyTag />);
    expect(withTag.getByText('캠핑')).toBeInTheDocument();
    withTag.unmount();

    renderCard(<ReviewCard review={review()} pack={pack2} />);
    expect(screen.queryByText('캠핑')).toBeNull();
  });
});
