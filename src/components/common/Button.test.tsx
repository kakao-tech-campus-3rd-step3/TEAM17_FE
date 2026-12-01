// @vitest-environment jsdom
import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';

import { Button, ButtonLink } from '@/components/common/Button';
import { renderWithProviders } from '@/test/renderWithProviders';

describe('Button', () => {
  test('꺼진 버튼은 눌러도 동작하지 않는다', () => {
    const onClick = vi.fn();
    renderWithProviders(
      <Button disabled onClick={onClick}>
        등록
      </Button>
    );
    fireEvent.click(screen.getByRole('button', { name: '등록' }));
    expect(onClick).not.toHaveBeenCalled();
  });

  test('보내는 중인 버튼은 이름을 지키고, 바쁘다고 알리고, 눌러도 동작하지 않는다', () => {
    const onClick = vi.fn();
    renderWithProviders(
      <Button loading onClick={onClick}>
        등록
      </Button>
    );
    const button = screen.getByRole('button', { name: '등록' });
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  test('보내는 중이 아니면 aria-busy를 달지 않는다', () => {
    renderWithProviders(<Button>등록</Button>);
    expect(screen.getByRole('button')).not.toHaveAttribute('aria-busy');
  });

  test('aria-pressed와 type을 그대로 넘긴다', () => {
    renderWithProviders(
      <Button type="submit" aria-pressed>
        저장
      </Button>
    );
    const button = screen.getByRole('button', { name: '저장' });
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(button).toHaveAttribute('type', 'submit');
  });

  test('type을 주지 않으면 button이라 폼을 제출하지 않는다', () => {
    renderWithProviders(<Button>등록</Button>);
    expect(screen.getByRole('button')).toHaveAttribute('type', 'button');
  });

  test('ButtonLink는 링크다', () => {
    renderWithProviders(<ButtonLink to="/pack-writing">내 조합 올리기</ButtonLink>);
    expect(screen.getByRole('link', { name: '내 조합 올리기' })).toHaveAttribute(
      'href',
      '/pack-writing'
    );
  });
});
