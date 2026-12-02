import styled from 'styled-components';

import { color, fontSize, fontWeight } from '@/styles/system';

// 빈 화면(후기 설계 6.4, 6.5): 가운데 정렬, 위 28px 아래 8px, 문구와 버튼 사이 14px.
export const Wrap = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  padding: 28px 0 8px;
  text-align: center;
`;

export const Message = styled.p`
  margin: 0;
  color: ${color.text};
  font-size: ${fontSize.title4};
  font-weight: ${fontWeight.extrabold};
`;
