import styled from 'styled-components';

import { color, fontSize, fontWeight, media, radius } from '@/styles/system';
import { visuallyHidden } from '@/styles/visuallyHidden';

// 모양은 확정 시안 profile-v1. 좁은 한 단이다.
export const Main = styled.main`
  max-width: 560px;
  margin: 0 auto;
  padding: 36px 40px 56px;
  color: ${color.text};
  line-height: normal;
  word-break: keep-all;

  ${media.mobile} {
    padding: 24px 16px 40px;
  }
`;

export const Title = styled.h1`
  margin: 0 0 28px;
  font-size: ${fontSize.display};
  font-weight: ${fontWeight.black};

  ${media.mobile} {
    font-size: ${fontSize.title2};
  }
`;

export const Fields = styled.form`
  display: flex;
  flex-direction: column;
  gap: 24px;
`;

export const Photo = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;

  img {
    flex: none;
    width: 72px;
    height: 72px;
    border-radius: ${radius.circle};
    background: ${color.surfaceSub};
    object-fit: cover;
  }
`;

export const PhotoActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0 14px;
`;

// 글자 버튼(Button의 text)과 같은 모양의 파일 고르기. 입력칸은 숨기고 label이 버튼 노릇을 한다.
export const PhotoPick = styled.label`
  display: inline-flex;
  align-items: center;
  height: 28px;
  color: ${color.textSub};
  font-size: ${fontSize.caption};
  font-weight: ${fontWeight.semibold};
  cursor: pointer;

  ${media.hover} {
    &:hover {
      color: ${color.text};
    }
  }

  &:focus-within {
    outline: 2px solid ${color.text};
    outline-offset: 2px;
  }

  input {
    ${visuallyHidden}
  }

  /* 보내는 동안은 고를 수 없다. 꺼진 버튼과 같은 흐림 */
  &:has(input:disabled) {
    cursor: default;
    opacity: 0.4;
  }
`;

export const Fail = styled.p`
  margin: 0;
  color: ${color.danger};
  font-size: ${fontSize.body3};
`;

// 팩 고치기의 버튼 줄과 같다: 마지막 버튼이 남은 폭을 채운다.
export const Actions = styled.div`
  display: flex;
  gap: 10px;
  margin-top: 16px;

  > :last-child {
    flex: 1;
  }
`;
