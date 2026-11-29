import { Link } from 'react-router-dom';
import styled from 'styled-components';

import { tokens } from '@/styles/tokens';

const MOBILE = '@media (max-width: 768px)';

// 모양은 확정 시안 home-v5의 취미 둘러보기. 데스크톱 6칸, 모바일 3칸.
export const Tiles = styled.div`
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 16px;

  ${MOBILE} {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
`;

export const Tile = styled(Link)`
  color: inherit;
  text-decoration: none;
`;

// 칸 폭을 따라 정사각이고 모서리는 22%. 마우스를 올리면 4px 떠오른다.
export const TileChip = styled.div`
  aspect-ratio: 1;
  border-radius: 22%;
  overflow: hidden;
  transition: transform 0.2s;

  ${Tile}:hover & {
    transform: translateY(-4px);
  }
`;

export const Name = styled.div`
  margin-top: 12px;
  font-size: 20px;
  font-weight: 800;
  color: ${tokens.palette.ink};
`;

export const Price = styled.div`
  margin-top: 4px;
  font-size: 14px;
  font-weight: 600;
  color: ${tokens.palette.orange};
`;
