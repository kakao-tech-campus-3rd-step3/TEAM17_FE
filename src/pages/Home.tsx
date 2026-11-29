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
export default function Home() {
  const { starterPack: packs, loading: packsLoading, error, refresh } = useStarterPack();
  const { feeds, loading: feedsLoading } = useFeeds();

  return (
    <Main>
      <Hero />
      {packsLoading || feedsLoading ? (
        <Loading aria-busy="true">
          <Skeleton width="240px" height="36px" />
          <Skeleton height="240px" borderRadius="24px" />
        </Loading>
      ) : error ? (
        <ErrorUI type="unknown" message={error} onRetry={refresh} />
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
