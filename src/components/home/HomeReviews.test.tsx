// @vitest-environment jsdom
import { screen, within } from '@testing-library/react';
import { describe, expect, test } from 'vitest';

import { toStarterPack } from '@/adapters/starterPackAdapter';
import HomeReviews from '@/components/home/HomeReviews';
import seed from '@/mocks/fixtures/seed.test.json';
import { renderWithProviders } from '@/test/renderWithProviders';

import type { FeedPost } from '@/types/Feed';

const packs = seed.packs.map((pack) => toStarterPack(pack));

// 목 피드 핸들러의 toFeedPost와 같은 방식: 작성자는 members, 카테고리는 categories에서 찾는다.
const toFeedPost = ({
  memberId,
  categoryId,
  imageUrl,
  feedType,
  ...feed
}: (typeof seed.feeds)[number]): FeedPost => {
  const member = seed.members.find((m) => m.userId === memberId);
  return {
    ...feed,
    feedType: feedType as FeedPost['feedType'],
    imageUrl: imageUrl[0] ?? '',
    author: {
      userId: memberId,
      name: member?.nickname ?? '',
      profileImageUrl: member?.profileImageUrl ?? '',
    },
    category: {
      categoryId,
      categoryName: seed.categories.find((c) => c.id === categoryId)?.name ?? '',
    },
    isLiked: false,
    isBookmarked: false,
  };
};

const feeds = seed.feeds.map(toFeedPost);

describe('HomeReviews', () => {
  test('연결된 후기만 최신순, 카드에 취미·닉네임·팩 링크', () => {
    renderWithProviders(<HomeReviews reviews={feeds} packs={packs} />);

    const cards = screen.getAllByRole('listitem');
    expect(cards).toHaveLength(2);
    expect(cards[0]).toHaveTextContent('[임시] 피드 2');
    expect(cards[1]).toHaveTextContent('[임시] 피드 1');
    expect(screen.queryByText('[임시] 피드 3')).toBeNull();

    const first = within(cards[0]);
    expect(first.getByText('러닝')).toBeInTheDocument();
    expect(first.getByText('데모 계정')).toBeInTheDocument();
    expect(first.getByRole('link')).toHaveAttribute('href', '/starterpack/5');
    expect(first.getByRole('link')).toHaveTextContent('[임시] 러닝 A');
    expect(first.getByRole('link')).toHaveTextContent('90,000원');
  });

  test('후기 배열이 비면 아무것도 그리지 않는다', () => {
    const { container } = renderWithProviders(<HomeReviews reviews={[]} packs={packs} />);

    expect(container).toBeEmptyDOMElement();
  });

  test('받은 팩 목록에 없는 팩의 후기는 빼고, 3개까지만 그린다', () => {
    const linked = (feedId: number, packId: number, day: number): FeedPost => ({
      ...feeds[0],
      feedId,
      packId,
      description: `후기 ${feedId}`,
      createdAt: `2026-11-${day}T09:00:00`,
    });
    const reviews = [linked(11, 2, 21), linked(12, 2, 22), linked(13, 999, 23), linked(14, 2, 24)];
    renderWithProviders(<HomeReviews reviews={[...feeds, ...reviews]} packs={packs} />);

    // 13은 packs에 없는 팩이라 빠지고, 11과 피드 1은 네 번째 이후라 빠진다.
    const quotes = screen
      .getAllByRole('listitem')
      .map((card) => card.querySelector('p')?.textContent);
    expect(quotes).toEqual(['[임시] 피드 2', '후기 14', '후기 12']);
  });

  test('후기의 취미를 모르면 태그가 없고, 팩 사진도 취미도 없으면 원이 비어 있다', () => {
    const review = { ...feeds[1], category: { categoryId: 999, categoryName: '' } };
    const pack = { ...packs[4], categoryId: 999 };
    renderWithProviders(<HomeReviews reviews={[review]} packs={[pack]} />);

    const card = screen.getByRole('listitem');
    expect(within(card).queryByText('러닝')).toBeNull();
    expect(card.querySelector('svg')).toBeNull();
    expect(card.querySelector('img')).toBeNull();

    const withPhoto = renderWithProviders(
      <HomeReviews
        reviews={[feeds[1]]}
        packs={[{ ...packs[4], mainImageUrl: 'https://example.com/a.jpg' }]}
      />
    );
    expect(
      withPhoto.container.querySelector('img[src="https://example.com/a.jpg"]')
    ).not.toBeNull();
  });
});
