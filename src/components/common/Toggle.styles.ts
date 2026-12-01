import styled from 'styled-components';

import { color, fontSize, fontWeight, media, radius } from '@/styles/system';

// 조건 알약(설계 문서 8.2). 꺼짐은 회색 바탕, 켜짐은 주황 바탕이다.
export const Pill = styled.button`
  display: inline-flex;
  align-items: center;
  height: 44px;
  padding: 0 20px;
  border: 0;
  border-radius: ${radius.pill};
  background: ${color.surfaceSub};
  color: ${color.text};
  font-size: ${fontSize.body2};
  font-weight: ${fontWeight.bold};
  white-space: nowrap;
  cursor: pointer;

  &[aria-pressed='true'] {
    background: ${color.brand};
    color: ${color.onFill};
  }

  ${media.hover} {
    &:hover:not(:disabled) {
      background: ${color.surfaceSubHover};
    }

    &[aria-pressed='true']:hover:not(:disabled) {
      background: ${color.brandHover};
    }
  }

  &:disabled {
    opacity: 0.4;
    cursor: default;
  }

  ${media.mobile} {
    flex: none;
    height: 38px;
    padding: 0 16px;
    font-size: ${fontSize.body3};
  }
`;

// 둘 중 하나 고르기(설계 문서 8.3). 회색 알약 안에 선택지가 나란히 있다.
export const Group = styled.div`
  display: inline-flex;
  padding: 4px;
  border-radius: ${radius.pill};
  background: ${color.surfaceSub};
`;

export const Option = styled.button`
  display: inline-flex;
  align-items: center;
  height: 34px;
  padding: 0 14px;
  border: 0;
  border-radius: ${radius.pill};
  background: none;
  color: ${color.textSub};
  font-size: ${fontSize.body3};
  font-weight: ${fontWeight.semibold};
  white-space: nowrap;
  cursor: pointer;

  ${media.hover} {
    &:hover:not(:disabled) {
      color: ${color.text};
    }
  }

  &[aria-pressed='true'],
  &[aria-pressed='true']:hover {
    background: ${color.brand};
    color: ${color.onFill};
  }

  &:disabled {
    opacity: 0.4;
    cursor: default;
  }

  ${media.mobile} {
    height: 28px;
    padding: 0 10px;
    font-size: ${fontSize.micro};
  }
`;
