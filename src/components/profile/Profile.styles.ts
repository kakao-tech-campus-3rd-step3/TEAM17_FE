import { Link } from 'react-router-dom';
import styled from 'styled-components';

import { color, fontSize, fontWeight, media, radius } from '@/styles/system';

// 마이페이지와 남의 페이지가 같이 쓰는 프로필 줄과 탭 줄. 모양은 확정 시안 mypage-v1, profile-v1.
// 닉네임 26/21px는 시안 값이다(글자 토큰 사이 크기).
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

export const Who = styled.div`
  min-width: 0;
`;

export const Name = styled.h1`
  margin: 0;
  font-size: 26px;
  font-weight: ${fontWeight.black};
  overflow-wrap: anywhere;

  ${media.mobile} {
    font-size: 21px;
  }
`;

// 소개는 한 줄로 쓰지만 좁은 화면에서는 줄이 넘어간다. 자르지 않는다.
export const Bio = styled.p`
  margin: 6px 0 0;
  font-size: ${fontSize.body2};
  line-height: 1.5;
  overflow-wrap: anywhere;

  ${media.mobile} {
    font-size: ${fontSize.body3};
  }
`;

// 취미 꼬리표. 글자만 있고 누를 수 없다.
export const Hobbies = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 10px 0 0;
  padding: 0;
  list-style: none;

  li {
    display: inline-flex;
    align-items: center;
    height: 26px;
    padding: 0 10px;
    border-radius: ${radius.pill};
    background: ${color.surfaceSub};
    font-size: ${fontSize.micro};
    font-weight: ${fontWeight.semibold};
    white-space: nowrap;
  }
`;

// 줄 오른쪽 끝 위쪽(팩 상세의 "고치기"와 같은 자리).
export const Action = styled.div`
  flex: none;
  align-self: flex-start;
  margin-left: auto;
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

// 작성자 이름·사진에 거는 링크. 글자 모양은 놓인 자리를 따르고, 밑줄은 올렸을 때와 키보드 초점에서만 보인다.
// 사진과 이름을 함께 감쌀 때 둘 사이 간격이 사라지지 않게 부모의 gap을 물려받는다.
export const AuthorAnchor = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: inherit;
  min-width: 0;
  color: inherit;
  text-decoration: none;

  &:focus-visible {
    text-decoration: underline;
  }

  ${media.hover} {
    &:hover {
      text-decoration: underline;
    }
  }

  /* 사진만 감싼 링크는 줄 높이만큼 늘어나지 않게 한다 */
  &[aria-hidden='true'] {
    flex: none;
    align-self: flex-start;
  }
`;
