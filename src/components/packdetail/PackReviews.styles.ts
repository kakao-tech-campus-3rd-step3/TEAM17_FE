import styled from 'styled-components';

import { color } from '@/styles/system';

// 모양은 확정 시안 pack-detail-v4c의 후기 카드. 시안처럼 900px 이하는 한 칸이다.
export const Cards = styled.ul`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
  margin: 0;
  padding: 0;
  list-style: none;

  @media (max-width: 900px) {
    grid-template-columns: minmax(0, 1fr);
  }
`;

export const Card = styled.li`
  border-radius: 28px;
  background: ${color.surfaceSub};
  overflow: hidden;
`;

export const Photo = styled.img`
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
`;

export const Body = styled.div`
  padding: 18px 20px 20px;
`;

// 후기 글과 닉네임은 사용자가 쓴 글이다. keep-all은 띄어쓰기 없는 긴 글에서 줄을 바꾸지 않아
// 카드 밖으로 넘치므로, 넘칠 때만 아무 데서나 줄을 바꾼다.
export const Quote = styled.p`
  margin: 0;
  font-size: 15px;
  line-height: 1.6;
  overflow-wrap: anywhere;
`;

export const Who = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  font-size: 13px;
  color: ${color.textSub};
  overflow-wrap: anywhere;

  img {
    flex: none;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: ${color.surfaceSubHover};
    object-fit: cover;
  }
`;

// 작성자 줄 오른쪽 끝에 좋아요(후기 설계 6.1).
export const Foot = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 12px;

  > :last-child {
    margin-left: auto;
  }
`;

// "고치기·지우기"와 지우기 확인은 같은 자리, 같은 선이다(후기 설계 6.5).
export const Row = styled.div`
  display: flex;
  align-items: center;
  gap: 14px;
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid ${color.line};
  font-size: 13px;
  font-weight: 700;
`;

export const Danger = styled.span`
  color: ${color.danger};
`;
