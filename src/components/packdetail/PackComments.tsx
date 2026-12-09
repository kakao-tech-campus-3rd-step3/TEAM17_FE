import { Heart } from 'lucide-react';
import { useId, useState } from 'react';

import { Button } from '@/components/common/Button';
import { AuthorLink } from '@/components/profile/AuthorLink';
import { useRequireLogin } from '@/hooks/useRequireLogin';
import {
  usePackCommentActions,
  usePackCommentLike,
  usePackComments,
} from '@/hooks/useStarterPacks';

import type { FormEvent, ReactNode } from 'react';
import type { Comment } from '@/types/Feed';

import { Head, Section, Title } from '@/components/packdetail/PackItems.styles';
import {
  Actions,
  Avatar,
  Body,
  Form,
  Gone,
  HiddenLabel,
  Input,
  Line,
  List,
  Name,
  Replies,
  ReplyBox,
  Text,
} from '@/components/packdetail/PackComments.styles';
import defaultProfile from '@/assets/defaultProfile.png';

// 댓글 목록을 받은 뒤에만 그린다. 첫 요청이 진행 중이거나 실패했거나 멈춰 있으면(오프라인) 받은 것이 없으므로
// 그리지 않는다. "댓글 0"이 먼저 보였다가 바뀌지 않게 하려는 것이다. 다시 받기에 실패해도 받아 둔 목록은
// 남으므로(loaded) 섹션도 그대로 남는다(댓글이 0개여도). 섹션이 빠지면 쓰던 글도 함께 사라지기 때문이다.
// 훅이 준 트리(댓글 아래 replies)를 그대로 그리고, 답글은 한 단계 들여서 "답글" 버튼 없이 같은 줄 모양으로
// 그린다. 답글 입력칸은 한 번에 하나만 열린다.
// 등록·답글·좋아요는 로그아웃이면 로그인으로 간다(useRequireLogin). 프로필 사진은 닉네임이 바로 옆에
// 있으므로 alt를 비운다.
export default function PackComments({ packId }: { packId: number }) {
  const titleId = useId();
  const requireLogin = useRequireLogin();
  const { comments, totalCount, loaded } = usePackComments(packId);
  const { addComment, loading: sending } = usePackCommentActions(packId);
  const { toggleLike } = usePackCommentLike(packId);
  const [replyTo, setReplyTo] = useState<number | null>(null);

  if (!loaded) return null;

  // 지운 댓글은 답글이 남아 있을 때만 서버가 준다. 누가 썼는지와 버튼 없이 자리만 남긴다.
  const goneLine = (
    <Line>
      <Avatar as="span" />
      <Body>
        <Gone>삭제된 댓글이에요</Gone>
      </Body>
    </Line>
  );

  const line = (comment: Comment, replyButton?: ReactNode) =>
    comment.isDeleted ? (
      goneLine
    ) : (
      <Line>
        <AuthorLink userId={comment.author.userId} name={comment.author.name} decorative>
          <Avatar src={comment.author.profileImageUrl || defaultProfile} alt="" />
        </AuthorLink>
        <Body>
          <Name>
            <AuthorLink userId={comment.author.userId} name={comment.author.name}>
              {comment.author.name}
            </AuthorLink>
          </Name>
          <Text>{comment.content}</Text>
          <Actions>
            {replyButton}
            <Button
              variant="text"
              type="button"
              aria-label={`좋아요 ${comment.likeCount}`}
              aria-pressed={comment.isLiked}
              onClick={() => requireLogin(() => toggleLike(comment.commentId))}
            >
              <Heart size={14} />
              {comment.likeCount}
            </Button>
          </Actions>
        </Body>
      </Line>
    );

  // 답글을 등록하면 그 입력칸을 닫는다. 응답 전에 다른 댓글의 답글 칸을 열었으면 그 칸은 그대로 둔다.
  const sendReply = (content: string, id: number) =>
    addComment(content, id).then(() => setReplyTo((open) => (open === id ? null : open)));

  return (
    <Section aria-labelledby={titleId}>
      <Head>
        <Title id={titleId}>댓글 {totalCount}</Title>
      </Head>
      <CommentForm
        label="댓글"
        placeholder="댓글 남기기"
        busy={sending}
        onSubmit={(content) => addComment(content)}
      />
      {comments.length > 0 && (
        <List role="list">
          {comments.map((comment) => {
            const id = comment.commentId;
            return (
              <li key={id}>
                {line(
                  comment,
                  <Button
                    variant="text"
                    type="button"
                    aria-expanded={replyTo === id}
                    onClick={() =>
                      requireLogin(() => setReplyTo((open) => (open === id ? null : id)))
                    }
                  >
                    답글
                  </Button>
                )}
                {replyTo === id && !comment.isDeleted && (
                  <ReplyBox>
                    <CommentForm
                      label="답글"
                      autoFocus
                      busy={sending}
                      onSubmit={(content) => sendReply(content, id)}
                    />
                  </ReplyBox>
                )}
                {comment.replies && comment.replies.length > 0 && (
                  <Replies role="list">
                    {comment.replies.map((reply) => (
                      <li key={reply.commentId}>{line(reply)}</li>
                    ))}
                  </Replies>
                )}
              </li>
            );
          })}
        </List>
      )}
    </Section>
  );
}

// 입력칸 하나와 "등록". 다듬은 글이 비었거나 보내는 중이면 등록이 꺼진다. 로그아웃이면 로그인으로 간다.
// 보내기에 성공하면 칸을 비우고, 실패하면(거절) 안내 없이 쓴 글을 그대로 둔다.
function CommentForm({
  label,
  placeholder,
  autoFocus,
  busy,
  onSubmit,
}: {
  label: string;
  placeholder?: string;
  autoFocus?: boolean;
  busy: boolean;
  onSubmit: (content: string) => Promise<unknown>;
}) {
  const inputId = useId();
  const requireLogin = useRequireLogin();
  const [draft, setDraft] = useState('');
  const content = draft.trim();

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    requireLogin(() => {
      onSubmit(content).then(
        () => setDraft(''),
        () => {}
      );
    });
  };

  return (
    <Form onSubmit={submit}>
      <HiddenLabel htmlFor={inputId}>{label}</HiddenLabel>
      <Input
        id={inputId}
        value={draft}
        placeholder={placeholder}
        autoFocus={autoFocus}
        onChange={(event) => setDraft(event.target.value)}
      />
      <Button type="submit" variant="solid" disabled={!content} loading={busy}>
        등록
      </Button>
    </Form>
  );
}
