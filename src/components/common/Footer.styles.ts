import styled from 'styled-components';

import { tokens } from '@/styles/tokens';

export const Wrap = styled.footer`
  display: flex;
  gap: 20px;
  margin-top: 80px;
  padding: 28px 40px;
  border-top: 1px solid #f0e2d6;
  font-size: 13px;
  color: #8a8a8a;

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
