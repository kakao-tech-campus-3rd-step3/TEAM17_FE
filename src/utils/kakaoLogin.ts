// 카카오 로그인으로 넘어갈 주소를 만든다. 설정값이 없으면 null.
// 확인 값을 kakao_state 쿠키에 넣고 state에 "확인 값:돌아갈 경로"를 담는다. 서버가 돌아온 요청의 state와
// 쿠키를 맞춰 보고, 다르면 로그인시키지 않는다(남이 만든 카카오 로그인 링크로 로그인되는 것을 막는다).
export const kakaoAuthorizeUrl = (returnPath: string): string | null => {
  const clientId = import.meta.env.VITE_KAKAO_CLIENT_ID;
  const redirectUri = import.meta.env.VITE_KAKAO_REDIRECT_URI;
  if (!clientId || !redirectUri) return null;

  const nonce = crypto.randomUUID();
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `kakao_state=${nonce}; Path=/; Max-Age=600; SameSite=Lax${secure}`;

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    state: `${nonce}:${returnPath}`,
  });
  return `https://kauth.kakao.com/oauth/authorize?${params.toString()}`;
};
