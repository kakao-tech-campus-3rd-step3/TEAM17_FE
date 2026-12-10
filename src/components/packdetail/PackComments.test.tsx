// @vitest-environment jsdom
import { onlineManager, useMutationState } from '@tanstack/react-query';
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, onTestFinished, test, vi } from 'vitest';

import { createPackComment } from '@/api/starterPackApi';
import PackComments from '@/components/packdetail/PackComments';
import { usePackComments } from '@/hooks/useStarterPacks';
import { getDb } from '@/mocks/db';
import { pageOf } from '@/mocks/handlers/utils';
import { server } from '@/mocks/server';
import { DEMO_AUTH, setupMockServer, signInMock } from '@/test/mockServer';
import { renderWithProviders } from '@/test/renderWithProviders';

import type { ReactNode } from 'react';
import type { AuthContextType } from '@/types/auth';

// 테스트마다 목 DB를 seed로 되돌린다(resetDb). seed의 팩에는 댓글이 없다.
setupMockServer();

// 등록·좋아요 요청의 상태. 응답 전에 테스트가 끝나면 그 뒤의 렌더가 act 밖에서 일어나므로 끝까지 기다린다.
function MutationStatus() {
  const statuses = useMutationState({ select: (mutation) => mutation.state.status });
  return <output data-testid="mutation">{statuses.join(',')}</output>;
}

// 같은 댓글 쿼리를 보는 관찰자. 불러오기에 실패한 상태가 화면까지 왔는지 알려 준다.
function CommentsErrorProbe() {
  const { error } = usePackComments(1);
  return error ? <output data-testid="comments-error" /> : null;
}

const renderComments = (auth?: Partial<AuthContextType>, extra?: ReactNode) =>
  renderWithProviders(
    <>
      <PackComments packId={1} />
      <MutationStatus />
      {extra}
    </>,
    { route: '/starterpack/1', path: '/starterpack/:id', auth }
  );

const failCommentsRequest = () =>
  server.use(
    http.get('*/api/starterPack/:packId/comments', () => HttpResponse.json({}, { status: 500 }))
  );

describe('PackComments', () => {
  test('로그인 상태에서 댓글을 등록한다', async () => {
    signInMock();
    renderComments(DEMO_AUTH);

    expect(await screen.findByRole('heading', { level: 2, name: '댓글 0' })).toBeInTheDocument();
    const input = screen.getByRole('textbox', { name: '댓글' });
    fireEvent.change(input, { target: { value: '첫 댓글' } });
    fireEvent.click(screen.getByRole('button', { name: '등록' }));

    expect(await screen.findByText('첫 댓글')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: '댓글 1' })).toBeInTheDocument();
    expect(input).toHaveValue('');
  });

  test('답글을 등록한다', async () => {
    signInMock();
    await createPackComment(1, '첫 댓글');
    renderComments(DEMO_AUTH);

    const row = (await screen.findByText('첫 댓글')).closest('li')!;
    fireEvent.click(within(row).getByRole('button', { name: '답글' }));
    fireEvent.change(within(row).getByRole('textbox', { name: '답글' }), {
      target: { value: '답글이에요' },
    });
    fireEvent.click(within(row).getByRole('button', { name: '등록' }));

    // 답글은 그 댓글 줄 안에 그려지고, 목은 답글도 댓글 수에 센다. 등록하면 답글 입력칸이 닫힌다.
    expect(await within(row).findByText('답글이에요')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: '댓글 2' })).toBeInTheDocument();
    expect(within(row).queryByRole('textbox', { name: '답글' })).toBeNull();
  });

  test('좋아요를 누르면 눌린 상태가 된다', async () => {
    signInMock();
    await createPackComment(1, '첫 댓글');
    renderComments(DEMO_AUTH);

    fireEvent.click(await screen.findByRole('button', { name: '좋아요 0' }));
    const like = await screen.findByRole('button', { name: '좋아요 1' });
    expect(like).toHaveAttribute('aria-pressed', 'true');

    // 서버가 답한 뒤에도 그대로다.
    await waitFor(() => expect(screen.getByTestId('mutation')).toHaveTextContent('success'));
    expect(like).toHaveAttribute('aria-pressed', 'true');
  });

  test('로그아웃 상태에서 등록하면 로그인으로 간다', async () => {
    renderComments();

    fireEvent.change(await screen.findByRole('textbox', { name: '댓글' }), {
      target: { value: '안녕' },
    });
    fireEvent.click(screen.getByRole('button', { name: '등록' }));
    expect(screen.getByTestId('location')).toHaveTextContent('/login|/starterpack/1');
  });

  test('빈 입력이면 등록이 꺼져 있다', async () => {
    renderComments();

    const submit = await screen.findByRole('button', { name: '등록' });
    expect(submit).toBeDisabled();
    // 공백만 있어도 빈 입력이다.
    fireEvent.change(screen.getByRole('textbox', { name: '댓글' }), { target: { value: '   ' } });
    expect(submit).toBeDisabled();
  });

  test('등록을 보내는 동안 버튼은 바쁘다고 알리고, 끝나면 돌아온다', async () => {
    // 등록 요청을 붙잡아 두었다가 확인한 뒤 원래 처리로 넘긴다.
    let release = () => {};
    const held = new Promise<void>((resolve) => {
      release = resolve;
    });
    server.use(
      http.post('*/api/starterPack/:packId/comments', async () => {
        await held;
        return undefined;
      })
    );
    signInMock();
    renderComments(DEMO_AUTH);

    const submit = await screen.findByRole('button', { name: '등록' });
    expect(submit).not.toHaveAttribute('aria-busy');
    fireEvent.change(screen.getByRole('textbox', { name: '댓글' }), {
      target: { value: '첫 댓글' },
    });
    fireEvent.click(submit);

    await waitFor(() => expect(submit).toHaveAttribute('aria-busy', 'true'));
    expect(submit).toBeDisabled();

    release();
    expect(await screen.findByText('첫 댓글')).toBeInTheDocument();
    await waitFor(() => expect(submit).not.toHaveAttribute('aria-busy'));
  });

  test('등록에 실패하면 쓴 글을 지우지 않는다', async () => {
    // createPackComment는 실패를 console.error로 남긴다. 기록 전체를 비교해서 다른 오류가 가려지지 않게 한다.
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    server.use(
      http.post('*/api/starterPack/:packId/comments', () => HttpResponse.json({}, { status: 500 }))
    );
    signInMock();
    renderComments(DEMO_AUTH);

    const input = await screen.findByRole('textbox', { name: '댓글' });
    fireEvent.change(input, { target: { value: '첫 댓글' } });
    fireEvent.click(screen.getByRole('button', { name: '등록' }));

    await waitFor(() => expect(screen.getByTestId('mutation')).toHaveTextContent('error'));
    expect(input).toHaveValue('첫 댓글');
    expect(screen.getByRole('heading', { level: 2, name: '댓글 0' })).toBeInTheDocument();
    expect(consoleError.mock.calls.map(([message]) => message)).toEqual([
      'Failed to create comment for pack 1:',
    ]);
  });

  test('처음 불러오는 중이거나 처음 불러오기에 실패하면 그리지 않는다', async () => {
    // fetchPackComments는 실패를 console.error로 남긴다.
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    failCommentsRequest();
    renderComments(undefined, <CommentsErrorProbe />);

    expect(screen.queryByRole('heading')).toBeNull();
    expect(await screen.findByTestId('comments-error')).toBeInTheDocument();
    expect(screen.queryByRole('heading')).toBeNull();
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(consoleError.mock.calls.map(([message]) => message)).toEqual([
      'Failed to fetch comments for pack 1:',
    ]);
  });

  test('처음 불러오기가 오프라인으로 멈춰 있으면 그리지 않고, 받은 뒤에 그린다', async () => {
    signInMock();
    await createPackComment(1, '첫 댓글');
    onlineManager.setOnline(false);
    onTestFinished(() => onlineManager.setOnline(true));
    renderComments();

    // 요청이 멈춰 있는 동안에는 받은 것이 없으므로 "댓글 0"을 그리지 않는다.
    await act(async () => {});
    expect(screen.queryByRole('heading')).toBeNull();

    act(() => onlineManager.setOnline(true));
    expect(await screen.findByRole('heading', { level: 2, name: '댓글 1' })).toBeInTheDocument();
    expect(screen.getByText('첫 댓글')).toBeInTheDocument();
  });

  test('다시 불러오기에 실패해도 댓글 영역과 쓰던 글을 그대로 둔다', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    renderComments(undefined, <CommentsErrorProbe />);
    const input = await screen.findByRole('textbox', { name: '댓글' });
    fireEvent.change(input, { target: { value: '쓰는 중' } });

    failCommentsRequest();
    // 댓글 목록을 재연결로 다시 받게 한다.
    act(() => onlineManager.setOnline(false));
    act(() => onlineManager.setOnline(true));
    expect(await screen.findByTestId('comments-error')).toBeInTheDocument();

    // 댓글이 0개여도 받아 둔 목록이 있으므로 영역이 남고, 입력칸은 다시 만들어지지 않아 쓰던 글이 그대로다.
    expect(screen.getByRole('region', { name: '댓글 0' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: '댓글' })).toBe(input);
    expect(input).toHaveValue('쓰는 중');
    expect(consoleError.mock.calls.map(([message]) => message)).toEqual([
      'Failed to fetch comments for pack 1:',
    ]);
  });
});

// 실제 서버는 답글이 남아 있는 지운 댓글을 isDeleted: true, 내용 빈 글자로 준다.
const stored = (id: number, parentId: number | null, content: string, isDeleted: boolean) => ({
  id,
  packId: 1,
  parentId,
  content,
  isDeleted,
  createdAt: '2026-12-01T09:00:00',
  updatedAt: '2026-12-01T09:00:00',
  author: { id: 2, name: '민수', profileImageUrl: '' },
  isMine: false,
  likeCount: 0,
  isLiked: false,
});

test('지운 댓글은 "삭제된 댓글이에요"로만 보이고, 그 답글은 그대로 보인다', async () => {
  getDb().packComments.push(stored(1, null, '', true), stored(2, 1, '남은 답글', false));
  renderComments();

  const gone = (await screen.findByText('삭제된 댓글이에요')).closest('li')!;
  const [goneLine, replies] = [
    gone.firstElementChild as HTMLElement,
    within(gone).getByRole('list'),
  ];
  expect(within(goneLine).queryByText('민수')).not.toBeInTheDocument();
  expect(within(goneLine).queryByRole('button')).not.toBeInTheDocument();
  expect(within(replies).getByText('남은 답글')).toBeInTheDocument();
  expect(within(replies).getByText('민수')).toBeInTheDocument();
  expect(within(replies).getByRole('button', { name: '좋아요 0' })).toBeInTheDocument();
});

// 답글 칸을 열어 둔 사이에 그 댓글이 지워진 경우다. 지운 댓글에는 답글을 달 수 없다.
test('답글 칸을 열어 둔 댓글이 지워지면 답글 칸도 닫힌다', async () => {
  getDb().packComments.push(
    stored(1, null, '곧 지워질 댓글', false),
    stored(2, 1, '남은 답글', false)
  );
  renderComments(DEMO_AUTH);

  const row = (await screen.findByText('곧 지워질 댓글')).closest('li')!;
  fireEvent.click(within(row).getAllByRole('button', { name: '답글' })[0]);
  expect(within(row).getByRole('textbox', { name: '답글' })).toBeInTheDocument();

  Object.assign(getDb().packComments[0], { isDeleted: true, content: '' });
  // 댓글 목록을 재연결로 다시 받게 한다.
  act(() => onlineManager.setOnline(false));
  act(() => onlineManager.setOnline(true));

  expect(await within(row).findByText('삭제된 댓글이에요')).toBeInTheDocument();
  expect(within(row).queryByRole('textbox', { name: '답글' })).toBeNull();
});

test('댓글을 한 번에 100개 청한다', async () => {
  let size: string | null = null;
  server.use(
    http.get('*/api/starterPack/:packId/comments', ({ request }) => {
      size = new URL(request.url).searchParams.get('size');
      return HttpResponse.json(pageOf([]));
    })
  );
  renderComments();

  await screen.findByRole('heading', { level: 2, name: '댓글 0' });
  expect(size).toBe('100');
});

describe('댓글 작성자 링크', () => {
  test('댓글 작성자 이름은 링크이고, 사진 링크는 화면 읽기와 탭 순서에서 빠진다', async () => {
    signInMock();
    await createPackComment(1, '첫 댓글');
    getDb().session = null;
    renderComments();

    await screen.findByText('첫 댓글');
    const named = screen.getAllByRole('link', { name: '데모 계정' });
    expect(named).toHaveLength(1);
    expect(named[0]).toHaveAttribute('href', '/members/1');
    const photo = screen
      .getAllByRole('link', { hidden: true })
      .filter((link) => link !== named[0] && link.getAttribute('href') === '/members/1');
    expect(photo).toHaveLength(1);
    expect(photo[0]).toHaveAttribute('aria-hidden', 'true');
    expect(photo[0]).toHaveAttribute('tabindex', '-1');
  });

  test('답글 작성자도 링크다', async () => {
    signInMock();
    const root = await createPackComment(1, '첫 댓글');
    await createPackComment(1, '답글이에요', root.id);
    getDb().session = null;
    renderComments();

    await screen.findByText('답글이에요');
    expect(screen.getAllByRole('link', { name: '데모 계정' })).toHaveLength(2);
  });

  test('탈퇴한 회원의 댓글에는 작성자 링크가 없다', async () => {
    signInMock();
    await createPackComment(1, '첫 댓글');
    getDb().packComments[0].author.name = '탈퇴한 회원';
    renderComments();

    expect(await screen.findByText('탈퇴한 회원')).toBeInTheDocument();
    expect(screen.queryAllByRole('link', { hidden: true })).toHaveLength(0);
  });
});
