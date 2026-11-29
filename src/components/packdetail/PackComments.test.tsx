// @vitest-environment jsdom
import { useMutationState } from '@tanstack/react-query';
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, test, vi } from 'vitest';

import { createPackComment } from '@/api/starterPackApi';
import PackComments from '@/components/packdetail/PackComments';
import { server } from '@/mocks/server';
import { DEMO_AUTH, setupMockServer, signInMock } from '@/test/mockServer';
import { renderWithProviders } from '@/test/renderWithProviders';

import type { AuthContextType } from '@/types/auth';

// 테스트마다 목 DB를 seed로 되돌린다(resetDb). seed의 팩에는 댓글이 없다.
setupMockServer();

// 등록·좋아요 요청의 상태. 응답 전에 테스트가 끝나면 그 뒤의 렌더가 act 밖에서 일어나므로 끝까지 기다린다.
function MutationStatus() {
  const statuses = useMutationState({ select: (mutation) => mutation.state.status });
  return <output data-testid="mutation">{statuses.join(',')}</output>;
}

const renderComments = (auth?: Partial<AuthContextType>) =>
  renderWithProviders(
    <>
      <PackComments packId={1} />
      <MutationStatus />
    </>,
    { route: '/starterpack/1', path: '/starterpack/:id', auth }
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
});
