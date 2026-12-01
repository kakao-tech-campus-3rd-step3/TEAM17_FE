// @vitest-environment jsdom
import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';

import ErrorUI from '@/components/common/ErrorUI';
import { renderWithProviders } from '@/test/renderWithProviders';

describe('ErrorUI', () => {
  test('종류에 맞는 제목과 문구, 넘긴 동작의 버튼만 보인다', () => {
    const onRetry = vi.fn();
    renderWithProviders(<ErrorUI type="network" onRetry={onRetry} />);
    expect(screen.getByRole('heading', { name: '네트워크 연결 오류' })).toBeInTheDocument();
    expect(screen.getByText('인터넷 연결을 확인해주세요.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '다시 시도' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('button', { name: '홈으로' })).toBeNull();
  });

  test('message를 주면 기본 문구 대신 보인다', () => {
    renderWithProviders(<ErrorUI type="unknown" message="직접 준 문구" />);
    expect(screen.getByText('직접 준 문구')).toBeInTheDocument();
    expect(screen.queryByText('알 수 없는 오류가 발생했습니다.')).toBeNull();
  });

  test('로그인 버튼은 인증 오류에서만 보인다', () => {
    const onLogin = vi.fn();
    const { rerender } = renderWithProviders(<ErrorUI type="auth" onLogin={onLogin} />);
    fireEvent.click(screen.getByRole('button', { name: '로그인하기' }));
    expect(onLogin).toHaveBeenCalledTimes(1);

    rerender(<ErrorUI type="server" onLogin={onLogin} />);
    expect(screen.queryByRole('button', { name: '로그인하기' })).toBeNull();
  });
});
