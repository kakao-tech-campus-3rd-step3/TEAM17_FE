// @vitest-environment jsdom
import { onlineManager } from '@tanstack/react-query';
import {
  act,
  fireEvent,
  screen,
  waitFor,
  waitForElementToBeRemoved,
  within,
} from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, onTestFinished, test, vi } from 'vitest';

import { useStarterPack } from '@/hooks/useStarterPacks';
import { getDb } from '@/mocks/db';
import { pageOf } from '@/mocks/handlers/utils';
import { server } from '@/mocks/server';
import Home from '@/pages/Home';
import { setupMockServer } from '@/test/mockServer';
import { renderWithProviders } from '@/test/renderWithProviders';

import type { ReactNode } from 'react';

setupMockServer();

const renderLoadedHome = async (extra?: ReactNode) => {
  const { container } = renderWithProviders(
    <>
      <Home />
      {extra}
    </>,
    { route: '/' }
  );
  await waitForElementToBeRemoved(() => container.querySelector('[aria-busy="true"]'));
};

// 같은 팩 목록 쿼리를 보는 테스트용 관찰자. 다시 받기에 실패한 상태가 화면까지 왔는지 알려 준다.
function PackErrorProbe() {
  const { error } = useStarterPack();
  return error ? <output data-testid="packs-error" /> : null;
}

describe('Home', () => {
  test('섹션이 정해진 순서로 나온다', async () => {
    await renderLoadedHome();
    await screen.findByRole('heading', { name: '최근 후기' });

    expect(screen.getAllByRole('heading').map((h) => [h.tagName, h.textContent])).toEqual([
      ['H1', '캠핑도 러닝도 처음이라면 장비빨부터'],
      ['H2', '취미 둘러보기'],
      ['H2', '캠핑 입문 팩'],
      ['H2', '러닝 입문 팩'],
      ['H2', '헬스 입문 팩'],
      ['H2', '최근 후기'],
    ]);
  });

  test('후기가 없으면 "최근 후기" 섹션이 없다', async () => {
    server.use(http.get('*/api/feeds', () => HttpResponse.json(pageOf([]))));
    await renderLoadedHome();
    await act(async () => {});

    expect(screen.getByRole('heading', { level: 2, name: '캠핑 입문 팩' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: '최근 후기' })).toBeNull();
  });

  test('"최근 후기"에 팩이 지워진 후기와 팩 없는 예전 피드도 최신순으로 보인다', async () => {
    getDb().packs = getDb().packs.filter((pack) => pack.id !== 5);
    await renderLoadedHome();

    const section = (await screen.findByRole('heading', { name: '최근 후기' })).closest('section')!;
    await waitFor(() => expect(section.querySelectorAll('li')).toHaveLength(3));
    const cards = [...section.querySelectorAll('li')];
    expect(cards.map((card) => card.querySelector('p')?.textContent)).toEqual([
      '[임시] 피드 2',
      '[임시] 피드 1',
      '[임시] 피드 3',
    ]);
    expect(cards[0]).toHaveTextContent('삭제된 팩이에요');
    expect(within(cards[1]).getByRole('link')).toHaveAttribute('href', '/starterpack/2');
    expect(within(cards[2]).queryByRole('link')).toBeNull();
    // 홈은 여러 취미가 섞여서 카드 위에 취미 태그가 붙는다.
    expect(cards[1]).toHaveTextContent('캠핑');
  });

  test('홈은 후기를 기다리지 않고 팩부터 그린다', async () => {
    server.use(http.get('*/api/feeds', () => new Promise<never>(() => {})));
    renderWithProviders(<Home />, { route: '/' });

    expect(await screen.findByRole('heading', { name: '캠핑 입문 팩' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: '최근 후기' })).toBeNull();
  });

  test('처음 받기가 오프라인으로 멈춰 있으면 가격 없는 칸 대신 로딩을 보인다', async () => {
    onlineManager.setOnline(false);
    onTestFinished(() => onlineManager.setOnline(true));
    const { container } = renderWithProviders(<Home />, { route: '/' });

    // 멈춘 요청은 isLoading이 false다. 받은 팩이 없으니 섹션을 그리지 않는다.
    await act(async () => {});
    expect(container.querySelector('[aria-busy="true"]')).not.toBeNull();
    expect(screen.queryByRole('heading', { name: '취미 둘러보기' })).toBeNull();

    act(() => onlineManager.setOnline(true));
    expect(await screen.findByRole('heading', { name: '캠핑 입문 팩' })).toBeInTheDocument();
    expect(container.querySelector('[aria-busy="true"]')).toBeNull();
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

  test('다시 불러오기에 실패해도 불러온 섹션은 그대로 둔다', async () => {
    // fetchStarterPack이 실패를 console.error로 남긴다.
    vi.spyOn(console, 'error').mockImplementation(() => {});
    await renderLoadedHome(<PackErrorProbe />);

    server.use(http.get('*/api/starterPack/packs', () => HttpResponse.json({}, { status: 500 })));
    // 팩 목록은 창 포커스로는 다시 받지 않으므로(refetchOnWindowFocus: false) 재연결로 다시 받게 한다.
    act(() => onlineManager.setOnline(false));
    act(() => onlineManager.setOnline(true));
    expect(await screen.findByTestId('packs-error')).toBeInTheDocument();

    expect(screen.getByRole('heading', { level: 2, name: '캠핑 입문 팩' })).toBeInTheDocument();
    expect(screen.queryByText('오류가 발생했습니다')).toBeNull();
  });
});
