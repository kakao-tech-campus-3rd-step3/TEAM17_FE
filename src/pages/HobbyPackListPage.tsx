import { useNavigate, useSearchParams } from 'react-router-dom';

import { ButtonLink } from '@/components/common/Button';
import { EmptyState } from '@/components/common/EmptyState';
import ErrorUI from '@/components/common/ErrorUI';
import Skeleton from '@/components/common/Skeleton';
import { SegmentedOption, TogglePill } from '@/components/common/Toggle';
import { HobbyChip } from '@/components/pack/HobbyVisual';
import PackCard from '@/components/pack/PackCard';
import HobbyReviews from '@/components/review/HobbyReviews';
import { PACK_CONDITIONS } from '@/constants/packConditions';
import { ROUTE_PATHS } from '@/constants/routePaths';
import { useStarterPack } from '@/hooks/useStarterPacks';
import { buildListPath, parseListParams } from '@/utils/listParams';
import { filterPacks, sortByTotal } from '@/utils/packFilters';
import { formatStartingPrice, getMinTotal } from '@/utils/packPrice';

import type { PackCondition } from '@/constants/packConditions';
import type { ListSort } from '@/utils/listParams';

import { PackGrid } from '@/components/pack/PackCard.styles';
import { Conditions, Head, Main, Meta, Sort, Title } from '@/pages/HobbyPackListPage.styles';

// 상태는 주소에만 있다. 조건·정렬을 바꾸면 새 주소로 이동해서(replace 없이) 뒤로 가기와 링크 공유가 된다.
// 머리와 조건 알약은 주소만으로 그리고, 팩 수와 카드는 팩을 받은 뒤에 그린다. 받았는지는 받은 것이
// 있는지(loaded)로 정해서, 첫 요청이 오프라인으로 멈춰 있어도 "팩 0개" 대신 로딩을 보인다.
// 다시 받기에 실패해도 받아 둔 팩은 남으므로, 보여 줄 팩이 없을 때만 오류 화면을 낸다.
// 후기 수와 "후기 있는 팩"은 팩 응답의 reviewCount로 정한다. 최근 후기는 팩을 받은 뒤 그 아래에 스스로 받는다.
export default function HobbyPackListPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { hobby, conditions, sort } = parseListParams(searchParams);
  const { starterPack: packs, loaded, error, refresh } = useStarterPack();

  const failed = error !== null && !loaded;
  const loading = !loaded;
  const ready = !failed && !loading;
  const hobbyPacks = packs.filter((pack) => pack.categoryId === hobby.id);
  const visible = sortByTotal(filterPacks(hobbyPacks, conditions), sort);
  const minTotal = getMinTotal(visible);

  const toggleCondition = (key: PackCondition) =>
    navigate(
      buildListPath(
        hobby,
        conditions.includes(key) ? conditions.filter((c) => c !== key) : [...conditions, key],
        sort
      )
    );

  // 이미 고른 쪽을 또 누르면 같은 주소가 방문 기록에 한 번 더 쌓이므로 이동하지 않는다.
  const changeSort = (next: ListSort) => {
    if (next !== sort) navigate(buildListPath(hobby, conditions, next));
  };

  return (
    <Main>
      <title>{`${hobby.name} 스타터팩 | 장비빨`}</title>
      <Head>
        <Title>
          <HobbyChip hobby={hobby} size={46} />
          {hobby.name}
        </Title>
        {/* 조건·정렬을 바꿔도 그대로 남는 요소라서, 바뀐 팩 수를 화면 읽기에 알린다 */}
        {ready && (
          <Meta role="status">
            팩 <b>{visible.length}</b>개{minTotal !== null && ` · ${formatStartingPrice(minTotal)}`}
          </Meta>
        )}
        <Sort aria-label="합계 정렬">
          <SegmentedOption pressed={sort === 'asc'} onClick={() => changeSort('asc')}>
            낮은 순
          </SegmentedOption>
          <SegmentedOption pressed={sort === 'desc'} onClick={() => changeSort('desc')}>
            높은 순
          </SegmentedOption>
        </Sort>
      </Head>
      <Conditions>
        {PACK_CONDITIONS.map(({ key, label }) => (
          <TogglePill
            key={key}
            pressed={conditions.includes(key)}
            onClick={() => toggleCondition(key)}
          >
            {label}
          </TogglePill>
        ))}
      </Conditions>
      {failed ? (
        <ErrorUI type="unknown" message={error} onRetry={refresh} />
      ) : loading ? (
        <div aria-busy="true">
          <Skeleton height="240px" borderRadius="28px" />
        </div>
      ) : visible.length === 0 ? (
        <EmptyState message="아직 팩이 없어요">
          <ButtonLink
            variant="solid"
            size="lg"
            to={`${ROUTE_PATHS.packNew}?category=${hobby.slug}`}
          >
            팩 올리기
          </ButtonLink>
        </EmptyState>
      ) : (
        <PackGrid>
          {visible.map((pack) => (
            <PackCard key={pack.id} pack={pack} />
          ))}
        </PackGrid>
      )}
      {ready && <HobbyReviews hobby={hobby} packs={packs} />}
    </Main>
  );
}
