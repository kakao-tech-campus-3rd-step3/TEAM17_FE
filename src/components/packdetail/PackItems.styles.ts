import styled from 'styled-components';

import { tokens } from '@/styles/tokens';

const MOBILE = '@media (max-width: 768px)';

// 모양은 확정 시안 pack-detail-v4c: 섹션 위 72px(모바일 48px), 머리 아래 14px, 제목 28px/900(모바일 22px).
export const Section = styled.section`
  margin-top: 72px;

  ${MOBILE} {
    margin-top: 48px;
  }
`;

export const Head = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 14px;
`;

export const Title = styled.h2`
  margin: 0;
  font-size: 28px;
  font-weight: 900;

  ${MOBILE} {
    font-size: 22px;
  }
`;

export const Basis = styled.span`
  font-size: 14px;
  font-weight: 600;
  color: ${tokens.palette.brown};
`;

export const List = styled.ul`
  margin: 0;
  padding: 0;
  list-style: none;
  border-top: 2px solid ${tokens.palette.ink};
`;

// 이름·구매처 | 가격 | ↗ 세 칸. 가격이나 링크가 없어도 칸 자리는 그대로다.
export const Item = styled.li`
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto 44px;
  gap: 20px;
  align-items: center;
  min-height: 72px;
  border-bottom: 1px solid #f1e4d9;

  ${MOBILE} {
    gap: 12px;
    min-height: 64px;
  }
`;

// 데스크톱은 이름 옆에, 모바일은 이름 아래에 구매처 태그가 온다.
export const ItemMain = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;

  ${MOBILE} {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }
`;

// 한 줄, 넘치면 말줄임(시안). 모바일의 세로 배치에서도 칸 폭을 넘지 않게 max-width를 둔다.
export const ItemName = styled.span`
  max-width: 100%;
  font-size: 17px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;

  ${MOBILE} {
    font-size: 16px;
  }
`;

// 모르는 쇼핑몰은 호스트 이름이 태그가 되므로 길 수 있다. 한 줄로 두고 칸보다 길면 말줄임한다.
export const StoreTag = styled.span`
  flex: none;
  max-width: 100%;
  height: 26px;
  padding: 0 10px;
  border-radius: 999px;
  background: ${tokens.palette.board};
  color: ${tokens.palette.brown};
  font-size: 12px;
  font-weight: 700;
  line-height: 26px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;

  ${MOBILE} {
    height: 22px;
    padding: 0 8px;
    font-size: 11px;
    line-height: 22px;
  }
`;

export const ItemPrice = styled.span`
  font-size: 18px;
  font-weight: 800;
  white-space: nowrap;

  ${MOBILE} {
    font-size: 16px;
  }
`;

export const ItemLink = styled.a`
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border: 1.5px solid ${tokens.palette.ink};
  border-radius: 50%;
  color: ${tokens.palette.ink};
`;
