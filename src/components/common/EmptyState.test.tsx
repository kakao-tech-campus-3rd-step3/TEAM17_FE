// @vitest-environment jsdom
import { screen } from '@testing-library/react';
import { expect, test } from 'vitest';

import { Button } from '@/components/common/Button';
import { EmptyState } from '@/components/common/EmptyState';
import { renderWithProviders } from '@/test/renderWithProviders';

test('EmptyState는 기본 얼굴, 문구, 넘긴 버튼을 차례로 그린다', () => {
  const { container } = renderWithProviders(
    <EmptyState message="아직 후기가 없어요">
      <Button>후기 남기기</Button>
    </EmptyState>
  );
  const img = container.querySelector('img');
  const message = screen.getByText('아직 후기가 없어요');

  expect(img).toHaveAttribute('src', expect.stringContaining('character-base'));
  // 옆 문구가 뜻을 전하므로 화면 읽기 프로그램이 그림을 따로 읽지 않는다.
  expect(img).toHaveAttribute('alt', '');
  // 그림이 늦게 떠도 문구와 버튼이 밀리지 않게 자리를 미리 잡는다.
  expect(img).toHaveAttribute('width', '112');
  expect(img).toHaveAttribute('height', '112');
  expect(img!.compareDocumentPosition(message) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(screen.getByRole('button', { name: '후기 남기기' })).toBeInTheDocument();
});

test('버튼 없이도 그린다', () => {
  renderWithProviders(<EmptyState message="아직 후기가 없어요" />);
  expect(screen.queryByRole('button')).toBeNull();
});
