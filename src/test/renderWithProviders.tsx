import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from 'styled-components';

import { AuthContext } from '@/contexts/AuthContext';
import { theme } from '@/styles/theme';
import LocationProbe from '@/test/LocationProbe';

import type { RenderResult } from '@testing-library/react';
import type { ReactElement, ReactNode } from 'react';
import type { AuthContextType } from '@/types/auth';

// path를 주면 ui는 그 경로에만 그려지고, 다른 주소로 가면 LocationProbe가 그 주소를 보인다.
// route는 주소 문자열이거나, 이동 상태(state)까지 담은 위치다.
// Provider들은 wrapper로 넘겨서 rerender해도 그대로 남는다(QueryClient와 라우터 위치도 유지).
export function renderWithProviders(
  ui: ReactElement,
  {
    route,
    path,
    auth,
  }: {
    route?: string | { pathname: string; search?: string; state?: unknown };
    path?: string;
    auth?: Partial<AuthContextType>;
  } = {}
): RenderResult {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const authValue: AuthContextType = {
    user: null,
    isLogin: false,
    loading: false,
    login() {},
    logout() {},
    clearSession() {},
    ...auth,
  };

  const wrapper = ({ children }: { children: ReactNode }) => (
    <ThemeProvider theme={theme}>
      <QueryClientProvider client={queryClient}>
        <AuthContext.Provider value={authValue}>
          {/* future 값은 main.tsx의 BrowserRouter와 같다 */}
          <MemoryRouter
            initialEntries={[route ?? '/']}
            future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
          >
            <Routes>
              <Route path={path ?? '*'} element={children} />
              {path && <Route path="*" element={<LocationProbe />} />}
            </Routes>
          </MemoryRouter>
        </AuthContext.Provider>
      </QueryClientProvider>
    </ThemeProvider>
  );

  return render(ui, { wrapper });
}
