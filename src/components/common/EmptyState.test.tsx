// @vitest-environment jsdom
import { screen } from '@testing-library/react';
import { expect, test } from 'vitest';

import { Button } from '@/components/common/Button';
import { EmptyState } from '@/components/common/EmptyState';
import { renderWithProviders } from '@/test/renderWithProviders';

test('EmptyState는 문구와 넘긴 버튼을 그리고, 그림은 그리지 않는다', () => {
  const { container } = renderWithProviders(
    <EmptyState message="아직 후기가 없어요">
      <Button>후기 남기기</Button>
    </EmptyState>
  );
  expect(screen.getByText('아직 후기가 없어요')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: '후기 남기기' })).toBeInTheDocument();
  expect(container.querySelector('img, svg')).toBeNull();
});

test('버튼 없이도 그린다', () => {
  renderWithProviders(<EmptyState message="아직 후기가 없어요" />);
  expect(screen.queryByRole('button')).toBeNull();
});
