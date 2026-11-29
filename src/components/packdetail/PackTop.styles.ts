import styled from 'styled-components';

import { tokens } from '@/styles/tokens';

const MOBILE = '@media (max-width: 768px)';
// 두 단이 한 단이 되는 폭. 한 단에서도 글자 크기는 데스크톱 값이고 사진만 4:3이 된다(시안의 900px 규칙).
// 시안은 900px에서 나누지만, 오른쪽 단이 요약 칸 세 개(합계 290,000원 기준 437px)를 한 줄에 담으려면
// 화면이 1040px은 되어야 해서 그 아래는 한 단으로 둔다.
const ONE_COLUMN = '@media (max-width: 1040px)';

// 모양은 확정 시안 pack-detail-v4c. 왼쪽 사진 단이 조금 더 넓다.
export const Top = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
  gap: 48px;
  align-items: start;
  margin-top: 18px;

  ${ONE_COLUMN} {
    grid-template-columns: minmax(0, 1fr);
    gap: 28px;
  }

  ${MOBILE} {
    gap: 20px;
    margin-top: 12px;
  }
`;

// 사진도 취미 색도 없으면 board 바탕만 보인다.
export const Photo = styled.div`
  aspect-ratio: 1;
  border-radius: 32px;
  background: ${tokens.palette.board};
  overflow: hidden;

  > img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  ${ONE_COLUMN} {
    aspect-ratio: 4 / 3;
  }

  ${MOBILE} {
    border-radius: 24px;
  }
`;

export const Tags = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 16px;
`;

export const Tag = styled.span`
  display: inline-flex;
  align-items: center;
  height: 32px;
  padding: 0 14px;
  border-radius: 999px;
  background: ${tokens.palette.board};
  color: ${tokens.palette.brown};
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
`;

export const Hobby = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-size: 17px;
  font-weight: 900;
`;

// 팩 이름, 닉네임, 설명은 사용자가 쓴 글이다. keep-all은 띄어쓰기 없는 긴 글에서 줄을 바꾸지 않아
// 단 밖으로 넘치므로, 넘칠 때만 아무 데서나 줄을 바꾼다.
export const Title = styled.h1`
  margin: 16px 0 0;
  font-size: 40px;
  font-weight: 900;
  line-height: 1.22;
  letter-spacing: -0.02em;
  overflow-wrap: anywhere;

  ${MOBILE} {
    margin-top: 12px;
    font-size: 28px;
  }
`;

export const Author = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 16px;
  font-size: 14px;

  img {
    flex: none;
    width: 30px;
    height: 30px;
    border-radius: 50%;
    background: ${tokens.palette.apricot};
    object-fit: cover;
  }

  b {
    font-weight: 600;
    overflow-wrap: anywhere;
  }
`;

export const Description = styled.p`
  margin: 20px 0 0;
  font-size: 16px;
  line-height: 1.7;
  color: #333;
  overflow-wrap: anywhere;
`;

// 칸마다 이름(dt)과 값(dd)을 같은 왼쪽 선에 쌓는다. 첫 칸(합계)이 더 넓다.
// 값이 길어 세 칸이 한 줄에 들어가지 않으면 뒤 칸이 다음 줄로 내려간다(단 밖으로 넘치지 않게).
export const Summary = styled.dl`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin: 28px 0 0;

  > div {
    flex: 1;
    padding: 20px 22px;
    border-radius: 24px;
    background: ${tokens.palette.board};
  }

  > div:first-child {
    flex: 1.6;
  }

  dt {
    font-size: 14px;
    font-weight: 600;
    color: ${tokens.palette.brown};
  }

  dd {
    margin: 6px 0 0;
    font-size: 34px;
    font-weight: 900;
    letter-spacing: -0.02em;
    white-space: nowrap;
  }

  ${MOBILE} {
    gap: 8px;
    margin-top: 20px;

    > div {
      padding: 14px;
      border-radius: 18px;
    }

    > div:first-child {
      flex: 1.5;
    }

    dt {
      font-size: 12px;
    }

    dd {
      font-size: 20px;
    }
  }
`;

export const Actions = styled.div`
  display: flex;
  gap: 10px;
  margin-top: 14px;
`;

// 눌린 저장·좋아요는 글자를 바꾸지 않고 아이콘을 채운다.
export const Button = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 54px;
  padding: 0 22px;
  border: 1.5px solid ${tokens.palette.ink};
  border-radius: 999px;
  background: #fff;
  color: ${tokens.palette.ink};
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;

  &[aria-pressed='true'] svg {
    fill: currentColor;
  }

  ${MOBILE} {
    height: 48px;
    padding: 0 16px;
    font-size: 14px;
  }
`;

// 남는 폭을 가져가는 버튼이라, 320px 폭에서는 글자 길이보다 조금 줄어들어 세 버튼이 한 줄에 든다.
export const SaveButton = styled(Button)`
  flex: 1;
  min-width: 0;
  border-color: ${tokens.palette.orange};
  background: ${tokens.palette.orange};
  color: #fff;
`;

// 화면에는 보이지 않고 화면 읽기에만 읽힌다.
export const LiveMessage = styled.p`
  position: absolute;
  width: 1px;
  height: 1px;
  margin: 0;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
`;
