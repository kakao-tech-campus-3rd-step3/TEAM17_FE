import { User as UserIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import { HobbyIcon } from '@/components/pack/HobbyVisual';
import { HOBBIES } from '@/constants/categories';
import { ROUTE_PATHS } from '@/constants/routePaths';
import { useActiveHobbyId } from '@/hooks/useActiveHobbyId';
import { useAuth } from '@/hooks/useAuth';
import { buildListPath } from '@/utils/listParams';

import {
  Bar,
  Logo,
  Menu,
  MenuLink,
  ProfileButton,
  Right,
  TextButton,
  TextLink,
} from '@/components/common/Header.styles';

export default function Header() {
  const { isLogin, loading, logout } = useAuth();
  const navigate = useNavigate();
  const activeId = useActiveHobbyId();

  return (
    <Bar>
      <Logo to={ROUTE_PATHS.home}>
        <HobbyIcon name="wrench" />
        장비빨
      </Logo>
      {/* NavLink는 search를 보지 않아 여섯 개가 모두 활성이 되므로 Link에 aria-current를 직접 준다 */}
      <Menu aria-label="취미">
        {HOBBIES.map((hobby) => (
          <MenuLink
            key={hobby.id}
            to={buildListPath(hobby)}
            aria-current={hobby.id === activeId ? 'page' : undefined}
          >
            {hobby.name}
          </MenuLink>
        ))}
      </Menu>
      {/* 세션 확인 중에는 비워 둔다. 로그인한 사람에게 "로그인"이 잠깐 보였다 바뀌지 않게 한다. */}
      <Right>
        {loading ? null : isLogin ? (
          <>
            <TextButton type="button" onClick={logout}>
              로그아웃
            </TextButton>
            <ProfileButton
              type="button"
              aria-label="프로필 열기"
              onClick={() => navigate(ROUTE_PATHS.myPage)}
            >
              <UserIcon size={16} />
            </ProfileButton>
          </>
        ) : (
          <TextLink to={ROUTE_PATHS.login}>로그인</TextLink>
        )}
      </Right>
    </Bar>
  );
}
