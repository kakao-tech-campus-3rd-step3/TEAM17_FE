import { Link } from 'react-router-dom';
import styled, { css, keyframes } from 'styled-components';

import { color, fontSize, fontWeight, media, radius, shade } from '@/styles/system';

export type ButtonVariant = 'primary' | 'solid' | 'outline' | 'text';
export type ButtonSize = 'lg' | 'md' | 'sm';

type Look = { $variant: ButtonVariant; $size: ButtonSize };

// 바탕, 글자, hover, 눌림. 상태 모양은 설계 문서 8.1의 표 그대로다.
const VARIANTS = {
  primary: {
    base: css`
      background: ${color.brand};
      color: ${color.onFill};
    `,
    hover: css`
      background: ${color.brandHover};
    `,
    active: css`
      background: ${color.brandPressed};
    `,
  },
  solid: {
    base: css`
      background: ${color.text};
      color: ${color.onFill};
    `,
    hover: css`
      background: ${shade.solidHover};
    `,
    active: css`
      background: ${shade.solidPressed};
    `,
  },
  outline: {
    base: css`
      border: 1.5px solid ${color.text};
      background: ${color.surface};
      color: ${color.text};
    `,
    hover: css`
      background: ${color.surfaceSub};
    `,
    active: css`
      background: ${color.surfaceSubHover};
    `,
  },
  text: {
    base: css`
      background: none;
      color: ${color.textSub};
    `,
    hover: css`
      color: ${color.text};
    `,
    active: css`
      color: ${color.text};
    `,
  },
};

const SIZES = {
  lg: css`
    height: 52px;
    padding: 0 24px;
    font-size: ${fontSize.body2};
    font-weight: ${fontWeight.bold};

    ${media.mobile} {
      height: 48px;
      padding: 0 16px;
      font-size: ${fontSize.body3};
    }
  `,
  md: css`
    height: 44px;
    padding: 0 20px;
    font-size: ${fontSize.body3};
    font-weight: ${fontWeight.bold};
  `,
  sm: css`
    height: 40px;
    padding: 0 18px;
    font-size: ${fontSize.body3};
    font-weight: ${fontWeight.semibold};
  `,
};

// text 모양은 크기 옵션 없이 한 가지다.
const TEXT_SIZE = css`
  gap: 4px;
  height: 28px;
  padding: 0;
  font-size: ${fontSize.caption};
  font-weight: ${fontWeight.semibold};
`;

const look = css<Look>`
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: 0;
  border-radius: ${radius.pill};
  white-space: nowrap;
  text-decoration: none;
  cursor: pointer;

  ${({ $variant, $size }) => ($variant === 'text' ? TEXT_SIZE : SIZES[$size])}
  ${({ $variant }) => VARIANTS[$variant].base}

  ${media.hover} {
    &:hover:not(:disabled) {
      ${({ $variant }) => VARIANTS[$variant].hover}
    }
  }

  &:active:not(:disabled) {
    ${({ $variant }) => VARIANTS[$variant].active}
  }

  &:disabled {
    cursor: default;
  }

  /* 보내는 중은 꺼짐과 구분되도록 흐리게 하지 않는다 */
  &:disabled:not([aria-busy='true']) {
    opacity: 0.4;
  }

  /* 눌려 있는 저장·좋아요는 글자를 바꾸지 않고 아이콘 속을 채운다 */
  &[aria-pressed='true'] svg {
    fill: currentColor;
  }
`;

export const StyledButton = styled.button<Look>`
  ${look}
`;

export const StyledLink = styled(Link)<Look>`
  ${look}
`;

// 보내는 중에는 글자가 자리를 지킨 채 보이지 않아 버튼 폭이 그대로다. 접근성 이름도 남는다.
export const Label = styled.span<{ $hidden: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: inherit;
  opacity: ${({ $hidden }) => ($hidden ? 0 : 1)};
`;

const spin = keyframes`
  to {
    transform: rotate(360deg);
  }
`;

export const Spinner = styled.span`
  position: absolute;
  top: 50%;
  left: 50%;
  width: 16px;
  height: 16px;
  margin: -8px 0 0 -8px;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: ${radius.circle};
  animation: ${spin} 0.8s linear infinite;

  ${media.reducedMotion} {
    animation: none;
  }
`;
