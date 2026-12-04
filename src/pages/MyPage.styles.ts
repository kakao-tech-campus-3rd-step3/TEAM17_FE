import styled from 'styled-components';

import { ButtonLink } from '@/components/common/Button';
import { color, fontSize, fontWeight, media, radius } from '@/styles/system';

// 모양은 확정 시안 mypage-v1. 본문 폭과 좌우 여백은 팩 목록 화면과 같다.
// 닉네임 26/21px는 시안 값이다(글자 토큰 사이 크기).
export const Main = styled.main`
  max-width: 1360px;
  margin: 0 auto;
  padding: 36px 40px 56px;
  line-height: normal;
  word-break: keep-all;
  font-variant-numeric: tabular-nums;

  ${media.mobile} {
    padding: 24px 16px 40px;
  }
`;

export const Profile = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
`;

export const Avatar = styled.img`
  flex: none;
  width: 72px;
  height: 72px;
  border-radius: ${radius.circle};
  background: ${color.surfaceSub};
  object-fit: cover;

  ${media.mobile} {
    width: 56px;
    height: 56px;
  }
`;

export const Name = styled.h1`
  margin: 0;
  font-size: 26px;
  font-weight: ${fontWeight.black};

  ${media.mobile} {
    font-size: 21px;
  }
`;

// 휴대폰에서는 알약 줄이 줄바꿈 없이 옆으로 밀린다. 화면 끝까지 밀리도록 본문 여백만큼 바깥으로 넓힌다.
// 스크롤바는 숨긴다(팩 목록의 조건 줄과 같다). scrollbar-width를 모르는 사파리(18.2 전)는 ::-webkit-scrollbar로 숨긴다.
export const Tabs = styled.div`
  display: flex;
  gap: 10px;
  margin: 32px 0 28px;

  & > * {
    flex: none;
  }

  & b {
    font-weight: ${fontWeight.extrabold};
    color: ${color.textSub};
  }

  & [aria-pressed='true'] b {
    color: ${color.onFill};
  }

  ${media.mobile} {
    margin: 24px -16px 20px;
    padding: 0 16px;
    overflow-x: auto;
    scrollbar-width: none;

    &::-webkit-scrollbar {
      display: none;
    }
  }
`;

export const WriteLink = styled(ButtonLink)`
  width: 100%;
  margin-top: 12px;

  ${media.mobile} {
    height: 36px;
    font-size: ${fontSize.caption};
  }
`;

// 회원 탈퇴 자리. 모양은 확정 시안 backend-connect-v1의 ②: 목록 아래 48px, 가는 줄, 줄 아래 20px.
export const Leave = styled.section`
  margin-top: 48px;
  padding-top: 20px;
  border-top: 1px solid ${color.line};
`;

// 팩 상세의 "이 팩을 지울까요?"와 같은 글자 크기와 굵기. 글이 길어 버튼은 아래 줄에 둔다.
export const LeaveConfirm = styled.div`
  font-size: ${fontSize.caption};
  font-weight: ${fontWeight.bold};
  line-height: 1.6;
`;

export const LeaveActions = styled.div`
  display: flex;
  gap: 14px;
  margin-top: 4px;
`;

export const Danger = styled.span`
  color: ${color.danger};
`;

export const LeaveFail = styled.p`
  margin: 6px 0 0;
  font-size: ${fontSize.caption};
  font-weight: ${fontWeight.semibold};
  color: ${color.danger};
`;
