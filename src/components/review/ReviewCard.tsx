import { Heart } from 'lucide-react';

import { HobbyFill } from '@/components/pack/HobbyVisual';
import { getHobbyById } from '@/constants/categories';
import { ROUTE_PATHS } from '@/constants/routePaths';
import { getPackTotal } from '@/utils/packPrice';

import type { FeedPost } from '@/types/Feed';
import type { StarterPack } from '@/types/StarterPack';

import {
  Card,
  Likes,
  PackGone,
  PackName,
  PackPill,
  PackTotal,
  Quote,
  Tag,
  Thumb,
  Who,
} from '@/components/review/ReviewCard.styles';

// 홈과 취미 목록의 후기 카드(후기 설계 6.2). 팩 알약은 세 경우다:
// 팩을 찾으면 팩 상세 링크, 팩이 지워졌으면 "삭제된 팩이에요", 팩이 없는 예전 피드나 아직 못 찾은 팩이면 없음.
// 좋아요는 수만 보인다. 누르기는 팩 상세에서 한다. 팩 사진은 이름과 합계가 바로 옆에 있으므로 alt를 비운다.
export function ReviewCard({
  review,
  pack,
  hobbyTag = false,
}: {
  review: FeedPost;
  pack: StarterPack | undefined;
  hobbyTag?: boolean;
}) {
  const hobbyName = hobbyTag ? getHobbyById(review.category.categoryId)?.name : undefined;
  const packHobby = pack && getHobbyById(pack.categoryId);

  return (
    <Card>
      {hobbyName && <Tag>{hobbyName}</Tag>}
      <Quote>{review.description}</Quote>
      <Who>
        {review.author.name}
        <Likes role="img" aria-label={`좋아요 ${review.likeCount}`}>
          <Heart size={14} aria-hidden="true" />
          {review.likeCount}
        </Likes>
      </Who>
      {review.packDeleted ? (
        <PackGone>삭제된 팩이에요</PackGone>
      ) : (
        pack && (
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
        )
      )}
    </Card>
  );
}
