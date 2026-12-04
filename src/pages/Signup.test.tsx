// @vitest-environment jsdom
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { expect, test, vi } from 'vitest';

import { server } from '@/mocks/server';
import Signup from '@/pages/Signup';
import { AppRouter } from '@/router/AppRouter';
import { setupMockServer } from '@/test/mockServer';
import { renderWithProviders } from '@/test/renderWithProviders';

setupMockServer();

// 목 서버는 가입을 흉내 내지 않으므로 테스트가 받는다.
const onSignup = (respond: (body: unknown) => Response) =>
  server.use(
    http.post('*/api/auth/signup', async ({ request }) => respond(await request.json()))
  );

const fill = (placeholder: string, value: string) =>
  fireEvent.change(screen.getByPlaceholderText(placeholder), { target: { value } });

const submitFilled = async () => {
  fill('이메일을 입력해주세요', 'a@b.co');
  fill('비밀번호를 입력해주세요', 'password1');
  fill('비밀번호를 한번 더 입력해주세요', 'password1');
  fill('닉네임을 입력해주세요', '민수');
  const submit = screen.getByRole('button', { name: '회원가입' });
  await waitFor(() => expect(submit).toBeEnabled());
  fireEvent.click(submit);
};

test('이메일·비밀번호·닉네임만 보낸다', async () => {
  vi.spyOn(window, 'alert').mockImplementation(() => {});
  let received: unknown;
  onSignup((body) => {
    received = body;
    return HttpResponse.json({}, { status: 201 });
  });
  renderWithProviders(<Signup />, { route: '/signup', path: '/signup' });

  await submitFilled();

  await waitFor(() =>
    expect(received).toEqual({ email: 'a@b.co', password: 'password1', nickname: '민수' })
  );
});

test('생년월일·성별·전화번호 칸이 없다', () => {
  renderWithProviders(<Signup />, { route: '/signup', path: '/signup' });

  expect(screen.getByText('닉네임')).toBeInTheDocument();
  expect(screen.queryByText(/생년월일|성별|전화번호|이름$/)).not.toBeInTheDocument();
});

test('닉네임이 규칙에 안 맞으면 확정한 문구를 보인다', async () => {
  renderWithProviders(<Signup />, { route: '/signup', path: '/signup' });

  fill('닉네임을 입력해주세요', 'a_b');

  expect(await screen.findByText('한글, 영문, 숫자 2~20자로 적어 주세요')).toBeInTheDocument();
});

test('409면 서버의 message를 보인다', async () => {
  vi.spyOn(window, 'alert').mockImplementation(() => {});
  onSignup(() => HttpResponse.json({ message: '이미 쓰고 있는 닉네임입니다.' }, { status: 409 }));
  renderWithProviders(<Signup />, { route: '/signup', path: '/signup' });

  await submitFilled();

  expect(await screen.findByText('이미 쓰고 있는 닉네임입니다.')).toBeInTheDocument();
  expect(screen.queryByTestId('location')).not.toBeInTheDocument();
});

test('가입하면 로그인 화면으로 간다', async () => {
  vi.spyOn(window, 'alert').mockImplementation(() => {});
  onSignup(() => HttpResponse.json({}, { status: 201 }));
  renderWithProviders(<Signup />, { route: '/signup', path: '/signup' });

  await submitFilled();

  expect(await screen.findByTestId('location')).toHaveTextContent(/^\/login\|/);
});

test('/signup은 가입 화면이다', async () => {
  renderWithProviders(<AppRouter />, { route: '/signup' });
  expect(await screen.findByRole('heading', { name: '회원가입' })).toBeInTheDocument();
});

test.each(['/signup/profile', '/signup/account'])('%s 주소는 없다', async (route) => {
  renderWithProviders(<AppRouter />, { route });
  expect(await screen.findByRole('heading', { name: '404 Error!!!' })).toBeInTheDocument();
});

test('로그인 화면의 회원가입 링크는 /signup으로 간다', async () => {
  renderWithProviders(<AppRouter />, { route: '/login' });
  expect(await screen.findByRole('link', { name: '회원가입' })).toHaveAttribute('href', '/signup');
});
