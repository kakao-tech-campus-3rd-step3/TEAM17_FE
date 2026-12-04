// @vitest-environment jsdom
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { useEffect } from 'react';
import { Route, Routes, useNavigate } from 'react-router-dom';
import { delay, http, HttpResponse } from 'msw';
import { beforeEach, expect, test, vi } from 'vitest';

import { getDb } from '@/mocks/db';
import { server } from '@/mocks/server';
import Login from '@/pages/Login';
import LocationProbe from '@/test/LocationProbe';
import { setupMockServer } from '@/test/mockServer';
import { renderWithProviders } from '@/test/renderWithProviders';

// 목 모드인지는 모듈을 읽을 때 정해지므로, 테스트가 바꿀 수 있게 값을 가로챈다.
const env = vi.hoisted(() => ({ mock: true }));
vi.mock('@/constants/env', () => ({
  get IS_MOCK() {
    return env.mock;
  },
}));
// 카카오로 넘어가는 주소는 kakaoLogin.test.ts가 본다. 여기서는 가려던 경로를 넘기는지만 본다.
const kakaoAuthorizeUrl = vi.hoisted(() => vi.fn<(returnPath: string) => string | null>());
vi.mock('@/utils/kakaoLogin', () => ({ kakaoAuthorizeUrl }));

setupMockServer();
beforeEach(() => {
  env.mock = true;
  kakaoAuthorizeUrl.mockReset().mockReturnValue(null);
});

// useRequireLogin처럼 가려던 곳을 state.from에 담아 로그인으로 보낸다.
function SentToLogin({
  pathname = '/starterpack/new',
  search = '?category=running',
}: {
  pathname?: string;
  search?: string;
}) {
  const navigate = useNavigate();
  useEffect(() => {
    navigate('/login', { state: { from: { pathname, search } } });
  }, [navigate, pathname, search]);
  return null;
}

const renderFromMyPage = () =>
  renderWithProviders(
    <Routes>
      <Route path="/start" element={<SentToLogin pathname="/mypage" search="?tab=mine" />} />
      <Route path="/login" element={<Login />} />
      <Route path="*" element={<LocationProbe />} />
    </Routes>,
    { route: '/start' }
  );

test('가려던 곳을 받아 온 이메일 로그인은 그곳으로, 쿼리까지 붙여 돌아간다', async () => {
  vi.spyOn(window, 'alert').mockImplementation(() => {});
  renderWithProviders(
    <Routes>
      <Route path="/start" element={<SentToLogin />} />
      <Route path="/login" element={<Login />} />
      <Route path="*" element={<LocationProbe />} />
    </Routes>,
    { route: '/start' }
  );

  fireEvent.change(await screen.findByPlaceholderText('youremail@example.com'), {
    target: { value: 'demo@example.com' },
  });
  fireEvent.change(screen.getByPlaceholderText('비밀번호를 입력해주세요'), {
    target: { value: 'password123' },
  });
  // 입력 검사가 끝나야 로그인 버튼이 켜진다.
  const submit = screen.getAllByRole('button').find((b) => b.getAttribute('type') === 'submit')!;
  await waitFor(() => expect(submit).toBeEnabled());
  fireEvent.click(submit);

  expect(await screen.findByTestId('location')).toHaveTextContent(
    /^\/starterpack\/new\?category=running\|/
  );
});

test.each([true, false])('Google·네이버 버튼이 없다 (목 모드 %s)', async (mock) => {
  env.mock = mock;
  renderFromMyPage();

  await screen.findByRole('button', { name: '데모 계정으로 시작' });
  expect(screen.queryByText(/Google/)).not.toBeInTheDocument();
  expect(screen.queryByText(/네이버/)).not.toBeInTheDocument();
});

test.each([true, false])(
  '데모 계정으로 시작을 누르면 /api/auth/demo를 부르고 가려던 곳으로 간다 (목 모드 %s)',
  async (mock) => {
    env.mock = mock;
    const called: string[] = [];
    const record = ({ request }: { request: Request }) => {
      called.push(`${request.method} ${new URL(request.url).pathname}`);
    };
    server.events.on('request:start', record);
    renderFromMyPage();

    fireEvent.click(await screen.findByRole('button', { name: '데모 계정으로 시작' }));

    expect(await screen.findByTestId('location')).toHaveTextContent(/^\/mypage\?tab=mine\|/);
    server.events.removeListener('request:start', record);
    expect(called).toContain('POST /api/auth/demo');
    expect(called).not.toContain('POST /api/auth/login');
    expect(getDb().session).toEqual({ memberId: 1 });
  }
);

test('목 모드에서는 카카오 버튼이 없다', async () => {
  renderFromMyPage();

  await screen.findByRole('button', { name: '데모 계정으로 시작' });
  expect(screen.queryByRole('button', { name: /카카오/ })).not.toBeInTheDocument();
});

test('실제 모드에서 카카오 버튼을 누르면 가려던 경로를 넘긴다', async () => {
  env.mock = false;
  vi.spyOn(window, 'alert').mockImplementation(() => {});
  renderFromMyPage();

  fireEvent.click(await screen.findByRole('button', { name: /카카오/ }));

  expect(kakaoAuthorizeUrl).toHaveBeenCalledWith('/mypage?tab=mine');
});

// 실제 서버가 잠들어 있거나 502를 줄 때다. 안내가 없으면 버튼만 다시 켜진다.
test('데모 로그인이 실패하면 실패를 알린다', async () => {
  server.use(http.post('*/api/auth/demo', () => new HttpResponse(null, { status: 502 })));
  renderFromMyPage();

  fireEvent.click(await screen.findByRole('button', { name: '데모 계정으로 시작' }));

  expect(await screen.findByText('로그인 실패! 다시 시도해주세요.')).toBeInTheDocument();
  expect(screen.queryByTestId('location')).not.toBeInTheDocument();
});

// 두 로그인이 한꺼번에 나가면 늦게 온 쪽이 로그인 상태를 덮어쓴다.
test('데모 로그인을 보내는 동안에는 이메일 로그인을 누를 수 없다', async () => {
  server.use(
    http.post('*/api/auth/demo', async () => {
      await delay(100);
      return new HttpResponse(null, { status: 502 });
    })
  );
  renderFromMyPage();

  fireEvent.change(await screen.findByPlaceholderText('youremail@example.com'), {
    target: { value: 'demo@example.com' },
  });
  fireEvent.change(screen.getByPlaceholderText('비밀번호를 입력해주세요'), {
    target: { value: 'password123' },
  });
  const submit = screen.getAllByRole('button').find((b) => b.getAttribute('type') === 'submit')!;
  await waitFor(() => expect(submit).toBeEnabled());

  fireEvent.click(screen.getByRole('button', { name: '데모 계정으로 시작' }));

  await waitFor(() => expect(submit).toBeDisabled());
  // 실패로 끝나면 다시 누를 수 있다.
  expect(await screen.findByText('로그인 실패! 다시 시도해주세요.')).toBeInTheDocument();
  expect(submit).toBeEnabled();
});
