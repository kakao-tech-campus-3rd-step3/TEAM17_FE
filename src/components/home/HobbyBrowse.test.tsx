// @vitest-environment jsdom
import { screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';

import { toStarterPack } from '@/adapters/starterPackAdapter';
import HobbyBrowse from '@/components/home/HobbyBrowse';
import seed from '@/mocks/fixtures/seed.test.json';
import { renderWithProviders } from '@/test/renderWithProviders';

const packs = seed.packs.map((pack) => toStarterPack(pack));

describe('HobbyBrowse', () => {
  test('팩이 있는 취미만 시작 가격을 보여 준다', () => {
    renderWithProviders(<HobbyBrowse packs={packs} />);

    const tile = (name: string) => screen.getByRole('link', { name: new RegExp(`^${name}`) });
    expect(tile('캠핑').textContent).toContain('15만원부터');
    expect(tile('러닝').textContent).toContain('9만원부터');
    expect(tile('헬스').textContent).toContain('7만원부터');
    expect(tile('베이킹').textContent).not.toContain('만원부터');

    expect(screen.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual([
      '/starterpack?category=camping',
      '/starterpack?category=running',
      '/starterpack?category=fitness',
      '/starterpack?category=baking',
      '/starterpack?category=cooking',
      '/starterpack?category=reading',
    ]);
  });
});
