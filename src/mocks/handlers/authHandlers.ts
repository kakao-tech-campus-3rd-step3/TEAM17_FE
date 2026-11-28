import { http, HttpResponse } from 'msw';

export const MOCK_CSRF_TOKEN = 'mock-csrf-token';

export const authHandlers = [
  http.get(
    '*/api/auth/csrf-token',
    () => new HttpResponse(null, { headers: { 'X-XSRF-TOKEN': MOCK_CSRF_TOKEN } })
  ),
];
