import { Link } from 'react-router-dom';
import styled from 'styled-components';

import { tokens } from '@/styles/tokens';

const MOBILE = '@media (max-width: 768px)';

// 모양은 확정 시안 home-v5의 후기 카드. 모바일은 pack-detail-v4c의 후기처럼 한 칸이다.
// 1024px 이하에서 세 칸이면 팩 알약에 팩 이름이 들어갈 자리가 없어서(769px에서 0~9px) 두 칸으로 줄인다.
export const Cards = styled.ul`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
  margin: 0;
  padding: 0;
  list-style: none;

  @media (max-width: 1024px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  ${MOBILE} {
    grid-template-columns: minmax(0, 1fr);
  }
`;

export const Card = styled.li`
  display: flex;
  flex-direction: column;
  padding: 26px 26px 22px;
  border-radius: 24px;
  background: ${tokens.palette.board};
`;

// 내용과의 간격(12px)을 태그 쪽에 둬서, 태그가 없으면 간격도 없다.
export const Tag = styled.span`
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  height: 26px;
  margin-bottom: 12px;
  padding: 0 10px;
  border-radius: 999px;
  background: #fff;
  font-size: 12px;
  font-weight: 600;
  color: ${tokens.palette.brown};
  white-space: nowrap;
`;

// 사용자가 쓴 글이다. 홈의 keep-all은 띄어쓰기 없는 긴 글(ㅋㅋㅋ…, 주소)에서 줄을 바꾸지 않아
// 카드 밖으로 넘치므로, 넘칠 때만 아무 데서나 줄을 바꾼다.
export const Quote = styled.p`
  margin: 0;
  font-size: 16px;
  font-weight: 500;
  line-height: 1.6;
  color: ${tokens.palette.ink};
  overflow-wrap: anywhere;
`;

export const Who = styled.div`
  margin-top: 14px;
  font-size: 13px;
  color: ${tokens.palette.brown};
  overflow-wrap: anywhere;
`;

export const PackPill = styled(Link)`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 18px;
  padding: 10px;
  border-radius: 999px;
  background: #fff;
  color: ${tokens.palette.ink};
  text-decoration: none;
`;

// 사진도 취미 색도 없으면 board 바탕만 보인다.
export const Thumb = styled.span`
  flex: none;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: ${tokens.palette.board};
  overflow: hidden;

  > img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

export const PackName = styled.b`
  font-size: 13px;
  font-weight: 700;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

export const PackTotal = styled.span`
  margin-left: auto;
  padding-right: 8px;
  font-size: 13px;
  font-weight: 800;
  white-space: nowrap;
`;
