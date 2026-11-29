import { Link } from 'react-router-dom';
import styled from 'styled-components';

import { Chip } from '@/components/pack/HobbyVisual.styles';
import { tokens } from '@/styles/tokens';

const MOBILE = '@media (max-width: 768px)';

// 모양은 확정 시안 hobby-list-v3. 본문 최대 폭 1360px, 좌우 여백 40px(모바일 16px).
// 줄 높이·줄바꿈·숫자 폭은 시안의 기본값으로, GlobalStyle의 body 값(line-height 1.5)을 덮는다.
export const Main = styled.main`
  max-width: 1360px;
  margin: 0 auto;
  padding: 28px 40px 56px;
  line-height: normal;
  word-break: keep-all;
  font-variant-numeric: tabular-nums;

  ${MOBILE} {
    padding: 18px 16px 36px;
  }
`;

// 칩·취미 이름, 팩 수, 정렬 토글이 한 줄이다. 폭이 모자라면 토글이 다음 줄 오른쪽으로 내려간다.
export const Head = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;

  ${MOBILE} {
    gap: 10px;
  }
`;

// HobbyChip은 px 크기 하나만 받으므로 모바일의 36px 칩(모서리 10px)은 여기서 덮는다.
export const Title = styled.h1`
  display: flex;
  align-items: center;
  gap: 14px;
  margin: 0;
  font-size: 32px;
  font-weight: 900;
  letter-spacing: -0.02em;
  color: ${tokens.palette.ink};

  ${MOBILE} {
    gap: 10px;
    font-size: 24px;

    ${Chip} {
      width: 36px;
      height: 36px;
      border-radius: 10px;
    }
  }
`;

export const Meta = styled.p`
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  color: #6b6b6b;

  b {
    color: ${tokens.palette.orange};
    font-weight: 800;
  }

  ${MOBILE} {
    font-size: 13px;
  }
`;

export const SortToggle = styled.div`
  display: inline-flex;
  margin-left: auto;
  padding: 4px;
  border-radius: 999px;
  background: #f4eee9;
`;

export const SortButton = styled.button`
  display: inline-flex;
  align-items: center;
  height: 34px;
  padding: 0 14px;
  border: 0;
  border-radius: 999px;
  background: none;
  font-size: 14px;
  font-weight: 600;
  color: #6b6b6b;
  cursor: pointer;

  &[aria-pressed='true'] {
    background: ${tokens.palette.ink};
    color: #fff;
  }

  ${MOBILE} {
    height: 28px;
    padding: 0 10px;
    font-size: 12px;
  }
`;

// 모바일은 한 줄 가로 스크롤이고 화면 끝까지 닿는다. 스크롤 칸은 바깥으로 나간 포커스 테두리를
// 자르므로 위아래 4px를 칸 안에 두고 바깥 여백을 그만큼 줄인다. 알약 자리는 시안(16px, 20px)과 같다.
// 스크롤바는 숨긴다. scrollbar-width를 모르는 사파리(18.2 전)는 ::-webkit-scrollbar로 숨긴다.
export const Conditions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: 22px 0 28px;

  ${MOBILE} {
    flex-wrap: nowrap;
    margin: 12px -16px 16px;
    padding: 4px 16px;
    overflow-x: auto;
    scrollbar-width: none;

    &::-webkit-scrollbar {
      display: none;
    }
  }
`;

export const Condition = styled.button`
  display: inline-flex;
  align-items: center;
  height: 44px;
  padding: 0 20px;
  border: 0;
  border-radius: 999px;
  background: ${tokens.palette.board};
  font-size: 15px;
  font-weight: 700;
  color: ${tokens.palette.brown};
  white-space: nowrap;
  cursor: pointer;

  &[aria-pressed='true'] {
    background: ${tokens.palette.orange};
    color: #fff;
  }

  ${MOBILE} {
    flex: none;
    height: 38px;
    padding: 0 16px;
    font-size: 14px;
  }
`;

export const Empty = styled.div`
  padding: 40px 0 20px;
`;

export const WriteLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  height: 52px;
  padding: 0 26px;
  border-radius: 999px;
  background: ${tokens.palette.ink};
  color: #fff;
  font-size: 15px;
  font-weight: 700;
  text-decoration: none;
`;
