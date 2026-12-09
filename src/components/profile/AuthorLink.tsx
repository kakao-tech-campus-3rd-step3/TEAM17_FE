import { ROUTE_PATHS } from '@/constants/routePaths';
import { USER_CONSTANTS } from '@/constants/User';
import { useAuth } from '@/hooks/useAuth';

import type { ReactNode } from 'react';

import { AuthorAnchor } from './Profile.styles';

type AuthorLinkProps = {
  userId: number;
  // 작성자 이름. 탈퇴한 회원이면 링크를 걸지 않는다
  name: string;
  // 이름 링크 옆의 사진처럼 같은 곳으로 가는 두 번째 링크. 화면 읽기와 탭 순서에서 뺀다
  decorative?: boolean;
  children: ReactNode;
};

// 작성자를 그 회원의 페이지로 잇는다(프로필 설계 6.4). 내 글이면 마이페이지의 내가 올린 팩으로 간다.
export function AuthorLink({ userId, name, decorative, children }: AuthorLinkProps) {
  const { user } = useAuth();
  if (name === USER_CONSTANTS.WITHDRAWN_NAME) return <>{children}</>;

  const to =
    user?.userId === userId ? `${ROUTE_PATHS.myPage}?tab=mine` : ROUTE_PATHS.member(userId);
  return (
    <AuthorAnchor to={to} {...(decorative && { 'aria-hidden': true, tabIndex: -1 })}>
      {children}
    </AuthorAnchor>
  );
}
