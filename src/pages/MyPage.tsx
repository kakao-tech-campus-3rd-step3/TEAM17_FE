import { useSearchParams } from 'react-router-dom';

import { Button, ButtonLink } from '@/components/common/Button';
import { EmptyState } from '@/components/common/EmptyState';
import ErrorUI from '@/components/common/ErrorUI';
import Skeleton from '@/components/common/Skeleton';
import { TogglePill } from '@/components/common/Toggle';
import PackCard from '@/components/pack/PackCard';
import { ReviewCard } from '@/components/review/ReviewCard';
import { ROUTE_PATHS } from '@/constants/routePaths';
import { useAuth } from '@/hooks/useAuth';
import { useReviews } from '@/hooks/useReviews';
import { useStarterPack } from '@/hooks/useStarterPacks';

import type { ReactNode } from 'react';
import type { PackDetailState } from '@/constants/routePaths';
import type { AuthUser } from '@/types/auth';

import { PackGrid } from '@/components/pack/PackCard.styles';
import { Cards } from '@/components/review/ReviewCard.styles';
import { Avatar, Main, Name, Profile, Tabs, WriteLink } from '@/pages/MyPage.styles';
import defaultProfile from '@/assets/defaultProfile.png';

type MyTab = 'saved' | 'mine' | 'reviews';

const TABS: { key: MyTab; label: string }[] = [
  { key: 'saved', label: '저장한 팩' },
  { key: 'mine', label: '내가 올린 팩' },
  { key: 'reviews', label: '내가 쓴 후기' },
];

const toTab = (value: string | null): MyTab =>
  TABS.find((tab) => tab.key === value)?.key ?? 'saved';

const WRITE_REVIEW: PackDetailState = { writeReview: true };

// 마이페이지(마이페이지 설계 6장). ProtectedRoute 안이라 로그인 회원이 있다.
export default function MyPage() {
  const { user } = useAuth();
  return user ? <MyPageView user={user} /> : null;
}

// 팩은 팩 전부를 받아 작성자·저장 여부로 거르고, 후기는 쓴 회원으로 걸러 받는다.
// 탭은 주소의 ?tab=에 두고 바꿔 이동(replace)한다. 모르는 값이면 저장한 팩이다.
// 받는 동안 뼈대, 받아 둔 것 없이 실패하면 다시 시도(팩 목록 화면과 같다). 수는 받은 뒤에만 붙인다.
function MyPageView({ user }: { user: AuthUser }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const current = toTab(searchParams.get('tab'));
  const select = (tab: MyTab) => setSearchParams({ tab }, { replace: true });

  const packList = useStarterPack();
  const reviewList = useReviews({ memberId: user.userId, size: 100 });
  const packs = packList.starterPack;
  const saved = packs.filter((pack) => pack.isBookmarked);
  const mine = packs.filter((pack) => pack.memberId === user.userId).sort((a, b) => b.id - a.id);
  const counts: Record<MyTab, number | null> = {
    saved: packList.loaded ? saved.length : null,
    mine: packList.loaded ? mine.length : null,
    reviews: reviewList.loaded ? reviewList.reviews.length : null,
  };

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
    body = (
      <div aria-busy="true">
        <Skeleton height="240px" borderRadius="28px" />
      </div>
    );
  } else if (current === 'saved') {
    body =
      saved.length === 0 ? (
        <EmptyState message="아직 저장한 팩이 없어요">
          <ButtonLink variant="outline" size="lg" to={ROUTE_PATHS.home}>
            팩 둘러보기
          </ButtonLink>
        </EmptyState>
      ) : (
        <PackGrid>
          {saved.map((pack) => (
            <div key={pack.id}>
              <PackCard pack={pack} />
              <WriteLink
                variant="outline"
                size="sm"
                to={ROUTE_PATHS.starterPackDetail(pack.id)}
                state={WRITE_REVIEW}
              >
                후기 남기기
              </WriteLink>
            </div>
          ))}
        </PackGrid>
      );
  } else if (current === 'mine') {
    body =
      mine.length === 0 ? (
        <EmptyState message="아직 올린 팩이 없어요">
          <ButtonLink variant="outline" size="lg" to={ROUTE_PATHS.packNew}>
            팩 올리기
          </ButtonLink>
        </EmptyState>
      ) : (
        <PackGrid>
          {mine.map((pack) => (
            <PackCard key={pack.id} pack={pack} />
          ))}
        </PackGrid>
      );
  } else {
    body =
      reviewList.reviews.length === 0 ? (
        <EmptyState message="아직 쓴 후기가 없어요">
          <Button variant="outline" size="lg" onClick={() => select('saved')}>
            저장한 팩 보기
          </Button>
        </EmptyState>
      ) : (
        <Cards>
          {reviewList.reviews.map((review) => (
            <ReviewCard
              key={review.feedId}
              review={review}
              pack={packs.find((pack) => pack.id === review.packId)}
              hobbyTag
            />
          ))}
        </Cards>
      );
  }

  return (
    <Main>
      <title>마이페이지 | 장비빨</title>
      <Profile>
        <Avatar src={user.profileImageUrl || defaultProfile} alt="" />
        <Name>{user.nickname}</Name>
      </Profile>
      <Tabs role="group" aria-label="마이페이지 목록">
        {TABS.map(({ key, label }) => (
          <TogglePill key={key} pressed={current === key} onClick={() => select(key)}>
            {/* flex 항목 끝의 공백은 지워지므로 span 하나로 묶어 이름과 수 사이 공백을 지킨다 */}
            <span>
              {label}
              {counts[key] !== null && (
                <>
                  {' '}
                  <b>{counts[key]}</b>
                </>
              )}
            </span>
          </TogglePill>
        ))}
      </Tabs>
      {body}
    </Main>
  );
}
