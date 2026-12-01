import { Link } from 'react-router-dom';
import styled from 'styled-components';

import { color, media } from '@/styles/system';

export const PackGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 24px;

  ${media.mobile} {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 20px 12px;
  }
`;

export const Card = styled(Link)`
  min-width: 0;
  color: ${color.text};
  text-decoration: none;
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
