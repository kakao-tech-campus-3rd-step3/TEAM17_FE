import { useId } from 'react';

import { HobbyFill } from '@/components/pack/HobbyVisual';
import { getHobbyById } from '@/constants/categories';
import { ROUTE_PATHS } from '@/constants/routePaths';
import { getPackTotal } from '@/utils/packPrice';
import { getLinkedReviews } from '@/utils/packReviews';

import type { FeedPost } from '@/types/Feed';
import type { StarterPack } from '@/types/StarterPack';

import {
  Card,
  Cards,
  PackName,
  PackPill,
  PackTotal,
  Quote,
  Tag,
  Thumb,
  Who,
} from '@/components/home/HomeReviews.styles';
import { Section, SectionHead, SectionTitle } from '@/components/home/HomeSection.styles';

// 피드 전체를 받아, packs에 있는 팩과 연결된 것만 최신순으로 3개까지 그린다. 없으면 섹션을 뺀다.
// 팩 알약의 사진은 alt를 비운다. 링크 이름은 팩 이름과 합계로 충분하다.
export default function HomeReviews({
  reviews,
  packs,
}: {
  reviews: FeedPost[];
  packs: StarterPack[];
}) {
  const titleId = useId();
  const cards = getLinkedReviews(reviews)
    .flatMap((review) => {
      const pack = packs.find((p) => p.id === review.packId);
      return pack ? [{ review, pack }] : [];
    })
    .slice(0, 3);

  if (cards.length === 0) return null;

  return (
    <Section aria-labelledby={titleId}>
      <SectionHead>
        <SectionTitle id={titleId}>이 조합으로 시작한 사람들</SectionTitle>
      </SectionHead>
      <Cards role="list">
        {cards.map(({ review, pack }) => {
          const hobbyName = getHobbyById(review.category.categoryId)?.name;
          const packHobby = getHobbyById(pack.categoryId);
          return (
            <Card key={review.feedId}>
              {hobbyName && <Tag>{hobbyName}</Tag>}
              <Quote>{review.description}</Quote>
              <Who>{review.author.name}</Who>
              <PackPill to={ROUTE_PATHS.starterPackDetail(pack.id)}>
                <Thumb>
                  {pack.mainImageUrl ? (
                    <img src={pack.mainImageUrl} alt="" />
                  ) : (
                    packHobby && <HobbyFill hobby={packHobby} />
                  )}
                </Thumb>
                <PackName>{pack.name}</PackName>
                <PackTotal>{getPackTotal(pack).toLocaleString('ko-KR')}원</PackTotal>
              </PackPill>
            </Card>
          );
        })}
      </Cards>
    </Section>
  );
}
