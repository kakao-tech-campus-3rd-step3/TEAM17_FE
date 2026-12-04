import seed from './fixtures/seed.json';
import { clearImages } from './images';

import type { RawStarterPack } from '@/adapters/starterPackAdapter';
import type { User } from '@/types/AuthTypes';
import type { FeedPost } from '@/types/Feed';
import type { PackCommentResponse } from '@/types/StarterPack';

export type MockFeed = Pick<
  FeedPost,
  'feedId' | 'description' | 'feedType' | 'likeCount' | 'commentCount' | 'bookmarkCount'
> & {
  memberId: number;
  // 사진 한 장의 주소. 없으면 빈 문자열.
  imageUrl: string;
  categoryId: number;
  hashtags: string[];
  createdAt: string;
  packId?: number;
};

// 팩은 지워도 DB에 남기고 지워짐 표시만 한다(도메인 문서 7.2).
export type MockPack = RawStarterPack & { deleted?: boolean };

export type StoredComment = PackCommentResponse & { packId: number };

// 탈퇴한 회원은 지우지 않고 표시만 한다(글의 작성자로 남는다).
export type MockMember = User & { withdrawn?: boolean };

export type MockDb = {
  categories: { id: number; name: string }[];
  members: MockMember[];
  packs: MockPack[];
  packComments: StoredComment[];
  feeds: MockFeed[];
  session: { memberId: number } | null;
  likes: { packIds: number[]; feedIds: number[] };
  bookmarks: { packIds: number[]; feedIds: number[] };
};

const STORAGE_KEY = 'jangbibbal-mock-db-v1';
// seed.json이나 MockDb 모양을 바꾸면 올린다. 저장 키의 "-v1"은 그대로 둔다.
export const SEED_VERSION = 5;

const fromSeed = (): MockDb => structuredClone(seed) as unknown as MockDb;

let db: MockDb | null = null;

const load = (): MockDb => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored) as { version?: number; db?: MockDb };
      if (parsed.version === SEED_VERSION && Array.isArray(parsed.db?.packs)) return parsed.db;
    }
  } catch {
    // 저장소를 못 읽으면 seed로 시작한다.
  }
  return fromSeed();
};

export const getDb = (): MockDb => (db ??= load());

export const saveDb = (): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: SEED_VERSION, db: getDb() }));
  } catch {
    // 저장에 실패하면 메모리 상태만 쓴다.
  }
};

export const resetDb = (): void => {
  db = fromSeed();
  clearImages();
  saveDb();
};
