// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { delay, http, HttpResponse } from 'msw';
import { Link, MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { ThemeProvider } from 'styled-components';
import { beforeEach, describe, expect, test, vi } from 'vitest';

import Layout from '@/components/common/Layout';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import { AuthProvider } from '@/contexts/Authprovider';
import { useAuth } from '@/hooks/useAuth';

import { getDb } from '@/mocks/db';
import { server } from '@/mocks/server';
import MyPage from '@/pages/MyPage';
import PackDetailPage from '@/pages/PackDetailPage';
import { DEMO_AUTH, setupMockServer, signInMock } from '@/test/mockServer';
import { theme } from '@/styles/theme';
import LocationProbe from '@/test/LocationProbe';
import { renderWithProviders } from '@/test/renderWithProviders';
import { hobbiesOf } from '@/utils/memberHobbies';

setupMockServer();

// 테스트 시드(seed.test.json): 팩 9개 모두 데모 계정(회원 1)이 올렸고, 저장한 팩은 없다. 시드 후기는 비우고 시험마다 넣는다.
beforeEach(() => {
  getDb().feeds = [];
  signInMock();
});

const addFeed = (
  feedId: number,
  memberId: number,
  packId: number,
  description: string,
  createdAt: string
) =>
  getDb().feeds.push({
    feedId,
    memberId,
    packId,
    description,
    createdAt,
    feedType: 'REVIEW',
    likeCount: 0,
    commentCount: 0,
    bookmarkCount: 0,
    imageUrl: '',
    categoryId: 1,
    hashtags: [],
  });

function SearchProbe() {
  return <output data-testid="search">{useLocation().search}</output>;
}

function LoginProbe() {
  return <output data-testid="login">{String(useAuth().isLogin)}</output>;
}

const renderMyPage = (route = '/mypage') =>
  renderWithProviders(
    <>
      <MyPage />
      <SearchProbe />
    </>,
    { route, path: '/mypage', auth: DEMO_AUTH }
  );

const tab = (name: string) => screen.findByRole('button', { name });
const packHrefs = () =>
  screen
    .getAllByRole('link')
    .map((a) => a.getAttribute('href'))
    .filter((href) => href?.startsWith('/starterpack/'));

describe('MyPage', () => {
  test('처음 열면 저장한 팩 탭이고, 저장한 팩만 카드와 "후기 남기기"로 보인다', async () => {
    getDb().bookmarks.packIds = [1, 5];
    renderMyPage();
    expect(await tab('저장한 팩 2')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('[임시] 캠핑 A')).toBeInTheDocument();
    expect(screen.getByText('[임시] 러닝 A')).toBeInTheDocument();
    expect(screen.queryByText('[임시] 캠핑 B')).toBeNull();
    expect(
      screen.getAllByRole('link', { name: /후기 남기기$/ }).map((a) => a.getAttribute('href'))
    ).toEqual(['/starterpack/1', '/starterpack/5']);
  });

  // 카드의 저장 버튼으로 풀면 저장한 팩만 거른 목록에서 바로 빠진다(카드에서 저장 설계 7장의 2).
  test('저장한 팩 탭에서 저장을 풀면 그 카드가 빠지고 탭의 수가 준다', async () => {
    getDb().bookmarks.packIds = [1, 5];
    renderMyPage();
    await tab('저장한 팩 2');

    fireEvent.click(screen.getByRole('button', { name: '[임시] 캠핑 A 저장' }));

    expect(await tab('저장한 팩 1')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.queryByText('[임시] 캠핑 A')).toBeNull();
    expect(screen.getByText('[임시] 러닝 A')).toBeInTheDocument();
  });

  // 화면 읽기의 링크 목록에서도 어느 팩의 "후기 남기기"인지 구분된다.
  test('"후기 남기기" 링크 이름에는 팩 이름이 앞에 붙는다', async () => {
    getDb().bookmarks.packIds = [1];
    renderMyPage();
    expect(await screen.findByRole('link', { name: '[임시] 캠핑 A 후기 남기기' })).toHaveAttribute(
      'href',
      '/starterpack/1'
    );
  });

  test('프로필은 닉네임 제목이다', async () => {
    renderMyPage();
    expect(await screen.findByRole('heading', { level: 1, name: '데모 계정' })).toBeInTheDocument();
  });

  test('?tab=mine이면 내가 올린 팩만 새로 올린 것부터 보이고 "후기 남기기"는 없다', async () => {
    getDb().packs.find((p) => p.id === 2)!.memberId = 2;
    renderMyPage('/mypage?tab=mine');
    expect(await tab('내가 올린 팩 8')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.queryByText('[임시] 캠핑 B')).toBeNull();
    expect(packHrefs()[0]).toBe('/starterpack/9');
    expect(screen.queryAllByRole('link', { name: /후기 남기기$/ })).toHaveLength(0);
  });

  test('모르는 tab 값이면 저장한 팩 탭이다', async () => {
    renderMyPage('/mypage?tab=zzz');
    expect(await tab('저장한 팩 0')).toHaveAttribute('aria-pressed', 'true');
  });

  test('탭을 누르면 주소의 tab이 바뀐다', async () => {
    renderMyPage();
    fireEvent.click(await tab('내가 쓴 후기 0'));
    expect(screen.getByTestId('search')).toHaveTextContent('?tab=reviews');
    expect(await tab('내가 쓴 후기 0')).toHaveAttribute('aria-pressed', 'true');
  });

  test('내가 쓴 후기만 최신순으로 보이고, 지운 팩의 후기는 "삭제된 팩이에요"', async () => {
    const db = getDb();
    db.members.push({ ...db.members[0], userId: 2, nickname: '다른 회원' });
    addFeed(1, 1, 1, '첫 후기', '2026-11-01T00:00:00');
    addFeed(2, 1, 3, '지운 팩 후기', '2026-11-02T00:00:00');
    addFeed(3, 2, 1, '남의 후기', '2026-11-03T00:00:00');
    db.packs.find((p) => p.id === 3)!.deleted = true;
    renderMyPage('/mypage?tab=reviews');
    expect(await tab('내가 쓴 후기 2')).toHaveAttribute('aria-pressed', 'true');
    const texts = (await screen.findAllByText(/후기$/)).map((el) => el.textContent);
    expect(texts.filter((t) => t === '첫 후기' || t === '지운 팩 후기')).toEqual([
      '지운 팩 후기',
      '첫 후기',
    ]);
    expect(screen.queryByText('남의 후기')).toBeNull();
    expect(screen.getByText('삭제된 팩이에요')).toBeInTheDocument();
  });

  // 후기 카드는 팩 이름과 링크를 팩 목록에서 찾으므로, 후기 탭은 팩 목록까지 받아야 그린다.
  test('후기 탭은 팩 목록을 받지 못하면 후기 대신 "다시 시도"를 보인다', async () => {
    addFeed(1, 1, 1, '첫 후기', '2026-11-01T00:00:00');
    server.use(http.get('*/api/starterPack/packs', () => HttpResponse.json({}, { status: 500 })));
    renderMyPage('/mypage?tab=reviews');
    expect(await screen.findByRole('button', { name: '다시 시도' })).toBeInTheDocument();
    expect(screen.queryByText('첫 후기')).toBeNull();
  });

  test('저장한 팩이 없으면 "아직 저장한 팩이 없어요"와 홈으로 가는 "팩 둘러보기"', async () => {
    renderMyPage();
    expect(await screen.findByText('아직 저장한 팩이 없어요')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '팩 둘러보기' })).toHaveAttribute('href', '/');
  });

  test('올린 팩이 없으면 "아직 올린 팩이 없어요"와 "팩 올리기"', async () => {
    getDb().packs.forEach((p) => (p.memberId = 2));
    renderMyPage('/mypage?tab=mine');
    expect(await screen.findByText('아직 올린 팩이 없어요')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '팩 올리기' })).toHaveAttribute(
      'href',
      '/starterpack/new'
    );
  });

  test('쓴 후기가 없으면 "아직 쓴 후기가 없어요"와, 저장한 팩 탭으로 바꾸는 "저장한 팩 보기"', async () => {
    renderMyPage('/mypage?tab=reviews');
    expect(await screen.findByText('아직 쓴 후기가 없어요')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '저장한 팩 보기' }));
    await waitFor(() => expect(screen.getByTestId('search')).toHaveTextContent('?tab=saved'));
    expect(await tab('저장한 팩 0')).toHaveAttribute('aria-pressed', 'true');
  });

  test('"후기 남기기"를 누르면 팩 상세에서 새 후기 입력칸이 열려 있다', async () => {
    getDb().bookmarks.packIds = [1];
    renderWithProviders(
      <Routes>
        <Route path="/mypage" element={<MyPage />} />
        <Route path="/starterpack/:id" element={<PackDetailPage />} />
      </Routes>,
      { route: '/mypage', auth: DEMO_AUTH }
    );
    fireEvent.click(await screen.findByRole('link', { name: /후기 남기기$/ }));
    expect(await screen.findByRole('textbox', { name: '후기' })).toHaveFocus();
  });

  // 상세를 받아 둔 채로 오면 상세가 주소가 바뀌는 그 그림에서 입력칸까지 그린다.
  // 글 칸 초점(그 자리로 스크롤)이 Layout의 "맨 위로"보다 먼저 오면 입력칸이 화면 밖에 남는다.
  test('팩 상세를 받아 둔 채로 "후기 남기기"를 눌러도 맨 위로 옮긴 뒤에 글 칸에 초점이 간다', async () => {
    getDb().bookmarks.packIds = [1];
    const order: string[] = [];
    const root = document.documentElement;
    Object.defineProperty(root, 'scrollTop', {
      configurable: true,
      get: () => 0,
      set: () => order.push('scroll'),
    });
    const onFocus = (event: FocusEvent) => {
      if (event.target instanceof HTMLTextAreaElement) order.push('focus');
    };
    document.addEventListener('focusin', onFocus);
    try {
      renderWithProviders(
        <Routes>
          <Route element={<Layout />}>
            <Route path="/mypage" element={<MyPage />} />
            <Route path="/starterpack/:id" element={<PackDetailPage />} />
          </Route>
        </Routes>,
        { route: '/starterpack/1', auth: DEMO_AUTH }
      );
      await screen.findByRole('heading', { level: 1, name: '[임시] 캠핑 A' });
      fireEvent.click(screen.getByRole('button', { name: '프로필 열기' }));
      fireEvent.click(await screen.findByRole('link', { name: /후기 남기기$/ }));
      await waitFor(() => expect(screen.getByRole('textbox', { name: '후기' })).toHaveFocus());
      expect(order.slice(-2)).toEqual(['scroll', 'focus']);
    } finally {
      document.removeEventListener('focusin', onFocus);
      delete (root as { scrollTop?: number }).scrollTop;
    }
  });

  test('소개와 취미를 프로필 줄에 보인다', async () => {
    renderWithProviders(<MyPage />, {
      route: '/mypage',
      path: '/mypage',
      auth: { ...DEMO_AUTH, user: { ...DEMO_AUTH.user!, bio: '주말마다 달립니다' } },
    });
    expect(screen.getByText('주말마다 달립니다')).toBeInTheDocument();
    const hobbies = await screen.findByRole('list', { name: '취미' });
    expect(
      within(hobbies)
        .getAllByRole('listitem')
        .map((li) => li.textContent)
    ).toEqual(hobbiesOf(getDb().packs, []).map((hobby) => hobby.name));
  });

  test('소개가 없으면 소개 줄이 없고, 글이 없는 회원은 취미 줄이 없다', async () => {
    renderWithProviders(<MyPage />, {
      route: '/mypage',
      path: '/mypage',
      auth: { ...DEMO_AUTH, user: { ...DEMO_AUTH.user!, userId: 99 } },
    });
    await tab('내가 올린 팩 0');
    await tab('내가 쓴 후기 0');
    expect(screen.getByRole('heading', { level: 1 }).nextElementSibling).toBeNull();
    expect(screen.queryByRole('list', { name: '취미' })).toBeNull();
  });

  test('프로필 고치기 링크가 고치기 화면으로 간다', () => {
    renderMyPage();
    expect(screen.getByRole('link', { name: '프로필 고치기' })).toHaveAttribute(
      'href',
      '/mypage/edit'
    );
  });

  // 취미는 올린 팩과 쓴 후기에서 세므로, 하나라도 받지 못하면 그리지 않는다.
  test('후기를 받지 못하면 취미 줄을 그리지 않는다', async () => {
    let asked = false;
    server.use(
      http.get('*/api/feeds', () => {
        asked = true;
        return HttpResponse.json({}, { status: 500 });
      })
    );
    renderMyPage();
    await waitFor(() => expect(asked).toBe(true));
    await tab('내가 올린 팩 9');
    expect(screen.queryByRole('list', { name: '취미' })).toBeNull();
  });
});

describe('회원 탈퇴', () => {
  const CONFIRM =
    "탈퇴할까요? 이메일과 프로필 사진은 지워지고, 올린 팩·후기·댓글은 '탈퇴한 회원' 이름으로 남아요.";
  const MINSU = {
    userId: 2,
    email: 'minsu@example.com',
    nickname: '민수',
    profileImageUrl: '',
    provider: 'EMAIL' as const,
    bio: '',
  };

  // 이메일로 가입한 회원(민수)으로 목 서버와 화면 모두 로그인한 상태로 마이페이지를 그린다.
  const renderAsMinsu = () => {
    const db = getDb();
    db.members.push({ ...MINSU });
    db.session = { memberId: MINSU.userId };
    const clearSession = vi.fn();
    renderWithProviders(<MyPage />, {
      route: '/mypage',
      path: '/mypage',
      auth: { ...DEMO_AUTH, user: MINSU, clearSession },
    });
    return clearSession;
  };

  test('데모 계정에는 회원 탈퇴가 없다', async () => {
    renderMyPage();

    await tab('저장한 팩 0');
    expect(screen.queryByRole('button', { name: '회원 탈퇴' })).not.toBeInTheDocument();
  });

  test('회원 탈퇴를 누르면 무엇이 지워지고 남는지 보이고, 취소하면 닫힌다', async () => {
    renderAsMinsu();

    fireEvent.click(await screen.findByRole('button', { name: '회원 탈퇴' }));
    expect(screen.getByText(CONFIRM)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '회원 탈퇴' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: '취소' }));
    expect(screen.queryByText(CONFIRM)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: '회원 탈퇴' })).toBeInTheDocument();
    expect(getDb().session).toEqual({ memberId: MINSU.userId });
  });

  test('탈퇴하면 DELETE /api/auth/me를 부르고 홈으로 가며 로그아웃 상태가 된다', async () => {
    const clearSession = renderAsMinsu();

    fireEvent.click(await screen.findByRole('button', { name: '회원 탈퇴' }));
    fireEvent.click(screen.getByRole('button', { name: '탈퇴' }));

    expect(await screen.findByTestId('location')).toHaveTextContent(/^\/\|/);
    expect(clearSession).toHaveBeenCalledTimes(1);
    expect(getDb().session).toBeNull();
    expect(getDb().members.find((member) => member.userId === MINSU.userId)?.withdrawn).toBe(true);
  });

  test('탈퇴가 실패하면 로그인 상태가 그대로이고 실패를 알린다', async () => {
    server.use(
      http.delete('*/api/auth/me', () =>
        HttpResponse.json({ message: '권한이 없습니다.' }, { status: 403 })
      )
    );
    const clearSession = renderAsMinsu();

    fireEvent.click(await screen.findByRole('button', { name: '회원 탈퇴' }));
    fireEvent.click(screen.getByRole('button', { name: '탈퇴' }));

    expect(await screen.findByText('탈퇴하지 못했어요. 다시 시도해 주세요')).toBeInTheDocument();
    expect(screen.getByText(CONFIRM)).toBeInTheDocument();
    expect(clearSession).not.toHaveBeenCalled();
    expect(screen.queryByTestId('location')).not.toBeInTheDocument();
    expect(getDb().session).toEqual({ memberId: MINSU.userId });
  });

  // 보낸 탈퇴는 되돌릴 수 없다. 취소가 눌리면 계정은 지워졌는데 화면은 로그인 상태로 남는다.
  test('탈퇴를 보내는 동안에는 취소를 누를 수 없다', async () => {
    server.use(
      http.delete('*/api/auth/me', async () => {
        await delay(100);
        return new HttpResponse(null, { status: 204 });
      })
    );
    const clearSession = renderAsMinsu();

    fireEvent.click(await screen.findByRole('button', { name: '회원 탈퇴' }));
    fireEvent.click(screen.getByRole('button', { name: '탈퇴' }));

    await waitFor(() => expect(screen.getByRole('button', { name: '취소' })).toBeDisabled());
    expect(await screen.findByTestId('location')).toHaveTextContent(/^[/][|]/);
    expect(clearSession).toHaveBeenCalledTimes(1);
  });

  // 실제 앱처럼 AuthProvider와 ProtectedRoute를 끼운다. 세션이 비는 순간 ProtectedRoute가
  // 로그인 화면으로 보내 버리면 홈에 닿지 못한다.
  const renderRealApp = () => {
    const db = getDb();
    db.members.push({ ...MINSU });
    db.session = { memberId: MINSU.userId };
    render(
      <ThemeProvider theme={theme}>
        <QueryClientProvider client={new QueryClient()}>
          <MemoryRouter
            initialEntries={['/mypage']}
            future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
          >
            <AuthProvider>
              <Link to="/elsewhere">다른 곳</Link>
              <LoginProbe />
              <Routes>
                <Route
                  path="/mypage"
                  element={
                    <ProtectedRoute>
                      <MyPage />
                    </ProtectedRoute>
                  }
                />
                <Route path="*" element={<LocationProbe />} />
              </Routes>
            </AuthProvider>
          </MemoryRouter>
        </QueryClientProvider>
      </ThemeProvider>
    );
  };

  test('보호된 마이페이지에서 탈퇴해도 로그인 화면이 아니라 홈에 닿는다', async () => {
    renderRealApp();

    fireEvent.click(await screen.findByRole('button', { name: '회원 탈퇴' }));
    fireEvent.click(screen.getByRole('button', { name: '탈퇴' }));

    expect(await screen.findByTestId('location')).toHaveTextContent(/^[/][|]$/);
    expect(screen.getByTestId('login')).toHaveTextContent('false');
  });

  // 계정은 이미 지워졌다. 화면을 떠났다고 로그인 상태가 남으면 새로고침 전까지 없는 회원으로 보인다.
  test('탈퇴를 보내는 동안 다른 화면으로 가도, 끝나면 로그아웃 상태로 홈에 닿는다', async () => {
    server.use(
      http.delete('*/api/auth/me', async () => {
        await delay(100);
        return new HttpResponse(null, { status: 204 });
      })
    );
    renderRealApp();

    fireEvent.click(await screen.findByRole('button', { name: '회원 탈퇴' }));
    fireEvent.click(screen.getByRole('button', { name: '탈퇴' }));
    fireEvent.click(screen.getByRole('link', { name: '다른 곳' }));
    expect(await screen.findByTestId('location')).toHaveTextContent(/^[/]elsewhere[|]/);
    expect(screen.getByTestId('login')).toHaveTextContent('true');

    await waitFor(() => expect(screen.getByTestId('login')).toHaveTextContent('false'));
    expect(screen.getByTestId('location')).toHaveTextContent(/^[/][|]$/);
  });
});
