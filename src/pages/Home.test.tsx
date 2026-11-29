// @vitest-environment jsdom
import { fireEvent, screen, waitForElementToBeRemoved } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, test, vi } from 'vitest';

import { pageOf } from '@/mocks/handlers/utils';
import { server } from '@/mocks/server';
import Home from '@/pages/Home';
import { setupMockServer } from '@/test/mockServer';
import { renderWithProviders } from '@/test/renderWithProviders';

setupMockServer();

const renderLoadedHome = async () => {
  const { container } = renderWithProviders(<Home />, { route: '/' });
  await waitForElementToBeRemoved(() => container.querySelector('[aria-busy="true"]'));
};

describe('Home', () => {
  test('섹션이 정해진 순서로 나온다', async () => {
    await renderLoadedHome();

    expect(screen.getAllByRole('heading').map((h) => [h.tagName, h.textContent])).toEqual([
      ['H1', '캠핑도 러닝도 처음이라면 장비빨부터'],
      ['H2', '취미 둘러보기'],
      ['H2', '캠핑 입문 팩'],
      ['H2', '러닝 입문 팩'],
      ['H2', '헬스 입문 팩'],
      ['H2', '이 조합으로 시작한 사람들'],
    ]);
  });

  test('연결된 후기가 없으면 섹션이 없다', async () => {
    server.use(http.get('*/api/feeds', () => HttpResponse.json(pageOf([]))));
    await renderLoadedHome();

    expect(screen.getByRole('heading', { level: 2, name: '캠핑 입문 팩' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: '이 조합으로 시작한 사람들' })).toBeNull();
  });

  test('팩 목록을 못 받으면 히어로는 두고, 다시 시도로 다시 받는다', async () => {
    // fetchStarterPack이 실패를 console.error로 남긴다.
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    server.use(http.get('*/api/starterPack/packs', () => HttpResponse.json({}, { status: 500 })));
    await renderLoadedHome();

    expect(consoleError).toHaveBeenCalled();
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: '취미 둘러보기' })).toBeNull();

    server.resetHandlers();
    fireEvent.click(screen.getByRole('button', { name: '다시 시도' }));
    expect(await screen.findByRole('heading', { name: '취미 둘러보기' })).toBeInTheDocument();
  });
});
