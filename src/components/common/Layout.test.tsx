// @vitest-environment jsdom
import { fireEvent, screen } from '@testing-library/react';
import { Link, Route, Routes, useNavigate } from 'react-router-dom';
import { describe, expect, test } from 'vitest';

import Layout from '@/components/common/Layout';
import { renderWithProviders } from '@/test/renderWithProviders';

function Page() {
  const navigate = useNavigate();
  return (
    <>
      <Link to="/b">다른 화면</Link>
      <Link to="/a?sort=desc">같은 화면</Link>
      <button type="button" onClick={() => navigate(-1)}>
        뒤로
      </button>
    </>
  );
}

const renderLayout = () =>
  renderWithProviders(
    <Routes>
      <Route element={<Layout />}>
        <Route path="*" element={<Page />} />
      </Route>
    </Routes>,
    { route: '/a' }
  );

const root = document.documentElement;
const click = (name: string) => fireEvent.click(screen.getByRole('link', { name }));

describe('Layout', () => {
  test('다른 화면으로 가면 맨 위에서 시작한다', () => {
    renderLayout();
    root.scrollTop = 500;

    click('다른 화면');
    expect(root.scrollTop).toBe(0);
  });

  test('주소의 search만 바뀌면(목록의 조건·정렬) 보던 자리에 남는다', () => {
    renderLayout();
    root.scrollTop = 500;

    click('같은 화면');
    expect(root.scrollTop).toBe(500);
  });

  test('뒤로 가면 스크롤은 브라우저에 맡기고, 그 뒤 search만 바꿔도 그대로다', () => {
    renderLayout();
    click('다른 화면');
    root.scrollTop = 300;

    fireEvent.click(screen.getByRole('button', { name: '뒤로' }));
    expect(root.scrollTop).toBe(300);
    click('같은 화면');
    expect(root.scrollTop).toBe(300);
  });
});
