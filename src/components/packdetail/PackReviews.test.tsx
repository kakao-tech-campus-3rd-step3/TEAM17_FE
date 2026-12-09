// @vitest-environment jsdom
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { describe, expect, test, vi } from 'vitest';

import PackReviews from '@/components/packdetail/PackReviews';
import { AuthContext } from '@/contexts/AuthContext';
import { useStarterPackById } from '@/hooks/useStarterPacks';
import { getDb } from '@/mocks/db';
import { server } from '@/mocks/server';
import { DEMO_AUTH, setupMockServer, signInMock } from '@/test/mockServer';
import { renderWithProviders } from '@/test/renderWithProviders';

import type { AuthContextType } from '@/types/auth';

vi.mock('@/utils/image', () => ({ resizeImage: (file: File) => Promise.resolve(file) }));

// 시드: 팩 1은 후기 0개, 팩 2는 데모 계정이 쓴 피드 1 하나.
setupMockServer();

// 실제 화면처럼 팩을 받아서 넘긴다. 후기를 쓰면 팩의 reviewCount도 다시 받아진다.
function Harness({ id }: { id: number }) {
  const { starterPack } = useStarterPackById(id);
  return starterPack ? <PackReviews pack={starterPack} /> : null;
}

const renderReviews = (id: number, auth?: Partial<AuthContextType>) =>
  renderWithProviders(<Harness id={id} />, {
    route: `/starterpack/${id}`,
    path: '/starterpack/:id',
    auth,
  });

const heading = (name: string) => screen.findByRole('heading', { level: 2, name });

function StateProbe() {
  return <output data-testid="state">{JSON.stringify(useLocation().state)}</output>;
}

// 마이페이지의 "후기 남기기"처럼 이동 상태 { writeReview: true }를 들고 팩 1 상세에 온다.
const renderWithWriteState = (auth?: Partial<AuthContextType>) =>
  renderWithProviders(
    <>
      <Harness id={1} />
      <StateProbe />
    </>,
    {
      route: { pathname: '/starterpack/1', state: { writeReview: true } },
      path: '/starterpack/:id',
      auth,
    }
  );

// 새로 고친 직후처럼 세션 확인이 끝나기 전에 팩부터 그려진다. 버튼을 누르면 세션 확인이 끝나 로그인 상태가 된다.
function LateSession() {
  const [auth, setAuth] = useState<AuthContextType>({
    user: null,
    isLogin: false,
    loading: true,
    login() {},
    logout() {},
    clearSession() {},
  });
  return (
    <AuthContext.Provider value={auth}>
      <button onClick={() => setAuth({ ...auth, ...DEMO_AUTH })}>세션 확인 끝</button>
      <Harness id={1} />
      <StateProbe />
    </AuthContext.Provider>
  );
}

describe('PackReviews', () => {
  test('세션 확인이 끝나기 전에 writeReview 표시를 들고 오면, 확인이 끝나 로그인이면 입력칸을 연다', async () => {
    renderWithProviders(<LateSession />, {
      route: { pathname: '/starterpack/1', state: { writeReview: true } },
      path: '/starterpack/:id',
    });
    expect(await heading('후기 0')).toBeInTheDocument();
    expect(screen.queryByRole('textbox', { name: '후기' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: '세션 확인 끝' }));
    expect(await screen.findByRole('textbox', { name: '후기' })).toHaveFocus();
    await waitFor(() => expect(screen.getByTestId('state')).toHaveTextContent('null'));
  });

  test('writeReview 표시를 들고 오면 새 후기 입력칸이 열려 있고 글 칸에 초점이 있으며, 표시는 바로 지워진다', async () => {
    signInMock();
    renderWithWriteState(DEMO_AUTH);
    expect(await screen.findByRole('textbox', { name: '후기' })).toHaveFocus();
    await waitFor(() => expect(screen.getByTestId('state')).toHaveTextContent('null'));
  });

  test('로그아웃 상태면 writeReview 표시가 있어도 입력칸을 열지 않고 로그인으로 보내지도 않는다', async () => {
    renderWithWriteState();
    expect(await heading('후기 0')).toBeInTheDocument();
    expect(screen.queryByRole('textbox', { name: '후기' })).toBeNull();
    expect(screen.queryByTestId('location')).toBeNull();
  });

  test('후기가 없으면 "후기 0", "아직 후기가 없어요", "후기 남기기"', async () => {
    renderReviews(1);
    expect(await heading('후기 0')).toBeInTheDocument();
    expect(await screen.findByText('아직 후기가 없어요')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '후기 남기기' })).toBeInTheDocument();
  });

  test('불러오는 중에는 "아직 후기가 없어요"가 보이지 않는다', async () => {
    let release = () => {};
    const held = new Promise<void>((resolve) => (release = resolve));
    server.use(
      http.get('*/api/feeds', async () => {
        await held;
        return undefined;
      })
    );
    renderReviews(1);
    expect(await heading('후기 0')).toBeInTheDocument();
    expect(screen.queryByText('아직 후기가 없어요')).toBeNull();
    release();
    expect(await screen.findByText('아직 후기가 없어요')).toBeInTheDocument();
  });

  test('후기를 받지 못하면 섹션을 그리지 않는다', async () => {
    server.use(http.get('*/api/feeds', () => HttpResponse.json({}, { status: 500 })));
    renderReviews(1);
    // 받는 중에는 머리가 있다가, 실패 응답이 오면 섹션이 빠진다.
    await screen.findByRole('heading', { level: 2 });
    await waitFor(() => expect(screen.queryByRole('heading', { level: 2 })).toBeNull());
  });

  test('로그아웃에서 "후기 남기기"를 누르면 로그인으로 간다', async () => {
    renderReviews(1);
    fireEvent.click(await screen.findByRole('button', { name: '후기 남기기' }));
    expect(screen.getByTestId('location')).toHaveTextContent('/login|/starterpack/1');
  });

  test('등록하면 입력칸이 닫히고 새 후기가 맨 앞에 오고 "후기 1"이 된다', async () => {
    signInMock();
    renderReviews(1, DEMO_AUTH);
    fireEvent.click(await screen.findByRole('button', { name: '후기 남기기' }));
    expect(screen.queryByRole('button', { name: '후기 남기기' })).toBeNull();
    fireEvent.change(screen.getByRole('textbox', { name: '후기' }), {
      target: { value: '첫 후기' },
    });
    fireEvent.click(screen.getByRole('button', { name: '등록' }));

    expect(await heading('후기 1')).toBeInTheDocument();
    expect(await screen.findByText('첫 후기', { selector: 'p' })).toBeInTheDocument();
    expect(screen.queryByRole('textbox', { name: '후기' })).toBeNull();
  });

  test('등록에 실패하면 입력칸과 쓴 글이 남는다', async () => {
    signInMock();
    server.use(http.post('*/api/feeds', () => HttpResponse.json({}, { status: 500 })));
    renderReviews(1, DEMO_AUTH);
    fireEvent.click(await screen.findByRole('button', { name: '후기 남기기' }));
    fireEvent.change(screen.getByRole('textbox', { name: '후기' }), {
      target: { value: '첫 후기' },
    });
    const submit = screen.getByRole('button', { name: '등록' });
    fireEvent.click(submit);

    await waitFor(() => expect(submit).not.toHaveAttribute('aria-busy'));
    expect(screen.getByRole('textbox', { name: '후기' })).toHaveValue('첫 후기');
    expect(submit).toBeEnabled();
  });

  test('내 후기에만 고치기·지우기가 있고, 지우기는 "이 후기를 지울까요?"를 거쳐 지운다', async () => {
    const db = getDb();
    db.members.push({ ...db.members[0], userId: 2, nickname: '다른 회원' });
    db.feeds.push({ ...db.feeds[0], feedId: 9, memberId: 2, description: '남의 후기' });
    signInMock();
    renderReviews(2, DEMO_AUTH);

    const others = (await screen.findByText('남의 후기')).closest('li')!;
    expect(within(others).queryByRole('button', { name: '고치기' })).toBeNull();

    const mine = screen.getByText('[임시] 피드 1').closest('li')!;
    fireEvent.click(within(mine).getByRole('button', { name: '지우기' }));
    expect(within(mine).getByText('이 후기를 지울까요?')).toBeInTheDocument();
    fireEvent.click(within(mine).getByRole('button', { name: '지우기' }));

    await waitFor(() => expect(screen.queryByText('[임시] 피드 1')).toBeNull());
    expect(await heading('후기 1')).toBeInTheDocument();
  });

  test('고치기를 누르면 그 카드가 채워진 입력칸이 되고, 새 후기 입력칸은 닫힌다', async () => {
    signInMock();
    renderReviews(2, DEMO_AUTH);
    fireEvent.click(await screen.findByRole('button', { name: '후기 남기기' }));
    expect(screen.getAllByRole('textbox', { name: '후기' })).toHaveLength(1);

    fireEvent.click(screen.getByRole('button', { name: '고치기' }));
    const boxes = screen.getAllByRole('textbox', { name: '후기' });
    expect(boxes).toHaveLength(1);
    expect(boxes[0]).toHaveValue('[임시] 피드 1');

    fireEvent.change(boxes[0], { target: { value: '고친 글' } });
    fireEvent.click(screen.getByRole('button', { name: '저장' }));
    // 입력칸(textarea)도 같은 글을 담고 있어서, 카드의 글(<p>)로 찾는다.
    expect(await screen.findByText('고친 글', { selector: 'p' })).toBeInTheDocument();
    expect(screen.queryByRole('textbox', { name: '후기' })).toBeNull();
  });

  test('좋아요를 누르면 눌린 상태와 수가 바뀌고, 로그아웃이면 로그인으로 간다', async () => {
    signInMock();
    const view = renderReviews(2, DEMO_AUTH);
    const like = await screen.findByRole('button', { name: '좋아요 0' });
    fireEvent.click(like);
    await waitFor(() =>
      expect(screen.getByRole('button', { name: '좋아요 1' })).toHaveAttribute(
        'aria-pressed',
        'true'
      )
    );
    view.unmount();

    renderReviews(2);
    fireEvent.click(await screen.findByRole('button', { name: /좋아요/ }));
    expect(screen.getByTestId('location')).toHaveTextContent('/login|/starterpack/2');
  });

  test('새 후기를 보내는 동안 고치기를 열면, 등록이 끝나도 고치던 입력칸은 닫히지 않는다', async () => {
    let release = () => {};
    const held = new Promise<void>((resolve) => (release = resolve));
    server.use(
      http.post('*/api/feeds', async () => {
        await held;
        return undefined;
      })
    );
    signInMock();
    renderReviews(2, DEMO_AUTH);
    fireEvent.click(await screen.findByRole('button', { name: '후기 남기기' }));
    fireEvent.change(screen.getByRole('textbox', { name: '후기' }), {
      target: { value: '새 후기' },
    });
    fireEvent.click(screen.getByRole('button', { name: '등록' }));

    fireEvent.click(screen.getByRole('button', { name: '고치기' }));
    const box = screen.getByRole('textbox', { name: '후기' });
    fireEvent.change(box, { target: { value: '고치는 중' } });
    // 다른 카드의 요청이 아니므로 저장 버튼은 보내는 중이 아니다.
    expect(screen.getByRole('button', { name: '저장' })).not.toHaveAttribute('aria-busy');

    release();
    expect(await screen.findByText('새 후기', { selector: 'p' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: '후기' })).toHaveValue('고치는 중');
  });
});

// 테스트 시드의 팩 2에는 데모 계정(회원 1)이 쓴 후기가 하나 있다.
describe('후기 작성자 링크', () => {
  test('후기 작성자는 그 회원의 페이지로 가는 링크다', async () => {
    renderReviews(2);
    expect(await screen.findByRole('link', { name: '데모 계정' })).toHaveAttribute(
      'href',
      '/members/1'
    );
  });

  test('내 후기의 작성자는 마이페이지의 내가 올린 팩으로 간다', async () => {
    signInMock();
    renderReviews(2, DEMO_AUTH);
    expect(await screen.findByRole('link', { name: '데모 계정' })).toHaveAttribute(
      'href',
      '/mypage?tab=mine'
    );
  });

  test('탈퇴한 회원의 후기에는 작성자 링크가 없다', async () => {
    getDb().members[0].nickname = '탈퇴한 회원';
    renderReviews(2);
    expect(await screen.findByText('탈퇴한 회원')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: '탈퇴한 회원' })).toBeNull();
  });
});
