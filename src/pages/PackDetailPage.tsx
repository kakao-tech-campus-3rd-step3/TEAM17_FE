import { Fragment, useLayoutEffect } from 'react';
import { useParams } from 'react-router-dom';

import ErrorUI from '@/components/common/ErrorUI';
import Skeleton from '@/components/common/Skeleton';
import PackComments from '@/components/packdetail/PackComments';
import PackItems from '@/components/packdetail/PackItems';
import PackReviews from '@/components/packdetail/PackReviews';
import PackTop from '@/components/packdetail/PackTop';
import PriceLadder from '@/components/packdetail/PriceLadder';
import { getHobbyById } from '@/constants/categories';
import { useFeeds } from '@/hooks/useFeeds';
import { useStarterPack, useStarterPackById } from '@/hooks/useStarterPacks';
import ErrorPage from '@/pages/404Page';
import { parsePackId } from '@/utils/packId';
import { getLinkedReviews } from '@/utils/packReviews';

import { Crumb, Main } from '@/pages/PackDetailPage.styles';

// 주소의 id가 팩 id가 아니면(parsePackId) 없는 팩이다. 0을 넘겨 요청을 끄고 404 화면을 낸다(GNB도 같은 규칙이다).
// 다시 받기에 실패해도 받아 둔 팩은 남으므로, 보여 줄 팩이 없을 때만 오류 화면을 낸다.
// 팩 내용은 팩 id를 key로 묶는다. 받아 둔 다른 팩으로 바로 넘어가도(상세 → 상세) 팩별 훅과 상태가 새로
// 시작해서, 앞 팩에 보낸 저장·좋아요 요청의 응답이 새 팩에 들어가거나 복사 표시가 넘어오지 않는다.
// 댓글 입력과 열린 답글 칸도 팩마다 새로 시작한다.
// 가격 사다리에 쓰는 팩 전체는 받는 중이거나 받지 못하면 빈 배열이라 사다리만 빠지고 나머지는 그대로다.
// 후기에 쓰는 피드도 같아서, 받는 중이거나 받지 못하면 후기 섹션만 빠진다.
export default function PackDetailPage() {
  const id = parsePackId(useParams().id);
  const { starterPack: pack, loading, error, refresh } = useStarterPackById(id ?? 0);
  const { starterPack: packs } = useStarterPack();
  const { feeds } = useFeeds();

  // 사다리의 줄처럼 화면 아래에서 다른 팩으로 넘어가도 새 팩을 맨 위부터 보인다. 그리기 전에 옮겨서
  // 새 팩이 앞 팩의 스크롤 위치에 한 번 그려졌다가 뛰지 않게 한다.
  useLayoutEffect(() => {
    document.documentElement.scrollTop = 0;
  }, [id]);

  if (id === null) return <ErrorPage />;

  const hobbyName = pack && getHobbyById(pack.categoryId)?.name;

  return (
    <Main>
      {loading ? (
        <div aria-busy="true">
          <Skeleton height="360px" borderRadius="32px" />
        </div>
      ) : error && !pack ? (
        <ErrorUI type="unknown" message={error} onRetry={refresh} />
      ) : (
        pack && (
          <Fragment key={pack.id}>
            <Crumb>
              {hobbyName && (
                <>
                  <span>{hobbyName}</span>
                  <span>/</span>
                </>
              )}
              <b>{pack.name}</b>
            </Crumb>
            <PackTop pack={pack} />
            <PackItems pack={pack} />
            <PriceLadder pack={pack} packs={packs} />
            <PackReviews reviews={getLinkedReviews(feeds, pack.id)} />
            <PackComments packId={pack.id} />
          </Fragment>
        )
      )}
    </Main>
  );
}
