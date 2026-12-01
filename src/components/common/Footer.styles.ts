import styled from 'styled-components';

import { color, media } from '@/styles/system';

// 내용은 화면들과 같은 1360px 틀(좌우 40px) 안에 두고, 위 줄은 화면 끝까지 긋는다.
// 줄 높이·줄바꿈은 시안의 기본값으로, GlobalStyle의 body 값(line-height 1.5)을 덮는다.
export const Wrap = styled.footer`
  display: flex;
  gap: 20px;
  margin-top: 80px;
  padding: 28px max(40px, calc((100% - 1360px) / 2 + 40px));
  border-top: 1px solid ${color.line};
  font-size: 13px;
  line-height: normal;
  color: ${color.textSub};
  word-break: keep-all;

  ${media.mobile} {
    padding: 28px 16px;
  }
`;

export const Brand = styled.b`
  color: ${color.brand};
`;

export const Contact = styled.a`
  color: inherit;
  text-decoration: none;
`;
