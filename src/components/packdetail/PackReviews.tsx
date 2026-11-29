import { useId } from 'react';

import type { FeedPost } from '@/types/Feed';

import { Head, Section, Title } from '@/components/packdetail/PackItems.styles';
import { Body, Card, Cards, Photo, Quote, Who } from '@/components/packdetail/PackReviews.styles';
import defaultProfile from '@/assets/defaultProfile.png';

// 이 팩에 연결된 후기(getLinkedReviews로 고른 것)를 받은 순서대로 그린다. 없으면 섹션을 뺀다.
// 사진은 imageUrl이 있을 때만 그리고, 빈 문자열이면 사진 자리도 없다. 섹션 머리는 구성품과 같은 시안 규칙이다.
// 사진과 프로필 사진은 설명할 데이터가 없고 내용과 닉네임이 바로 옆에 있으므로 alt를 비운다.
export default function PackReviews({ reviews }: { reviews: FeedPost[] }) {
  const titleId = useId();
  if (reviews.length === 0) return null;

  return (
    <Section aria-labelledby={titleId}>
      <Head>
        <Title id={titleId}>이 조합으로 시작한 사람들</Title>
      </Head>
      <Cards role="list">
        {reviews.map((review) => (
          <Card key={review.feedId}>
            {review.imageUrl && <Photo src={review.imageUrl} alt="" />}
            <Body>
              <Quote>{review.description}</Quote>
              <Who>
                <img src={review.author.profileImageUrl || defaultProfile} alt="" />
                {review.author.name}
              </Who>
            </Body>
          </Card>
        ))}
      </Cards>
    </Section>
  );
}
