import { useId } from 'react';

import { Section, SectionHead, SectionTitle } from '@/components/common/Section.styles';
import { ReviewCard } from '@/components/review/ReviewCard';
import { useReviews } from '@/hooks/useReviews';

import type { StarterPack } from '@/types/StarterPack';

import { Cards } from '@/components/review/ReviewCard.styles';

// 홈의 최근 후기: 최신 후기 3개. 팩이 지워진 후기와 팩 없는 예전 피드도 보인다(후기 설계 6.3).
// 홈은 섹션이 많아서, 후기가 없거나 받지 못하거나 받는 중이면 섹션을 그리지 않는다. 팩은 후기를 기다리지 않는다.
export default function HomeReviews({ packs }: { packs: StarterPack[] }) {
  const titleId = useId();
  const { reviews } = useReviews({ size: 3 });
  if (reviews.length === 0) return null;

  return (
    <Section aria-labelledby={titleId}>
      <SectionHead>
        <SectionTitle id={titleId}>최근 후기</SectionTitle>
      </SectionHead>
      <Cards role="list">
        {reviews.map((review) => (
          <ReviewCard
            key={review.feedId}
            review={review}
            pack={packs.find((pack) => pack.id === review.packId)}
            hobbyTag
          />
        ))}
      </Cards>
    </Section>
  );
}
