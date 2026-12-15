// @vitest-environment jsdom
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { http } from 'msw';
import { Route, Routes, useLocation } from 'react-router-dom';
import { describe, expect, test, vi } from 'vitest';

import { getDb } from '@/mocks/db';
import { server } from '@/mocks/server';
import PackEditPage from '@/pages/PackEditPage';
import { DEMO_AUTH, setupMockServer, signInMock } from '@/test/mockServer';
import { renderWithProviders } from '@/test/renderWithProviders';

vi.mock('@/utils/image', () => ({ resizeImage: (file: File) => Promise.resolve(file) }));

setupMockServer();

function Landed() {
  const { pathname } = useLocation();
  return <output data-testid="landed">{pathname}</output>;
}

const renderEdit = (id: number) =>
  renderWithProviders(
    <Routes>
      <Route path="/starterpack/:id/edit" element={<PackEditPage />} />
      <Route path="/starterpack/:id" element={<Landed />} />
    </Routes>,
    { route: `/starterpack/${id}/edit`, auth: DEMO_AUTH }
  );

describe('PackEditPage', () => {
  test('내 팩이면 값이 채워진 폼이 열리고, 저장하면 상세로 간다', async () => {
    signInMock();
    renderEdit(2);
    expect(await screen.findByRole('heading', { name: '팩 고치기' })).toBeInTheDocument();
    const name = screen.getByRole('textbox', { name: '팩 이름' });
    expect(name).toHaveValue('[임시] 캠핑 B');
    fireEvent.change(name, { target: { value: '고친 캠핑 B' } });
    fireEvent.click(screen.getByRole('button', { name: '저장' }));
    expect(await screen.findByTestId('landed')).toHaveTextContent('/starterpack/2');
    expect(getDb().packs.find((p) => p.id === 2)?.name).toBe('고친 캠핑 B');
  });

  test('팩을 받는 중에는 폼을 그리지 않는다', async () => {
    let release = () => {};
    const held = new Promise<void>((resolve) => (release = resolve));
    server.use(
      http.get('*/api/starterPack/packs/2', async () => {
        await held;
        return undefined;
      })
    );
    renderEdit(2);
    await new Promise((resolve) => setTimeout(resolve, 30));
    expect(screen.queryByRole('textbox', { name: '팩 이름' })).toBeNull();
    release();
    expect(await screen.findByRole('textbox', { name: '팩 이름' })).toHaveValue('[임시] 캠핑 B');
  });

  test('남의 팩이면 상세로, 없는 팩이면 404 화면', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const db = getDb();
    db.members.push({ ...db.members[0], userId: 2, nickname: '다른 회원' });
    db.packs.find((p) => p.id === 3)!.memberId = 2;
    const others = renderEdit(3);
    expect(await screen.findByTestId('landed')).toHaveTextContent('/starterpack/3');
    others.unmount();

    renderEdit(999);
    expect(
      await screen.findByRole('heading', { name: '찾는 페이지가 없어요' })
    ).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('button', { name: '다시 시도' })).toBeNull());
  });
});
