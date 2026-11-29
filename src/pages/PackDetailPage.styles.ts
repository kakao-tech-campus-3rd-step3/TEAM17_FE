import styled from 'styled-components';

import { tokens } from '@/styles/tokens';

const MOBILE = '@media (max-width: 768px)';

// 모양은 확정 시안 pack-detail-v4c. 본문 최대 폭 1160px, 좌우 여백 40px(모바일 16px).
// 줄 높이·줄바꿈·숫자 폭은 시안의 기본값으로, GlobalStyle의 body 값(line-height 1.5)을 덮는다.
export const Main = styled.main`
  max-width: 1160px;
  margin: 0 auto;
  padding: 8px 40px 80px;
  color: ${tokens.palette.ink};
  line-height: normal;
  word-break: keep-all;
  font-variant-numeric: tabular-nums;

  ${MOBILE} {
    padding: 4px 16px 40px;
  }
`;

// 경로는 링크가 아닌 글자다. 팩 이름은 사용자가 쓴 글이라 넘칠 때만 아무 데서나 줄을 바꾼다.
export const Crumb = styled.p`
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  font-size: 14px;
  color: #6b6b6b;
  overflow-wrap: anywhere;

  b {
    color: ${tokens.palette.ink};
    font-weight: 600;
  }
`;
