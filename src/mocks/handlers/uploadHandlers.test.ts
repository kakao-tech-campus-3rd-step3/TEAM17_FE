import { afterAll, beforeAll, beforeEach, expect, test } from 'vitest';

import { getPresignedUrls, uploadToS3 } from '@/api/s3Api';
import { getDb, resetDb } from '../db';
import { server } from '../server';

beforeAll(() => {
  server.listen({ onUnhandledRequest: 'error' });
});
// 실제 서버처럼 올릴 주소는 로그인한 회원만 받는다.
beforeEach(() => {
  resetDb();
  getDb().session = { memberId: 1 };
});
afterAll(() => {
  server.close();
});

test('올릴 주소를 받고, 그 주소로 보낸 사진을 fileUrl로 다시 읽는다', async () => {
  const file = new File(['abc'], 'a.jpg', { type: 'image/jpeg' });
  const [{ presignedUrl, fileUrl }] = await getPresignedUrls('feed', [file]);
  await uploadToS3(presignedUrl, file);

  const res = await fetch(fileUrl);
  expect(res.headers.get('content-type')).toBe('image/jpeg');
  expect(await res.text()).toBe('abc');
});

test('사진마다 다른 주소를 주고, 올리지 않은 주소는 404다', async () => {
  const file = new File(['x'], 'b.png', { type: 'image/png' });
  const list = await getPresignedUrls('feed', [file, file]);
  expect(new Set(list.map((item) => item.fileUrl)).size).toBe(2);
  expect((await fetch(list[0].fileUrl)).status).toBe(404);
});

test('로그인하지 않으면 올릴 주소를 주지 않는다', async () => {
  getDb().session = null;
  await expect(
    getPresignedUrls('feed', [new File(['x'], 'c.jpg', { type: 'image/jpeg' })])
  ).rejects.toMatchObject({ response: { status: 401 } });
});
