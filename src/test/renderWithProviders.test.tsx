// @vitest-environment jsdom
import { fireEvent, screen } from '@testing-library/react';
import { useNavigate } from 'react-router-dom';
import { describe, expect, test } from 'vitest';

import { toggleStarterPackLike } from '@/api/starterPackApi';
import { useAuth } from '@/hooks/useAuth';
import { useStarterPack } from '@/hooks/useStarterPacks';
import { setupMockServer, signInMock } from '@/test/mockServer';
import { renderWithProviders } from '@/test/renderWithProviders';

setupMockServer();

function PackCount() {
  const { starterPack } = useStarterPack();
  return <p>{starterPack.length}</p>;
}

function Nickname() {
  const { user } = useAuth();
  return <p>{user?.nickname}</p>;
}

function GoToLogin() {
  const navigate = useNavigate();
  return (
    <button
      type="button"
      onClick={() => navigate('/login', { state: { from: { pathname: '/x' } } })}
    >
      로그인으로
    </button>
  );
}

describe('renderWithProviders', () => {
  test('목 서버에서 팩 9개를 받는다', async () => {
    renderWithProviders(<PackCount />);
    expect(await screen.findByText('9')).toBeInTheDocument();
  });

  test('signInMock 뒤에는 좋아요가 세션으로 통과한다', async () => {
    signInMock();
    await expect(toggleStarterPackLike(1)).resolves.toMatchObject({ isLiked: true, likeCount: 4 });
  });

  test('rerender해도 Provider와 받아 둔 데이터가 남는다', async () => {
    const { rerender } = renderWithProviders(<PackCount />, {
      auth: {
        user: {
          userId: 1,
          email: 'a@b.c',
          nickname: '데모 계정',
          profileImageUrl: '',
          provider: 'DEMO',
          bio: '',
        },
      },
    });
    expect(await screen.findByText('9')).toBeInTheDocument();
    rerender(
      <>
        <PackCount />
        <Nickname />
      </>
    );
    expect(screen.getByText('9')).toBeInTheDocument();
    expect(screen.getByText('데모 계정')).toBeInTheDocument();
  });

  test('path 밖으로 가면 LocationProbe가 주소와 돌아올 곳을 보인다', () => {
    renderWithProviders(<GoToLogin />, { route: '/x', path: '/x' });
    fireEvent.click(screen.getByRole('button', { name: '로그인으로' }));
    expect(screen.getByTestId('location').textContent).toBe('/login|/x');
  });
});
