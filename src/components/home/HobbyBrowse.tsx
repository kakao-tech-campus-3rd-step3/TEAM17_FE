import { useId } from 'react';

import { HobbyFill } from '@/components/pack/HobbyVisual';
import { HOBBIES } from '@/constants/categories';
import { buildListPath } from '@/utils/listParams';
import { formatStartingPrice, getMinTotal } from '@/utils/packPrice';

import type { StarterPack } from '@/types/StarterPack';

import { Name, Price, Tile, TileChip, Tiles } from '@/components/home/HobbyBrowse.styles';
import { Section, SectionHead, SectionTitle } from '@/components/home/HomeSection.styles';

// 칸 전체가 그 취미의 목록으로 가는 링크다. 팩이 없는 취미는 가격 줄이 없다.
export default function HobbyBrowse({ packs }: { packs: StarterPack[] }) {
  const titleId = useId();

  return (
    <Section aria-labelledby={titleId}>
      <SectionHead>
        <SectionTitle id={titleId}>취미 둘러보기</SectionTitle>
      </SectionHead>
      <Tiles>
        {HOBBIES.map((hobby) => {
          const minTotal = getMinTotal(packs.filter((pack) => pack.categoryId === hobby.id));
          return (
            <Tile key={hobby.id} to={buildListPath(hobby)}>
              <TileChip>
                <HobbyFill hobby={hobby} iconSize="52%" />
              </TileChip>
              <Name>{hobby.name}</Name>
              {minTotal !== null && <Price>{formatStartingPrice(minTotal)}</Price>}
            </Tile>
          );
        })}
      </Tiles>
    </Section>
  );
}
