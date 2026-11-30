// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';

import Footer from '@/components/common/Footer';

describe('Footer', () => {
  test('문의 링크는 레포를 새 창으로 연다', () => {
    render(<Footer />);

    const link = screen.getByRole('link', { name: '문의' });
    expect(link).toHaveAttribute(
      'href',
      'https://github.com/kakao-tech-campus-3rd-step3/TEAM17_FE'
    );
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });
});
