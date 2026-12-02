import styled, { css } from 'styled-components';

import { color, fontSize, fontWeight, media, radius } from '@/styles/system';
import { visuallyHidden } from '@/styles/visuallyHidden';

// 모양은 후기 설계 6.5. wide는 섹션 머리 아래(데스크톱 두 칸), card는 카드 안(사진 고르기 한 줄).
export const Form = styled.form<{ $layout: 'wide' | 'card' }>`
  display: grid;
  gap: 16px;

  ${({ $layout }) =>
    $layout === 'wide'
      ? css`
          grid-template-columns: 160px minmax(0, 1fr);
          margin-bottom: 20px;
          padding: 18px;
          border: 1.5px solid ${color.text};
          border-radius: ${radius.panel};

          ${media.mobile} {
            grid-template-columns: minmax(0, 1fr);
          }
        `
      : css`
          grid-template-columns: minmax(0, 1fr);
          padding: 18px 20px 20px;
        `}
`;

const slot = css<{ $layout: 'wide' | 'card' }>`
  position: relative;
  border-radius: 18px;
  overflow: hidden;

  ${({ $layout }) =>
    $layout === 'wide'
      ? css`
          aspect-ratio: 1;

          ${media.mobile} {
            aspect-ratio: auto;
            height: 56px;
          }
        `
      : css`
          height: 56px;
        `}
`;

export const Pick = styled.label<{ $layout: 'wide' | 'card' }>`
  ${slot}
  display: grid;
  place-items: center;
  border: 1.5px dashed ${color.lineStrong};
  color: ${color.textSub};
  font-size: ${fontSize.caption};
  font-weight: ${fontWeight.semibold};
  text-align: center;
  cursor: pointer;

  &:focus-within {
    outline: 2px solid ${color.text};
    outline-offset: 2px;
  }

  input {
    ${visuallyHidden}
  }
`;

export const Preview = styled.div<{ $layout: 'wide' | 'card' }>`
  ${slot}
  background: ${color.surfaceSubHover};

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;

export const RemovePhoto = styled.button`
  position: absolute;
  top: 8px;
  right: 8px;
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 0;
  border-radius: ${radius.circle};
  background: ${color.text};
  color: ${color.onFill};
  cursor: pointer;
`;

export const Fields = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
`;

export const Actions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 10px;
`;
