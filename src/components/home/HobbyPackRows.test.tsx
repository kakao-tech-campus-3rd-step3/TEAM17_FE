// @vitest-environment jsdom
import { screen, within } from '@testing-library/react';
import { describe, expect, test } from 'vitest';

import { toStarterPack } from '@/adapters/starterPackAdapter';
import HobbyPackRows from '@/components/home/HobbyPackRows';
import seed from '@/mocks/fixtures/seed.test.json';
import { renderWithProviders } from '@/test/renderWithProviders';

const packs = seed.packs.map((pack) => toStarterPack(pack));

// 카드 제목 칸만 "[임시] …" 글자를 직접 갖는다.
const cardTitles = (section: HTMLElement) =>
  within(section)
    .getAllByText(/^\[임시\]/)
    .map((title) => title.textContent);

describe('HobbyPackRows', () => {
  test('팩이 있는 취미만 GNB 순서로, 캠핑은 저장 수가 많은 순으로 4개', () => {
    // 거꾸로 넘겨서 저장 수가 같은 B(id 2)와 D(id 4)의 순서를 입력 순서가 아니라 id가 정하게 한다.
    renderWithProviders(<HobbyPackRows packs={[...packs].reverse()} />);

    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual([
      '캠핑 입문 팩',
      '러닝 입문 팩',
      '헬스 입문 팩',
    ]);
    expect(screen.queryByRole('heading', { name: '베이킹 입문 팩' })).toBeNull();

    const camping = screen.getByRole('region', { name: '캠핑 입문 팩' });
    expect(cardTitles(camping)).toEqual([
      '[임시] 캠핑 A',
      '[임시] 캠핑 B',
      '[임시] 캠핑 D',
      '[임시] 캠핑 C',
    ]);
    // 보이는 글자는 "전체보기" 그대로이고, 링크 이름에 섹션 제목을 붙여 행마다 구별된다.
    const more = within(camping).getByRole('link', { name: '전체보기 캠핑 입문 팩' });
    expect(more).toHaveAttribute('href', '/starterpack?category=camping');
    expect(more).toHaveTextContent(/^전체보기$/);
    expect(
      screen.getAllByRole('link', { name: /^전체보기/ }).map((link) => link.getAttribute('href'))
    ).toEqual([
      '/starterpack?category=camping',
      '/starterpack?category=running',
      '/starterpack?category=fitness',
    ]);
  });

  test('카드에 그 팩의 후기 수(팩 응답의 reviewCount)가 나온다', () => {
    const withCount = packs.map((pack) => ({ ...pack, reviewCount: pack.id === 2 ? 1 : 0 }));
    renderWithProviders(<HobbyPackRows packs={withCount} />);

    const camping = screen.getByRole('region', { name: '캠핑 입문 팩' });
    const cardB = within(camping).getByText('[임시] 캠핑 B').closest('a');
    expect(cardB?.textContent).toContain('후기 1개');
    expect(camping.textContent?.match(/후기/g)).toHaveLength(1);
  });

  // 카드에서 저장을 누르면 저장 수가 바로 바뀐다. 그때마다 다시 줄 세우면 누른 카드가 자리를 옮겨,
  // 같은 자리를 다시 누를 때 다른 팩이 눌린다.
  test('저장 수가 바뀌어도 이미 보인 카드의 순서는 그대로고, 수만 바뀐다', () => {
    const { rerender } = renderWithProviders(<HobbyPackRows packs={packs} />);
    const camping = () => screen.getByRole('region', { name: '캠핑 입문 팩' });
    const before = cardTitles(camping());
    expect(before[3]).toBe('[임시] 캠핑 C');

    rerender(
      <HobbyPackRows
        packs={packs.map((pack) =>
          pack.name === '[임시] 캠핑 C' ? { ...pack, bookmarkCount: 5, isBookmarked: true } : pack
        )}
      />
    );

    expect(cardTitles(camping())).toEqual(before);
    expect(within(camping()).getByText('[임시] 캠핑 C').closest('a')?.textContent).toContain(
      '저장 5'
    );
  });

  // 처음에 한 개뿐인 줄은 줄 세울 일이 없어도 그 팩의 처음 저장 수를 기억해야 한다.
  test('처음에 한 개뿐이던 줄도 처음 본 저장 수로 줄 세운다', () => {
    const [a, b] = packs.filter((pack) => pack.categoryId === packs[0].categoryId);
    const { rerender } = renderWithProviders(
      <HobbyPackRows packs={[{ ...a, bookmarkCount: 0 }]} />
    );

    // a는 저장해서 1이 되고, 처음 보는 b도 1로 들어온다. 처음 본 값은 a 0, b 1이다.
    rerender(
      <HobbyPackRows
        packs={[
          { ...a, bookmarkCount: 1 },
          { ...b, bookmarkCount: 1 },
        ]}
      />
    );

    const camping = screen.getByRole('region', { name: '캠핑 입문 팩' });
    expect(cardTitles(camping)).toEqual([b.name, a.name]);
  });
});
