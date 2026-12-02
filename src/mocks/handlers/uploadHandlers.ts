import { http, HttpResponse } from 'msw';

import { MOCK_UPLOAD_ORIGIN, getImage, putImage } from '../images';
import { checkCsrf, unauthorized, getSessionMemberId } from './utils';

// 지금 코드의 업로드 흐름(올릴 주소 받기 → 그 주소로 사진 보내기 → fileUrl로 읽기)을 흉내 낸다.
// 사진은 base64로 목 DB와 따로 둔다(../images).
const ORIGIN = MOCK_UPLOAD_ORIGIN;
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
    putImage(key, {
      type: request.headers.get('Content-Type') ?? 'application/octet-stream',
      data: toBase64(bytes),
    });
    return new HttpResponse(null, { status: 200 });
  }),

  http.get(`${ORIGIN}/files/*`, ({ request }) => {
    const image = getImage(keyOf(request.url, '/files/'));
    if (!image) return new HttpResponse(null, { status: 404 });
    return new HttpResponse(fromBase64(image.data), { headers: { 'Content-Type': image.type } });
  }),
];
