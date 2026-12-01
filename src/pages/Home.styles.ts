import styled from 'styled-components';

import { media } from '@/styles/system';

// 본문 최대 폭 1360px, 좌우 여백 40px(모바일 16px). 위 여백은 히어로가 이미 갖고 있다.
// 줄 높이·줄바꿈·숫자 폭은 시안의 기본값으로, GlobalStyle의 body 값(line-height 1.5)을 덮는다.
export const Main = styled.main`
  max-width: 1360px;
  margin: 0 auto;
  padding: 0 40px 56px;
  line-height: normal;
  word-break: keep-all;
  font-variant-numeric: tabular-nums;

  ${media.mobile} {
    padding: 0 16px 56px;
  }
`;

// 받는 동안 섹션 자리(제목 아래 내용)를 잡아 둔다.
export const Loading = styled.div`
  display: flex;
  flex-direction: column;
  gap: 22px;
  margin-top: 64px;
`;
