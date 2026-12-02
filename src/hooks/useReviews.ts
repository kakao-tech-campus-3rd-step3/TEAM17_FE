import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { createReview, deleteReview, fetchFeeds, updateReview } from '@/api/feedApi';
import { getPresignedUrls, uploadToS3 } from '@/api/s3Api';
import { QUERY_KEYS } from '@/constants/queryKeys';
import { createUserFriendlyMessage, parseAxiosError } from '@/utils/errorHandling';
import { resizeImage } from '@/utils/image';

import type { FeedPost } from '@/types/Feed';

export type ReviewFilter = { packId?: number; categoryId?: number; size: number };

// 후기를 필요한 만큼만 묻는다(팩별, 취미별, 최신 몇 개). 목록은 언제나 최신순이다.
export function useReviews(filter: ReviewFilter) {
  const { data, error, refetch } = useQuery({
    queryKey: QUERY_KEYS.feeds.reviews(filter),
    queryFn: () =>
      fetchFeeds(0, filter.size, { packId: filter.packId, categoryId: filter.categoryId }),
  });

  return {
    reviews: data?.content ?? [],
    // 응답을 받았는지(빈 목록 포함). 다시 받기에 실패해도 받아 둔 응답은 남는다.
    loaded: data !== undefined,
    error: error
      ? createUserFriendlyMessage(parseAxiosError(error), '후기를 불러오지 못했습니다.')
      : null,
    refresh: () => void refetch(),
  };
}

// file이 있으면 줄여서 올리고 그 주소로 imageUrl을 바꾼다. file이 없으면 imageUrl 그대로("" = 사진 없음).
export type ReviewDraft = { description: string; imageUrl: string; file: File | null };

const toRequest = async ({ description, imageUrl, file }: ReviewDraft) => {
  if (!file) return { description, imageUrl };
  // 브라우저가 그리지 못하는 형식(데스크톱의 HEIC, SVG 등)은 줄이지 못하므로 원본을 그대로 올린다.
  const photo = await resizeImage(file).catch(() => file);
  const [{ presignedUrl, fileUrl }] = await getPresignedUrls('feed', [photo]);
  await uploadToS3(presignedUrl, photo);
  return { description, imageUrl: fileUrl };
};

// 성공하면 모든 후기 목록과 팩(reviewCount)을 다시 받는다.
export function useReviewActions() {
  const queryClient = useQueryClient();
  const refreshAll = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.feeds.lists }),
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.starterPacks.all }),
    ]);

  const create = useMutation<FeedPost, Error, { packId: number; draft: ReviewDraft }>({
    mutationFn: async ({ packId, draft }) => createReview({ packId, ...(await toRequest(draft)) }),
    onSuccess: refreshAll,
  });
  const update = useMutation<FeedPost, Error, { feedId: number; draft: ReviewDraft }>({
    mutationFn: async ({ feedId, draft }) => updateReview(feedId, await toRequest(draft)),
    onSuccess: refreshAll,
  });
  const remove = useMutation<void, Error, { feedId: number }>({
    mutationFn: ({ feedId }) => deleteReview(feedId),
    onSuccess: refreshAll,
  });

  return { create, update, remove };
}
