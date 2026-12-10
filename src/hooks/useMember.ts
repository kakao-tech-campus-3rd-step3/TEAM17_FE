import { useQuery } from '@tanstack/react-query';

import { getMember } from '@/api/auth';
import { QUERY_KEYS } from '@/constants/queryKeys';
import { createUserFriendlyMessage, parseAxiosError } from '@/utils/errorHandling';

// 회원 한 명의 공개 정보(프로필 설계 5.2). 모양은 useStarterPackById와 같다.
export function useMember(userId: number) {
  const {
    data: member,
    error,
    refetch,
  } = useQuery({
    queryKey: QUERY_KEYS.members.detail(userId),
    queryFn: () => getMember(userId),
    retry: false,
    refetchOnWindowFocus: false,
  });

  return {
    member,
    // 응답을 받았는지. 다시 받기에 실패해도 받아 둔 응답은 남는다.
    loaded: member !== undefined,
    // 마지막 응답이 404였는지(없는 회원, 탈퇴한 회원). 다른 오류와 나눠 404 화면을 보이려고 쓴다.
    notFound: error ? parseAxiosError(error).status === 404 : false,
    error: error
      ? createUserFriendlyMessage(parseAxiosError(error), '회원 정보를 불러오지 못했습니다.')
      : null,
    refresh: () => void refetch(),
  };
}
