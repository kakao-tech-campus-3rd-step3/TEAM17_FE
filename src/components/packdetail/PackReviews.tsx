import { Heart } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import { Button } from '@/components/common/Button';
import { EmptyState } from '@/components/common/EmptyState';
import ReviewForm from '@/components/packdetail/ReviewForm';
import { AuthorLink } from '@/components/profile/AuthorLink';
import { useAuth } from '@/hooks/useAuth';
import { useFeedLike } from '@/hooks/useFeeds';
import { useRequireLogin } from '@/hooks/useRequireLogin';
import { useReviewActions, useReviews } from '@/hooks/useReviews';

import type { PackDetailState } from '@/constants/routePaths';
import type { ReviewDraft } from '@/hooks/useReviews';
import type { FeedPost } from '@/types/Feed';
import type { StarterPack } from '@/types/StarterPack';

import { Head, Section, Title } from '@/components/packdetail/PackItems.styles';
import {
  Body,
  Card,
  Cards,
  Danger,
  Foot,
  Photo,
  Quote,
  Row,
  Who,
} from '@/components/packdetail/PackReviews.styles';
import defaultProfile from '@/assets/defaultProfile.png';

// 열린 입력칸은 한 번에 하나다. 다른 것을 열면 앞의 것은 닫히고 쓰던 글은 버린다(후기 설계 6.1).
type Open = { kind: 'new' } | { kind: 'edit' | 'confirmDelete'; feedId: number } | null;

// 팩 상세의 후기 섹션. 이 팩의 후기를 스스로 받는다. 제목의 N은 팩의 reviewCount다.
// 받는 중에는 머리만 그리고(빈 화면이 잠깐 보이지 않게), 받아 둔 것 없이 실패하면 섹션을 뺀다.
// 쓰기·고치기·지우기·좋아요는 로그아웃이면 로그인으로 보낸다. 실패하면 입력칸과 쓴 글을 그대로 둔다.
export default function PackReviews({ pack }: { pack: StarterPack }) {
  const titleId = useId();
  const { reviews, loaded, error } = useReviews({ packId: pack.id, size: 100 });
  const { create, update, remove } = useReviewActions();
  const requireLogin = useRequireLogin();
  const { user, loading } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  // 마이페이지의 "후기 남기기"로 오면(이동 상태 writeReview) 로그인 상태일 때 새 후기 입력칸을 연 채로 시작한다.
  const writeFromLink = (location.state as PackDetailState | null)?.writeReview === true;
  const [open, setOpen] = useState<Open>(() => (writeFromLink && user ? { kind: 'new' } : null));

  // 표시는 한 번만 쓴다. 새로 고침이나 뒤로·앞으로 가기로 다시 열리지 않게 바로 지운다.
  // 세션 확인 중이면(새로 고친 직후) 로그인 여부를 알 때까지 남겨 두었다가, 로그인이면 그때 연다.
  const { pathname, search, hash } = location;
  useEffect(() => {
    if (!writeFromLink || loading) return;
    if (user) setOpen({ kind: 'new' });
    navigate({ pathname, search, hash }, { replace: true, state: null });
  }, [writeFromLink, loading, user, navigate, pathname, search, hash]);

  if (!loaded && error) return null;

  const close = () => setOpen(null);
  // 요청이 끝났을 때 그 요청을 보낸 입력칸이 아직 열려 있을 때만 닫는다. 그 사이 다른 칸을 열었으면 그대로 둔다.
  const closeIfStill = (kind: 'new' | 'edit' | 'confirmDelete', feedId?: number) =>
    setOpen((cur) =>
      cur?.kind === kind && (kind === 'new' || (cur.kind !== 'new' && cur.feedId === feedId))
        ? null
        : cur
    );
  const writeButton = open?.kind !== 'new' && (
    <Button
      variant="outline"
      size="sm"
      onClick={() => requireLogin(() => setOpen({ kind: 'new' }))}
    >
      후기 남기기
    </Button>
  );

  return (
    <Section aria-labelledby={titleId}>
      <Head>
        <Title id={titleId}>후기 {pack.reviewCount}</Title>
        {loaded && reviews.length > 0 && writeButton}
      </Head>
      {open?.kind === 'new' && (
        <ReviewForm
          submitLabel="등록"
          layout="wide"
          autoFocus
          busy={create.isPending}
          onCancel={close}
          onSubmit={(draft) =>
            create.mutate({ packId: pack.id, draft }, { onSuccess: () => closeIfStill('new') })
          }
        />
      )}
      {loaded &&
        (reviews.length === 0 ? (
          open?.kind !== 'new' && (
            <EmptyState message="아직 후기가 없어요">{writeButton}</EmptyState>
          )
        ) : (
          <Cards role="list">
            {reviews.map((review) => (
              <ReviewItem
                key={review.feedId}
                review={review}
                mine={user?.userId === review.author.userId}
                open={open?.kind !== 'new' && open?.feedId === review.feedId ? open.kind : null}
                busy={
                  (update.isPending && update.variables?.feedId === review.feedId) ||
                  (remove.isPending && remove.variables?.feedId === review.feedId)
                }
                onOpen={(kind) => setOpen({ kind, feedId: review.feedId })}
                onClose={close}
                onSave={(draft) =>
                  update.mutate(
                    { feedId: review.feedId, draft },
                    { onSuccess: () => closeIfStill('edit', review.feedId) }
                  )
                }
                onDelete={() =>
                  remove.mutate(
                    { feedId: review.feedId },
                    { onSuccess: () => closeIfStill('confirmDelete', review.feedId) }
                  )
                }
              />
            ))}
          </Cards>
        ))}
    </Section>
  );
}

// 후기 카드 하나. 좋아요는 카드마다 useFeedLike를 쓴다. 사진과 프로필 사진은 alt를 비운다.
function ReviewItem({
  review,
  mine,
  open,
  busy,
  onOpen,
  onClose,
  onSave,
  onDelete,
}: {
  review: FeedPost;
  mine: boolean;
  open: 'edit' | 'confirmDelete' | null;
  busy: boolean;
  onOpen: (kind: 'edit' | 'confirmDelete') => void;
  onClose: () => void;
  onSave: (draft: ReviewDraft) => void;
  onDelete: () => void;
}) {
  const { toggleLike } = useFeedLike(review.feedId);
  const requireLogin = useRequireLogin();

  if (open === 'edit') {
    return (
      <Card>
        <ReviewForm
          initial={{ description: review.description, imageUrl: review.imageUrl }}
          submitLabel="저장"
          layout="card"
          busy={busy}
          onCancel={onClose}
          onSubmit={onSave}
        />
      </Card>
    );
  }

  return (
    <Card>
      {review.imageUrl && <Photo src={review.imageUrl} alt="" />}
      <Body>
        <Quote>{review.description}</Quote>
        <Foot>
          <Who>
            <AuthorLink userId={review.author.userId} name={review.author.name}>
              <img src={review.author.profileImageUrl || defaultProfile} alt="" />
              {review.author.name}
            </AuthorLink>
          </Who>
          <Button
            variant="text"
            aria-label={`좋아요 ${review.likeCount}`}
            aria-pressed={review.isLiked}
            onClick={() => requireLogin(toggleLike)}
          >
            <Heart size={14} aria-hidden="true" />
            {review.likeCount}
          </Button>
        </Foot>
        {mine &&
          (open === 'confirmDelete' ? (
            <Row>
              이 후기를 지울까요?
              <Button variant="text" loading={busy} onClick={onDelete}>
                <Danger>지우기</Danger>
              </Button>
              <Button variant="text" onClick={onClose}>
                취소
              </Button>
            </Row>
          ) : (
            <Row>
              <Button variant="text" onClick={() => onOpen('edit')}>
                고치기
              </Button>
              <Button variant="text" onClick={() => onOpen('confirmDelete')}>
                지우기
              </Button>
            </Row>
          ))}
      </Body>
    </Card>
  );
}
