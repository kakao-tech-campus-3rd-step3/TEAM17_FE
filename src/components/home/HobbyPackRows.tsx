import { useId, useRef } from 'react';

import { ButtonLink } from '@/components/common/Button';
import { HobbyChip } from '@/components/pack/HobbyVisual';
import PackCard from '@/components/pack/PackCard';
import { HOBBIES } from '@/constants/categories';
import { buildListPath } from '@/utils/listParams';

import type { StarterPack } from '@/types/StarterPack';

import { Section, SectionHead, SectionTitle } from '@/components/common/Section.styles';
import { PackGrid } from '@/components/pack/PackCard.styles';

// 팩이 있는 취미만 GNB 순서로 한 행씩 그린다. 카드는 저장 수가 많은 순(같으면 id 순)으로 4개까지.
// 줄 세우는 저장 수는 그 팩이 이 화면에 처음 보였을 때의 값이다. 카드에서 저장을 누르면 수가 바로
// 바뀌는데, 그때마다 다시 줄 세우면 누른 카드가 자리를 옮겨 같은 자리를 다시 누를 때 다른 팩이 눌린다.
// 홈을 다시 열면 새 값으로 줄 세운다.
export default function HobbyPackRows({ packs }: { packs: StarterPack[] }) {
  const idPrefix = useId();
  const firstSeenCount = useRef(new Map<number, number>());
  // 줄 세우기 전에 처음 보는 팩을 모두 기억한다. 한 개뿐인 줄은 sort가 비교를 하지 않아서다.
  const seen = firstSeenCount.current;
  packs.forEach((pack) => {
    if (!seen.has(pack.id)) seen.set(pack.id, pack.bookmarkCount);
  });
  const rankOf = (pack: StarterPack) => seen.get(pack.id) ?? pack.bookmarkCount;

  return (
    <>
      {HOBBIES.map((hobby) => {
        const rowPacks = packs
          .filter((pack) => pack.categoryId === hobby.id)
          .sort((a, b) => rankOf(b) - rankOf(a) || a.id - b.id)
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
                <PackCard key={pack.id} pack={pack} />
              ))}
            </PackGrid>
          </Section>
        );
      })}
    </>
  );
}
