// @vitest-environment jsdom
import { screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';

import DesignShowcase from '@/pages/dev/DesignShowcase';
import { color } from '@/styles/system';
import { renderWithProviders } from '@/test/renderWithProviders';

describe('DesignShowcase', () => {
  test('색 역할의 이름과 값을 보인다', () => {
    renderWithProviders(<DesignShowcase />);
    Object.entries(color).forEach(([name, value]) => {
      const row = screen.getByTestId(`color-${name}`);
      expect(row).toHaveTextContent(name);
      expect(row).toHaveTextContent(value);
    });
  });

  test('버튼의 꺼짐과 보내는 중, 입력칸의 오류와 글자 수 초과를 고정해서 보인다', () => {
    renderWithProviders(<DesignShowcase />);
    const buttons = screen.getAllByRole('button') as HTMLButtonElement[];
    expect(buttons.some((b) => b.getAttribute('aria-busy') === 'true')).toBe(true);
    expect(buttons.some((b) => b.disabled && !b.hasAttribute('aria-busy'))).toBe(true);
    expect(
      screen.getAllByRole('textbox').some((i) => i.getAttribute('aria-invalid') === 'true')
    ).toBe(true);
    expect(document.querySelector('[data-over="true"]')).not.toBeNull();
  });
});
