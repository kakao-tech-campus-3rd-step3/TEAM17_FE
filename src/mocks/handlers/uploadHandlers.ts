import { http, HttpResponse } from 'msw';

import { getDb, saveDb } from '../db';
import { checkCsrf, unauthorized, getSessionMemberId } from './utils';

// 지금 코드의 업로드 흐름(올릴 주소 받기 → 그 주소로 사진 보내기 → fileUrl로 읽기)을 흉내 낸다.
// 사진은 목 DB에 base64로 둔다. 목 모드의 브라우저 저장소가 차면 그 뒤로는 메모리에만 남는다.
const ORIGIN = 'https://mock-uploads.local';
let issued = 0;

const toBase64 = (bytes: Uint8Array) => {
  let binary = '';
  bytes.forEach((byte) => (binary += String.fromCharCode(byte)));
  return btoa(binary);
};

const fromBase64 = (data: string) => Uint8Array.from(atob(data), (char) => char.charCodeAt(0));

const keyOf = (url: string, prefix: string) => new URL(url).pathname.slice(prefix.length);

export const uploadHandlers = [
  http.post('*/api/s3/presigned-urls', async ({ request }) => {
    const csrf = checkCsrf(request);
    if (csrf) return csrf;
    if (getSessionMemberId() === null) return unauthorized();
    const dirName = new URL(request.url).searchParams.get('dirName') ?? 'etc';
    const { files } = (await request.json()) as { files: { fileName: string }[] };

    return HttpResponse.json(
      files.map(() => {
        const key = `${dirName}/${Date.now()}-${++issued}`;
        return { presignedUrl: `${ORIGIN}/put/${key}`, fileUrl: `${ORIGIN}/files/${key}` };
      })
    );
  }),

  http.put(`${ORIGIN}/put/*`, async ({ request }) => {
    const key = keyOf(request.url, '/put/');
    const bytes = new Uint8Array(await request.arrayBuffer());
    getDb().images[key] = {
      type: request.headers.get('Content-Type') ?? 'application/octet-stream',
      data: toBase64(bytes),
    };
    saveDb();
    return new HttpResponse(null, { status: 200 });
  }),

  http.get(`${ORIGIN}/files/*`, ({ request }) => {
    const image = getDb().images[keyOf(request.url, '/files/')];
    if (!image) return new HttpResponse(null, { status: 404 });
    return new HttpResponse(fromBase64(image.data), { headers: { 'Content-Type': image.type } });
  }),
];
