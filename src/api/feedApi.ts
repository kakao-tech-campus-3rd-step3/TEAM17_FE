import axiosInstance from './axiosInstance';
import { FEED_API_CONSTANTS } from '@/constants/feed';
import type { FeedPost, FeedResponse, LikePostResponse, ReviewRequest } from '@/types/Feed';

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

// ==================== 후기 API ====================

// 피드 목록 조회 (페이지네이션)
export const fetchFeeds = async (
  page: number = FEED_API_CONSTANTS.DEFAULT_PAGE,
  size: number = FEED_API_CONSTANTS.DEFAULT_PAGE_SIZE,
  options?: { sort?: string; packId?: number; categoryId?: number; memberId?: number }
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
    if (options?.memberId !== undefined) params.memberId = options.memberId;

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
