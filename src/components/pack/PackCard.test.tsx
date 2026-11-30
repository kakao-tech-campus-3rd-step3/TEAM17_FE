// @vitest-environment jsdom
import { screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';

import { toStarterPack } from '@/adapters/starterPackAdapter';
import PackCard from '@/components/pack/PackCard';
import seed from '@/mocks/fixtures/seed.test.json';
import { renderWithProviders } from '@/test/renderWithProviders';

const pack2 = toStarterPack(seed.packs[1]);

describe('PackCard', () => {
  test('카드는 팩 상세로 가는 링크 하나다', () => {
    renderWithProviders(<PackCard pack={pack2} reviewCount={0} />);

    const links = screen.getAllByRole('link');
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAttribute('href', '/starterpack/2');
  });

  test('구성품 수, 제목, 합계, 구매처 수, 작성자, 저장 수를 보여 준다', () => {
    renderWithProviders(<PackCard pack={pack2} reviewCount={0} />);

    const text = screen.getByRole('link').textContent;
    ['구성품 3개', '[임시] 캠핑 B', '155,000원', '구매처 3곳', '데모 계정', '저장 1'].forEach(
      (part) => expect(text).toContain(part)
    );
  });

  test('후기가 있으면 후기 수를, 없으면 아무것도', () => {
    const withReview = renderWithProviders(<PackCard pack={pack2} reviewCount={1} />);
    expect(withReview.container.textContent).toContain('후기 1개');

    const noReview = renderWithProviders(<PackCard pack={pack2} reviewCount={0} />);
    expect(noReview.container.textContent).not.toContain('후기');
  });

  test('대표 사진이 있으면 그 사진을 그린다', () => {
    const withPhoto = renderWithProviders(
      <PackCard pack={{ ...pack2, mainImageUrl: 'https://example.com/a.jpg' }} reviewCount={0} />
    );
    expect(
      withPhoto.container.querySelector('img[src="https://example.com/a.jpg"]')
    ).not.toBeNull();

    const noPhoto = renderWithProviders(<PackCard pack={pack2} reviewCount={0} />);
    expect(noPhoto.container.querySelector('img[src=""]')).toBeNull();
  });

  test('대표 사진이 없으면 취미 아이콘을, 모르는 취미면 아이콘 없이 빈 칸을 그린다', () => {
    const knownHobby = renderWithProviders(<PackCard pack={pack2} reviewCount={0} />);
    expect(knownHobby.container.querySelector('svg')).not.toBeNull();

    const unknownHobby = renderWithProviders(
      <PackCard pack={{ ...pack2, categoryId: 999 }} reviewCount={0} />
    );
    expect(unknownHobby.container.querySelector('svg')).toBeNull();
  });
});
