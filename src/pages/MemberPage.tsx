import { Navigate, useParams, useSearchParams } from 'react-router-dom';

import { EmptyState } from '@/components/common/EmptyState';
import ErrorUI from '@/components/common/ErrorUI';
import Skeleton from '@/components/common/Skeleton';
import PackCard from '@/components/pack/PackCard';
import { ProfileHeader } from '@/components/profile/ProfileHeader';
import { ProfileTabs } from '@/components/profile/ProfileTabs';
import { ReviewCard } from '@/components/review/ReviewCard';
import { ROUTE_PATHS } from '@/constants/routePaths';
import { useAuth } from '@/hooks/useAuth';
import { useMember } from '@/hooks/useMember';
import { useReviews } from '@/hooks/useReviews';
import { useStarterPack } from '@/hooks/useStarterPacks';
import ErrorPage from '@/pages/404Page';
import { hobbiesOf } from '@/utils/memberHobbies';
import { parsePackId } from '@/utils/packId';

import type { ReactNode } from 'react';

import { PackGrid } from '@/components/pack/PackCard.styles';
import { Cards } from '@/components/review/ReviewCard.styles';
import { Main } from '@/pages/MyPage.styles';

type MemberTab = 'packs' | 'reviews';

const TABS: { key: MemberTab; label: string }[] = [
  { key: 'packs', label: '올린 팩' },
  { key: 'reviews', label: '쓴 후기' },
];

const toTab = (value: string | null): MemberTab => (value === 'reviews' ? 'reviews' : 'packs');

const busy = (height: string) => (
  <div aria-busy="true">
    <Skeleton height={height} borderRadius="28px" />
  </div>
);

// 남의 페이지(프로필 설계 6.1, 6.3). 로그인 없이 본다.
// 번호가 아닌 주소는 요청 없이 없는 페이지 화면이다(번호 규칙은 팩 주소와 같다).
// 내 번호면 마이페이지의 같은 탭으로 보낸다. 세션 확인이 끝나기 전에는 내 것인지 모르므로 뼈대만 그린다.
export default function MemberPage() {
  const id = parsePackId(useParams().userId);
  const [searchParams] = useSearchParams();
  const { user, loading } = useAuth();

  if (id === null) return <ErrorPage />;
  if (loading) return <Main>{busy('320px')}</Main>;
  if (user?.userId === id) {
    const myTab = toTab(searchParams.get('tab')) === 'reviews' ? 'reviews' : 'mine';
    return <Navigate to={`${ROUTE_PATHS.myPage}?tab=${myTab}`} replace />;
  }
  return <MemberView id={id} />;
}

// 마이페이지와 같은 방식: 팩은 팩 전부를 받아 작성자로 거르고, 후기는 쓴 회원으로 걸러 받는다.
// 저장한 팩은 본인만 보므로 탭이 없고, 빈 탭에는 문구만 둔다(버튼은 본인만 할 수 있는 일이다).
function MemberView({ id }: { id: number }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const current = toTab(searchParams.get('tab'));
  const select = (tab: MemberTab) => setSearchParams({ tab }, { replace: true });

  const { member, notFound, error, refresh } = useMember(id);
  const packList = useStarterPack();
  const reviewList = useReviews({ memberId: id, size: 100 });
  const allPacks = packList.starterPack;
  const packs = allPacks.filter((pack) => pack.memberId === id).sort((a, b) => b.id - a.id);
  const counts: Record<MemberTab, number | null> = {
    packs: packList.loaded ? packs.length : null,
    reviews: reviewList.loaded ? reviewList.reviews.length : null,
  };

  if (notFound) return <ErrorPage />;
  if (!member) {
    return (
      <Main>
        {error ? <ErrorUI type="unknown" message={error} onRetry={refresh} /> : busy('320px')}
      </Main>
    );
  }

  // 후기 카드는 팩 이름과 링크를 팩 목록에서 찾으므로 후기 탭은 둘 다 받아야 그린다.
  const lists = current === 'reviews' ? [reviewList, packList] : [packList];
  const failed = lists.filter((list) => list.error && !list.loaded);
  let body: ReactNode;
  if (failed.length > 0) {
    body = (
      <ErrorUI
        type="unknown"
        message={failed[0].error ?? undefined}
        onRetry={() => failed.forEach((list) => void list.refresh())}
      />
    );
  } else if (lists.some((list) => !list.loaded)) {
    body = busy('240px');
  } else if (current === 'packs') {
    body =
      packs.length === 0 ? (
        <EmptyState message="아직 올린 팩이 없어요" />
      ) : (
        <PackGrid>
          {packs.map((pack) => (
            <PackCard key={pack.id} pack={pack} />
          ))}
        </PackGrid>
      );
  } else {
    body =
      reviewList.reviews.length === 0 ? (
        <EmptyState message="아직 쓴 후기가 없어요" />
      ) : (
        <Cards>
          {reviewList.reviews.map((review) => (
            <ReviewCard
              key={review.feedId}
              review={review}
              pack={allPacks.find((pack) => pack.id === review.packId)}
              hobbyTag
            />
          ))}
        </Cards>
      );
  }

  return (
    <Main>
      <title>{`${member.nickname} | 장비빨`}</title>
      <ProfileHeader
        nickname={member.nickname}
        profileImageUrl={member.profileImageUrl}
        bio={member.bio}
        hobbies={packList.loaded && reviewList.loaded ? hobbiesOf(packs, reviewList.reviews) : null}
      />
      <ProfileTabs
        label={`${member.nickname}의 목록`}
        tabs={TABS.map((tab) => ({ ...tab, count: counts[tab.key] }))}
        current={current}
        onSelect={select}
      />
      {body}
    </Main>
  );
}
