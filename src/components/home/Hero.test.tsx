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

  test('"팩 올리기"는 팩 작성으로 간다', () => {
    renderWithProviders(<Hero />);

    expect(screen.getByRole('link', { name: '팩 올리기' })).toHaveAttribute(
      'href',
      '/starterpack/new'
    );
  });

  test('카드 문구는 "처음 시작하는 사람에게 / 내 장비를 알려 주세요"다', () => {
    renderWithProviders(<Hero />);

    // 두 줄은 <br>로 나뉘어 한 문단의 글자로 이어진다.
    expect(screen.getByText('처음 시작하는 사람에게내 장비를 알려 주세요')).toBeInTheDocument();
    expect(screen.queryByText(/꿀템/)).toBeNull();
  });

  test('카드의 캐릭터는 숨긴 장식이다', () => {
    const { container } = renderWithProviders(<Hero />);

    const img = container.querySelector('img');
    expect(img).toHaveAttribute('src', expect.stringContaining('character-base'));
    expect(img).toHaveAttribute('alt', '');
    expect(img!.closest('[aria-hidden="true"]')).not.toBeNull();
  });
});
