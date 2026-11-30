// @vitest-environment jsdom
import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useRequireLogin } from '@/hooks/useRequireLogin';
import { renderWithProviders } from '@/test/renderWithProviders';
import { DEMO_AUTH } from '@/test/mockServer';

import type { AuthContextType } from '@/types/auth';

function Button({ onRun }: { onRun: () => void }) {
  const requireLogin = useRequireLogin();
  return <button onClick={() => requireLogin(onRun)}>실행</button>;
}

const setup = (opts: { auth?: Partial<AuthContextType> }) => {
  const state = { called: false };
  renderWithProviders(
    <Button
      onRun={() => {
        state.called = true;
      }}
    />,
    { route: '/starterpack/1', path: '/starterpack/:id', ...opts }
  );
  fireEvent.click(screen.getByText('실행'));
  return state;
};

describe('useRequireLogin', () => {
  it('확인 중이면 아무 일도 없다', () => {
    const state = setup({ auth: { loading: true } });
    expect(state.called).toBe(false);
    expect(screen.queryByTestId('location')).toBeNull();
  });

  it('로그아웃이면 로그인으로 가고 돌아올 곳을 남긴다', () => {
    const state = setup({});
    expect(state.called).toBe(false);
    expect(screen.getByTestId('location')).toHaveTextContent('/login|/starterpack/1');
  });

  it('로그인이면 동작을 실행한다', () => {
    const state = setup({ auth: DEMO_AUTH });
    expect(state.called).toBe(true);
  });
});
