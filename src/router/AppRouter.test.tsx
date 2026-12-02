// @vitest-environment jsdom
import { screen } from '@testing-library/react';
import { expect, test } from 'vitest';

import { AppRouter } from '@/router/AppRouter';
import { setupMockServer } from '@/test/mockServer';
import { renderWithProviders } from '@/test/renderWithProviders';

setupMockServer();

test.each(['/feed', '/feed/1', '/feed-writing'])(
  '예전 피드 주소 %s는 404 화면이다',
  async (route) => {
    renderWithProviders(<AppRouter />, { route });
    expect(await screen.findByRole('heading', { name: '404 Error!!!' })).toBeInTheDocument();
  }
);
