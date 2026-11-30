import { Link } from 'react-router-dom';
import styled from 'styled-components';

import { tokens } from '@/styles/tokens';

// 확정 시안 home-v5의 "전체보기" 알약
export const MoreLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  height: 40px;
  padding: 0 18px;
  border: 1.5px solid ${tokens.palette.ink};
  border-radius: 999px;
  font-size: 14px;
  font-weight: 600;
  color: ${tokens.palette.ink};
  text-decoration: none;
`;
