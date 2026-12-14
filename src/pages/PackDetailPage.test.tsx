// @vitest-environment jsdom
import { onlineManager, useIsMutating, useQueryClient } from '@tanstack/react-query';
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { Link, Route, Routes } from 'react-router-dom';
import { describe, expect, onTestFinished, test, vi } from 'vitest';

import axiosInstance from '@/api/axiosInstance';
import { createPackComment } from '@/api/starterPackApi';
import Layout from '@/components/common/Layout';
import { QUERY_KEYS } from '@/constants/queryKeys';
import { useStarterPackById } from '@/hooks/useStarterPacks';
import { getDb } from '@/mocks/db';
import seed from '@/mocks/fixtures/seed.test.json';
import { server } from '@/mocks/server';
import PackDetailPage from '@/pages/PackDetailPage';
import { DEMO_AUTH, setupMockServer, signInMock } from '@/test/mockServer';
import { renderWithProviders } from '@/test/renderWithProviders';

import type { QueryClient } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import type { AuthContextType } from '@/types/auth';

setupMockServer();

const renderDetail = (route: string, auth?: Partial<AuthContextType>, extra?: ReactNode) =>
  renderWithProviders(
    <>
      <PackDetailPage />
      {extra}
    </>,
    { route, path: '/starterpack/:id', auth }
  );

// 품목 줄은 <li>다. 품목 이름 글자에서 그 줄을 찾는다.
const findRow = async (name: string) => (await screen.findByText(name)).closest('li')!;

// 요약 칸(<dl>) 안에서만 찾는다. 가격 사다리(Task 15)가 같은 합계를 한 번 더 그린다.
const summary = () => within(screen.getByText('합계').closest('dl')!);

const pack3 = seed.packs.find((pack) => pack.id === 3)!;

// 진행 중인 저장·좋아요 요청 수. 응답 전에 테스트가 끝나면 그 뒤의 렌더가 act 밖에서 일어난다.
function MutatingCount() {
  return <output data-testid="mutating">{useIsMutating()}</output>;
}

// 화면이 쓰는 QueryClient. 화면에 아무 변화가 없는 다시 받기가 끝났는지 쿼리 상태로 기다릴 때 쓴다.
const probe: { client?: QueryClient } = {};
function ClientProbe() {
  probe.client = useQueryClient();
  return null;
}

// 같은 팩 쿼리를 보는 관찰자. 다시 받기에 실패한 상태가 화면까지 왔는지 알려 준다.
function PackErrorProbe() {
  const { error } = useStarterPackById(3);
  return error ? <output data-testid="pack-error" /> : null;
}

// fetchStarterPackById는 실패를 console.error로 남긴다. 테스트는 그 기록 전체를 비교해서
// 다른 오류나 경고(act 등)가 함께 가려지지 않게 한다.
const spyConsoleError = () => vi.spyOn(console, 'error').mockImplementation(() => {});

describe('PackDetailPage', () => {
  test('요약 칸과 가격 기준', async () => {
    const { container } = renderDetail('/starterpack/3');
    expect(container.querySelector('[aria-busy="true"]')).not.toBeNull();

    expect(
      await screen.findByRole('heading', { level: 1, name: '[임시] 캠핑 C' })
    ).toBeInTheDocument();
    expect(document.title).toBe('[임시] 캠핑 C | 장비빨');
    expect(summary().getByText('290,000원')).toBeInTheDocument();
    expect(summary().getByText('3개')).toBeInTheDocument();
    expect(summary().getByText('3곳')).toBeInTheDocument();
    expect(screen.getByText('2026년 10월 가격')).toBeInTheDocument();
  });

  test('처음 받기가 오프라인으로 멈춰 있으면 빈 화면 대신 로딩을 보인다', async () => {
    onlineManager.setOnline(false);
    onTestFinished(() => onlineManager.setOnline(true));
    const { container } = renderDetail('/starterpack/3');

    // 멈춘 요청은 isLoading이 false다. 받은 팩이 없으니 로딩을 둔다.
    await act(async () => {});
    expect(container.querySelector('[aria-busy="true"]')).not.toBeNull();

    act(() => onlineManager.setOnline(true));
    expect(
      await screen.findByRole('heading', { level: 1, name: '[임시] 캠핑 C' })
    ).toBeInTheDocument();
    expect(container.querySelector('[aria-busy="true"]')).toBeNull();
  });

  test('구성품: 가격이 없는 품목은 빈칸, 구매처 태그와 새 창 링크', async () => {
    renderDetail('/starterpack/3');

    const tent = within(await findRow('텐트'));
    expect(tent.getByText('150,000원')).toBeInTheDocument();
    expect(tent.getByText('G마켓')).toBeInTheDocument();
    expect((await findRow('침낭')).textContent).not.toContain('원');
    const burner = within(await findRow('버너'));
    expect(burner.getByText('60,000원')).toBeInTheDocument();
    expect(burner.getByText('네이버')).toBeInTheDocument();

    const link = tent.getByRole('link', { name: '텐트 G마켓에서 보기 (새 창)' });
    expect(link).toHaveAttribute('href', pack3.items[0].linkUrl);
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer nofollow');
  });

  test('유효하지 않은 링크 품목은 태그도 링크도 없다', async () => {
    server.use(
      http.get('*/api/starterPack/packs/3', () =>
        HttpResponse.json({
          ...pack3,
          items: pack3.items.map((item, i) =>
            i === 0 ? { ...item, linkUrl: 'javascript:alert(1)' } : item
          ),
        })
      )
    );
    renderDetail('/starterpack/3');

    const tent = within(await findRow('텐트'));
    expect(tent.queryByRole('link')).toBeNull();
    expect(tent.queryByText('G마켓')).toBeNull();
    expect(summary().getByText('2곳')).toBeInTheDocument();
  });

  test('로그아웃 상태에서 저장을 누르면 로그인으로 간다', async () => {
    renderDetail('/starterpack/1');

    const save = await screen.findByRole('button', { name: '저장' });
    expect(save).toBeEnabled();
    expect(screen.getByRole('button', { name: '좋아요' })).toBeEnabled();
    fireEvent.click(save);
    expect(screen.getByTestId('location')).toHaveTextContent('/login|/starterpack/1');
  });

  test('로그인 상태에서 저장을 누르면 눌린 상태가 된다', async () => {
    signInMock();
    renderDetail('/starterpack/1', DEMO_AUTH, <MutatingCount />);

    const save = await screen.findByRole('button', { name: '저장' });
    expect(save).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(save);
    expect(await screen.findByRole('button', { name: '저장', pressed: true })).toBe(save);

    // 서버가 답한 뒤에도 눌린 상태이고, 좋아요는 그대로다.
    await waitFor(() => expect(screen.getByTestId('mutating')).toHaveTextContent('0'));
    expect(save).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: '좋아요' })).toHaveAttribute('aria-pressed', 'false');
    expect(getDb().bookmarks.packIds).toEqual([1]);
  });

  test('로그인 상태에서 좋아요를 누르면 눌린 상태가 된다', async () => {
    signInMock();
    renderDetail('/starterpack/1', DEMO_AUTH, <MutatingCount />);

    fireEvent.click(await screen.findByRole('button', { name: '좋아요' }));
    const like = await screen.findByRole('button', { name: '좋아요', pressed: true });

    await waitFor(() => expect(screen.getByTestId('mutating')).toHaveTextContent('0'));
    expect(like).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: '저장' })).toHaveAttribute('aria-pressed', 'false');
    expect(getDb().likes.packIds).toEqual([1]);
  });

  test.each(['저장', '좋아요'])(
    '댓글을 처음 불러오는 중에 %s 버튼을 눌러도 댓글이 나온다',
    async (name) => {
      signInMock();
      await createPackComment(1, '첫 댓글');
      let release!: () => void;
      const gate = new Promise<void>((resolve) => {
        release = resolve;
      });
      onTestFinished(() => release());
      // 문을 열 때까지 댓글 요청을 붙잡는다. 돌려주는 것이 없으면 원래 목 핸들러가 이어서 처리한다.
      server.use(
        http.get('*/api/starterPack/:packId/comments', async () => {
          await gate;
        })
      );
      renderDetail('/starterpack/1', DEMO_AUTH, <MutatingCount />);

      // 댓글 요청이 붙잡혀 있는 동안 누른다. 누르면 낙관적 갱신이 이 팩의 쿼리를 멈추는데,
      // 댓글 쿼리까지 멈추면 응답이 버려지고 다시 받지 않아서 댓글이 나오지 않는다.
      fireEvent.click(await screen.findByRole('button', { name }));
      release();

      expect(await screen.findByRole('heading', { level: 2, name: '댓글 1' })).toBeInTheDocument();
      expect(screen.getByText('첫 댓글').closest('li')).not.toBeNull();
      await waitFor(() => expect(screen.getByTestId('mutating')).toHaveTextContent('0'));
    }
  );

  test('저장 요청 중에 다른 팩으로 가도 응답은 원래 팩에만 들어간다', async () => {
    signInMock();
    let release!: () => void;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    onTestFinished(() => release());
    // 문을 열 때까지 저장 요청을 붙잡는다. 돌려주는 것이 없으면 원래 목 핸들러가 이어서 처리한다.
    server.use(
      http.post('*/api/starterPack/packs/:id/bookmark', async () => {
        await gate;
      })
    );
    renderDetail(
      '/starterpack/2',
      DEMO_AUTH,
      <>
        <MutatingCount />
        <ClientProbe />
        <Link to="/starterpack/1">팩 1로</Link>
        <Link to="/starterpack/2">팩 2로</Link>
      </>
    );
    await screen.findByRole('heading', { level: 1, name: '[임시] 캠핑 B' });

    fireEvent.click(screen.getByRole('link', { name: '팩 1로' }));
    await screen.findByRole('heading', { level: 1, name: '[임시] 캠핑 A' });
    fireEvent.click(screen.getByRole('button', { name: '저장' }));
    await waitFor(() => expect(screen.getByTestId('mutating')).toHaveTextContent('1'));

    // 팩 2는 받아 둔 것이 있어 바로 그려지고 뒤에서 한 번 더 받는다. 그 응답이 들어온 뒤에 저장 응답을 보낸다.
    // 순서가 바뀌면 다시 받은 팩 2가 잘못 들어간 저장 결과를 덮어써서 문제가 가려진다.
    const pack2Updates = () =>
      probe.client!.getQueryState(QUERY_KEYS.starterPacks.detail(2))?.dataUpdateCount;
    fireEvent.click(screen.getByRole('link', { name: '팩 2로' }));
    await screen.findByRole('heading', { level: 1, name: '[임시] 캠핑 B' });
    await waitFor(() => expect(pack2Updates()).toBe(2));
    release();
    await waitFor(() => expect(screen.getByTestId('mutating')).toHaveTextContent('0'));

    expect(screen.getByRole('button', { name: '저장' })).toHaveAttribute('aria-pressed', 'false');
    expect(getDb().bookmarks.packIds).toEqual([1]);
  });

  test('공유: share가 없으면 주소를 복사하고 화면 읽기에만 알린다', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    onTestFinished(() => {
      Reflect.deleteProperty(navigator, 'clipboard');
    });
    expect(navigator.share).toBeUndefined();
    renderDetail('/starterpack/1');

    fireEvent.click(await screen.findByRole('button', { name: '공유' }));
    expect(writeText).toHaveBeenCalledWith(expect.stringMatching(/\/starterpack\/1$/));
    expect(await screen.findByText('링크를 복사했어요')).toHaveAttribute('aria-live', 'polite');
  });

  test('공유: share가 있으면 기기 공유 창을 쓰고 알리지 않는다', async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'share', { value: share, configurable: true });
    onTestFinished(() => {
      Reflect.deleteProperty(navigator, 'share');
    });
    renderDetail('/starterpack/1');

    fireEvent.click(await screen.findByRole('button', { name: '공유' }));
    expect(share).toHaveBeenCalledWith({
      title: '[임시] 캠핑 A',
      url: expect.stringMatching(/\/starterpack\/1$/),
    });
    await act(async () => {});
    expect(screen.queryByText('링크를 복사했어요')).toBeNull();
  });

  test('없는 팩', async () => {
    const notANumber = renderDetail('/starterpack/abc');
    expect(
      screen.getByRole('heading', { level: 1, name: '찾는 페이지가 없어요' })
    ).toBeInTheDocument();
    notANumber.unmount();

    const consoleError = spyConsoleError();
    renderDetail('/starterpack/999');
    // 404는 "다시 시도" 오류 화면이 아니라 404 화면이다(팩 작성 설계 5.3).
    expect(
      await screen.findByRole('heading', { name: '찾는 페이지가 없어요' })
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '다시 시도' })).toBeNull();
    expect(consoleError.mock.calls.map(([message]) => message)).toEqual([
      'Failed to fetch starter pack 999:',
    ]);
  });

  test.each(['1.5', '-1', '01', '1e0', '%201'])(
    '팩 id가 %s처럼 0으로 시작하지 않는 양의 정수가 아니면 요청하지 않고 404 화면',
    (id) => {
      const get = vi.spyOn(axiosInstance, 'get');
      renderDetail(`/starterpack/${id}`);

      expect(
        screen.getByRole('heading', { level: 1, name: '찾는 페이지가 없어요' })
      ).toBeInTheDocument();
      // 팩 하나를 받는 요청(/packs/{id})만 본다. 화면이 팩 목록을 받는 것과는 상관없다.
      const urls = get.mock.calls.map(([url]) => url);
      expect(urls.filter((url) => url.startsWith('/api/starterPack/packs/'))).toEqual([]);
    }
  );

  test('다시 불러오기에 실패해도 불러온 팩은 그대로 둔다', async () => {
    const consoleError = spyConsoleError();
    renderDetail('/starterpack/3', undefined, <PackErrorProbe />);
    await screen.findByRole('heading', { level: 1, name: '[임시] 캠핑 C' });

    server.use(http.get('*/api/starterPack/packs/3', () => HttpResponse.json({}, { status: 500 })));
    // 팩 상세는 창 포커스로는 다시 받지 않으므로(refetchOnWindowFocus: false) 재연결로 다시 받게 한다.
    act(() => onlineManager.setOnline(false));
    act(() => onlineManager.setOnline(true));
    expect(await screen.findByTestId('pack-error')).toBeInTheDocument();

    expect(screen.getByRole('heading', { level: 1, name: '[임시] 캠핑 C' })).toBeInTheDocument();
    expect(screen.queryByText('오류가 발생했습니다')).toBeNull();
    expect(consoleError.mock.calls.map(([message]) => message)).toEqual([
      'Failed to fetch starter pack 3:',
    ]);
  });

  test('구성품 아래에 가격 사다리', async () => {
    renderDetail('/starterpack/3');

    expect(
      await screen.findByRole('heading', { level: 2, name: '다른 캠핑 팩과 비교' })
    ).toBeInTheDocument();
    // 사다리 아래에 후기·댓글 제목이 더 올 수 있어서 두 제목의 순서만 본다.
    const order = ['구성품', '다른 캠핑 팩과 비교'];
    const titles = screen.getAllByRole('heading', { level: 2 }).map((title) => title.textContent);
    expect(titles.filter((title) => order.includes(title ?? ''))).toEqual(order);
  });

  test('사다리에서 다른 팩을 누르면 그 팩을 맨 위부터 보이고 사다리도 그 팩 기준이 된다', async () => {
    // 다른 화면으로 갈 때 스크롤을 맨 위로 되돌리는 것은 Layout이다. 앱처럼 Layout 안에 그린다.
    renderWithProviders(
      <Routes>
        <Route element={<Layout />}>
          <Route path="/starterpack/:id" element={<PackDetailPage />} />
        </Route>
      </Routes>,
      { route: '/starterpack/1' }
    );
    const row = await screen.findByRole('link', { name: /캠핑 E/ });
    document.documentElement.scrollTop = 1200;

    fireEvent.click(row);
    expect(
      await screen.findByRole('heading', { level: 1, name: '[임시] 캠핑 E' })
    ).toBeInTheDocument();
    expect(document.documentElement.scrollTop).toBe(0);

    const ladder = within(await screen.findByRole('region', { name: '다른 캠핑 팩과 비교' }));
    expect(ladder.getAllByText(/^\[임시\]/).map((name) => name.textContent)).toEqual(
      ['A', 'D', 'C', 'E', 'F'].map((name) => `[임시] 캠핑 ${name}`)
    );
  });

  describe('내 팩 고치기·지우기', () => {
    test('내 팩에만 고치기·지우기가 있고, 고치기는 /starterpack/2/edit', async () => {
      signInMock();
      renderDetail('/starterpack/2', DEMO_AUTH);
      const edit = await screen.findByRole('link', { name: '고치기' });
      expect(edit).toHaveAttribute('href', '/starterpack/2/edit');
      expect(screen.getAllByRole('button', { name: '지우기' }).length).toBeGreaterThan(0);
    });

    test('남의 팩이나 로그아웃이면 고치기·지우기가 없다', async () => {
      const db = getDb();
      db.members.push({ ...db.members[0], userId: 2, nickname: '다른 회원' });
      db.packs.find((p) => p.id === 2)!.memberId = 2;
      signInMock();
      const mine = renderDetail('/starterpack/2', DEMO_AUTH);
      await screen.findByRole('heading', { level: 1 });
      expect(screen.queryByRole('link', { name: '고치기' })).toBeNull();
      mine.unmount();

      renderDetail('/starterpack/3');
      await screen.findByRole('heading', { level: 1 });
      expect(screen.queryByRole('button', { name: '지우기' })).toBeNull();
    });

    test('지우기는 "이 팩을 지울까요?"를 거쳐 지우고 그 취미 목록으로 간다', async () => {
      signInMock();
      renderDetail('/starterpack/2', DEMO_AUTH);
      // 팩 2에는 데모 계정이 쓴 후기도 있어서 "지우기"가 둘이다. 위쪽(팩 머리)이 팩 지우기다.
      await screen.findByRole('link', { name: '고치기' });
      fireEvent.click(screen.getAllByRole('button', { name: '지우기' })[0]);
      expect(screen.getByText('이 팩을 지울까요?')).toBeInTheDocument();
      const confirmRow = screen.getByText('이 팩을 지울까요?');
      fireEvent.click(within(confirmRow).getByRole('button', { name: '지우기' }));

      await waitFor(() =>
        expect(screen.getByTestId('location')).toHaveTextContent(
          /^\/starterpack\?category=camping\|/
        )
      );
      expect(getDb().packs.find((p) => p.id === 2)?.deleted).toBe(true);
    });

    test('지운 팩과 없는 팩은 404 화면이고 "다시 시도"가 없다', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      getDb().packs.find((p) => p.id === 2)!.deleted = true;
      const gone = renderDetail('/starterpack/2');
      expect(
        await screen.findByRole('heading', { name: '찾는 페이지가 없어요' })
      ).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: '다시 시도' })).toBeNull();
      gone.unmount();

      renderDetail('/starterpack/999');
      expect(
        await screen.findByRole('heading', { name: '찾는 페이지가 없어요' })
      ).toBeInTheDocument();
    });
  });
});

// 팩 1에는 후기와 댓글이 없어서 작성자 이름이 맨 위 한 곳에만 있다.
describe('작성자 링크', () => {
  test('맨 위의 작성자 이름은 그 회원의 페이지로 가는 링크다', async () => {
    renderDetail('/starterpack/1');
    expect(await screen.findByRole('link', { name: '데모 계정' })).toHaveAttribute(
      'href',
      '/members/1'
    );
  });

  test('내 팩에서는 작성자 이름이 마이페이지의 내가 올린 팩으로 간다', async () => {
    signInMock();
    renderDetail('/starterpack/1', DEMO_AUTH);
    expect(await screen.findByRole('link', { name: '데모 계정' })).toHaveAttribute(
      'href',
      '/mypage?tab=mine'
    );
  });

  test('탈퇴한 회원의 팩에는 작성자 링크가 없다', async () => {
    getDb().packs[0].authorNickname = '탈퇴한 회원';
    renderDetail('/starterpack/1');
    expect(await screen.findByText('탈퇴한 회원')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: '탈퇴한 회원' })).toBeNull();
  });
});
