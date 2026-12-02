import { useMutation, useQueryClient } from '@tanstack/react-query';

import { toggleFeedLike } from '@/api/feedApi';
import { QUERY_KEYS } from '@/constants/queryKeys';
import { createUserFriendlyMessage, parseAxiosError } from '@/utils/errorHandling';

import type { FeedResponse, LikePostResponse } from '@/types/Feed';

// 후기 좋아요. 받아 둔 모든 후기 목록(feeds.lists 범위)에서 그 후기를 바로 바꾸고, 응답으로 맞추고,
// 실패하면 목록을 다시 받아 되돌린다. 누르는 중에 또 누르면 무시한다.
export const useFeedLike = (id: number) => {
  const queryClient = useQueryClient();

  const setInLists = (change: (feed: FeedResponse['content'][number]) => object) =>
    queryClient.setQueriesData(
      { queryKey: QUERY_KEYS.feeds.lists },
      (old: FeedResponse | undefined) =>
        old?.content
          ? {
              ...old,
              content: old.content.map((feed) =>
                feed.feedId === id ? { ...feed, ...change(feed) } : feed
              ),
            }
          : old
    );

  const toggleLikeMutation = useMutation({
    mutationFn: () => toggleFeedLike(id),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: QUERY_KEYS.feeds.lists });
      setInLists((feed) => ({
        isLiked: !feed.isLiked,
        likeCount: feed.isLiked ? Math.max(0, feed.likeCount - 1) : feed.likeCount + 1,
      }));
    },
    onSuccess: (result: LikePostResponse) =>
      setInLists(() => ({ isLiked: result.isLiked, likeCount: result.likeCount })),
    onError: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.feeds.lists }),
  });

  return {
    toggleLike: () => {
      if (!toggleLikeMutation.isPending) toggleLikeMutation.mutate();
    },
    loading: toggleLikeMutation.isPending,
    error: toggleLikeMutation.error
      ? createUserFriendlyMessage(
          parseAxiosError(toggleLikeMutation.error),
          '좋아요 처리에 실패했습니다.'
        )
      : null,
  };
};
