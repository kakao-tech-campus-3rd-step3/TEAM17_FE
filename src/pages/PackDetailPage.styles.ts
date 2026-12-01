import styled from 'styled-components';

import { color, media } from '@/styles/system';

// 모양은 확정 시안 pack-detail-v4c. 본문 최대 폭 1160px, 좌우 여백 40px(모바일 16px).
// 줄 높이·줄바꿈·숫자 폭은 시안의 기본값으로, GlobalStyle의 body 값(line-height 1.5)을 덮는다.
export const Main = styled.main`
  max-width: 1160px;
  margin: 0 auto;
  padding: 8px 40px 80px;
  color: ${color.text};
  line-height: normal;
  word-break: keep-all;
  font-variant-numeric: tabular-nums;

  ${media.mobile} {
    padding: 4px 16px 40px;
  }
`;

// 경로는 링크가 아닌 글자다. 팩 이름은 사용자가 쓴 글이라 넘칠 때만 아무 데서나 줄을 바꾼다.
// 취미 이름과 "/"는 줄어들지도 줄을 바꾸지도 않아서, 팩 이름이 길어도 한 글자씩 세로로 쪼개지지 않는다.
// 셋은 글자 크기가 같아 한 줄일 때는 가운데 맞춤과 같고, 이름이 여러 줄이면 첫 줄에 맞춘다.
export const Crumb = styled.p`
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin: 0;
  font-size: 14px;
  color: ${color.textSub};
  overflow-wrap: anywhere;

  span {
    flex: none;
    white-space: nowrap;
  }

  b {
    color: ${color.text};
    font-weight: 600;
  }
`;
