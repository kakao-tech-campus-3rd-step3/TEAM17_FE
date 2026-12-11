// @vitest-environment jsdom
import { onlineManager } from '@tanstack/react-query';
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { delay, http, HttpResponse } from 'msw';
import { useNavigate } from 'react-router-dom';
import { describe, expect, onTestFinished, test, vi } from 'vitest';

import { useStarterPack } from '@/hooks/useStarterPacks';
import { server } from '@/mocks/server';
import HobbyPackListPage from '@/pages/HobbyPackListPage';
import LocationProbe from '@/test/LocationProbe';
import { DEMO_AUTH, setupMockServer, signInMock } from '@/test/mockServer';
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

// 팩 카드 제목 칸만 "[임시] …" 글자를 직접 갖는다. 최근 후기 섹션(<section>)의 후기 글과 팩 알약은 뺀다.
const cardTitles = () =>
  screen
    .getAllByText(/^\[임시\]/)
    .filter((title) => !title.closest('section'))
    .map((title) => title.textContent);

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

  test('팩이 0개면 "아직 팩이 없어요"와 그 취미가 붙은 "팩 올리기"', async () => {
    const { container } = renderList('/starterpack?category=camping&cond=oneStore&cond=hasReview');

    expect(await findMeta('팩 0개')).toBeInTheDocument();
    expect(screen.getByText('아직 팩이 없어요')).toBeInTheDocument();
    const write = screen.getByRole('link', { name: '팩 올리기' });
    expect(write).toHaveAttribute('href', '/starterpack/new?category=camping');
    expect(
      container.querySelector('a[href^="/starterpack/"]:not([href^="/starterpack/new"])')
    ).toBeNull();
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
    expect(screen.getByRole('link', { name: '팩 올리기' })).toBeInTheDocument();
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
    expect(screen.queryByRole('link', { name: '팩 올리기' })).toBeNull();

    act(() => onlineManager.setOnline(true));
    expect(await findMeta('팩 6개 · 15만원부터')).toBeInTheDocument();
  });

  test('후기를 받지 못해도 팩과 "후기 있는 팩" 조건은 그대로 동작하고, 최근 후기만 빠진다', async () => {
    server.use(http.get('*/api/feeds', () => HttpResponse.json({}, { status: 500 })));
    vi.spyOn(console, 'error').mockImplementation(() => {});
    renderList('/starterpack?category=camping&cond=hasReview');

    expect(await findMeta('팩 1개 · 15만원부터')).toBeInTheDocument();
    expect(cardTitles()).toEqual(['[임시] 캠핑 B']);
    await act(async () => {});
    expect(screen.queryByRole('heading', { name: '최근 후기' })).toBeNull();
    expect(screen.queryByRole('button', { name: '다시 시도' })).toBeNull();
  });

  test('팩 카드 아래에 그 취미의 "최근 후기"가 최신순으로 있고, 다른 취미의 후기는 없다', async () => {
    renderList('/starterpack?category=camping');

    const section = (await screen.findByRole('heading', { name: '최근 후기' })).closest('section')!;
    await waitFor(() => expect(section.querySelectorAll('li')).toHaveLength(2));
    const quotes = [...section.querySelectorAll('li p')].map((p) => p.textContent);
    expect(quotes).toEqual(['[임시] 피드 1', '[임시] 피드 3']);
    expect(section.textContent).not.toContain('[임시] 피드 2');
    // 목록은 이미 그 취미 화면이라 취미 태그를 붙이지 않는다.
    expect(section.querySelectorAll('li span')[0]?.textContent).not.toBe('캠핑');
  });

  test('그 취미에 후기가 없으면 "아직 후기가 없어요"이고 버튼은 없다', async () => {
    renderList('/starterpack?category=fitness');

    const section = (await screen.findByRole('heading', { name: '최근 후기' })).closest('section')!;
    expect(await within(section).findByText('아직 후기가 없어요')).toBeInTheDocument();
    expect(within(section).queryByRole('button')).toBeNull();
    expect(within(section).queryByRole('link')).toBeNull();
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

// 카드의 저장 버튼과, 그 버튼이 든 카드의 글자
const saveOf = (name: string) => screen.getByRole('button', { name: `${name} 저장` });
const cardTextOf = (name: string) => saveOf(name).parentElement?.textContent ?? '';

describe('카드에서 저장', () => {
  const renderSignedIn = () => {
    signInMock();
    renderWithProviders(<HobbyPackListPage />, {
      route: '/starterpack',
      path: '/starterpack',
      auth: DEMO_AUTH,
    });
  };

  test('카드의 저장을 누르면 그 카드가 눌린 상태가 되고 저장 수가 1 는다', async () => {
    renderSignedIn();
    await screen.findByRole('button', { name: '[임시] 캠핑 C 저장' });
    expect(cardTextOf('[임시] 캠핑 C')).toContain('저장 0');

    fireEvent.click(saveOf('[임시] 캠핑 C'));

    await waitFor(() => expect(saveOf('[임시] 캠핑 C')).toHaveAttribute('aria-pressed', 'true'));
    expect(cardTextOf('[임시] 캠핑 C')).toContain('저장 1');
    expect(saveOf('[임시] 캠핑 A')).toHaveAttribute('aria-pressed', 'false');
    expect(screen.queryByTestId('location')).toBeNull();
  });

  test('저장 요청이 실패하면 눌림과 수가 원래대로 돌아온다', async () => {
    // 응답을 늦춰서, 누른 즉시 눌린 상태가 된 것을 먼저 보고 나서 되돌아오는지 본다.
    server.use(
      http.post('*/api/starterPack/packs/:id/bookmark', async () => {
        await delay(80);
        return HttpResponse.json({ message: '실패' }, { status: 500 });
      })
    );
    renderSignedIn();
    await screen.findByRole('button', { name: '[임시] 캠핑 C 저장' });

    fireEvent.click(saveOf('[임시] 캠핑 C'));

    await waitFor(() => expect(saveOf('[임시] 캠핑 C')).toHaveAttribute('aria-pressed', 'true'));
    expect(cardTextOf('[임시] 캠핑 C')).toContain('저장 1');
    await waitFor(() => expect(saveOf('[임시] 캠핑 C')).toHaveAttribute('aria-pressed', 'false'));
    expect(cardTextOf('[임시] 캠핑 C')).toContain('저장 0');
  });

  test('저장도 목록 다시 받기도 실패하면 그 카드만 원래대로 돌아온다', async () => {
    // fetchStarterPack이 실패를 console.error로 남긴다.
    vi.spyOn(console, 'error').mockImplementation(() => {});
    renderSignedIn();
    await screen.findByRole('button', { name: '[임시] 캠핑 C 저장' });
    server.use(
      http.post('*/api/starterPack/packs/:id/bookmark', async () => {
        await delay(80);
        return HttpResponse.json({ message: '실패' }, { status: 500 });
      }),
      http.get('*/api/starterPack/packs', () => HttpResponse.json({}, { status: 500 }))
    );

    fireEvent.click(saveOf('[임시] 캠핑 C'));

    await waitFor(() => expect(saveOf('[임시] 캠핑 C')).toHaveAttribute('aria-pressed', 'true'));
    await waitFor(() => expect(saveOf('[임시] 캠핑 C')).toHaveAttribute('aria-pressed', 'false'));
    expect(cardTextOf('[임시] 캠핑 C')).toContain('저장 0');
  });

  test('저장하기 전에 받기 시작한 목록이 늦게 와도 저장한 상태가 남는다', async () => {
    renderSignedIn();
    await screen.findByRole('button', { name: '[임시] 캠핑 C 저장' });
    // 저장하기 전의 목록을 들고 늦게 오는 다시 받기
    const stale = await (await fetch('http://localhost/api/starterPack/packs')).json();
    server.use(
      http.get('*/api/starterPack/packs', async () => {
        await delay(150);
        return HttpResponse.json(stale);
      })
    );
    act(() => onlineManager.setOnline(false));
    act(() => onlineManager.setOnline(true));

    fireEvent.click(saveOf('[임시] 캠핑 C'));
    await act(() => new Promise((resolve) => setTimeout(resolve, 300)));

    expect(saveOf('[임시] 캠핑 C')).toHaveAttribute('aria-pressed', 'true');
    expect(cardTextOf('[임시] 캠핑 C')).toContain('저장 1');
  });
});
