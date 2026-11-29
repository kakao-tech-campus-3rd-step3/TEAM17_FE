import styled from 'styled-components';

import { tokens } from '@/styles/tokens';

// 줄 높이·줄바꿈은 시안의 기본값으로, GlobalStyle의 body 값(line-height 1.5)을 덮는다.
export const Wrap = styled.footer`
  display: flex;
  gap: 20px;
  margin-top: 80px;
  padding: 28px 40px;
  border-top: 1px solid #f0e2d6;
  font-size: 13px;
  line-height: normal;
  color: #8a8a8a;
  word-break: keep-all;

  @media (max-width: 768px) {
    padding: 28px 16px;
  }
`;

export const Brand = styled.b`
  color: ${tokens.palette.orange};
`;

export const Contact = styled.a`
  color: inherit;
  text-decoration: none;
`;
