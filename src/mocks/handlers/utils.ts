import { HttpResponse } from 'msw';

import { getDb } from '../db';

export const unauthorized = () =>
  HttpResponse.json({ message: '로그인이 필요합니다.' }, { status: 401 });

export const MOCK_CSRF_TOKEN = 'mock-csrf-token';

// 스프링 필터 체인처럼 CSRF 검사(403)가 세션 검사(401)보다 먼저 온다.
export const checkCsrf = (request: Request) =>
  request.headers.get('X-XSRF-TOKEN') === MOCK_CSRF_TOKEN
    ? null
    : HttpResponse.json({ message: 'CSRF 토큰이 올바르지 않습니다.' }, { status: 403 });

export const forbidden = () => HttpResponse.json({ message: '권한이 없습니다.' }, { status: 403 });

export const badRequest = () =>
  HttpResponse.json({ message: '요청이 올바르지 않습니다.' }, { status: 400 });

export const notFound = () => HttpResponse.json({ message: '찾을 수 없습니다.' }, { status: 404 });

export const getSessionMemberId = () => getDb().session?.memberId ?? null;

export const toggleId = (ids: number[], id: number): boolean => {
  const index = ids.indexOf(id);
  if (index >= 0) ids.splice(index, 1);
  else ids.push(id);
  return index < 0;
};

// page/size를 무시하고 전부 한 페이지로 준다. 항목이 많아지면 slice로 나눈다.
export const pageOf = <T>(content: T[]) => {
  const sort = { empty: true, sorted: false, unsorted: true };
  return {
    content,
    pageable: {
      pageNumber: 0,
      pageSize: content.length,
      sort,
      offset: 0,
      paged: true,
      unpaged: false,
    },
    totalPages: 1,
    totalElements: content.length,
    last: true,
    size: content.length,
    number: 0,
    sort,
    numberOfElements: content.length,
    first: true,
    empty: content.length === 0,
  };
};
