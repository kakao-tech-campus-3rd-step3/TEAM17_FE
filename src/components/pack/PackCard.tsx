import { HobbyFill } from '@/components/pack/HobbyVisual';
import { getHobbyById } from '@/constants/categories';
import { ROUTE_PATHS } from '@/constants/routePaths';
import { getItemCount, getPackTotal } from '@/utils/packPrice';
import { getStoreCount } from '@/utils/store';

import type { StarterPack } from '@/types/StarterPack';

import {
  Author,
  Card,
  Count,
  Media,
  Stores,
  Title,
  Total,
} from '@/components/pack/PackCard.styles';
import defaultProfile from '@/assets/defaultProfile.png';

// 카드 전체가 링크 하나이고 링크 이름은 카드 글자로 충분하므로, 두 사진은 alt를 비운다.
export default function PackCard({
  pack,
  reviewCount,
}: {
  pack: StarterPack;
  reviewCount: number;
}) {
  const hobby = getHobbyById(pack.categoryId);

  return (
    <Card to={ROUTE_PATHS.starterPackDetail(pack.id)}>
      <Media>
        {pack.mainImageUrl ? (
          <img src={pack.mainImageUrl} alt="" />
        ) : (
          hobby && <HobbyFill hobby={hobby} tone="subtle" />
        )}
        {/* flex 항목 끝의 공백은 지워지므로 span 하나로 묶어 "구성품 N개" 사이 공백을 지킨다 */}
        <Count>
          <span>
            구성품 <b>{getItemCount(pack)}</b>개
          </span>
        </Count>
      </Media>
      <Title>{pack.name}</Title>
      <Total>{getPackTotal(pack).toLocaleString('ko-KR')}원</Total>
      <Stores>
        구매처 {getStoreCount(pack)}곳
        {reviewCount > 0 && (
          <>
            {' · '}
            <b>후기 {reviewCount}개</b>
          </>
        )}
      </Stores>
      <Author>
        <img src={pack.authorProfileImageUrl || defaultProfile} alt="" />
        <b>{pack.authorNickname}</b>
        <span>저장 {pack.bookmarkCount}</span>
      </Author>
    </Card>
  );
}
