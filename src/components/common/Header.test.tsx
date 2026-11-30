// @vitest-environment jsdom
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';

import axiosInstance from '@/api/axiosInstance';
import Header from '@/components/common/Header';
import { DEMO_AUTH, setupMockServer } from '@/test/mockServer';
import { renderWithProviders } from '@/test/renderWithProviders';

setupMockServer();

describe('Header', () => {
  test('취미 메뉴 6개가 GNB 순서로 목록 주소를 가리킨다', () => {
    renderWithProviders(<Header />);

    const links = within(screen.getByRole('navigation', { name: '취미' })).getAllByRole('link');
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/starterpack?category=camping',
      '/starterpack?category=running',
      '/starterpack?category=fitness',
      '/starterpack?category=baking',
      '/starterpack?category=cooking',
      '/starterpack?category=reading',
    ]);
  });

  test('목록에서는 그 취미에만 aria-current가 붙는다', () => {
    renderWithProviders(<Header />, {
      path: '/starterpack',
      route: '/starterpack?category=running',
    });

    expect(screen.getByRole('link', { name: '러닝' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: '캠핑' })).not.toHaveAttribute('aria-current');
  });

  test('팩 상세에서는 그 팩의 취미에 aria-current가 붙는다', async () => {
    renderWithProviders(<Header />, { path: '/starterpack/:id', route: '/starterpack/5' });

    await waitFor(() =>
      expect(screen.getByRole('link', { name: '러닝' })).toHaveAttribute('aria-current', 'page')
    );
  });

  test.each(['1.5', '-1', '01', '1e0', '%201'])(
    '팩 id가 %s처럼 0으로 시작하지 않는 양의 정수가 아니면 팩을 요청하지 않는다',
    (id) => {
      const get = vi.spyOn(axiosInstance, 'get');
      renderWithProviders(<Header />, { path: '/starterpack/:id', route: `/starterpack/${id}` });

      expect(get).not.toHaveBeenCalled();
      expect(screen.queryByRole('link', { current: 'page' })).toBeNull();
    }
  );

  test('확인 중이면 오른쪽이 비고, 로그아웃이면 로그인 링크', () => {
    const { unmount } = renderWithProviders(<Header />, { auth: { loading: true } });
    expect(screen.queryByRole('link', { name: '로그인' })).toBeNull();
    unmount();

    renderWithProviders(<Header />);
    expect(screen.getByRole('link', { name: '로그인' })).toHaveAttribute('href', '/login');
  });

  test('로그인이면 로그아웃 버튼과 마이페이지로 가는 프로필 버튼', () => {
    const logout = vi.fn();
    renderWithProviders(<Header />, { path: '/', auth: { ...DEMO_AUTH, logout } });

    fireEvent.click(screen.getByRole('button', { name: '로그아웃' }));
    expect(logout).toHaveBeenCalledOnce();

    fireEvent.click(screen.getByRole('button', { name: '프로필 열기' }));
    expect(screen.getByTestId('location').textContent).toBe('/mypage|');
  });
});
