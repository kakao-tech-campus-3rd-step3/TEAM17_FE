import axiosInstance from './axiosInstance';
import { FEED_API_CONSTANTS } from '@/constants/feed';
import type {
  FeedPost,
  FeedDetail,
  FeedResponse,
  CreatePostRequest,
  LikePostResponse,
  Comment,
  CommentResponse,
  CreateCommentRequest,
  PageFeedLikerResponse,
  ReviewRequest,
} from '@/types/Feed';

type FeedStats = {
  likeCount?: number;
  bookmarkCount?: number;
  commentCount?: number;
};

type FeedInteractionStatus = {
  isLiked?: boolean;
  isBookmarked?: boolean;
};

type RawFeedPost = Omit<
  FeedPost,
  'likeCount' | 'bookmarkCount' | 'commentCount' | 'isLiked' | 'isBookmarked'
> &
  Partial<FeedPost> & {
    stats?: FeedStats;
    interactionStatus?: FeedInteractionStatus;
  };

type RawFeedDetail = Omit<
  FeedDetail,
  'likeCount' | 'bookmarkCount' | 'commentCount' | 'isLiked' | 'isBookmarked'
> &
  Partial<FeedDetail> & {
    imageUrl: string | string[];
    stats?: FeedStats;
    interactionStatus?: FeedInteractionStatus;
  };

const normalizeFeedMetrics = (data: {
  likeCount?: number;
  bookmarkCount?: number;
  commentCount?: number;
  isLiked?: boolean;
  isBookmarked?: boolean;
  stats?: FeedStats;
  interactionStatus?: FeedInteractionStatus;
}) => {
  const likeCount =
    typeof data.likeCount === 'number' ? data.likeCount : (data.stats?.likeCount ?? 0);
  const commentCount =
    typeof data.commentCount === 'number' ? data.commentCount : (data.stats?.commentCount ?? 0);
  const bookmarkCount =
    typeof data.bookmarkCount === 'number' ? data.bookmarkCount : (data.stats?.bookmarkCount ?? 0);
  const isLiked =
    typeof data.isLiked === 'boolean' ? data.isLiked : (data.interactionStatus?.isLiked ?? false);
  const isBookmarked =
    typeof data.isBookmarked === 'boolean'
      ? data.isBookmarked
      : (data.interactionStatus?.isBookmarked ?? false);

  return { likeCount, commentCount, bookmarkCount, isLiked, isBookmarked };
};

const normalizeFeedPost = (feed: RawFeedPost): FeedPost => {
  const { stats, interactionStatus, ...rest } = feed;
  const metrics = normalizeFeedMetrics({ ...feed, stats, interactionStatus });

  return {
    ...rest,
    ...metrics,
    imageUrl: typeof rest.imageUrl === 'string' ? rest.imageUrl : rest.imageUrl || '',
  } as FeedPost;
};

const normalizeFeedDetail = (feed: RawFeedDetail): FeedDetail => {
  const { stats, interactionStatus, comments, hashtags, imageUrl, ...rest } = feed;
  const metrics = normalizeFeedMetrics({ ...feed, stats, interactionStatus });

  const normalizedImageUrls = Array.isArray(imageUrl) ? imageUrl : imageUrl ? [imageUrl] : [];

  return {
    ...rest,
    ...metrics,
    comments: comments ?? [],
    hashtags: hashtags ?? [],
    imageUrl: normalizedImageUrls,
  } as FeedDetail;
};

// ==================== Feed 관련 API ====================

// 피드 목록 조회 (페이지네이션)
export const fetchFeeds = async (
  page: number = FEED_API_CONSTANTS.DEFAULT_PAGE,
  size: number = FEED_API_CONSTANTS.DEFAULT_PAGE_SIZE,
  options?: { sort?: string; packId?: number; categoryId?: number }
): Promise<FeedResponse> => {
  try {
    const params: Record<string, string | number> = {
      page,
      size,
    };

    if (options?.sort) {
      params.sort = options.sort;
    }
    if (options?.packId !== undefined) params.packId = options.packId;
    if (options?.categoryId !== undefined) params.categoryId = options.categoryId;

    const response = await axiosInstance.get<FeedResponse & { content: Array<RawFeedPost> }>(
      '/api/feeds',
      { params }
    );

    const normalizedContent = response.data.content.map(normalizeFeedPost);

    return {
      ...response.data,
      content: normalizedContent,
    };
  } catch (error) {
    console.error('Failed to fetch feeds:', error);
    throw error;
  }
};

// 특정 피드 상세 조회
export const fetchFeedById = async (id: number): Promise<FeedDetail> => {
  try {
    const response = await axiosInstance.get<RawFeedDetail>(`/api/feeds/${id}`);
    return normalizeFeedDetail(response.data);
  } catch (error) {
    console.error(`Failed to fetch feed ${id}:`, error);
    throw error;
  }
};

// 피드 생성
export const createFeed = async (data: CreatePostRequest): Promise<FeedPost> => {
  try {
    const response = await axiosInstance.post<FeedPost>('/api/feeds', data);
    return response.data;
  } catch (error) {
    console.error('Failed to create feed:', error);
    throw error;
  }
};

// 피드 수정
export const updateFeed = async (
  id: number,
  data: Partial<CreatePostRequest>
): Promise<FeedPost> => {
  try {
    const response = await axiosInstance.patch<FeedPost>(`/api/feeds/${id}`, data);
    return response.data;
  } catch (error) {
    console.error(`Failed to update feed ${id}:`, error);
    throw error;
  }
};

// 피드 삭제
export const deleteFeed = async (id: number): Promise<void> => {
  try {
    await axiosInstance.delete(`/api/feeds/${id}`);
  } catch (error) {
    console.error(`Failed to delete feed ${id}:`, error);
    throw error;
  }
};

// 후기 쓰기·고치기·지우기(도메인 문서 7.3)
export const createReview = async (data: ReviewRequest): Promise<FeedPost> => {
  const response = await axiosInstance.post<RawFeedPost>('/api/feeds', data);
  return normalizeFeedPost(response.data);
};

export const updateReview = async (
  id: number,
  data: Omit<ReviewRequest, 'packId'>
): Promise<FeedPost> => {
  const response = await axiosInstance.patch<RawFeedPost>(`/api/feeds/${id}`, data);
  return normalizeFeedPost(response.data);
};

export const deleteReview = async (id: number): Promise<void> => {
  await axiosInstance.delete(`/api/feeds/${id}`);
};

// 피드 좋아요 토글
export const toggleFeedLike = async (id: number): Promise<LikePostResponse> => {
  try {
    const response = await axiosInstance.post<LikePostResponse>(`/api/feeds/${id}/like`);
    return response.data;
  } catch (error) {
    console.error(`Failed to toggle like for feed ${id}:`, error);
    throw error;
  }
};

// 피드 북마크 토글
export const toggleFeedBookmark = async (
  id: number
): Promise<{ isBookmarked: boolean; bookmarkCount: number }> => {
  try {
    const response = await axiosInstance.post<{ isBookmarked: boolean; bookmarkCount: number }>(
      `/api/feeds/${id}/bookmark`
    );
    return response.data;
  } catch (error) {
    console.error(`Failed to toggle bookmark for feed ${id}:`, error);
    throw error;
  }
};

// 피드 좋아요 목록 조회 (페이지네이션)
export const fetchFeedLikers = async (
  feedId: number,
  page: number = FEED_API_CONSTANTS.DEFAULT_PAGE,
  size: number = FEED_API_CONSTANTS.DEFAULT_PAGE_SIZE,
  options?: { sort?: string[] }
): Promise<PageFeedLikerResponse> => {
  try {
    const params = new URLSearchParams();
    params.append('page', page.toString());
    params.append('size', size.toString());

    options?.sort?.forEach((sortValue) => {
      params.append('sort', sortValue);
    });

    const response = await axiosInstance.get<PageFeedLikerResponse>(`/api/feeds/${feedId}/likes`, {
      params,
    });
    return response.data;
  } catch (error) {
    console.error(`Failed to fetch feed likers for feed ${feedId}:`, error);
    throw error;
  }
};

// ==================== 댓글 관련 API ====================

// 피드의 댓글 목록 조회 (페이지네이션)
export const fetchComments = async (
  feedId: number,
  page: number = FEED_API_CONSTANTS.DEFAULT_PAGE,
  size: number = FEED_API_CONSTANTS.DEFAULT_PAGE_SIZE,
  options?: { sort?: string }
): Promise<CommentResponse> => {
  try {
    const params: Record<string, string | number> = {
      page,
      size,
    };

    if (options?.sort) {
      params.sort = options.sort;
    }

    const response = await axiosInstance.get<CommentResponse>(`/api/feeds/${feedId}/comments`, {
      params,
    });
    return response.data;
  } catch (error) {
    console.error(`Failed to fetch comments for feed ${feedId}:`, error);
    throw error;
  }
};

// 댓글 생성 (댓글/대댓글 작성)
// parentId가 있으면 대댓글, 없으면 일반 댓글
export const createComment = async (data: CreateCommentRequest): Promise<Comment> => {
  try {
    const requestBody: { content: string; parentId?: number | null } = {
      content: data.content,
    };

    if (data.parentId !== null) {
      requestBody.parentId = data.parentId;
    }

    const response = await axiosInstance.post<Comment>(
      `/api/feeds/${data.feedId}/comments`,
      requestBody
    );
    return response.data;
  } catch (error) {
    console.error('Failed to create comment:', error);
    throw error;
  }
};

// 댓글 수정
export const updateComment = async (
  commentId: number,
  data: { content: string }
): Promise<Comment> => {
  try {
    const response = await axiosInstance.put<Comment>(`/api/feeds/comments/${commentId}`, data);
    return response.data;
  } catch (error) {
    console.error(`Failed to update comment ${commentId}:`, error);
    throw error;
  }
};

// 댓글 삭제
export const deleteComment = async (commentId: number): Promise<void> => {
  try {
    await axiosInstance.delete(`/api/feeds/comments/${commentId}`);
  } catch (error) {
    console.error(`Failed to delete comment ${commentId}:`, error);
    throw error;
  }
};
