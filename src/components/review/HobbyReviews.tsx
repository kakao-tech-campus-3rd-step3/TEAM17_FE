import { useId } from 'react';

import { EmptyState } from '@/components/common/EmptyState';
import { Section, SectionHead, SectionTitle } from '@/components/common/Section.styles';
import { ReviewCard } from '@/components/review/ReviewCard';
import { useReviews } from '@/hooks/useReviews';

import type { Hobby } from '@/constants/categories';
import type { StarterPack } from '@/types/StarterPack';

import { Cards } from '@/components/review/ReviewCard.styles';

// 취미 목록의 최근 후기: 그 취미의 후기 6개, 최신순(후기 설계 6.2).
// 받는 중이거나 받아 둔 것 없이 실패하면 그리지 않는다. 비었으면 빈 화면이고, 어느 팩에 쓸지 정할 수 없으니 버튼은 없다.
export default function HobbyReviews({ hobby, packs }: { hobby: Hobby; packs: StarterPack[] }) {
  const titleId = useId();
  const { reviews, loaded } = useReviews({ categoryId: hobby.id, size: 6 });
  if (!loaded) return null;

  return (
    <Section aria-labelledby={titleId}>
      <SectionHead>
        <SectionTitle id={titleId}>최근 후기</SectionTitle>
      </SectionHead>
      {reviews.length === 0 ? (
        <EmptyState message="아직 후기가 없어요" />
      ) : (
        <Cards role="list">
          {reviews.map((review) => (
            <ReviewCard
              key={review.feedId}
              review={review}
              pack={packs.find((pack) => pack.id === review.packId)}
            />
          ))}
        </Cards>
      )}
    </Section>
  );
}
