import type { StarterPack, StarterPackHashtag, StarterPackItem } from '@/types/StarterPack';

type Flag = boolean | null | undefined;

// BE PackDetailResponseDto 모양. stats·interactionStatus는 옛 응답 호환용이다.
export type RawStarterPack = Omit<
  StarterPack,
  | 'items'
  | 'hashtags'
  | 'likeCount'
  | 'bookmarkCount'
  | 'commentCount'
  | 'reviewCount'
  | 'isLiked'
  | 'isBookmarked'
> & {
  items?: (Omit<StarterPackItem, 'price'> & { price?: number | null })[] | null;
  hashtags?: StarterPackHashtag[] | null;
  likeCount?: number;
  bookmarkCount?: number;
  commentCount?: number;
  reviewCount?: number;
  interactionStatusResponseDto?: { isLiked: Flag; isBookmarked: Flag } | null;
  stats?: { likeCount?: number; bookmarkCount?: number; commentCount?: number };
  interactionStatus?: { isLiked?: Flag; isBookmarked?: Flag };
};

export const toStarterPack = ({
  stats,
  interactionStatus,
  interactionStatusResponseDto,
  items,
  hashtags,
  ...rest
}: RawStarterPack): StarterPack => {
  const status = interactionStatusResponseDto ?? interactionStatus;
  return {
    ...rest,
    items: (items ?? []).map(({ price, ...item }) => ({ ...item, price: price ?? undefined })),
    hashtags: hashtags ?? [],
    likeCount: rest.likeCount ?? stats?.likeCount ?? 0,
    bookmarkCount: rest.bookmarkCount ?? stats?.bookmarkCount ?? 0,
    commentCount: rest.commentCount ?? stats?.commentCount ?? 0,
    reviewCount: rest.reviewCount ?? 0,
    isLiked: status?.isLiked ?? false,
    isBookmarked: status?.isBookmarked ?? false,
  };
};

export const toStarterPackList = (
  raw: { packs?: RawStarterPack[] } | Record<string, RawStarterPack[]>
): StarterPack[] => {
  const packs = Array.isArray(raw.packs) ? raw.packs : Object.values(raw).flat();
  return packs.map(toStarterPack);
};
