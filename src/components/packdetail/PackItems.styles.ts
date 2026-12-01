import styled from 'styled-components';

import { color, media } from '@/styles/system';

// 모양은 확정 시안 pack-detail-v4c: 섹션 위 72px(모바일 48px), 머리 아래 14px, 제목 28px/900(모바일 22px).
export const Section = styled.section`
  margin-top: 72px;

  ${media.mobile} {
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

  ${media.mobile} {
    font-size: 22px;
  }
`;

export const Basis = styled.span`
  font-size: 14px;
  font-weight: 600;
  color: ${color.textSub};
`;

export const List = styled.ul`
  margin: 0;
  padding: 0;
  list-style: none;
  border-top: 2px solid ${color.text};
`;

// 이름·구매처 | 가격 | ↗ 세 칸. 가격이나 링크가 없어도 칸 자리는 그대로다.
// 데스크톱은 이름이 여러 줄이 되어도 구매처 태그·가격·↗를 이름의 첫 줄에 맞추므로 모두 위에서부터 놓는다.
// ↗ 높이(40px)가 첫 줄 띠이고, 위아래 15.5px를 더해 한 줄 품목이 시안의 72px(밑줄 포함)다.
// 모바일은 시안처럼 가격·↗를 이름·태그 묶음의 가운데에 맞춘다. 한 줄 품목은 64px이고, 이름이 길면
// 위아래 8px를 두고 늘어난다.
export const Item = styled.li`
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto 44px;
  gap: 20px;
  align-items: start;
  padding-block: 15.5px;
  border-bottom: 1px solid ${color.line};

  ${media.mobile} {
    align-items: center;
    gap: 12px;
    min-height: 64px;
    padding-block: 8px;
  }
`;

// 데스크톱은 이름 옆에, 모바일은 이름 아래에 구매처 태그가 온다.
export const ItemMain = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 12px;
  min-width: 0;

  ${media.mobile} {
    flex-direction: column;
    gap: 4px;
  }
`;

// 품목 이름은 브랜드·모델을 담으므로 자르지 않고 칸 안에서 줄을 바꾼다. 데스크톱은 첫 줄을 40px 띠
// 가운데에 두고 마지막 줄 아래도 같은 만큼 띄운다(1lh는 이 글자의 한 줄 높이).
export const ItemName = styled.span`
  padding-block: calc((40px - 1lh) / 2);
  font-size: 17px;
  font-weight: 600;
  overflow-wrap: anywhere;

  ${media.mobile} {
    padding-block: 0;
    font-size: 16px;
  }
`;

// 모르는 쇼핑몰은 호스트 이름이 태그가 되므로 길 수 있다. 한 줄로 두고 칸보다 길면 말줄임한다.
// 데스크톱은 첫 줄 띠(40px) 가운데에, 모바일은 이름 바로 아래에 둔다.
export const StoreTag = styled.span`
  flex: none;
  max-width: 100%;
  height: 26px;
  margin-top: 7px;
  padding: 0 10px;
  border-radius: 999px;
  background: ${color.surfaceSub};
  color: ${color.text};
  font-size: 12px;
  font-weight: 700;
  line-height: 26px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;

  ${media.mobile} {
    height: 22px;
    margin-top: 0;
    padding: 0 8px;
    font-size: 11px;
    line-height: 22px;
  }
`;

// 데스크톱은 첫 줄 띠(40px) 가운데에 둔다.
export const ItemPrice = styled.span`
  margin-top: calc((40px - 1lh) / 2);
  font-size: 18px;
  font-weight: 800;
  white-space: nowrap;

  ${media.mobile} {
    margin-top: 0;
    font-size: 16px;
  }
`;

export const ItemLink = styled.a`
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border: 1.5px solid ${color.text};
  border-radius: 50%;
  color: ${color.text};

  ${media.hover} {
    &:hover {
      background: ${color.surfaceSub};
    }
  }

  &:active {
    background: ${color.surfaceSubHover};
  }
`;
