import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  fetchStarterPack,
  fetchStarterPackById,
  toggleStarterPackLike,
  toggleStarterPackBookmark,
  fetchPackComments,
  createPackComment,
  updatePackComment,
  deletePackComment,
  togglePackCommentLike,
} from '@/api/starterPackApi';
import { QUERY_KEYS } from '@/constants/queryKeys';
import { parseAxiosError, createUserFriendlyMessage } from '@/utils/errorHandling';
import type {
  StarterPack,
  LikeStarterPackResponse,
  BookmarkStarterPackResponse,
  PackCommentResponse,
  PagePackCommentResponse,
} from '@/types/StarterPack';
import type { Comment } from '@/types/Feed';

const PACK_COMMENT_DEFAULT_PAGE = 0;
// ponytail: 다음 댓글을 여는 버튼이 없어 한 번에 100개를 청한다. 101번째부터는 보이지 않는다.
// 댓글이 그만큼 달리는 팩이 생기면 "댓글 더 보기"를 만든다.
const PACK_COMMENT_DEFAULT_SIZE = 100;

// 모든 스타터팩 목록 관리하는 훅
export const useStarterPack = () => {
  const {
    data,
    isLoading: loading,
    error,
    refetch,
  } = useQuery({
    queryKey: QUERY_KEYS.starterPacks.list,
    queryFn: () => fetchStarterPack(),
    throwOnError: false,
    retry: false,
    refetchOnWindowFocus: false,
  });

  const queryClient = useQueryClient();

  const reset = () => {
    queryClient.removeQueries({ queryKey: QUERY_KEYS.starterPacks.all });
  };

  return {
    starterPack: data ?? [],
    // 응답을 받았는지(빈 목록 포함). 다시 받기에 실패해도 받아 둔 응답은 남는다.
    loaded: data !== undefined,
    loading,
    error: error
      ? createUserFriendlyMessage(
          parseAxiosError(error),
          '스타터팩 목록을 불러오는데 실패했습니다.'
        )
      : null,
    refresh: refetch,
    reset,
  };
};

export const useStarterPackById = (id: number) => {
  const {
    data: starterPack,
    isLoading: loading,
    error,
    refetch,
  } = useQuery({
    queryKey: QUERY_KEYS.starterPacks.detail(id),
    queryFn: () => fetchStarterPackById(id),
    enabled: !!id,
    throwOnError: false,
    retry: false,
    refetchOnWindowFocus: false,
  });

  const queryClient = useQueryClient();

  const reset = () => {
    queryClient.removeQueries({ queryKey: QUERY_KEYS.starterPacks.detail(id) });
  };

  return {
    starterPack,
    // 응답을 받았는지. 다시 받기에 실패해도 받아 둔 응답은 남는다.
    loaded: starterPack !== undefined,
    // 마지막 응답이 404였는지(없는 팩, 지운 팩). 다른 오류와 나눠 404 화면을 보이려고 쓴다.
    notFound: error ? parseAxiosError(error).status === 404 : false,
    loading,
    error: error
      ? createUserFriendlyMessage(
          parseAxiosError(error),
          '스타터팩 정보를 불러오는데 실패했습니다.'
        )
      : null,
    refresh: refetch,
    reset,
  };
};

// 스타터팩 좋아요 관리 훅
export const useStarterPackLike = (id: number) => {
  const queryClient = useQueryClient();

  const toggleLikeMutation = useMutation({
    mutationFn: () => toggleStarterPackLike(id),
    onMutate: async () => {
      // 이 팩 쿼리만 멈춘다. 키 앞부분이 같은 댓글 쿼리(detail(id) 아래)까지 멈추면 첫 불러오기가 버려진다.
      await queryClient.cancelQueries({
        queryKey: QUERY_KEYS.starterPacks.detail(id),
        exact: true,
      });

      const previousPack = queryClient.getQueryData(QUERY_KEYS.starterPacks.detail(id));

      queryClient.setQueryData(
        QUERY_KEYS.starterPacks.detail(id),
        (old: StarterPack | undefined) => {
          if (!old) return old;
          const currentIsLiked = (old as StarterPack & { isLiked?: boolean }).isLiked ?? false;
          return {
            ...old,
            isLiked: !currentIsLiked,
            likeCount: currentIsLiked ? Math.max(0, old.likeCount - 1) : old.likeCount + 1,
          };
        }
      );

      queryClient.setQueryData(QUERY_KEYS.starterPacks.list, (old: StarterPack[] | undefined) => {
        if (!old) return old;

        const updatePack = (pack: StarterPack) => {
          const currentIsLiked = (pack as StarterPack & { isLiked?: boolean }).isLiked ?? false;
          return pack.id === id
            ? {
                ...pack,
                isLiked: !currentIsLiked,
                likeCount: currentIsLiked ? Math.max(0, pack.likeCount - 1) : pack.likeCount + 1,
              }
            : pack;
        };

        return old.map(updatePack);
      });

      return { previousPack };
    },
    onSuccess: (result: LikeStarterPackResponse) => {
      queryClient.setQueryData(
        QUERY_KEYS.starterPacks.detail(id),
        (old: StarterPack | undefined) => {
          if (!old) return old;
          return {
            ...old,
            likeCount: result.likeCount,
            isLiked: result.isLiked,
          };
        }
      );

      queryClient.setQueryData(QUERY_KEYS.starterPacks.list, (old: StarterPack[] | undefined) => {
        if (!old) return old;

        const updatePack = (pack: StarterPack) =>
          pack.id === id ? { ...pack, likeCount: result.likeCount, isLiked: result.isLiked } : pack;

        return old.map(updatePack);
      });
    },
    onError: (_, __, context) => {
      if (context?.previousPack) {
        queryClient.setQueryData(QUERY_KEYS.starterPacks.detail(id), context.previousPack);
      }
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.starterPacks.list });
    },
  });

  const handleToggleLike = () => {
    if (toggleLikeMutation.isPending) return;
    toggleLikeMutation.mutate();
  };

  return {
    toggleLike: handleToggleLike,
    loading: toggleLikeMutation.isPending,
    error: toggleLikeMutation.error
      ? createUserFriendlyMessage(
          parseAxiosError(toggleLikeMutation.error),
          '좋아요 처리에 실패했습니다.'
        )
      : null,
    rawError: toggleLikeMutation.error,
  };
};

// 스타터팩 북마크 관리 훅
export const useStarterPackBookmark = (id: number) => {
  const queryClient = useQueryClient();

  const toggleBookmarkMutation = useMutation({
    mutationFn: () => toggleStarterPackBookmark(id),
    onMutate: async () => {
      // 이 팩 쿼리만 멈춘다. 키 앞부분이 같은 댓글 쿼리(detail(id) 아래)까지 멈추면 첫 불러오기가 버려진다.
      // 받던 팩 목록도 멈춘다. 저장 전의 목록이 저장 응답보다 늦게 오면 카드가 저장 전으로 돌아간다.
      await Promise.all([
        queryClient.cancelQueries({ queryKey: QUERY_KEYS.starterPacks.detail(id), exact: true }),
        queryClient.cancelQueries({ queryKey: QUERY_KEYS.starterPacks.list, exact: true }),
      ]);

      const previousPack = queryClient.getQueryData(QUERY_KEYS.starterPacks.detail(id));
      const previousListPack = queryClient
        .getQueryData<StarterPack[]>(QUERY_KEYS.starterPacks.list)
        ?.find((pack) => pack.id === id);

      queryClient.setQueryData(
        QUERY_KEYS.starterPacks.detail(id),
        (old: StarterPack | undefined) => {
          if (!old) return old;
          const currentIsBookmarked =
            (old as StarterPack & { isBookmarked?: boolean }).isBookmarked ?? false;
          return {
            ...old,
            isBookmarked: !currentIsBookmarked,
            bookmarkCount: currentIsBookmarked
              ? Math.max(0, old.bookmarkCount - 1)
              : old.bookmarkCount + 1,
          };
        }
      );

      queryClient.setQueryData(QUERY_KEYS.starterPacks.list, (old: StarterPack[] | undefined) => {
        if (!old) return old;

        const updatePack = (pack: StarterPack) => {
          const currentIsBookmarked =
            (pack as StarterPack & { isBookmarked?: boolean }).isBookmarked ?? false;
          return pack.id === id
            ? {
                ...pack,
                isBookmarked: !currentIsBookmarked,
                bookmarkCount: currentIsBookmarked
                  ? Math.max(0, pack.bookmarkCount - 1)
                  : pack.bookmarkCount + 1,
              }
            : pack;
        };

        return old.map(updatePack);
      });

      return { previousPack, previousListPack };
    },
    onSuccess: (result: BookmarkStarterPackResponse) => {
      queryClient.setQueryData(
        QUERY_KEYS.starterPacks.detail(id),
        (old: StarterPack | undefined) => {
          if (!old) return old;
          return {
            ...old,
            bookmarkCount: result.bookmarkCount,
            isBookmarked: result.isBookmarked,
          };
        }
      );

      queryClient.setQueryData(QUERY_KEYS.starterPacks.list, (old: StarterPack[] | undefined) => {
        if (!old) return old;

        const updatePack = (pack: StarterPack) =>
          pack.id === id
            ? { ...pack, bookmarkCount: result.bookmarkCount, isBookmarked: result.isBookmarked }
            : pack;

        return old.map(updatePack);
      });
    },
    onError: (_, __, context) => {
      if (context?.previousPack) {
        queryClient.setQueryData(QUERY_KEYS.starterPacks.detail(id), context.previousPack);
      }
      // 목록은 이 팩만 되돌린다(다른 팩의 바뀐 값은 남긴다). 다시 받기가 실패해도 카드가 "저장됨"으로 남지 않는다.
      const before = context?.previousListPack;
      if (before) {
        queryClient.setQueryData(QUERY_KEYS.starterPacks.list, (old: StarterPack[] | undefined) =>
          old?.map((pack) =>
            pack.id === id
              ? { ...pack, isBookmarked: before.isBookmarked, bookmarkCount: before.bookmarkCount }
              : pack
          )
        );
      }
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.starterPacks.list });
    },
  });

  const handleToggleBookmark = () => {
    if (toggleBookmarkMutation.isPending) return;
    toggleBookmarkMutation.mutate();
  };

  return {
    toggleBookmark: handleToggleBookmark,
    loading: toggleBookmarkMutation.isPending,
    error: toggleBookmarkMutation.error
      ? createUserFriendlyMessage(
          parseAxiosError(toggleBookmarkMutation.error),
          '북마크 처리에 실패했습니다.'
        )
      : null,
    rawError: toggleBookmarkMutation.error,
  };
};

// ==================== 스타터팩 댓글 관련 ====================

// PackCommentResponse를 Feed의 Comment 타입으로 변환
const convertPackCommentToComment = (packComment: PackCommentResponse): Comment => {
  return {
    commentId: packComment.id,
    author: {
      userId: packComment.author.id,
      name: packComment.author.name,
      profileImageUrl: packComment.author.profileImageUrl,
    },
    content: packComment.content,
    createdAt: packComment.createdAt,
    likeCount: packComment.likeCount,
    isLiked: packComment.isLiked,
    parentId: packComment.parentId,
    isMine: packComment.isMine,
    isDeleted: packComment.isDeleted,
  };
};

// PackCommentResponse 배열을 Comment 트리 구조로 변환
const convertPackCommentsToComments = (packComments: PackCommentResponse[]): Comment[] => {
  const commentsMap = new Map<number, Comment>();
  const rootComments: Comment[] = [];

  // 먼저 모든 댓글을 맵에 추가
  packComments.forEach((packComment) => {
    const comment = convertPackCommentToComment(packComment);
    commentsMap.set(comment.commentId, comment);
  });

  // 트리 구조로 변환
  packComments.forEach((packComment) => {
    const comment = commentsMap.get(packComment.id)!;

    if (packComment.parentId === null) {
      // 루트 댓글
      rootComments.push(comment);
    } else {
      // 답글
      const parentComment = commentsMap.get(packComment.parentId);
      if (parentComment) {
        if (!parentComment.replies) {
          parentComment.replies = [];
        }
        parentComment.replies.push(comment);
      }
    }
  });

  return rootComments;
};

// 스타터팩 댓글 목록 조회 (페이지네이션 지원)
export const usePackComments = (
  packId: number,
  page: number = PACK_COMMENT_DEFAULT_PAGE,
  size: number = PACK_COMMENT_DEFAULT_SIZE,
  options?: { sort?: string }
) => {
  const {
    data: commentsResponse,
    isLoading: loading,
    error,
    refetch,
  } = useQuery({
    queryKey: [...QUERY_KEYS.starterPacks.detail(packId), 'comments', page, size, options?.sort],
    queryFn: () => fetchPackComments(packId, page, size, options),
    enabled: !!packId,
    throwOnError: false,
    retry: false,
  });

  const comments: Comment[] = commentsResponse
    ? convertPackCommentsToComments(commentsResponse.content)
    : [];

  const queryClient = useQueryClient();

  const reset = () => {
    queryClient.removeQueries({
      queryKey: [...QUERY_KEYS.starterPacks.detail(packId), 'comments'],
    });
  };

  return {
    comments,
    totalCount: commentsResponse?.totalElements || 0,
    // 응답을 받았는지(빈 목록 포함). 다시 받기에 실패해도 받아 둔 응답은 남는다.
    loaded: commentsResponse !== undefined,
    loading,
    error: error
      ? createUserFriendlyMessage(parseAxiosError(error), '댓글을 불러오는데 실패했습니다.')
      : null,
    refresh: refetch,
    reset,
  };
};

// 스타터팩 댓글 및 답글 CRUD 작업 관리
export const usePackCommentActions = (packId: number) => {
  const queryClient = useQueryClient();

  // 댓글 생성
  const createCommentMutation = useMutation({
    mutationFn: ({ content, parentId }: { content: string; parentId?: number | null }) =>
      createPackComment(packId, content, parentId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [...QUERY_KEYS.starterPacks.detail(packId), 'comments'],
      });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.starterPacks.detail(packId) });
    },
  });

  // 댓글 수정
  const updateCommentMutation = useMutation({
    mutationFn: ({ commentId, content }: { commentId: number; content: string }) =>
      updatePackComment(commentId, content),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [...QUERY_KEYS.starterPacks.detail(packId), 'comments'],
      });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.starterPacks.detail(packId) });
    },
  });

  // 댓글 삭제
  const deleteCommentMutation = useMutation({
    mutationFn: (commentId: number) => deletePackComment(commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [...QUERY_KEYS.starterPacks.detail(packId), 'comments'],
      });
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.starterPacks.detail(packId) });
    },
  });

  const addComment = async (content: string, parentId?: number | null) => {
    return createCommentMutation.mutateAsync({ content, parentId });
  };

  const editComment = async (commentId: number, content: string) => {
    return updateCommentMutation.mutateAsync({ commentId, content });
  };

  const removeComment = async (commentId: number) => {
    return deleteCommentMutation.mutateAsync(commentId);
  };

  const loading =
    createCommentMutation.isPending ||
    updateCommentMutation.isPending ||
    deleteCommentMutation.isPending;

  const error = createCommentMutation.error
    ? createUserFriendlyMessage(
        parseAxiosError(createCommentMutation.error),
        '댓글 작성에 실패했습니다.'
      )
    : updateCommentMutation.error
      ? createUserFriendlyMessage(
          parseAxiosError(updateCommentMutation.error),
          '댓글 수정에 실패했습니다.'
        )
      : deleteCommentMutation.error
        ? createUserFriendlyMessage(
            parseAxiosError(deleteCommentMutation.error),
            '댓글 삭제에 실패했습니다.'
          )
        : null;

  const clearError = () => {
    createCommentMutation.reset();
    updateCommentMutation.reset();
    deleteCommentMutation.reset();
  };

  return {
    addComment,
    editComment,
    removeComment,
    loading,
    error,
    clearError,
  };
};

// 스타터팩 댓글 좋아요 관리 훅
export const usePackCommentLike = (packId: number) => {
  const queryClient = useQueryClient();

  const toggleLikeMutation = useMutation({
    mutationFn: (commentId: number) => togglePackCommentLike(commentId),
    onMutate: async (commentId) => {
      await queryClient.cancelQueries({
        queryKey: [...QUERY_KEYS.starterPacks.detail(packId), 'comments'],
      });

      const commentQueries = queryClient.getQueriesData<PagePackCommentResponse>({
        queryKey: [...QUERY_KEYS.starterPacks.detail(packId), 'comments'],
      });

      // 낙관적 업데이트: 모든 페이지네이션 변형의 댓글 목록 캐시 업데이트
      commentQueries.forEach(([queryKey, oldData]) => {
        if (!oldData?.content) return;
        queryClient.setQueryData(queryKey, {
          ...oldData,
          content: oldData.content.map((comment: PackCommentResponse) => {
            if (comment.id !== commentId) return comment;
            const newIsLiked = !comment.isLiked;
            const newLikeCount = newIsLiked
              ? (comment.likeCount || 0) + 1
              : Math.max(0, (comment.likeCount || 0) - 1);
            return {
              ...comment,
              isLiked: newIsLiked,
              likeCount: newLikeCount,
            };
          }),
        });
      });

      return { previousCommentQueries: commentQueries, commentId };
    },
    onSuccess: (result, commentId) => {
      // 서버 응답으로 모든 페이지네이션 변형의 댓글 목록 캐시 업데이트
      queryClient.setQueriesData(
        { queryKey: [...QUERY_KEYS.starterPacks.detail(packId), 'comments'] },
        (old: PagePackCommentResponse | undefined) => {
          if (!old?.content) return old;
          return {
            ...old,
            content: old.content.map((comment: PackCommentResponse) =>
              comment.id === commentId
                ? { ...comment, likeCount: result.likeCount, isLiked: result.isLiked }
                : comment
            ),
          };
        }
      );

      // pack-detail 캐시 무효화하여 commentCount 업데이트
      queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.starterPacks.detail(packId),
      });
    },
    onError: (_error, _commentId, context) => {
      // 실패 시 모든 매칭되는 쿼리 캐시를 이전 상태로 롤백
      if (context?.previousCommentQueries) {
        context.previousCommentQueries.forEach(([queryKey, data]) => {
          if (data) {
            queryClient.setQueryData(queryKey, data);
          }
        });
      }
      // 댓글 목록 무효화하여 서버 데이터로 복구
      queryClient.invalidateQueries({
        queryKey: [...QUERY_KEYS.starterPacks.detail(packId), 'comments'],
      });
    },
  });

  const toggleLike = (commentId: number) => {
    if (toggleLikeMutation.isPending) return;
    toggleLikeMutation.mutate(commentId);
  };

  return {
    toggleLike,
    loading: toggleLikeMutation.isPending,
    error: toggleLikeMutation.error
      ? createUserFriendlyMessage(
          parseAxiosError(toggleLikeMutation.error),
          '댓글 좋아요 처리에 실패했습니다.'
        )
      : null,
    rawError: toggleLikeMutation.error,
  };
};
