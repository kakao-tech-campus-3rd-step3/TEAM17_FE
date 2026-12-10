import type { ReactNode } from 'react';
import type { Hobby } from '@/constants/categories';

import { Action, Avatar, Bio, Hobbies, Name, Profile, Who } from './Profile.styles';
import defaultProfile from '@/assets/defaultProfile.png';

type ProfileHeaderProps = {
  nickname: string;
  // 없으면 빈 글자. 기본 그림을 보인다
  profileImageUrl: string;
  // 없으면 빈 글자. 소개 줄을 그리지 않는다
  bio: string;
  // null이면 아직 세지 못한 것. null이거나 비면 취미 줄을 그리지 않는다
  hobbies: Hobby[] | null;
  // 줄 오른쪽 끝에 두는 버튼(마이페이지의 "프로필 고치기")
  action?: ReactNode;
};

// 프로필 줄(프로필 설계 6.2). 마이페이지와 남의 페이지가 같이 쓴다. 닉네임이 그 화면의 h1이다.
export function ProfileHeader({
  nickname,
  profileImageUrl,
  bio,
  hobbies,
  action,
}: ProfileHeaderProps) {
  return (
    <Profile>
      <Avatar src={profileImageUrl || defaultProfile} alt="" />
      <Who>
        <Name>{nickname}</Name>
        {bio && <Bio>{bio}</Bio>}
        {hobbies && hobbies.length > 0 && (
          <Hobbies aria-label="취미">
            {hobbies.map((hobby) => (
              <li key={hobby.id}>{hobby.name}</li>
            ))}
          </Hobbies>
        )}
      </Who>
      {action && <Action>{action}</Action>}
    </Profile>
  );
}
