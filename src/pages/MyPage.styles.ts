import styled from 'styled-components';

import { ButtonLink } from '@/components/common/Button';
import { color, fontSize, fontWeight, media } from '@/styles/system';

// 모양은 확정 시안 mypage-v1. 본문 폭과 좌우 여백은 팩 목록 화면과 같다.
// 프로필 줄과 탭 줄은 components/profile/Profile.styles에 있다.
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
