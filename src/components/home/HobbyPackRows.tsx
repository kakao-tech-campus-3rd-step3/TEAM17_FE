import { useId } from 'react';

import { ButtonLink } from '@/components/common/Button';
import { HobbyChip } from '@/components/pack/HobbyVisual';
import PackCard from '@/components/pack/PackCard';
import { HOBBIES } from '@/constants/categories';
import { buildListPath } from '@/utils/listParams';

import type { StarterPack } from '@/types/StarterPack';

import { Section, SectionHead, SectionTitle } from '@/components/common/Section.styles';
import { PackGrid } from '@/components/pack/PackCard.styles';

// 팩이 있는 취미만 GNB 순서로 한 행씩 그린다. 카드는 저장 수가 많은 순(같으면 id 순)으로 4개까지.
export default function HobbyPackRows({
  packs,
  reviewCounts,
}: {
  packs: StarterPack[];
  reviewCounts: ReadonlyMap<number, number>;
}) {
  const idPrefix = useId();

  return (
    <>
      {HOBBIES.map((hobby) => {
        const rowPacks = packs
          .filter((pack) => pack.categoryId === hobby.id)
          .sort((a, b) => b.bookmarkCount - a.bookmarkCount || a.id - b.id)
          .slice(0, 4);
        if (rowPacks.length === 0) return null;

        const titleId = `${idPrefix}-${hobby.slug}`;
        const moreId = `${titleId}-more`;
        return (
          <Section key={hobby.id} aria-labelledby={titleId}>
            <SectionHead>
              <SectionTitle id={titleId}>
                <HobbyChip hobby={hobby} size={46} />
                {hobby.name} 입문 팩
              </SectionTitle>
              {/* 행마다 "전체보기"가 있어서 링크 이름에 섹션 제목을 붙인다("전체보기 캠핑 입문 팩") */}
              <ButtonLink
                variant="outline"
                size="sm"
                id={moreId}
                aria-labelledby={`${moreId} ${titleId}`}
                to={buildListPath(hobby)}
              >
                전체보기
              </ButtonLink>
            </SectionHead>
            <PackGrid>
              {rowPacks.map((pack) => (
                <PackCard key={pack.id} pack={pack} reviewCount={reviewCounts.get(pack.id) ?? 0} />
              ))}
            </PackGrid>
          </Section>
        );
      })}
    </>
  );
}
