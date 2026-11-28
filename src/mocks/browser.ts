import { http, HttpResponse } from 'msw';
import { setupWorker } from 'msw/browser';

import { handlers } from './handlers';

// 목에 없는 API는 index.html(200)이 아니라 501로 실패시킨다. 노드 테스트는 handlers만 써서 영향 없다.
export const worker = setupWorker(
  ...handlers,
  http.all('*/api/*', () => HttpResponse.json({ message: '목에 없는 API' }, { status: 501 }))
);
