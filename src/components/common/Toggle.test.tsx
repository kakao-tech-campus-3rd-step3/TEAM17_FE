// @vitest-environment jsdom
import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';

import { SegmentedGroup, SegmentedOption, TogglePill } from '@/components/common/Toggle';
import { renderWithProviders } from '@/test/renderWithProviders';

describe('Toggle', () => {
  test('TogglePill은 pressed를 aria-pressed로 알리고 누르면 onClick을 부른다', () => {
    const onClick = vi.fn();
    const { rerender } = renderWithProviders(
      <TogglePill pressed={false} onClick={onClick}>
        후기 있는 팩
      </TogglePill>
    );
    const pill = screen.getByRole('button', { name: '후기 있는 팩' });
    expect(pill).toHaveAttribute('aria-pressed', 'false');
    expect(pill).toHaveAttribute('type', 'button');
    fireEvent.click(pill);
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <TogglePill pressed onClick={onClick}>
        후기 있는 팩
      </TogglePill>
    );
    expect(pill).toHaveAttribute('aria-pressed', 'true');
  });

  test('정렬 토글은 group 안에 선택지가 있고 고른 것만 aria-pressed가 true다', () => {
    renderWithProviders(
      <SegmentedGroup aria-label="합계 정렬">
        <SegmentedOption pressed>낮은 순</SegmentedOption>
        <SegmentedOption pressed={false}>높은 순</SegmentedOption>
      </SegmentedGroup>
    );
    const group = screen.getByRole('group', { name: '합계 정렬' });
    expect(within(group).getByRole('button', { name: '낮은 순' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(within(group).getByRole('button', { name: '높은 순' })).toHaveAttribute(
      'aria-pressed',
      'false'
    );
  });
});
