import styled from 'styled-components';

import { color, fontSize, fontWeight, radius } from '@/styles/system';
import { visuallyHidden } from '@/styles/visuallyHidden';

// 입력칸(설계 문서 8.4). 한 줄과 여러 줄이 같은 모양이다.
export const Wrap = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

export const Label = styled.label<{ $hidden: boolean }>`
  color: ${color.text};
  font-size: ${fontSize.body3};
  font-weight: ${fontWeight.bold};

  ${({ $hidden }) => $hidden && visuallyHidden}
`;

// iOS는 글자가 16px보다 작은 입력칸에 초점이 가면 화면을 확대하므로 16px로 둔다.
export const Field = styled.input`
  width: 100%;
  height: 52px;
  padding: 0 16px;
  border: 1.5px solid ${color.lineStrong};
  border-radius: ${radius.field};
  background: ${color.surface};
  color: ${color.text};
  font-size: ${fontSize.body1};

  &::placeholder {
    color: ${color.textHint};
  }

  &:focus {
    outline: none;
    border-color: ${color.text};
  }

  &[aria-invalid='true'] {
    border-color: ${color.danger};
  }

  &:disabled {
    background: ${color.surfaceSub};
    color: ${color.textSub};
  }

  &:is(textarea) {
    height: auto;
    min-height: 120px;
    padding: 14px 16px;
    resize: none;
  }
`;

export const Foot = styled.div`
  display: flex;
  gap: 12px;
  font-size: ${fontSize.caption};
`;

export const ErrorText = styled.p`
  margin: 0;
  color: ${color.danger};
`;

export const Count = styled.span`
  margin-left: auto;
  color: ${color.textSub};

  &[data-over='true'] {
    color: ${color.danger};
  }
`;
