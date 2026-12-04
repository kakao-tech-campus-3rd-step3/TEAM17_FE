import styled from 'styled-components';

import { color, media } from '@/styles/system';
import { visuallyHidden } from '@/styles/visuallyHidden';

// 답글은 프로필(34px)과 간격(12px)만큼 들인다. 답글의 프로필과 답글 입력칸이 댓글 글과 같은 선에 온다.
const INDENT = '46px';

// 모양은 확정 시안 pack-detail-v4c의 댓글 입력 알약과 댓글 줄. 시안에 없는 답글·좋아요 버튼은
// 스펙대로 작은 회색 글자 버튼이다.
export const Form = styled.form`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 8px 8px 22px;
  border: 1.5px solid ${color.line};
  border-radius: 999px;
`;

export const HiddenLabel = styled.label`
  ${visuallyHidden}
`;

// iOS는 글자가 16px보다 작은 입력칸에 초점이 가면 화면을 확대하므로 모바일에서는 16px로 둔다.
export const Input = styled.input`
  flex: 1;
  min-width: 0;
  padding: 0;
  border: 0;
  background: none;
  color: ${color.text};
  font-size: 15px;

  &::placeholder {
    color: ${color.textHint};
  }

  ${media.mobile} {
    font-size: 16px;
  }
`;

// 시안 댓글 줄의 좌우 4px는 목록에 둔다. 답글 줄이 4px를 한 번 더 들이지 않는다.
export const List = styled.ul`
  margin: 0;
  padding: 0 4px;
  list-style: none;
`;

export const Replies = styled.ul`
  margin: 0 0 0 ${INDENT};
  padding: 0;
  list-style: none;
`;

export const ReplyBox = styled.div`
  margin: 12px 0 0 ${INDENT};
`;

export const Line = styled.div`
  display: flex;
  gap: 12px;
  padding-top: 18px;
  font-size: 15px;
  line-height: 1.55;
`;

export const Avatar = styled.img`
  flex: none;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: ${color.surfaceSubHover};
  object-fit: cover;
`;

export const Body = styled.div`
  flex: 1;
  min-width: 0;
`;

// 닉네임과 댓글은 사용자가 쓴 글이다. keep-all은 띄어쓰기 없는 긴 글에서 줄을 바꾸지 않아
// 칸 밖으로 넘치므로, 넘칠 때만 아무 데서나 줄을 바꾼다.
export const Name = styled.b`
  display: block;
  margin-bottom: 2px;
  font-size: 14px;
  overflow-wrap: anywhere;
`;

export const Text = styled.p`
  margin: 0;
  overflow-wrap: anywhere;
`;

// 지운 댓글의 자리. 프로필 동그라미(34px)의 가운데에 글 한 줄이 오게 위를 띄운다.
export const Gone = styled.p`
  margin: 0;
  padding-top: 6px;
  color: ${color.textSub};
`;

export const Actions = styled.div`
  display: flex;
  gap: 12px;
  margin-top: 2px;
`;
