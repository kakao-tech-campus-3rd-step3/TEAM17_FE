// @vitest-environment jsdom
import { render } from '@testing-library/react';
import { describe, expect, test } from 'vitest';

import { HobbyChip, HobbyIcon } from '@/components/pack/HobbyVisual';
import { HOBBIES } from '@/constants/categories';

const ICON_NAMES = ['tent', 'shoe', 'dumbbell', 'muffin', 'pan', 'book', 'wrench'] as const;

describe('HobbyVisual', () => {
  test('아이콘 7개가 모두 aria-hidden SVG로 그려진다', () => {
    const { container } = render(
      <>
        {ICON_NAMES.map((name) => (
          <HobbyIcon key={name} name={name} />
        ))}
      </>
    );

    const icons = container.querySelectorAll('svg[aria-hidden="true"]');
    expect(icons).toHaveLength(7);
    icons.forEach((icon) => expect(icon.childElementCount).toBeGreaterThan(0));
  });

  test('HobbyChip은 글자 없이 취미 아이콘만 그린다', () => {
    const { container } = render(
      <>
        {HOBBIES.map((hobby) => (
          <HobbyChip key={hobby.id} hobby={hobby} size={46} />
        ))}
      </>
    );

    expect(container.textContent).toBe('');
    expect(container.querySelectorAll('svg[aria-hidden="true"]')).toHaveLength(HOBBIES.length);
  });
});
