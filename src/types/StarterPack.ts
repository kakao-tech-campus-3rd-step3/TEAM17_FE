export interface StarterPackItem {
  name: string;
  linkUrl: string;
  price?: number;
  description?: string;
  imageUrl?: string;
}

export interface StarterPackHashtag {
  id: number;
  hashtagName: string;
}

export interface StarterPack {
  id: number;
  name: string;
  description: string;
  categoryId: number;
  categoryName: string;
  price: number;
  mainImageUrl: string;
  items: StarterPackItem[];
  hashtags: StarterPackHashtag[];
  likeCount: number;
  bookmarkCount: number;
  commentCount: number;
  // 이 팩을 가리키는 후기 수
  reviewCount: number;
  authorNickname: string;
  authorProfileImageUrl?: string;
  memberId: number;
  isBookmarked: boolean;
  isLiked: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface StarterPackResponse {
  packs: StarterPack[];
}

// 팩 올리기·고치기 본문(팩 작성 설계 5.1). 팩 price는 보내지 않는다(서버가 품목 합으로 채운다).
export interface PackRequest {
  categoryId: number;
  name: string;
  description: string;
  mainImageUrl: string;
  items: { name: string; price: number; linkUrl: string }[];
  hashtagNames: string[];
}

export interface StarterPackRequest {
  name: string;
  description?: string;
  categoryId: number;
  price: number;
  mainImageUrl: string;
  items: StarterPackItem[];
  hashtagNames: string[];
}

// API 응답 타입
export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

// 에러 타입
export interface ApiError {
  message: string;
  status?: number;
  code?: string;
}

export interface LikeStarterPackResponse {
  success: boolean;
  likeCount: number;
  isLiked: boolean;
}

export interface BookmarkStarterPackResponse {
  isBookmarked: boolean;
  bookmarkCount: number;
}

// 페이지네이션 공통 타입
export interface PageableResponse {
  pageNumber: number;
  pageSize: number;
  sort: {
    empty: boolean;
    sorted: boolean;
    unsorted: boolean;
  };
  offset: number;
  paged: boolean;
  unpaged: boolean;
}

// 스타터팩 좋아요 사용자 정보
export interface PackLikerResponse {
  userId: number;
  name: string;
  profileImageUrl: string;
}

// 스타터팩 좋아요 목록 응답
export interface PagePackLikerResponse {
  totalElements: number;
  totalPages: number;
  pageable: PageableResponse;
  numberOfElements: number;
  size: number;
  content: PackLikerResponse[];
  number: number;
  sort: {
    sorted: boolean;
    unsorted: boolean;
    empty: boolean;
  };
  first: boolean;
  last: boolean;
  empty: boolean;
}

// 스타터팩 댓글 작성자 정보
export interface AuthorInfo {
  id: number;
  name: string;
  profileImageUrl: string;
}

// 스타터팩 댓글 응답
export interface PackCommentResponse {
  id: number;
  parentId: number | null;
  content: string;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  author: AuthorInfo;
  isMine: boolean;
  likeCount: number;
  isLiked: boolean;
}

// 스타터팩 댓글 목록 응답
export interface PagePackCommentResponse {
  totalElements: number;
  totalPages: number;
  pageable: PageableResponse;
  numberOfElements: number;
  size: number;
  content: PackCommentResponse[];
  number: number;
  sort: {
    sorted: boolean;
    unsorted: boolean;
    empty: boolean;
  };
  first: boolean;
  last: boolean;
  empty: boolean;
}
