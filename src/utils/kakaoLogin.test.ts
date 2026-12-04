// @vitest-environment jsdom
import { afterEach, expect, test, vi } from 'vitest';

import { kakaoAuthorizeUrl } from '@/utils/kakaoLogin';

afterEach(() => {
  vi.unstubAllEnvs();
  document.cookie = 'kakao_state=; Path=/; Max-Age=0';
});

const stubKakao = () => {
  vi.stubEnv('VITE_KAKAO_CLIENT_ID', 'kakao-id');
  vi.stubEnv('VITE_KAKAO_REDIRECT_URI', 'https://example.com/api/auth/kakao/callback');
};

test('카카오 주소의 state에 확인 값과 가려던 경로가 담기고, 확인 값이 쿠키와 같다', () => {
  stubKakao();

  const url = new URL(kakaoAuthorizeUrl('/mypage?tab=mine&from=a')!);
  const state = url.searchParams.get('state')!;
  const nonce = state.slice(0, state.indexOf(':'));

  expect(url.origin + url.pathname).toBe('https://kauth.kakao.com/oauth/authorize');
  expect(url.searchParams.get('client_id')).toBe('kakao-id');
  expect(url.searchParams.get('redirect_uri')).toBe('https://example.com/api/auth/kakao/callback');
  expect(url.searchParams.get('response_type')).toBe('code');
  expect(nonce.length).toBeGreaterThanOrEqual(16);
  expect(state).toBe(`${nonce}:/mypage?tab=mine&from=a`);
  expect(document.cookie).toContain(`kakao_state=${nonce}`);
});

test('누를 때마다 확인 값이 새로 만들어진다', () => {
  stubKakao();
  const first = new URL(kakaoAuthorizeUrl('/')!).searchParams.get('state');
  const second = new URL(kakaoAuthorizeUrl('/')!).searchParams.get('state');
  expect(first).not.toBe(second);
});

test('카카오 설정값이 없으면 주소를 만들지 않고 쿠키도 두지 않는다', () => {
  vi.stubEnv('VITE_KAKAO_CLIENT_ID', '');
  vi.stubEnv('VITE_KAKAO_REDIRECT_URI', '');
  expect(kakaoAuthorizeUrl('/')).toBeNull();
  expect(document.cookie).not.toContain('kakao_state');
});
