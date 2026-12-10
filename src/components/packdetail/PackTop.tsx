import { Bookmark, Check, Heart, Share } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import { Button, ButtonLink } from '@/components/common/Button';
import { HobbyChip, HobbyFill } from '@/components/pack/HobbyVisual';
import { AuthorLink } from '@/components/profile/AuthorLink';
import { getHobbyById } from '@/constants/categories';
import { ROUTE_PATHS } from '@/constants/routePaths';
import { useAuth } from '@/hooks/useAuth';
import { usePackActions } from '@/hooks/usePackActions';
import { useRequireLogin } from '@/hooks/useRequireLogin';
import { useStarterPackBookmark, useStarterPackLike } from '@/hooks/useStarterPacks';
import { getItemCount, getPackTotal } from '@/utils/packPrice';
import { buildListPath } from '@/utils/listParams';
import { sharePage } from '@/utils/share';
import { getStoreCount } from '@/utils/store';

import type { StarterPack } from '@/types/StarterPack';

import {
  Actions,
  Author,
  Confirm,
  Danger,
  Mine,
  Description,
  Hobby,
  LiveMessage,
  Photo,
  SaveButton,
  Summary,
  Tag,
  Tags,
  Title,
  Top,
} from '@/components/packdetail/PackTop.styles';
import defaultProfile from '@/assets/defaultProfile.png';

// 저장·좋아요는 로그아웃이어도 누를 수 있고, 누르면 안내 없이 로그인으로 간다(useRequireLogin).
// 공유는 클릭의 사용자 활성화가 있어야 하므로 sharePage를 바로 부른다. 주소를 복사했을 때만 2초 동안
// 체크 아이콘을 보이고 화면 읽기에만 알린다. 공유 창을 썼거나 실패하면 아무것도 하지 않는다.
// 대표 사진은 설명할 데이터가 없고 팩 이름은 바로 옆 제목이 읽으므로 alt를 비운다. 프로필 사진도 같다.
export default function PackTop({ pack }: { pack: StarterPack }) {
  const hobby = getHobbyById(pack.categoryId);
  const { pathname } = useLocation();
  const requireLogin = useRequireLogin();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { remove } = usePackActions();
  const [confirming, setConfirming] = useState(false);
  // 내 팩이면 작성자 줄에 고치기·지우기를 둔다(팩 작성 설계 6.5). 지우면 그 취미 목록으로 바꿔 이동한다.
  const mine = user?.userId === pack.memberId;
  const deletePack = () =>
    remove.mutate(
      { id: pack.id },
      {
        onSuccess: () => {
          const hobby = getHobbyById(pack.categoryId);
          navigate(hobby ? buildListPath(hobby) : ROUTE_PATHS.starterPacks, { replace: true });
        },
      }
    );
  const { toggleBookmark } = useStarterPackBookmark(pack.id);
  const { toggleLike } = useStarterPackLike(pack.id);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const share = async () => {
    const result = await sharePage({ url: window.location.origin + pathname, title: pack.name });
    if (result === 'copied') setCopied(true);
  };

  return (
    <Top>
      <div>
        <Photo>
          {pack.mainImageUrl ? (
            <img src={pack.mainImageUrl} alt="" />
          ) : (
            hobby && <HobbyFill hobby={hobby} iconSize="36%" tone="subtle" />
          )}
        </Photo>
        {pack.hashtags.length > 0 && (
          <Tags>
            {pack.hashtags.map((tag) => (
              <Tag key={tag.id}>#{tag.hashtagName}</Tag>
            ))}
          </Tags>
        )}
      </div>
      <div>
        {hobby && (
          <Hobby>
            <HobbyChip hobby={hobby} size={36} />
            {hobby.name}
          </Hobby>
        )}
        <Title>{pack.name}</Title>
        <Author>
          <AuthorLink userId={pack.memberId} name={pack.authorNickname}>
            <img src={pack.authorProfileImageUrl || defaultProfile} alt="" />
            <b>{pack.authorNickname}</b>
          </AuthorLink>
          {mine && (
            <Mine>
              <ButtonLink variant="text" to={ROUTE_PATHS.packEdit(pack.id)}>
                고치기
              </ButtonLink>
              <Button variant="text" onClick={() => setConfirming(true)}>
                지우기
              </Button>
            </Mine>
          )}
        </Author>
        {mine && confirming && (
          <Confirm>
            이 팩을 지울까요?
            <Button variant="text" loading={remove.isPending} onClick={deletePack}>
              <Danger>지우기</Danger>
            </Button>
            <Button variant="text" onClick={() => setConfirming(false)}>
              취소
            </Button>
          </Confirm>
        )}
        {pack.description && <Description>{pack.description}</Description>}
        <Summary>
          <div>
            <dt>합계</dt>
            <dd>{getPackTotal(pack).toLocaleString('ko-KR')}원</dd>
          </div>
          <div>
            <dt>구성품</dt>
            <dd>{getItemCount(pack)}개</dd>
          </div>
          <div>
            <dt>구매처</dt>
            <dd>{getStoreCount(pack)}곳</dd>
          </div>
        </Summary>
        <Actions>
          <SaveButton
            type="button"
            variant="primary"
            size="lg"
            aria-pressed={pack.isBookmarked}
            onClick={() => requireLogin(toggleBookmark)}
          >
            <Bookmark size={20} />
            저장
          </SaveButton>
          <Button
            type="button"
            variant="outline"
            size="lg"
            aria-pressed={pack.isLiked}
            onClick={() => requireLogin(toggleLike)}
          >
            <Heart size={20} />
            좋아요
          </Button>
          <Button type="button" variant="outline" size="lg" onClick={share}>
            {copied ? <Check size={20} /> : <Share size={20} />}
            공유
          </Button>
        </Actions>
        <LiveMessage aria-live="polite">{copied && '링크를 복사했어요'}</LiveMessage>
      </div>
    </Top>
  );
}
