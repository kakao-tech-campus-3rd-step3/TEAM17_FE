// @vitest-environment jsdom
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { describe, expect, test, vi } from 'vitest';

import { server } from '@/mocks/server';
import PackWritePage from '@/pages/PackWritePage';
import { DEMO_AUTH, setupMockServer, signInMock } from '@/test/mockServer';
import { renderWithProviders } from '@/test/renderWithProviders';
import { loadPackDraft, savePackDraft } from '@/utils/packDraft';

import type { AuthContextType } from '@/types/auth';

vi.mock('@/utils/image', () => ({ resizeImage: (file: File) => Promise.resolve(file) }));

setupMockServer();

// 로그인 화면 자리: 돌아갈 곳(state.from)의 경로와 쿼리를 보인다.
function LoginProbe() {
  const from = useLocation().state?.from;
  return <output data-testid="from">{`${from?.pathname}${from?.search}`}</output>;
}

function Landed() {
  const { pathname } = useLocation();
  return <output data-testid="landed">{pathname}</output>;
}

const renderWrite = (route = '/starterpack/new', auth: Partial<AuthContextType> = DEMO_AUTH) =>
  renderWithProviders(
    <Routes>
      <Route path="/" element={<Landed />} />
      <Route path="/starterpack/new" element={<PackWritePage />} />
      <Route path="/starterpack/:id" element={<Landed />} />
      <Route path="/login" element={<LoginProbe />} />
      <Route path="/hop" element={<Navigate to="/starterpack/new" replace />} />
    </Routes>,
    { route, auth }
  );

const fillMinimum = () => {
  fireEvent.click(screen.getByRole('button', { name: '러닝' }));
  fireEvent.change(screen.getByRole('textbox', { name: '팩 이름' }), {
    target: { value: '러닝 첫 구성' },
  });
  fireEvent.change(screen.getByRole('textbox', { name: '구성품 1 이름' }), {
    target: { value: '러닝화' },
  });
  fireEvent.change(screen.getByRole('textbox', { name: '구성품 1 가격' }), {
    target: { value: '89000' },
  });
};

describe('PackWritePage', () => {
  test('로그아웃이면 로그인으로 가고, 돌아올 곳에 쿼리가 남는다', async () => {
    renderWrite('/starterpack/new?category=running', {
      isLogin: false,
      loading: false,
      user: null,
    });
    expect(await screen.findByTestId('from')).toHaveTextContent(
      '/starterpack/new?category=running'
    );
  });

  test('로그인 확인이 끝난 뒤에 회원을 알게 돼도 보관본과 취미로 채운다', async () => {
    savePackDraft(1, {
      categoryId: null,
      name: '쓰던 팩',
      description: '',
      hashtags: [],
      items: [],
    });
    const view = renderWrite('/starterpack/new?category=running', {
      isLogin: false,
      loading: true,
      user: null,
    });
    expect(screen.queryByRole('textbox', { name: '팩 이름' })).toBeNull();
    view.unmount();
    renderWrite('/starterpack/new?category=running');
    expect(await screen.findByRole('textbox', { name: '팩 이름' })).toHaveValue('쓰던 팩');
    expect(screen.getByRole('button', { name: '러닝' })).toHaveAttribute('aria-pressed', 'true');
  });

  test('?category=running이면 러닝이 골라져 있다', async () => {
    renderWrite('/starterpack/new?category=running');
    expect(await screen.findByRole('button', { name: '러닝' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
  });

  test('보관본이 있으면 보관본으로 채우고, 보관본의 취미가 주소보다 먼저다', async () => {
    savePackDraft(1, {
      categoryId: 2,
      name: '쓰던 팩',
      description: '',
      hashtags: [],
      items: [{ name: '', price: '', linkUrl: '' }],
    });
    renderWrite('/starterpack/new?category=running');
    expect(await screen.findByRole('textbox', { name: '팩 이름' })).toHaveValue('쓰던 팩');
    expect(screen.getByRole('button', { name: '캠핑' })).toHaveAttribute('aria-pressed', 'true');
  });

  test('쓰는 대로 보관되고, 올리면 새 팩 상세로 가며 보관본이 지워진다', async () => {
    signInMock();
    renderWrite();
    await screen.findByRole('textbox', { name: '팩 이름' });
    fillMinimum();
    await waitFor(() => expect(loadPackDraft(1)?.name).toBe('러닝 첫 구성'));

    fireEvent.click(screen.getByRole('button', { name: '올리기' }));
    expect(await screen.findByTestId('landed')).toHaveTextContent('/starterpack/10');
    expect(loadPackDraft(1)).toBeNull();
  });

  test('올리는 중에 화면을 떠나도, 올라가면 보관본이 지워진다', async () => {
    signInMock();
    let release = () => {};
    const gate = new Promise<void>((resolve) => (release = resolve));
    // 응답을 붙잡아 두었다가 기본 목 핸들러로 넘긴다(undefined를 돌려주면 다음 핸들러로 간다).
    server.use(
      http.post('*/api/starterPack/packs', async () => {
        await gate;
      })
    );
    const view = renderWrite();
    await screen.findByRole('textbox', { name: '팩 이름' });
    fillMinimum();
    await waitFor(() => expect(loadPackDraft(1)?.name).toBe('러닝 첫 구성'));
    const submit = screen.getByRole('button', { name: '올리기' });
    fireEvent.click(submit);
    await waitFor(() => expect(submit).toHaveAttribute('aria-busy', 'true'));

    view.unmount();
    release();
    await waitFor(() => expect(loadPackDraft(1)).toBeNull());
  });

  test('올리는 중에 떠났다가 다시 와서 고치면, 먼저 보낸 팩이 올라가도 고친 보관본은 남는다', async () => {
    signInMock();
    let release = () => {};
    const gate = new Promise<void>((resolve) => (release = resolve));
    let sent = false;
    server.use(
      http.post('*/api/starterPack/packs', async () => {
        await gate;
        sent = true;
      })
    );
    const view = renderWrite();
    await screen.findByRole('textbox', { name: '팩 이름' });
    fillMinimum();
    await waitFor(() => expect(loadPackDraft(1)?.name).toBe('러닝 첫 구성'));
    const submit = screen.getByRole('button', { name: '올리기' });
    fireEvent.click(submit);
    await waitFor(() => expect(submit).toHaveAttribute('aria-busy', 'true'));
    view.unmount();

    renderWrite();
    const name = await screen.findByRole('textbox', { name: '팩 이름' });
    fireEvent.change(name, { target: { value: '고친 구성' } });
    await waitFor(() => expect(loadPackDraft(1)?.name).toBe('고친 구성'));
    release();
    await waitFor(() => expect(sent).toBe(true));
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(loadPackDraft(1)?.name).toBe('고친 구성');
  });

  test('취소하면 보관본이 지워지고, 들어오기 전 화면이 없으면 홈으로 간다', async () => {
    savePackDraft(1, { categoryId: 2, name: '쓰던 팩', description: '', hashtags: [], items: [] });
    renderWrite();
    fireEvent.click(await screen.findByRole('button', { name: '취소' }));
    expect(await screen.findByTestId('landed')).toHaveTextContent(/^\/$/);
    expect(loadPackDraft(1)).toBeNull();
  });

  test('올리기에 실패하면 입력이 그대로 남고 다시 누를 수 있다', async () => {
    signInMock();
    vi.spyOn(console, 'error').mockImplementation(() => {});
    server.use(http.post('*/api/starterPack/packs', () => HttpResponse.json({}, { status: 500 })));
    renderWrite();
    await screen.findByRole('textbox', { name: '팩 이름' });
    fillMinimum();
    const submit = screen.getByRole('button', { name: '올리기' });
    fireEvent.click(submit);

    await waitFor(() => expect(submit).not.toHaveAttribute('aria-busy'));
    await waitFor(() => expect(submit).toBeEnabled());
    expect(screen.getByRole('textbox', { name: '팩 이름' })).toHaveValue('러닝 첫 구성');
    expect(screen.queryByTestId('landed')).toBeNull();
  });

  test('바꿔 이동(replace)으로 들어온 첫 기록에서 취소하면 홈으로 간다', async () => {
    renderWrite('/hop');
    fireEvent.click(await screen.findByRole('button', { name: '취소' }));
    expect(await screen.findByTestId('landed')).toHaveTextContent(/^\/$/);
  });
});
