// 이 탭에서 이 사이트 안의 앞 기록이 있는지. React Router가 history.state에 넣는 idx를 본다.
// replace 이동은 idx를 그대로 두므로, 로그인이나 주소 바꾸기를 거쳐 들어온 첫 기록도 0이다.
export const hasHistory = (): boolean =>
  ((window.history.state as { idx?: number } | null)?.idx ?? 0) > 0;
