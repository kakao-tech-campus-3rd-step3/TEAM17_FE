import { Link } from 'react-router-dom';
import styled from 'styled-components';

import { color, media, radius } from '@/styles/system';

export const PackGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 24px;

  ${media.mobile} {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 20px 12px;
  }
`;

// 카드 링크와 저장 버튼을 감싼다. 저장 버튼은 이 칸을 기준으로 놓는다.
export const Wrap = styled.div`
  position: relative;
  min-width: 0;
`;

export const Card = styled(Link)`
  display: block;
  color: ${color.text};
  text-decoration: none;
`;

// 사진 오른쪽 아래, "구성품" 알약과 같은 높이·여백. 사진은 카드 맨 위의 정사각이라 사진의 아래 끝은
// 카드 폭만큼 내려온 곳이다. 절대 위치의 margin-top 퍼센트는 감싼 칸의 폭이 기준이다(46 = 원 34 + 여백 12).
// 보이는 원보다 누르는 자리를 넓혀 44px로 둔다.
export const Save = styled.button`
  position: absolute;
  top: 0;
  right: 12px;
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  margin-top: calc(100% - 46px);
  padding: 0;
  border: 0;
  border-radius: ${radius.circle};
  background: ${color.surface};
  color: ${color.text};
  cursor: pointer;

  &::after {
    content: '';
    position: absolute;
    inset: -5px;
  }

  svg {
    width: 18px;
    height: 18px;
  }

  /* 저장한 팩은 팩 상세의 저장 버튼처럼 아이콘 속을 채운다 */
  &[aria-pressed='true'] svg {
    fill: currentColor;
  }

  ${media.hover} {
    &:hover {
      background: ${color.surfaceSubHover};
    }
  }

  &:focus-visible {
    outline: 2px solid ${color.text};
    outline-offset: 2px;
  }

  ${media.mobile} {
    right: 8px;
    width: 28px;
    height: 28px;
    margin-top: calc(100% - 36px);

    &::after {
      inset: -8px;
    }

    svg {
      width: 16px;
      height: 16px;
    }
  }
`;

// 사진도 취미도 없으면 회색 바탕만 보인다.
export const Media = styled.div`
  position: relative;
  aspect-ratio: 1;
  border-radius: 28px;
  background: ${color.surfaceSub};
  overflow: hidden;

  > img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  svg {
    opacity: 0.95;
  }

  ${media.mobile} {
    border-radius: 20px;
  }
`;

export const Count = styled.span`
  position: absolute;
  left: 12px;
  bottom: 12px;
  display: inline-flex;
  align-items: center;
  height: 34px;
  padding: 0 14px;
  border-radius: 999px;
  background: ${color.surface};
  font-size: 13px;
  font-weight: 700;
  white-space: nowrap;

  b {
    color: ${color.text};
    font-weight: 800;
  }

  ${media.mobile} {
    left: 8px;
    bottom: 8px;
    height: 28px;
    padding: 0 10px;
    font-size: 12px;
  }
`;

export const Title = styled.div`
  margin-top: 14px;
  font-size: 15px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;

  ${media.mobile} {
    margin-top: 10px;
    font-size: 14px;
  }
`;

export const Total = styled.div`
  margin-top: 2px;
  font-size: 24px;
  font-weight: 900;
  letter-spacing: -0.03em;

  ${media.mobile} {
    font-size: 19px;
  }
`;

export const Stores = styled.div`
  margin-top: 6px;
  font-size: 13px;
  font-weight: 600;
  color: ${color.textSub};

  b {
    color: ${color.text};
    font-weight: 700;
  }

  ${media.mobile} {
    font-size: 12px;
  }
`;

// 닉네임이 길면 닉네임을 말줄임해서 "저장 N"이 밀려나 잘리지 않게 한다.
export const Author = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 8px;
  font-size: 13px;
  color: ${color.textSub};
  white-space: nowrap;
  overflow: hidden;

  img {
    flex: none;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: ${color.surfaceSubHover};
    object-fit: cover;
  }

  b {
    overflow: hidden;
    text-overflow: ellipsis;
    color: ${color.text};
    font-weight: 600;
  }

  span {
    margin-left: auto;
  }

  ${media.mobile} {
    font-size: 12px;
  }
`;
