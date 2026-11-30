// @vitest-environment jsdom
import { onlineManager } from '@tanstack/react-query';
import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { useNavigate } from 'react-router-dom';
import { describe, expect, onTestFinished, test, vi } from 'vitest';

import { useStarterPack } from '@/hooks/useStarterPacks';
import { server } from '@/mocks/server';
import HobbyPackListPage from '@/pages/HobbyPackListPage';
import LocationProbe from '@/test/LocationProbe';
import { setupMockServer } from '@/test/mockServer';
import { renderWithProviders } from '@/test/renderWithProviders';

import type { ReactNode } from 'react';

setupMockServer();

const renderList = (route: string, extra?: ReactNode) =>
  renderWithProviders(
    <>
      <HobbyPackListPage />
      {extra}
    </>,
    { route, path: '/starterpack' }
  );

// 카드 제목 칸만 "[임시] …" 글자를 직접 갖는다.
const cardTitles = () => screen.getAllByText(/^\[임시\]/).map((title) => title.textContent);

// "팩 N개"의 N은 따로 굵게 칠한 요소라서, 글자가 아니라 그 줄 전체의 내용으로 찾는다.
const findMeta = (text: string) => screen.findByText((_, el) => el?.textContent === text);

const CAMPING_ASC = ['B', 'A', 'D', 'C', 'E', 'F'].map((name) => `[임시] 캠핑 ${name}`);

function BackButton() {
  const navigate = useNavigate();
  return (
    <button type="button" onClick={() => navigate(-1)}>
      뒤로
    </button>
  );
}

// 같은 팩 목록 쿼리를 보는 테스트용 관찰자. 다시 받기에 실패한 상태가 화면까지 왔는지 알려 준다.
function PackErrorProbe() {
  const { error } = useStarterPack();
  return error ? <output data-testid="packs-error" /> : null;
}

describe('HobbyPackListPage', () => {
  test('주소에 취미가 없으면 캠핑을 합계 낮은 순으로', async () => {
    const { container } = renderList('/starterpack');
    expect(container.querySelector('[aria-busy="true"]')).not.toBeNull();

    expect(await screen.findByRole('heading', { level: 1, name: '캠핑' })).toBeInTheDocument();
    expect(await findMeta('팩 6개 · 15만원부터')).toBeInTheDocument();
    expect(cardTitles()).toEqual(CAMPING_ASC);
  });

  test('탭 제목에 취미 이름이 들어간다', async () => {
    renderList('/starterpack?category=running');
    await screen.findByRole('heading', { level: 1, name: '러닝' });
    expect(document.title).toBe('러닝 스타터팩 | 장비빨');
  });

  test('높은 순을 누르면 순서가 뒤집힌다', async () => {
    renderList('/starterpack');
    await findMeta('팩 6개 · 15만원부터');

    fireEvent.click(screen.getByRole('button', { name: '높은 순' }));
    expect(
      await screen.findByRole('button', { name: '높은 순', pressed: true })
    ).toBeInTheDocument();
    expect(cardTitles()).toEqual([...CAMPING_ASC].reverse());
  });

  test('한 곳에서 다 사기', async () => {
    renderList('/starterpack');
    await findMeta('팩 6개 · 15만원부터');

    fireEvent.click(screen.getByRole('button', { name: '한 곳에서 다 사기' }));
    expect(await findMeta('팩 2개 · 19만원부터')).toBeInTheDocument();
    expect(cardTitles()).toEqual(['[임시] 캠핑 A', '[임시] 캠핑 D']);
    expect(screen.getByRole('button', { name: '한 곳에서 다 사기' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
  });

  test('팩 수 줄은 조건을 바꿔도 같은 요소에서 바뀌어 화면 읽기에 알린다', async () => {
    renderList('/starterpack');
    const status = await screen.findByRole('status');
    expect(status).toHaveTextContent('팩 6개 · 15만원부터');

    fireEvent.click(screen.getByRole('button', { name: '한 곳에서 다 사기' }));
    await waitFor(() => expect(status).toHaveTextContent('팩 2개 · 19만원부터'));
    expect(screen.getByRole('status')).toBe(status);
  });

  test('후기 있는 팩', async () => {
    renderList('/starterpack?category=camping&cond=hasReview');

    expect(await findMeta('팩 1개 · 15만원부터')).toBeInTheDocument();
    expect(cardTitles()).toEqual(['[임시] 캠핑 B']);
    expect(screen.getByText('[임시] 캠핑 B').closest('a')?.textContent).toContain('후기 1개');
  });

  test('두 조건을 같이 걸어 0개면 버튼 하나만', async () => {
    const { container } = renderList('/starterpack?category=camping&cond=oneStore&cond=hasReview');

    expect(await findMeta('팩 0개')).toBeInTheDocument();
    const write = screen.getByRole('link', { name: '내 조합 올리기' });
    expect(write).toHaveAttribute('href', '/pack-writing');
    // 빈 상태에는 설명 문구 없이 버튼만 있다.
    expect(write.parentElement?.textContent).toBe('내 조합 올리기');
    expect(container.querySelector('a[href^="/starterpack/"]')).toBeNull();
  });

  test('조건을 끄면 그 조건만 주소에서 빠지고 정렬은 남는다', async () => {
    renderList('/starterpack?category=camping&cond=oneStore&sort=desc', <LocationProbe />);
    await findMeta('팩 2개 · 19만원부터');

    fireEvent.click(screen.getByRole('button', { name: '한 곳에서 다 사기' }));
    expect(await findMeta('팩 6개 · 15만원부터')).toBeInTheDocument();
    expect(screen.getByTestId('location').textContent).toBe(
      '/starterpack?category=camping&sort=desc|'
    );
    expect(cardTitles()).toEqual([...CAMPING_ASC].reverse());
    expect(screen.getByRole('button', { name: '한 곳에서 다 사기' })).toHaveAttribute(
      'aria-pressed',
      'false'
    );
  });

  test('팩이 없는 취미', async () => {
    renderList('/starterpack?category=reading');

    expect(await screen.findByRole('heading', { level: 1, name: '독서' })).toBeInTheDocument();
    expect(await findMeta('팩 0개')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '내 조합 올리기' })).toBeInTheDocument();
  });

  test('모르는 값은 기본값으로', async () => {
    renderList('/starterpack?category=nope&cond=bogus&sort=sideways');

    expect(await screen.findByRole('heading', { level: 1, name: '캠핑' })).toBeInTheDocument();
    expect(await findMeta('팩 6개 · 15만원부터')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '낮은 순' })).toHaveAttribute('aria-pressed', 'true');
    ['한 곳에서 다 사기', '후기 있는 팩'].forEach((name) =>
      expect(screen.getByRole('button', { name })).toHaveAttribute('aria-pressed', 'false')
    );
  });

  test('조건과 정렬은 주소에 쌓이고, 뒤로 가면 앞의 상태로 돌아온다', async () => {
    renderList(
      '/starterpack?category=camping',
      <>
        <LocationProbe />
        <BackButton />
      </>
    );
    await findMeta('팩 6개 · 15만원부터');

    fireEvent.click(screen.getByRole('button', { name: '한 곳에서 다 사기' }));
    await findMeta('팩 2개 · 19만원부터');
    fireEvent.click(screen.getByRole('button', { name: '높은 순' }));
    await screen.findByRole('button', { name: '높은 순', pressed: true });
    expect(screen.getByTestId('location').textContent).toBe(
      '/starterpack?category=camping&cond=oneStore&sort=desc|'
    );
    expect(cardTitles()).toEqual(['[임시] 캠핑 D', '[임시] 캠핑 A']);

    // 이미 눌린 쪽을 또 누르면 기록이 쌓이지 않아서, 뒤로 한 번에 낮은 순으로 돌아온다.
    fireEvent.click(screen.getByRole('button', { name: '높은 순' }));
    fireEvent.click(screen.getByRole('button', { name: '뒤로' }));
    expect(
      await screen.findByRole('button', { name: '낮은 순', pressed: true })
    ).toBeInTheDocument();
    expect(screen.getByTestId('location').textContent).toBe(
      '/starterpack?category=camping&cond=oneStore|'
    );
    expect(cardTitles()).toEqual(['[임시] 캠핑 A', '[임시] 캠핑 D']);

    fireEvent.click(screen.getByRole('button', { name: '뒤로' }));
    expect(await findMeta('팩 6개 · 15만원부터')).toBeInTheDocument();
    expect(screen.getByTestId('location').textContent).toBe('/starterpack?category=camping|');
  });

  test('팩 목록을 못 받으면 오류 화면, 다시 시도로 다시 받는다', async () => {
    // fetchStarterPack이 실패를 console.error로 남긴다.
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    server.use(http.get('*/api/starterPack/packs', () => HttpResponse.json({}, { status: 500 })));
    renderList('/starterpack');

    expect(await screen.findByRole('button', { name: '다시 시도' })).toBeInTheDocument();
    expect(consoleError).toHaveBeenCalled();
    expect(screen.queryByText(/^\[임시\]/)).toBeNull();

    server.resetHandlers();
    fireEvent.click(screen.getByRole('button', { name: '다시 시도' }));
    expect(await findMeta('팩 6개 · 15만원부터')).toBeInTheDocument();
    expect(cardTitles()).toEqual(CAMPING_ASC);
  });

  test('처음 받기가 오프라인으로 멈춰 있으면 "팩 0개" 대신 로딩을 보인다', async () => {
    onlineManager.setOnline(false);
    onTestFinished(() => onlineManager.setOnline(true));
    const { container } = renderList('/starterpack');

    // 멈춘 요청은 isLoading이 false다. 받은 팩이 없으니 팩 수도 빈 상태도 그리지 않는다.
    await act(async () => {});
    expect(container.querySelector('[aria-busy="true"]')).not.toBeNull();
    expect(screen.queryByText((_, el) => el?.textContent === '팩 0개')).toBeNull();
    expect(screen.queryByRole('link', { name: '내 조합 올리기' })).toBeNull();

    act(() => onlineManager.setOnline(true));
    expect(await findMeta('팩 6개 · 15만원부터')).toBeInTheDocument();
  });

  test('후기 있는 팩 조건에서 후기를 못 받으면 "팩 0개" 대신 오류 화면, 다시 시도로 후기를 다시 받는다', async () => {
    // fetchFeeds가 실패를 console.error로 남긴다. 기록 전체를 비교해서 다른 오류가 가려지지 않게 한다.
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    server.use(http.get('*/api/feeds', () => HttpResponse.json({}, { status: 500 })));
    renderList('/starterpack?category=camping&cond=hasReview');

    expect(await screen.findByRole('button', { name: '다시 시도' })).toBeInTheDocument();
    expect(screen.queryByText((_, el) => el?.textContent === '팩 0개')).toBeNull();
    expect(screen.queryByRole('link', { name: '내 조합 올리기' })).toBeNull();

    server.resetHandlers();
    fireEvent.click(screen.getByRole('button', { name: '다시 시도' }));
    expect(await findMeta('팩 1개 · 15만원부터')).toBeInTheDocument();
    expect(cardTitles()).toEqual(['[임시] 캠핑 B']);
    expect(consoleError.mock.calls.map(([message]) => message)).toEqual(['Failed to fetch feeds:']);
  });

  test('후기를 못 받아도 후기 조건이 없으면 후기 수 없이 팩을 보인다', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    server.use(http.get('*/api/feeds', () => HttpResponse.json({}, { status: 500 })));
    renderList('/starterpack');

    expect(await findMeta('팩 6개 · 15만원부터')).toBeInTheDocument();
    expect(cardTitles()).toEqual(CAMPING_ASC);
    expect(screen.queryByText(/후기 \d+개/)).toBeNull();
  });

  test('다시 불러오기에 실패해도 불러온 목록은 그대로 둔다', async () => {
    // fetchStarterPack이 실패를 console.error로 남긴다.
    vi.spyOn(console, 'error').mockImplementation(() => {});
    renderList('/starterpack', <PackErrorProbe />);
    await findMeta('팩 6개 · 15만원부터');

    server.use(http.get('*/api/starterPack/packs', () => HttpResponse.json({}, { status: 500 })));
    // 팩 목록은 창 포커스로는 다시 받지 않으므로(refetchOnWindowFocus: false) 재연결로 다시 받게 한다.
    act(() => onlineManager.setOnline(false));
    act(() => onlineManager.setOnline(true));
    expect(await screen.findByTestId('packs-error')).toBeInTheDocument();

    expect(cardTitles()).toEqual(CAMPING_ASC);
    expect(screen.queryByText('오류가 발생했습니다')).toBeNull();
  });
});
