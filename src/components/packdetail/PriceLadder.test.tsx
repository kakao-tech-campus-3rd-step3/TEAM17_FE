// @vitest-environment jsdom
import { screen, within } from '@testing-library/react';
import { describe, expect, test } from 'vitest';

import { toStarterPack } from '@/adapters/starterPackAdapter';
import PriceLadder from '@/components/packdetail/PriceLadder';
import seed from '@/mocks/fixtures/seed.test.json';
import { renderWithProviders } from '@/test/renderWithProviders';

import type { StarterPack } from '@/types/StarterPack';

const packs = seed.packs.map((pack) => toStarterPack(pack));
const packOf = (id: number) => packs.find((pack) => pack.id === id)!;

const renderLadder = (pack: StarterPack, all: StarterPack[] = packs) =>
  renderWithProviders(<PriceLadder pack={pack} packs={all} />);

// 줄마다 팩 이름 칸만 "[임시] …" 글자를 직접 갖는다.
const rowNames = () =>
  screen.getAllByRole('listitem').map((row) => within(row).getByText(/^\[임시\]/).textContent);

describe('PriceLadder', () => {
  test('캠핑 A: 낮은 순 5줄과 이 팩 표시, 차액', () => {
    renderLadder(packOf(1));

    expect(rowNames()).toEqual(['B', 'A', 'D', 'C', 'E'].map((name) => `[임시] 캠핑 ${name}`));
    // 싼 쪽은 −(U+2212), 비싼 쪽은 +
    const rows = screen.getAllByRole('listitem');
    ['−40,000원', '이 팩', '+55,000원', '+95,000원', '+145,000원'].forEach((diff, i) =>
      expect(within(rows[i]).getByText(diff)).toBeInTheDocument()
    );
  });

  test('줄에 구성품·구매처', () => {
    renderLadder(packOf(1));

    const row = screen.getByRole('link', { name: /캠핑 B/ });
    expect(within(row).getByText('구성품 3개 · 구매처 3곳')).toBeInTheDocument();
  });

  test('합계가 같은 팩은 id 순서이고 차액은 0원', () => {
    const pack10 = { ...packOf(1), id: 10, name: '[임시] 팩 10' };
    const pack20 = { ...packOf(1), id: 20, name: '[임시] 팩 20' };
    renderLadder(pack10, [pack20, pack10]);

    expect(rowNames()).toEqual(['[임시] 팩 10', '[임시] 팩 20']);
    expect(within(screen.getAllByRole('listitem')[1]).getByText('0원')).toBeInTheDocument();
  });

  test('다른 팩 줄은 링크, 이 팩 줄은 링크가 아니다', () => {
    renderLadder(packOf(1));

    expect(within(screen.getAllByRole('listitem')[1]).queryByRole('link')).toBeNull();
    const rowLinks = within(screen.getByRole('list')).getAllByRole('link');
    expect(rowLinks.map((link) => link.getAttribute('href'))).toEqual([
      '/starterpack/2',
      '/starterpack/4',
      '/starterpack/3',
      '/starterpack/8',
    ]);
  });

  test('"합계순으로 전체 보기"는 그 취미 목록', () => {
    renderLadder(packOf(1));

    expect(screen.getByRole('link', { name: '합계순으로 전체 보기' })).toHaveAttribute(
      'href',
      '/starterpack?category=camping'
    );
  });

  test('같은 취미에 이 팩뿐이면 그리지 않는다', () => {
    expect(renderLadder(packOf(7)).container).toBeEmptyDOMElement();
    // 팩 목록을 아직 받지 못했을 때(빈 배열)도 같다.
    expect(renderLadder(packOf(1), []).container).toBeEmptyDOMElement();
  });

  test('취미를 모르는 팩이면 그리지 않는다', () => {
    const unknownHobby = packs.map((pack) => ({ ...pack, categoryId: 999 }));

    expect(renderLadder(unknownHobby[0], unknownHobby).container).toBeEmptyDOMElement();
  });
});
