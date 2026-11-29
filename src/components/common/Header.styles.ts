import { Link } from 'react-router-dom';
import styled from 'styled-components';

import { tokens } from '@/styles/tokens';

const MOBILE = '@media (max-width: 768px)';

// 데스크톱은 한 줄(로고·취미 메뉴·오른쪽). 모바일은 첫 줄 로고·오른쪽, 둘째 줄 취미 메뉴(order로 옮긴다).
// 내용은 화면들과 같은 1360px 틀(좌우 40px) 안에 두고, 넓은 화면에서는 남는 폭을 좌우 여백으로 쓴다.
// 줄 높이·줄바꿈은 시안의 기본값으로, GlobalStyle의 body 값(line-height 1.5)을 덮는다.
export const Bar = styled.header`
  display: flex;
  align-items: center;
  gap: 28px;
  height: 76px;
  padding: 0 max(40px, calc((100% - 1360px) / 2 + 40px));
  font-size: 15px;
  font-weight: 600;
  line-height: normal;
  color: ${tokens.palette.ink};
  white-space: nowrap;
  word-break: keep-all;

  ${MOBILE} {
    flex-wrap: wrap;
    gap: 0;
    height: auto;
    padding: 0;
  }
`;

// 휴대폰에서는 링크 칸이 화면 왼쪽 위 끝에 붙어 있으므로 포커스 테두리를 칸 안쪽으로 들여 잘리지 않게 하고,
// 들인 테두리가 글자에 겹치지 않게 오른쪽에 4px를 둔다(오른쪽 칸은 margin-left: auto라 자리가 그대로다).
export const Logo = styled(Link)`
  display: flex;
  align-items: center;
  gap: 8px;
  color: ${tokens.palette.orange};
  font-size: 22px;
  font-weight: 800;
  letter-spacing: -0.04em;
  text-decoration: none;

  svg {
    width: 22px;
    height: 22px;
  }

  ${MOBILE} {
    height: 56px;
    padding: 0 4px 0 16px;
    font-size: 19px;
    outline-offset: -2px;
  }
`;

// 모바일 취미 줄은 가로로 스크롤하고 스크롤바를 숨긴다. scrollbar-width를 모르는 사파리(18.2 전)는
// ::-webkit-scrollbar로 숨긴다.
export const Menu = styled.nav`
  display: flex;
  gap: 22px;

  ${MOBILE} {
    order: 1;
    flex-basis: 100%;
    gap: 20px;
    padding: 4px 16px 12px;
    overflow-x: auto;
    scrollbar-width: none;
    border-bottom: 1px solid #f0e2d6;

    &::-webkit-scrollbar {
      display: none;
    }
  }
`;

export const MenuLink = styled(Link)`
  color: inherit;
  text-decoration: none;

  &[aria-current='page'] {
    color: ${tokens.palette.orange};
    font-weight: 800;
  }
`;

export const Right = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  margin-left: auto;
  font-weight: 500;

  ${MOBILE} {
    height: 56px;
    padding-right: 16px;
  }
`;

export const TextLink = styled(Link)`
  color: inherit;
  text-decoration: none;
`;

export const TextButton = styled.button`
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  cursor: pointer;
`;

export const ProfileButton = styled.button`
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: ${tokens.palette.board};
  color: inherit;
  cursor: pointer;
`;
