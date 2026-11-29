import { Heart } from 'lucide-react';
import { useId, useState } from 'react';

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
  HiddenLabel,
  Input,
  Line,
  List,
  Name,
  Replies,
  ReplyBox,
  SmallButton,
  Submit,
  Text,
} from '@/components/packdetail/PackComments.styles';
import defaultProfile from '@/assets/defaultProfile.png';

// 댓글 목록을 처음 받기 전에는 그리지 않는다. "댓글 0"이 먼저 보였다가 바뀌지 않게 하려는 것이다.
// 처음 받기에 실패해도 섹션을 뺀다. 한 번 그린 뒤에는 다시 받기에 실패해도(댓글이 0개여도) 받아 둔 목록으로
// 남긴다. 섹션이 빠지면 쓰던 글도 함께 사라지기 때문이다. 훅이 준 트리(댓글 아래 replies)를 그대로 그리고,
// 답글은 한 단계 들여서 "답글" 버튼 없이 같은 줄 모양으로 그린다. 답글 입력칸은 한 번에 하나만 열린다.
// 등록·답글·좋아요는 로그아웃이면 로그인으로 간다(useRequireLogin). 프로필 사진은 닉네임이 바로 옆에
// 있으므로 alt를 비운다.
export default function PackComments({ packId }: { packId: number }) {
  const titleId = useId();
  const requireLogin = useRequireLogin();
  const { comments, totalCount, loading, error } = usePackComments(packId);
  const { addComment, loading: sending } = usePackCommentActions(packId);
  const { toggleLike } = usePackCommentLike(packId);
  const [replyTo, setReplyTo] = useState<number | null>(null);
  const [loaded, setLoaded] = useState(false);

  // 처음 받기가 끝난 렌더에서 기억한다(렌더 중 setState라 그리기 전에 바로 다시 렌더된다).
  if (!loaded && !loading && !error) setLoaded(true);
  if (!loaded) return null;

  const line = (comment: Comment, replyButton?: ReactNode) => (
    <Line>
      <Avatar src={comment.author.profileImageUrl || defaultProfile} alt="" />
      <Body>
        <Name>{comment.author.name}</Name>
        <Text>{comment.content}</Text>
        <Actions>
          {replyButton}
          <SmallButton
            type="button"
            aria-label={`좋아요 ${comment.likeCount}`}
            aria-pressed={comment.isLiked}
            onClick={() => requireLogin(() => toggleLike(comment.commentId))}
          >
            <Heart size={14} />
            {comment.likeCount}
          </SmallButton>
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
                  <SmallButton
                    type="button"
                    aria-expanded={replyTo === id}
                    onClick={() =>
                      requireLogin(() => setReplyTo((open) => (open === id ? null : id)))
                    }
                  >
                    답글
                  </SmallButton>
                )}
                {replyTo === id && (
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
      <Submit type="submit" disabled={!content || busy}>
        등록
      </Submit>
    </Form>
  );
}
