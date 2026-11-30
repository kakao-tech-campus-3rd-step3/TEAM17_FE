// @vitest-environment jsdom
import { screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';

import Hero from '@/components/home/Hero';
import { renderWithProviders } from '@/test/renderWithProviders';

describe('Hero', () => {
  test('h1 하나만 읽히고 보드 그림은 숨긴다', () => {
    renderWithProviders(<Hero />);

    expect(
      screen.getByRole('heading', { level: 1, name: '캠핑도 러닝도 처음이라면 장비빨부터' })
    ).toBeInTheDocument();
    expect(screen.getAllByRole('heading')).toHaveLength(1);

    const rows = screen.getByText('캠핑도').closest('[aria-hidden="true"]');
    expect(rows).not.toBeNull();
    ['러닝도', '처음이라면', '장비빨부터'].forEach((word) =>
      expect(rows).toContainElement(screen.getByText(word))
    );
    // 보드 위 문구는 h1과 다른 말이라 숨기지 않는다.
    expect(screen.getByText('취미 스타터팩, 장비빨').closest('[aria-hidden="true"]')).toBeNull();
  });

  test('"내 조합 올리기"는 팩 작성으로 간다', () => {
    renderWithProviders(<Hero />);

    expect(screen.getByRole('link', { name: '내 조합 올리기' })).toHaveAttribute(
      'href',
      '/pack-writing'
    );
  });
});
