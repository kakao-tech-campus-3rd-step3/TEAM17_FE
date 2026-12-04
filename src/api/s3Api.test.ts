import { http, HttpResponse } from 'msw';
import { expect, test, vi } from 'vitest';

import { uploadToS3 } from '@/api/s3Api';
import { server } from '@/mocks/server';
import { setupMockServer } from '@/test/mockServer';

setupMockServer();

test('사진을 올릴 때 x-amz-acl 헤더를 보내지 않는다', async () => {
  vi.spyOn(console, 'info').mockImplementation(() => {});
  let headers: Headers | undefined;
  server.use(
    http.put('http://storage.test/packs/1-a.png', ({ request }) => {
      headers = request.headers;
      return new HttpResponse(null, { status: 200 });
    })
  );

  await uploadToS3(
    'http://storage.test/packs/1-a.png',
    new File(['x'], 'a.png', { type: 'image/png' })
  );

  expect(headers?.get('x-amz-acl')).toBeNull();
  expect(headers?.get('content-type')).toBe('image/png');
});
