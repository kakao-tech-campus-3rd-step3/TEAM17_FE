import { http, HttpResponse } from 'msw';

import { MOCK_CSRF_TOKEN } from './utils';

export const authHandlers = [
  http.get(
    '*/api/auth/csrf-token',
    () => new HttpResponse(null, { headers: { 'X-XSRF-TOKEN': MOCK_CSRF_TOKEN } })
  ),
];
