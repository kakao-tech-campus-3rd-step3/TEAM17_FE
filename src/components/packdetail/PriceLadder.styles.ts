import { Link } from 'react-router-dom';
import styled, { css } from 'styled-components';

import { Chip } from '@/components/pack/HobbyVisual.styles';
import { tokens } from '@/styles/tokens';

const MOBILE = '@media (max-width: 768px)';

// 모양은 확정 시안 compare-options-v2의 A(가격 사다리). 섹션 위 여백은 pack-detail-v4c의 72px(모바일 48px).
export const Section = styled.section`
  margin-top: 72px;

  ${MOBILE} {
    margin-top: 48px;
  }
`;

// 제목이 좁은 폭에서 줄을 바꿔도 "합계순으로 전체 보기" 알약은 한 줄로 오른쪽에 남는다.
export const Head = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 18px;
`;

export const Title = styled.h2`
  margin: 0;
  font-size: 28px;
  font-weight: 900;
  letter-spacing: -0.02em;

  ${MOBILE} {
    font-size: 21px;
  }
`;

export const MoreLink = styled(Link)`
  display: inline-flex;
  flex: none;
  align-items: center;
  height: 38px;
  padding: 0 16px;
  border: 1.5px solid ${tokens.palette.ink};
  border-radius: 999px;
  color: ${tokens.palette.ink};
  font-size: 13px;
  font-weight: 700;
  text-decoration: none;
  white-space: nowrap;

  ${MOBILE} {
    height: 32px;
    padding: 0 12px;
    font-size: 12px;
  }
`;

export const List = styled.ol`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
`;

export const RowText = styled.span`
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
`;

// 팩 이름은 시안처럼 한 줄로 두고 칸보다 길면 말줄임한다.
export const RowName = styled.span`
  font-size: 16px;
  font-weight: 700;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

export const RowMeta = styled.span`
  font-size: 12px;
  font-weight: 600;
  color: #6b6b6b;
`;

export const Bar = styled.span`
  height: 20px;
  border-radius: 999px;
  background: #f6eee8;
  overflow: hidden;
`;

export const BarFill = styled.span<{ $ratio: number }>`
  display: block;
  width: ${({ $ratio }) => $ratio * 100}%;
  height: 100%;
  border-radius: 999px;
  background: ${tokens.palette.peach};
`;

export const Total = styled.span`
  font-size: 18px;
  font-weight: 900;
  text-align: right;
  white-space: nowrap;
`;

// 이 팩보다 싸면 코발트, 비싸면 갈색, 같으면 보조 글자색
export const Diff = styled.span<{ $diff: number }>`
  font-size: 14px;
  font-weight: 800;
  white-space: nowrap;
  color: ${({ $diff }) =>
    $diff < 0 ? tokens.palette.cobalt : $diff > 0 ? tokens.palette.brown : '#6b6b6b'};
`;

export const CurrentTag = styled.span`
  display: inline-flex;
  align-items: center;
  height: 28px;
  padding: 0 12px;
  border-radius: 999px;
  background: ${tokens.palette.orange};
  color: #fff;
  font-size: 13px;
  font-weight: 800;
  white-space: nowrap;
`;

// 칩 | 이름·구성품·구매처 | 막대 | 합계 | 차이(또는 "이 팩") 다섯 칸. 모바일은 칩 옆에 두 줄
// (이름·합계 / 막대·차이)이고 구성품·구매처를 숨긴다.
const row = css`
  display: grid;
  grid-template-columns: 48px minmax(0, 1.1fr) minmax(0, 1.4fr) 110px 96px;
  gap: 18px;
  align-items: center;
  padding: 12px 18px 12px 12px;
  border-radius: 22px;

  > :last-child {
    justify-self: end;
  }

  ${MOBILE} {
    grid-template-columns: 40px minmax(0, 1fr) auto;
    grid-template-areas:
      'chip name total'
      'chip bar diff';
    gap: 6px 12px;
    padding: 10px 12px 10px 10px;

    ${Chip} {
      grid-area: chip;
      width: 40px;
      height: 40px;
    }

    ${RowText} {
      grid-area: name;
    }

    ${RowMeta} {
      display: none;
    }

    ${Bar} {
      grid-area: bar;
      height: 12px;
    }

    ${Total} {
      grid-area: total;
      font-size: 16px;
    }

    > :last-child {
      grid-area: diff;
    }
  }
`;

export const RowLink = styled(Link)`
  ${row}
  color: ${tokens.palette.ink};
  text-decoration: none;
`;

// 이 팩 줄은 board 바탕에 흰 막대 칸, 주황 막대
export const CurrentRow = styled.div`
  ${row}
  background: ${tokens.palette.board};

  ${Bar} {
    background: #fff;
  }

  ${BarFill} {
    background: ${tokens.palette.orange};
  }
`;
