import { Bookmark } from 'lucide-react';

import { HobbyFill } from '@/components/pack/HobbyVisual';
import { getHobbyById } from '@/constants/categories';
import { ROUTE_PATHS } from '@/constants/routePaths';
import { useRequireLogin } from '@/hooks/useRequireLogin';
import { useStarterPackBookmark } from '@/hooks/useStarterPacks';
import { getItemCount, getPackTotal } from '@/utils/packPrice';
import { getStoreCount } from '@/utils/store';

import type { StarterPack } from '@/types/StarterPack';

import {
  Author,
  Card,
  Count,
  Media,
  Save,
  Stores,
  Title,
  Total,
  Wrap,
} from '@/components/pack/PackCard.styles';
import defaultProfile from '@/assets/defaultProfile.png';

// 카드 전체가 링크 하나이고 링크 이름은 카드 글자로 충분하므로, 두 사진은 alt를 비운다.
// 저장 버튼은 링크 안에 넣을 수 없어(대화형 요소 안의 대화형 요소) 링크 옆 형제로 두고 사진 위에 띄운다.
// 저장은 팩 상세와 같은 훅을 써서, 누르는 즉시 목록의 눌림과 저장 수가 바뀐다.
export default function PackCard({ pack }: { pack: StarterPack }) {
  const hobby = getHobbyById(pack.categoryId);
  const requireLogin = useRequireLogin();
  const { toggleBookmark } = useStarterPackBookmark(pack.id);

  return (
    <Wrap>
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
          {pack.reviewCount > 0 && (
            <>
              {' · '}
              <b>후기 {pack.reviewCount}개</b>
            </>
          )}
        </Stores>
        <Author>
          <img src={pack.authorProfileImageUrl || defaultProfile} alt="" />
          <b>{pack.authorNickname}</b>
          <span>저장 {pack.bookmarkCount}</span>
        </Author>
      </Card>
      <Save
        type="button"
        aria-label={`${pack.name} 저장`}
        aria-pressed={pack.isBookmarked}
        onClick={() => requireLogin(toggleBookmark)}
      >
        <Bookmark />
      </Save>
    </Wrap>
  );
}
