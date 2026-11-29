import { useId } from 'react';

import { HobbyChip } from '@/components/pack/HobbyVisual';
import { getHobbyById } from '@/constants/categories';
import { ROUTE_PATHS } from '@/constants/routePaths';
import { buildListPath } from '@/utils/listParams';
import { sortByTotal } from '@/utils/packFilters';
import { getBarRatio, getLadderRows } from '@/utils/packLadder';
import { getItemCount, getPackTotal } from '@/utils/packPrice';
import { getStoreCount } from '@/utils/store';

import type { StarterPack } from '@/types/StarterPack';

import { Section, Title } from '@/components/packdetail/PackItems.styles';
import {
  Bar,
  BarFill,
  CurrentRow,
  CurrentTag,
  Diff,
  Head,
  List,
  MoreLink,
  RowLink,
  RowMeta,
  RowName,
  RowText,
  Total,
} from '@/components/packdetail/PriceLadder.styles';

// 같은 취미 팩을 합계 낮은 순으로 세우고 이 팩 언저리 5줄까지 보인다. 막대는 보이는 줄이 아니라 그 취미 팩
// 전체에서 가장 비싼 합계에 맞춘다. 그래야 같은 팩의 막대가 어느 상세 화면에서나 길이가 같다.
// 비교할 다른 팩이 없거나(목록을 받는 중인 빈 배열 포함) 취미를 모르면(제목과 목록 링크에 취미가 필요하다)
// 그리지 않는다. 다른 팩 줄은 그 팩 상세로 가는 링크이고, 이 팩 줄은 링크가 아니다.
export default function PriceLadder({ pack, packs }: { pack: StarterPack; packs: StarterPack[] }) {
  const titleId = useId();
  const hobby = getHobbyById(pack.categoryId);
  const hobbyPacks = packs.filter((p) => p.categoryId === pack.categoryId);
  if (!hobby || hobbyPacks.every((p) => p.id === pack.id)) return null;

  const total = getPackTotal(pack);
  const maxTotal = Math.max(...hobbyPacks.map(getPackTotal));

  return (
    <Section aria-labelledby={titleId}>
      <Head>
        <Title id={titleId}>다른 {hobby.name} 팩과 비교</Title>
        <MoreLink to={buildListPath(hobby)}>합계순으로 전체 보기</MoreLink>
      </Head>
      <List role="list">
        {getLadderRows(sortByTotal(hobbyPacks, 'asc'), pack.id).map((row) => {
          const rowTotal = getPackTotal(row);
          const diff = rowTotal - total;
          const cells = (
            <>
              <HobbyChip hobby={hobby} size={48} />
              <RowText>
                <RowName>{row.name}</RowName>
                <RowMeta>
                  구성품 {getItemCount(row)}개 · 구매처 {getStoreCount(row)}곳
                </RowMeta>
              </RowText>
              <Bar>
                <BarFill $ratio={getBarRatio(rowTotal, maxTotal)} />
              </Bar>
              <Total>{rowTotal.toLocaleString('ko-KR')}원</Total>
            </>
          );
          return (
            <li key={row.id}>
              {row.id === pack.id ? (
                <CurrentRow>
                  {cells}
                  <CurrentTag>이 팩</CurrentTag>
                </CurrentRow>
              ) : (
                <RowLink to={ROUTE_PATHS.starterPackDetail(row.id)}>
                  {cells}
                  {/* 싼 쪽은 −(U+2212), 비싼 쪽은 +, 같으면 부호 없이 0원 */}
                  <Diff $diff={diff}>
                    {diff < 0 ? '−' : diff > 0 ? '+' : ''}
                    {Math.abs(diff).toLocaleString('ko-KR')}원
                  </Diff>
                </RowLink>
              )}
            </li>
          );
        })}
      </List>
    </Section>
  );
}
