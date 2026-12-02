// @vitest-environment jsdom
import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, test } from 'vitest';

import { toStarterPack } from '@/adapters/starterPackAdapter';
import HomeReviews from '@/components/home/HomeReviews';
import { getDb } from '@/mocks/db';
import seed from '@/mocks/fixtures/seed.test.json';
import { pageOf } from '@/mocks/handlers/utils';
import { server } from '@/mocks/server';
import { setupMockServer } from '@/test/mockServer';
import { renderWithProviders } from '@/test/renderWithProviders';

const packs = seed.packs.map((pack) => toStarterPack(pack));

setupMockServer();

describe('HomeReviews', () => {
  test('최신 후기 3개까지, 카드 위에 취미 태그와 팩 알약', async () => {
    const db = getDb();
    db.feeds.push({
      ...db.feeds[0],
      feedId: 4,
      description: '가장 새 후기',
      createdAt: '2026-12-01T09:00:00',
    });
    renderWithProviders(<HomeReviews packs={packs} />);

    await waitFor(() => expect(screen.getAllByRole('listitem')).toHaveLength(3));
    const cards = screen.getAllByRole('listitem');
    expect(cards.map((card) => card.querySelector('p')?.textContent)).toEqual([
      '가장 새 후기',
      '[임시] 피드 2',
      '[임시] 피드 1',
    ]);
    const second = within(cards[1]);
    expect(second.getByText('러닝')).toBeInTheDocument();
    expect(second.getByRole('link')).toHaveAttribute('href', '/starterpack/5');
  });

  test('후기가 없으면 아무것도 그리지 않는다', async () => {
    server.use(http.get('*/api/feeds', () => HttpResponse.json(pageOf([]))));
    const { container } = renderWithProviders(<HomeReviews packs={packs} />);
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(container).toBeEmptyDOMElement();
  });
});
