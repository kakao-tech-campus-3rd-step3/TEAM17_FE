// @vitest-environment jsdom
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { useEffect } from 'react';
import { Route, Routes, useNavigate } from 'react-router-dom';
import { expect, test, vi } from 'vitest';

import Login from '@/pages/Login';
import LocationProbe from '@/test/LocationProbe';
import { setupMockServer } from '@/test/mockServer';
import { renderWithProviders } from '@/test/renderWithProviders';

setupMockServer();

// useRequireLogin처럼 가려던 곳을 state.from에 담아 로그인으로 보낸다.
function SentToLogin() {
  const navigate = useNavigate();
  useEffect(() => {
    navigate('/login', {
      state: { from: { pathname: '/starterpack/new', search: '?category=running' } },
    });
  }, [navigate]);
  return null;
}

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
