// @vitest-environment jsdom
import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';

import { TextField } from '@/components/common/TextField';
import { renderWithProviders } from '@/test/renderWithProviders';

const noop = () => {};

describe('TextField', () => {
  test('이름표로 입력칸을 찾는다. 숨긴 이름표도 같다', () => {
    renderWithProviders(
      <>
        <TextField label="팩 이름" />
        <TextField label="한 줄 소개" hideLabel />
      </>
    );
    expect(screen.getByLabelText('팩 이름')).toBeInTheDocument();
    expect(screen.getByLabelText('한 줄 소개')).toBeInTheDocument();
  });

  test('오류 문구가 있으면 aria-invalid이고 문구가 aria-describedby로 이어진다', () => {
    renderWithProviders(<TextField label="팩 이름" error="오류 문구" />);
    const input = screen.getByLabelText('팩 이름');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription(expect.stringContaining('오류 문구'));
  });

  test('오류 문구가 빈 문자열이면 오류가 아니다', () => {
    renderWithProviders(<TextField label="팩 이름" error="" />);
    const input = screen.getByLabelText('팩 이름');
    expect(input).not.toHaveAttribute('aria-invalid');
    expect(input).not.toHaveAttribute('aria-describedby');
  });

  test('글자 수를 보인다. 값이 없으면 0이다', () => {
    const { rerender } = renderWithProviders(<TextField label="팩 이름" limit={50} />);
    expect(screen.getByText('0/50')).toBeInTheDocument();

    rerender(<TextField label="팩 이름" limit={50} value="캠핑" onChange={noop} />);
    expect(screen.getByText('2/50')).toBeInTheDocument();
    expect(screen.getByLabelText('팩 이름')).toHaveAccessibleDescription('2/50');
  });

  test('한도를 넘으면 글자 수가 그 사실을 표시하고, 입력을 막지는 않는다', () => {
    renderWithProviders(<TextField label="팩 이름" limit={3} value="캠핑장비" onChange={noop} />);
    expect(screen.getByText('4/3')).toHaveAttribute('data-over', 'true');
    expect(screen.getByLabelText('팩 이름')).not.toHaveAttribute('maxLength');
  });

  test('value 없이 쓰는 입력칸도 입력한 만큼 글자 수가 바뀐다', () => {
    renderWithProviders(<TextField label="팩 이름" limit={3} defaultValue="캠핑" />);
    expect(screen.getByText('2/3')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('팩 이름'), { target: { value: '캠핑장비' } });
    expect(screen.getByText('4/3')).toHaveAttribute('data-over', 'true');
  });

  test('multiline이면 textarea다', () => {
    renderWithProviders(<TextField label="소개" multiline />);
    expect(screen.getByLabelText('소개').tagName).toBe('TEXTAREA');
  });
});
