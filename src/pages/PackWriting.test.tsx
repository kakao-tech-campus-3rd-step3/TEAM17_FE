// @vitest-environment jsdom
import { fireEvent, screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, test, vi } from 'vitest';

import { server } from '@/mocks/server';
import PackWriting from '@/pages/PackWriting';
import { setupMockServer } from '@/test/mockServer';
import { renderWithProviders } from '@/test/renderWithProviders';

// 입력 칸들(사진 올리기, 상품 링크 등)은 이 테스트와 상관없어서, 누르면 정해 둔 값을 넘기는 버튼으로 바꾼다.
vi.mock('@/components/pack_feed_writing/ThumbnailImage', () => ({
  default: ({ onChange }: { onChange: (url: string) => void }) => (
    <button onClick={() => onChange('https://example.com/a.jpg')}>사진</button>
  ),
}));
vi.mock('@/components/pack_feed_writing/ContentWriting', () => ({
  default: ({ onChange }: { onChange: (value: string) => void }) => (
    <button onClick={() => onChange('설명')}>설명</button>
  ),
}));
vi.mock('@/components/pack_feed_writing/LinkWriting', () => ({
  default: ({ onChange }: { onChange: (items: object[]) => void }) => (
    <button onClick={() => onChange([{ name: '러닝화', linkUrl: 'https://a.com', imageUrl: '' }])}>
      상품
    </button>
  ),
}));
vi.mock('@/components/pack_feed_writing/HobbyTag', () => ({
  // 러닝(id 3)
  default: ({ onChange }: { onChange: (id: number) => void }) => (
    <button onClick={() => onChange(3)}>취미</button>
  ),
}));
vi.mock('@/components/pack_feed_writing/HashTag', () => ({
  default: ({ onChange }: { onChange: (tags: string[]) => void }) => (
    <button onClick={() => onChange(['러닝'])}>해시태그</button>
  ),
}));
vi.mock('@/components/pack_feed_writing/Price', () => ({
  default: ({ onChange }: { onChange: (value: number) => void }) => (
    <button onClick={() => onChange(90000)}>가격</button>
  ),
}));

setupMockServer();

// 모든 칸을 채워 올린다. 목에는 팩 만들기 핸들러가 없어서 응답을 테스트가 정한다.
const writePack = (response: object) => {
  // 업로드 훅이 성공을 console.info와 alert로 알린다(작성 화면은 3단계에서 다시 만든다).
  vi.spyOn(console, 'info').mockImplementation(() => {});
  vi.spyOn(window, 'alert').mockImplementation(() => {});
  server.use(http.post('*/api/starterPack/packs', () => HttpResponse.json(response)));
  renderWithProviders(<PackWriting />, { route: '/pack-writing', path: '/pack-writing' });

  fireEvent.change(screen.getByRole('textbox'), { target: { value: '새 팩' } });
  ['사진', '설명', '상품', '취미', '해시태그', '가격'].forEach((name) =>
    fireEvent.click(screen.getByRole('button', { name }))
  );
  fireEvent.click(screen.getByRole('button', { name: '스타터팩 업로드하기' }));
};

describe('PackWriting', () => {
  test('올리면 새 팩의 상세로 간다', async () => {
    writePack({ id: 10 });
    expect((await screen.findByTestId('location')).textContent).toBe('/starterpack/10|');
  });

  test('응답에 id가 없으면 고른 취미의 목록으로 간다', async () => {
    writePack({});
    expect((await screen.findByTestId('location')).textContent).toBe(
      '/starterpack?category=running|'
    );
  });
});
