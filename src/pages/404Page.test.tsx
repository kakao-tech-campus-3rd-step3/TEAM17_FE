// @vitest-environment jsdom
import { screen } from '@testing-library/react';
import { expect, test } from 'vitest';

import ErrorPage from '@/pages/404Page';
import { renderWithProviders } from '@/test/renderWithProviders';

test('헤매는 얼굴, 제목, 설명, 홈으로 가는 링크를 그린다', () => {
  const { container } = renderWithProviders(<ErrorPage />);

  expect(
    screen.getByRole('heading', { level: 1, name: '찾는 페이지가 없어요' })
  ).toBeInTheDocument();
  expect(screen.getByText('주소가 잘못됐거나 지워진 페이지예요.')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: '홈으로 돌아가기' })).toHaveAttribute('href', '/');

  const img = container.querySelector('img');
  expect(img).toHaveAttribute('src', expect.stringContaining('character-lost'));
  // 제목이 뜻을 전하므로 화면 읽기 프로그램이 그림을 따로 읽지 않는다.
  expect(img).toHaveAttribute('alt', '');
  expect(img).toHaveAttribute('width', '160');
  expect(img).toHaveAttribute('height', '160');
});
