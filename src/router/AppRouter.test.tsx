// @vitest-environment jsdom
import { screen } from '@testing-library/react';
import { expect, test } from 'vitest';

import { AppRouter } from '@/router/AppRouter';
import { DEMO_AUTH, setupMockServer } from '@/test/mockServer';
import { renderWithProviders } from '@/test/renderWithProviders';

setupMockServer();

test.each(['/feed', '/feed/1', '/feed-writing'])(
  '예전 피드 주소 %s는 404 화면이다',
  async (route) => {
    renderWithProviders(<AppRouter />, { route });
    expect(
      await screen.findByRole('heading', { name: '찾는 페이지가 없어요' })
    ).toBeInTheDocument();
  }
);

test('/mypage/3은 404 화면이다(남의 페이지는 아직 없다)', async () => {
  renderWithProviders(<AppRouter />, { route: '/mypage/3', auth: DEMO_AUTH });
  expect(await screen.findByRole('heading', { name: '찾는 페이지가 없어요' })).toBeInTheDocument();
});

test('로그아웃 상태로 /mypage에 오면 로그인 화면이다', async () => {
  renderWithProviders(<AppRouter />, { route: '/mypage?tab=reviews' });
  expect(await screen.findByRole('button', { name: '데모 계정으로 시작' })).toBeInTheDocument();
});

test('/pack-writing?category=camping은 /starterpack/new?category=camping으로 간다', async () => {
  renderWithProviders(<AppRouter />, { route: '/pack-writing?category=camping', auth: DEMO_AUTH });
  expect(await screen.findByRole('heading', { name: '팩 올리기' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: '캠핑' })).toHaveAttribute('aria-pressed', 'true');
});
