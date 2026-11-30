import ErrorUI from '@/components/common/ErrorUI';
import Skeleton from '@/components/common/Skeleton';
import Hero from '@/components/home/Hero';
import HobbyBrowse from '@/components/home/HobbyBrowse';
import HobbyPackRows from '@/components/home/HobbyPackRows';
import HomeReviews from '@/components/home/HomeReviews';
import { useFeeds } from '@/hooks/useFeeds';
import { useStarterPack } from '@/hooks/useStarterPacks';
import { countReviewsByPack } from '@/utils/packReviews';

import { Loading, Main } from '@/pages/Home.styles';

// 히어로는 데이터와 상관없이 늘 같은 자리에 둔다. 다시 그려지면 진입 모션이 또 돈다.
// 받는 중인지는 받은 것이 있는지(loaded)로 정한다. 첫 요청이 오프라인으로 멈춰 있어도 가격 없는 칸 대신
// 로딩을 보인다. 후기는 받거나 실패할 때까지 기다리고, 실패하면 후기 수와 후기 섹션 없이 그린다.
// 다시 받기(돌아오기, 재연결)에 실패해도 받아 둔 팩은 남으므로, 보여 줄 팩이 없을 때만 오류 화면을 낸다.
export default function Home() {
  const { starterPack: packs, loaded, error, refresh } = useStarterPack();
  const { feeds, loaded: feedsLoaded, error: feedsError } = useFeeds();

  return (
    <Main>
      <Hero />
      {error && !loaded ? (
        <ErrorUI type="unknown" message={error} onRetry={refresh} />
      ) : !loaded || (!feedsLoaded && !feedsError) ? (
        <Loading aria-busy="true">
          <Skeleton width="240px" height="36px" />
          <Skeleton height="240px" borderRadius="24px" />
        </Loading>
      ) : (
        <>
          <HobbyBrowse packs={packs} />
          <HobbyPackRows packs={packs} reviewCounts={countReviewsByPack(feeds)} />
          <HomeReviews reviews={feeds} packs={packs} />
        </>
      )}
    </Main>
  );
}
