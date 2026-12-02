# 장비빨 리뉴얼 5단계: 후기 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 팩 상세에서 후기를 쓰고·고치고·지우고·좋아요를 누르게 하고, 취미 목록과 홈에 "최근 후기"를 보이고, 피드 화면 세 개를 지운다.

**Architecture:** 목 서버가 도메인 문서 7.3의 후기 API(거르기, 쓰기·고치기·지우기, 사진 업로드, 팩의 `reviewCount`)를 실제 서버처럼 흉내 낸다. 프론트엔드는 후기를 필요한 만큼만 묻는 훅 하나(`useReviews`)와 쓰기 훅 하나(`useReviewActions`)를 거친다. 화면은 공용 컴포넌트(`Button`, `TextField`, 새 `EmptyState`)와 홈·목록이 같이 쓰는 후기 카드로 그린다.

**Tech Stack:** Vite 7, React 19, TypeScript 5.8, React Router 6, styled-components 6, TanStack Query 5, axios, MSW 2, Vitest 5, Testing Library, jsdom.

**Spec:** `docs/renewal-design-5-reviews.md`. 도메인은 `docs/renewal-design-3-domain.md`, 모양 규칙은 `docs/renewal-design-4-design-system.md`.

## Global Constraints

- **의존성**: 새 패키지를 넣지 않는다. `@testing-library/user-event`가 없으니 `fireEvent`를 쓴다.
- **파일·lint**: `PascalCase.tsx` + 같은 자리의 `.styles.ts`. `.tsx`는 컴포넌트만 export한다(react-refresh). 함수·상수·타입 값은 `.ts`.
- **TypeScript**: `import type`, `enum` 금지, lib ES2022. 테스트 파일도 `tsc -b`로 검사된다.
- **테스트 환경**: 기본 node. 그리는 테스트는 첫 줄 `// @vitest-environment jsdom`, `renderWithProviders`, 목 서버는 `setupMockServer()`/`signInMock()`/`DEMO_AUTH`(`@/test/mockServer`). 테스트 시드는 `seed.test.json`(피드 3개: 1번 팩 2, 2번 팩 5, 3번 팩 없음).
- **색·모양**: `@/styles/system`의 토큰만 쓴다. 새 스타일 파일은 `src/styles/system.test.ts`의 검사 범위에 넣는다(공용은 `COMMON`에 이름을 더한다).
- **문구**(스펙 그대로): "후기 N", "최근 후기", "후기 남기기", "아직 후기가 없어요", "고치기", "지우기", "이 후기를 지울까요?", "취소", "등록", "저장", "삭제된 팩이에요", "팩 올리기", 숨긴 이름표 "후기", 사진 고르기 "＋ 사진 한 장 (선택)", × 버튼 이름 "사진 빼기". 이 밖의 문구를 만들지 않는다. 알림창(`alert`)을 쓰지 않는다.
- **후기 글**: 앞뒤 공백을 뺀 뒤 1자 이상 500자 이하. 사진 0장 또는 1장. 사진은 긴 변 1200px 이하 JPEG로 줄여 올린다.
- **로그인이 필요한 동작**은 `useRequireLogin()`으로 감싼다.
- **2단계 규칙 유지**: 사용자 글은 `overflow-wrap: anywhere`. 받아 둔 것이 없을 때만 오류·빈 상태를 정한다(불러오는 중에는 빈 화면을 보이지 않는다).
- **커밋**: `타입: 한국어 설명`, 트레일러 없음. 테스트는 그 코드와 같은 커밋. 모든 커밋에서 `npm test`, `npx tsc -b`, `npm run lint`가 통과한다. 커밋 전에 `npx prettier --check`.
- **PR**: 한 브랜치(`feat/reviews`)에서 구현한 뒤, "리뷰어가 한 가지만 확인하면 되는 단위"로 나눠 develop에 차례로 올린다(쌓인 PR 없음). 예정: ① 목 서버와 API(Task 1~3) ② 팩 상세 후기(Task 4~6, 8) ③ 최근 후기와 문구(Task 7) ④ 피드 화면 지우기(Task 9).

## Review Focus

1. **사진을 고른 채 등록이 실패한다.** 쓴 글과 고른 사진(미리보기)이 그대로 남고 다시 누를 수 있어야 한다. (Task 6 테스트)
2. **고치기에서 사진을 그대로 두고 글만 바꾼다.** 사진이 사라지거나 다시 올라가지 않아야 한다(`imageUrl` 유지, 업로드 요청 없음). (Task 3 테스트)
3. **팩을 받기 전에 후기만 먼저 온다 / 팩 목록에 없는 팩의 후기.** 목록·홈 카드는 팩 알약을 비우거나 "삭제된 팩이에요"로 바르게 고르고 깨지지 않아야 한다. (Task 7 테스트)
4. **501자 이상 붙여넣기.** 글자 수가 한도 초과로 표시되고 "등록"이 꺼져야 한다. 서버도 400이다. (Task 2, Task 5 테스트)
5. **목 모드에서 올린 사진이 새로고침 뒤에도 보인다.** 서비스 워커가 사진 주소 요청을 가로채는지 브라우저에서 확인한다. 안 되면 Task 2의 사진 보관 방식을 바꾼다. (Task 10 브라우저 확인)

## 파일 구조

| 파일                                                                                                                           | 하는 일                                                                   |
| ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------- |
| `src/mocks/db.ts`                                                                                                              | `MockFeed`의 사진을 문자열 하나로, `images` 보관함 추가, `SEED_VERSION` 4 |
| `src/mocks/handlers/feedHandlers.ts`                                                                                           | 후기 읽기(거르기·size·최신순·`packDeleted`·`isLiked`), 쓰기·고치기·지우기 |
| `src/mocks/handlers/uploadHandlers.ts` (새로)                                                                                  | 올릴 주소 받기, 사진 보내기, 사진 읽기                                    |
| `src/mocks/handlers/packHandlers.ts`                                                                                           | 팩 응답에 `reviewCount`                                                   |
| `src/types/Feed.ts`, `src/types/StarterPack.ts`, `src/adapters/starterPackAdapter.ts`                                          | `packDeleted`, `ReviewRequest`, `reviewCount`                             |
| `src/api/feedApi.ts`                                                                                                           | `fetchFeeds` 거르기 인자, `createReview`·`updateReview`·`deleteReview`    |
| `src/hooks/useReviews.ts` (새로)                                                                                               | `useReviews`, `useReviewActions`                                          |
| `src/utils/image.ts` (새로)                                                                                                    | `fitWithin`, `resizeImage`                                                |
| `src/components/common/EmptyState.tsx` (새로)                                                                                  | 빈 화면                                                                   |
| `src/components/review/ReviewCard.tsx` (새로)                                                                                  | 홈·목록이 같이 쓰는 후기 카드                                             |
| `src/components/packdetail/ReviewForm.tsx` (새로)                                                                              | 후기 입력칸(새 후기, 고치기)                                              |
| `src/components/packdetail/PackReviews.tsx`                                                                                    | 후기 섹션 전체                                                            |
| `src/components/home/HomeReviews.tsx`, `src/pages/HobbyPackListPage.tsx`, `src/pages/Home.tsx`, `src/pages/PackDetailPage.tsx` | 최근 후기, `reviewCount`                                                  |
| `src/pages/Login.tsx`                                                                                                          | 이메일 로그인도 가려던 곳으로                                             |
| 지우기: 피드 화면·컴포넌트·훅                                                                                                  | Task 9                                                                    |

---

### Task 1: 목 서버 후기 읽기와 팩의 후기 수

**Files:**

- Modify: `src/mocks/db.ts`, `src/mocks/handlers/feedHandlers.ts`, `src/mocks/handlers/packHandlers.ts`, `src/mocks/fixtures/seed.json`, `src/mocks/fixtures/seed.test.json`, `src/api/feedApi.ts`(`fetchFeeds`의 `options`에 `packId`, `categoryId`를 더해 쿼리로 보낸다. 인터페이스는 Task 3)
- Test: `src/mocks/handlers/feedHandlers.test.ts`, `src/mocks/handlers/packHandlers.test.ts`, `src/mocks/db.test.ts`

**Interfaces:**

- Produces:
  - `MockFeed.imageUrl: string`(배열에서 문자열로), `MockDb.images: Record<string, { type: string; data: string }>`(data는 base64), `SEED_VERSION = 4`. 시드 두 파일에 `"images": {}`를 넣고 테스트 시드 피드의 `imageUrl`을 `""`로 바꾼다.
  - `GET */api/feeds` 쿼리: `packId`, `categoryId`, `size`(없으면 전부). 언제나 `createdAt` 최신순. 응답 항목에 `packDeleted: boolean`, `category`는 팩이 있으면 팩의 취미, 없으면 저장된 취미. `isLiked`는 세션이 있을 때만.
  - 팩 응답(`withStatus`)에 `reviewCount`(그 팩을 가리키는 후기 수).
  - 피드 상세(`GET */api/feeds/:id`)는 지운다(Task 9에서 화면도 없어진다).

- [ ] **Step 1: 테스트를 쓴다** (`feedHandlers.test.ts`의 기존 테스트 중 상세 테스트는 지운다)

```ts
test('packId로 거르면 그 팩의 후기만 준다', async () => {
  const { content } = await fetchFeeds(0, 100, { packId: 2 });
  expect(content.map((f) => f.feedId)).toEqual([1]);
});
test('categoryId로 거르면 팩의 취미가 그 취미인 후기와, 팩이 없으면 저장된 취미가 그 취미인 후기를 준다', async () => {
  // 시드 피드 3의 categoryId로 거르면 3이 나온다. 피드 1은 팩 2의 취미로 거른다.
});
test('최신순이고 size만큼 준다', async () => {
  const { content } = await fetchFeeds(0, 2);
  expect(content).toHaveLength(2);
  expect(content[0].createdAt >= content[1].createdAt).toBe(true);
});
test('팩이 없어진 후기는 packDeleted가 true, 팩이 없는 예전 피드는 false', async () => {
  getDb().packs = getDb().packs.filter((p) => p.id !== 2);
  const { content } = await fetchFeeds(0, 100);
  expect(content.find((f) => f.feedId === 1)?.packDeleted).toBe(true);
  expect(content.find((f) => f.feedId === 3)?.packDeleted).toBe(false);
});
test('로그아웃 방문자에게는 좋아요를 누르지 않은 상태로 준다', async () => {
  getDb().likes.feedIds.push(1);
  expect((await fetchFeeds(0, 100)).content.find((f) => f.feedId === 1)?.isLiked).toBe(false);
  getDb().session = { memberId: 1 };
  expect((await fetchFeeds(0, 100)).content.find((f) => f.feedId === 1)?.isLiked).toBe(true);
});
```

`packHandlers.test.ts`: `test('팩 응답에 그 팩의 후기 수가 있다')` — 팩 2는 `reviewCount: 1`, 팩 1은 `0`. `db.test.ts`: 저장된 버전이 3이면 시드로 다시 시작한다.

- [ ] **Step 2: 실패를 본다** — `npx vitest run src/mocks`
- [ ] **Step 3: 구현한다.** `pageOf`는 그대로 두고 핸들러에서 거르고 정렬하고 자른 뒤 넘긴다. 팩의 "지워짐"은 팩이 없거나 `pack.deleted === true`(다음 덩어리에서 생긴다).
- [ ] **Step 4: 통과를 본다** — `npx vitest run src/mocks`, 그리고 `npm test`(시드 모양이 바뀌어 깨지는 테스트를 고친다)
- [ ] **Step 5: 커밋** `feat: 목 서버 후기 목록에 팩·취미 거르기와 팩의 후기 수 추가`

---

### Task 2: 목 서버 후기 쓰기·고치기·지우기와 사진 업로드

**Files:**

- Modify: `src/mocks/handlers/feedHandlers.ts`, `src/mocks/handlers/index.ts`
- Create: `src/mocks/handlers/uploadHandlers.ts`, `src/mocks/handlers/uploadHandlers.test.ts`
- Test: `src/mocks/handlers/feedHandlers.test.ts`

**Interfaces:**

- Produces:
  - `POST */api/feeds` `{ packId, description, imageUrl }` → 후기 응답(Task 1의 모양). `feedType: 'REVIEW'`, `categoryId`는 팩의 취미, 작성자는 세션 회원.
  - `PATCH */api/feeds/:id` `{ description, imageUrl }` → 후기 응답.
  - `DELETE */api/feeds/:id` → 204. `likes.feedIds`에서도 뺀다.
  - 공통 검사 순서: CSRF 403 → 세션 401 → 대상 없음 404(쓰기는 팩이 없거나 지워졌으면 404) → 남의 후기 403 → 글(앞뒤 공백 뺀 길이 1~500) 아니면 400.
  - `POST */api/s3/presigned-urls?dirName=…` `{ files: [{ fileName, contentType }] }` → `[{ presignedUrl: 'https://mock-uploads.local/put/<key>', fileUrl: 'https://mock-uploads.local/files/<key>' }]`. key는 `<dirName>/<증가 번호>`.
  - `PUT https://mock-uploads.local/put/*` → 본문을 base64로 `images[key]`에 `{ type: content-type, data }`로 저장, 200.
  - `GET https://mock-uploads.local/files/*` → 저장된 바이트와 `Content-Type`, 없으면 404.

- [ ] **Step 1: 테스트를 쓴다**

```ts
test('후기를 쓰면 최신순 맨 앞에 오고, 팩의 후기 수가 늘고, 취미는 팩의 취미다', ...);
test('세션 없이 쓰면 401, 없는 팩이면 404, 공백만 있거나 501자면 400', ...);
test('남의 후기를 고치거나 지우면 403', ...); // 시드 회원 2가 쓴 후기를 하나 넣고 회원 1 세션으로 시도
test('고치면 글과 사진이 바뀌고, 지우면 목록과 좋아요에서 빠진다', ...);
// uploadHandlers.test.ts
test('올릴 주소를 받고, 그 주소로 보낸 사진을 fileUrl로 다시 읽는다', async () => {
  const [{ presignedUrl, fileUrl }] = await getPresignedUrls('feed', [new File(['abc'], 'a.jpg', { type: 'image/jpeg' })]);
  await uploadToS3(presignedUrl, new File(['abc'], 'a.jpg', { type: 'image/jpeg' }));
  const res = await fetch(fileUrl);
  expect(res.headers.get('content-type')).toBe('image/jpeg');
  expect(await res.text()).toBe('abc');
});
```

- [ ] **Step 2: 실패를 본다** — `npx vitest run src/mocks`
- [ ] **Step 3: 구현한다.** `uploadHandlers`를 `handlers` 배열에 넣는다(`browser.ts`의 501 처리보다 앞이다). base64는 `btoa`/`atob`로 바이트 배열을 바꾼다.
- [ ] **Step 4: 통과를 본다** — `npx vitest run src/mocks`
- [ ] **Step 5: 커밋** `feat: 목 서버에 후기 쓰기·고치기·지우기와 사진 업로드 추가`

---

### Task 3: 후기 API와 훅, 사진 줄이기

**Files:**

- Modify: `src/types/Feed.ts`, `src/types/StarterPack.ts`, `src/adapters/starterPackAdapter.ts`, `src/api/feedApi.ts`, `src/constants/queryKeys.ts`
- Create: `src/hooks/useReviews.ts`, `src/hooks/useReviews.test.tsx`, `src/utils/image.ts`, `src/utils/image.test.ts`
- Test: `src/adapters/starterPackAdapter.test.ts`(있으면 더하고, 없으면 `useReviews.test.tsx`에서 확인)

**Interfaces:**

- Produces:

```ts
// types/Feed.ts
FeedPost.packDeleted?: boolean;
export interface ReviewRequest { packId: number; description: string; imageUrl: string }
// types/StarterPack.ts — StarterPack.reviewCount: number (어댑터가 없으면 0)

// api/feedApi.ts
fetchFeeds(page?: number, size?: number, options?: { sort?: string; packId?: number; categoryId?: number }): Promise<FeedResponse>
createReview(data: ReviewRequest): Promise<FeedPost>
updateReview(id: number, data: Omit<ReviewRequest, 'packId'>): Promise<FeedPost>
deleteReview(id: number): Promise<void>

// constants/queryKeys.ts
QUERY_KEYS.feeds.reviews(filter: ReviewFilter) => ['feeds', 'list', 'reviews', filter]
// 'feeds','list'로 시작해서 지금 useFeedLike의 낙관적 갱신(lists 범위)이 그대로 닿는다.

// hooks/useReviews.ts
export type ReviewFilter = { packId?: number; categoryId?: number; size: number };
export function useReviews(filter: ReviewFilter): { reviews: FeedPost[]; loaded: boolean; error: string | null; refresh: () => void };
export type ReviewDraft = { description: string; imageUrl: string; file: File | null };
// file이 있으면 줄여서 올리고 그 주소로 imageUrl을 바꾼다. file이 없으면 imageUrl 그대로("" = 사진 없음).
export function useReviewActions(): {
  create: UseMutationResult<FeedPost, Error, { packId: number; draft: ReviewDraft }>;
  update: UseMutationResult<FeedPost, Error, { feedId: number; draft: ReviewDraft }>;
  remove: UseMutationResult<void, Error, { feedId: number }>;
};
// 세 동작 모두 성공하면 QUERY_KEYS.feeds.lists와 QUERY_KEYS.starterPacks.all을 무효화한다.

// utils/image.ts
export function fitWithin(width: number, height: number, max: number): { width: number; height: number };
export function resizeImage(file: File, max?: number /* 1200 */): Promise<File>; // JPEG, 품질 0.85
```

- [ ] **Step 1: 테스트를 쓴다**

```ts
// image.test.ts
test('긴 변을 max에 맞추고 비율을 지킨다', () => {
  expect(fitWithin(4000, 3000, 1200)).toEqual({ width: 1200, height: 900 });
  expect(fitWithin(900, 1600, 1200)).toEqual({ width: 675, height: 1200 });
});
test('이미 작으면 그대로다', () =>
  expect(fitWithin(800, 600, 1200)).toEqual({ width: 800, height: 600 }));

// useReviews.test.tsx (renderHook + renderWithProviders의 wrapper, setupMockServer)
test('packId로 그 팩의 후기만 받는다');
test('후기를 쓰면 같은 팩의 후기 목록과 팩의 reviewCount가 다시 받아진다');
test('고치기에서 file 없이 imageUrl을 주면 업로드 요청 없이 그 주소를 그대로 보낸다', async () => {
  // presigned 요청을 server.use로 세어 0번인지, PATCH 본문의 imageUrl이 그대로인지 본다
});
```

`resizeImage`는 jsdom에 캔버스가 없어 테스트하지 않는다. 훅 테스트에서는 `vi.mock('@/utils/image')`로 받은 파일을 그대로 돌려준다.

- [ ] **Step 2: 실패를 본다** — `npx vitest run src/utils/image.test.ts src/hooks/useReviews.test.tsx`
- [ ] **Step 3: 구현한다.** `resizeImage`는 `createImageBitmap` → 캔버스 → `toBlob('image/jpeg', 0.85)` → `new File([blob], 이름.jpg)`. 업로드는 `useUploadImages('feed')`가 쓰는 `getPresignedUrls`, `uploadToS3`를 그대로 쓴다.
- [ ] **Step 4: 통과를 본다** — `npm test`, `npx tsc -b`, `npm run lint`
- [ ] **Step 5: 커밋** `feat: 후기 API와 후기 훅, 사진 줄이기 추가`

---

### Task 4: 빈 화면과 후기 카드

**Files:**

- Create: `src/components/common/EmptyState.tsx`, `EmptyState.styles.ts`, `EmptyState.test.tsx`, `src/components/review/ReviewCard.tsx`, `ReviewCard.styles.ts`, `ReviewCard.test.tsx`
- Modify: `src/styles/system.test.ts`(검사 범위에 `EmptyState.styles.ts`, `src/components/review/*.styles.ts`), `docs/renewal-design-4-design-system.md` 8.6(스펙 6.4의 규칙으로 바꾼다)

**Interfaces:**

- Produces:

```ts
// 캐릭터 그림 자리는 아직 그리지 않는다(스펙 6.4). 문구 18px 굵기 800, 위 28px 아래 8px, 사이 14px.
export function EmptyState(props: {
  message: string;
  children?: ReactNode /* 버튼 */;
}): JSX.Element;

// 홈·목록 공용. 글, 작성자(사진 22px + 닉네임), 그 줄 오른쪽 끝 좋아요 수(하트 + 수, 누를 수 없음), 아래 팩 알약.
// pack: 팩을 찾았으면 그 팩, 못 찾았으면 undefined. 알약: pack → 링크(사진 또는 HobbyFill 취미 색, 이름, 합계),
// review.packDeleted → "삭제된 팩이에요", packId 없음 → 없음. hobbyTag: 홈만 true.
export function ReviewCard(props: {
  review: FeedPost;
  pack: StarterPack | undefined;
  hobbyTag?: boolean;
}): JSX.Element;
```

카드 모양은 지금 `HomeReviews.styles`의 카드·알약을 옮겨 쓴다.

- [ ] **Step 1: 테스트를 쓴다**

```tsx
test('EmptyState는 문구와 넘긴 버튼을 그리고, 그림은 그리지 않는다', ...); // img·svg 없음
test('ReviewCard: 팩이 있으면 팩 상세로 가는 알약, 지워졌으면 "삭제된 팩이에요"(링크 아님), 팩이 없으면 알약 없음', ...);
test('ReviewCard: 좋아요 수를 보이고 버튼은 아니다', ...); // getByText('3'), queryByRole('button') null
test('ReviewCard: hobbyTag일 때만 취미 태그', ...);
test('ReviewCard: packDeleted가 아닌데 팩을 못 찾았으면(아직 안 받음) 알약을 그리지 않는다', ...);
```

- [ ] **Step 2: 실패를 본다** — `npx vitest run src/components/common/EmptyState.test.tsx src/components/review`
- [ ] **Step 3: 구현한다.**
- [ ] **Step 4: 통과를 본다** — `npm test`
- [ ] **Step 5: 커밋** `feat: 빈 화면과 홈·목록 공용 후기 카드 추가`

---

### Task 5: 후기 입력칸

**Files:**

- Create: `src/components/packdetail/ReviewForm.tsx`, `ReviewForm.styles.ts`, `ReviewForm.test.tsx`

**Interfaces:**

- Consumes: `ReviewDraft`(Task 3), `TextField`, `Button`
- Produces:

```ts
// 새 후기와 고치기가 같이 쓴다. layout 'wide'는 섹션 머리 아래(데스크톱 두 칸), 'card'는 카드 안(사진 고르기 한 줄).
export function ReviewForm(props: {
  initial?: { description: string; imageUrl: string };
  submitLabel: '등록' | '저장';
  layout: 'wide' | 'card';
  busy: boolean;
  onSubmit: (draft: ReviewDraft) => void;
  onCancel: () => void;
}): JSX.Element;
```

치수는 스펙 6.5 그대로다. 사진은 `<input type="file" accept="image/*">`(숨기고 고르기 칸이 이름표), 미리보기는 `URL.createObjectURL`(바뀔 때와 사라질 때 `revokeObjectURL`).

- [ ] **Step 1: 테스트를 쓴다**

```tsx
test('글이 비었거나 공백뿐이거나 500자를 넘으면 등록이 꺼진다', ...); // 501자 붙여넣기 → 꺼짐, "501/500"
test('사진을 고르면 미리보기와 "사진 빼기"가 생기고, 빼면 고르기 칸으로 돌아간다', ...);
test('등록하면 앞뒤 공백을 뺀 글, imageUrl, file을 넘긴다', ...);
test('고치기는 처음 글과 사진으로 채워지고, 사진을 그대로 두면 file은 null이고 imageUrl은 처음 주소다', ...);
test('busy면 제출 버튼이 보내는 중이다', ...);
```

- [ ] **Step 2: 실패를 본다** — `npx vitest run src/components/packdetail/ReviewForm.test.tsx`
- [ ] **Step 3: 구현한다.** jsdom에 `URL.createObjectURL`이 없으면 테스트에서 `vi.stubGlobal`로 둔다.
- [ ] **Step 4: 통과를 본다**
- [ ] **Step 5: 커밋** `feat: 후기 입력칸 추가`

---

### Task 6: 팩 상세의 후기 섹션

**Files:**

- Modify: `src/components/packdetail/PackReviews.tsx`, `PackReviews.styles.ts`, `PackReviews.test.tsx`, `src/pages/PackDetailPage.tsx`, `src/pages/PackDetailPage.test.tsx`

**Interfaces:**

- Consumes: `useReviews({ packId, size: 100 })`, `useReviewActions()`, `useFeedLike(id)`(지금 것), `ReviewForm`, `EmptyState`, `useRequireLogin`, `useAuth().user?.userId`
- Produces: `export default function PackReviews(props: { pack: StarterPack }): JSX.Element | null` — 후기를 스스로 받는다. `PackDetailPage`는 `useFeeds()`를 지우고 `<PackReviews pack={pack} />`.

동작은 스펙 6.1 그대로다. 제목 "후기 {pack.reviewCount}". 열린 입력칸은 상태 하나(`{ kind: 'new' } | { kind: 'edit'; feedId } | { kind: 'confirmDelete'; feedId } | null`)로 둔다. 후기 카드 좋아요는 카드 하나가 `useFeedLike`를 쓰도록 카드 컴포넌트를 이 파일 안에 둔다.

- [ ] **Step 1: 테스트를 쓴다** (`PackReviews.test.tsx`, 목 서버와 함께 그린다)

```tsx
test('후기가 없으면 "후기 0", "아직 후기가 없어요", "후기 남기기"', ...);
test('불러오는 중에는 "아직 후기가 없어요"가 보이지 않는다', ...); // 응답을 붙잡아 둔 채 확인
test('후기를 받지 못하면 섹션을 그리지 않는다', ...);
test('로그아웃에서 "후기 남기기"를 누르면 로그인으로 간다', ...); // LocationProbe
test('등록하면 입력칸이 닫히고 새 후기가 맨 앞에 오고 "후기 1"이 된다', ...);
test('등록에 실패하면 입력칸과 쓴 글이 남는다', ...);
test('내 후기에만 고치기·지우기가 있고, 지우기는 "이 후기를 지울까요?"를 거쳐 지운다', ...);
test('고치기를 누르면 그 카드가 채워진 입력칸이 되고, 새 후기 입력칸은 닫힌다', ...);
test('좋아요를 누르면 눌린 상태와 수가 바뀌고, 로그아웃이면 로그인으로 간다', ...);
```

`PackDetailPage.test.tsx`에서 예전 "이 조합으로 시작한 사람들" 단언을 "후기 N"으로 바꾼다.

- [ ] **Step 2: 실패를 본다** — `npx vitest run src/components/packdetail/PackReviews.test.tsx`
- [ ] **Step 3: 구현한다.**
- [ ] **Step 4: 통과를 본다** — `npm test`, `npx tsc -b`, `npm run lint`
- [ ] **Step 5: 커밋** `feat: 팩 상세에서 후기 쓰기·고치기·지우기·좋아요`

---

### Task 7: 취미 목록과 홈의 최근 후기, 문구

**Files:**

- Modify: `src/pages/HobbyPackListPage.tsx`, `HobbyPackListPage.styles.ts`, `HobbyPackListPage.test.tsx`, `src/pages/Home.tsx`, `Home.test.tsx`, `src/components/home/HomeReviews.tsx`, `HomeReviews.styles.ts`, `HomeReviews.test.tsx`, `src/components/home/HobbyPackRows.tsx`, `src/components/pack/PackCard.tsx`, `src/utils/packFilters.ts`, `packFilters.test.ts`, `src/components/home/Hero.tsx`
- Delete: `src/utils/packReviews.ts`, `packReviews.test.ts`(쓰는 곳이 없어지면)

**Interfaces:**

- Consumes: `useReviews`, `ReviewCard`, `EmptyState`, `StarterPack.reviewCount`
- Produces:
  - `PackCard`는 `reviewCount` prop을 지우고 `pack.reviewCount`를 쓴다. `HobbyPackRows`의 `reviewCounts` prop도 지운다.
  - `filterPacks(packs, conditions)`: `hasReview`는 `pack.reviewCount > 0`.
  - `HomeReviews(props: { packs: StarterPack[] })`: 스스로 `useReviews({ size: 3 })`.
  - 목록의 최근 후기: `useReviews({ categoryId: hobby.id, size: 6 })`, 팩 카드들(또는 빈 화면) 아래.

- [ ] **Step 1: 테스트를 쓴다**

```tsx
// HobbyPackListPage.test.tsx
test('팩 카드 아래에 그 취미의 "최근 후기"가 최신순으로 있고, 다른 취미의 후기는 없다', ...);
test('그 취미에 후기가 없으면 "아직 후기가 없어요"이고 버튼은 없다', ...);
test('후기를 받지 못해도 팩과 "후기 있는 팩" 조건은 그대로 동작한다', ...); // 예전 "오류 화면" 테스트를 바꾼다
// Home.test.tsx
test('"최근 후기"에 팩이 지워진 후기와 팩 없는 예전 피드도 보인다', ...);
test('후기가 없으면 "최근 후기" 섹션이 없다', ...);
test('홈은 후기를 기다리지 않고 팩부터 그린다', ...);
// 문구
test('히어로와 목록 빈 화면의 작성 버튼은 "팩 올리기"다', ...);
```

`HomeReviews.test.tsx`의 "연결된 후기만" 류 단언은 새 규칙(팩 없는 피드도 보임)으로 바꾼다.

- [ ] **Step 2: 실패를 본다** — `npx vitest run src/pages src/components/home`
- [ ] **Step 3: 구현한다.** "최근 후기" 섹션 틀은 공용 `Section`/`SectionHead`/`SectionTitle`. 화면 문구 중 "이 조합으로 시작한 사람들", "내 조합 올리기"가 남지 않는다(`grep -rn "조합" src --include=*.tsx`가 테스트 말고 비어야 한다).
- [ ] **Step 4: 통과를 본다** — `npm test`, `npx tsc -b`, `npm run lint`
- [ ] **Step 5: 커밋** 둘로 나눈다. `feat: 취미 목록과 홈에 최근 후기, 후기 수는 팩 응답으로`, `style: 후기 섹션 제목과 팩 작성 버튼 문구를 도메인 용어로 바꿈`

---

### Task 8: 이메일 로그인도 가려던 곳으로

**Files:**

- Modify: `src/pages/Login.tsx:55`
- Test: `src/pages/Login.test.tsx`(새로)

- [ ] **Step 1: 테스트를 쓴다** — `test('가려던 곳을 받아 온 이메일 로그인은 그곳으로 돌아간다')`: `route`의 `state.from.pathname = '/starterpack/2'`로 그리고 폼을 채워 제출하면 `LocationProbe`가 `/starterpack/2`. 테스트가 `alert`를 만나면 `vi.spyOn(window, 'alert').mockImplementation(() => {})`.
- [ ] **Step 2: 실패를 본다**
- [ ] **Step 3: 구현한다.** `navigate(location.state?.from?.pathname ?? '/', { replace: true })`. 데모 로그인과 같은 줄이다. 알림창은 그대로 둔다(스펙 6.8).
- [ ] **Step 4: 통과를 본다**
- [ ] **Step 5: 커밋** `fix: 이메일 로그인도 가려던 화면으로 돌아감`

---

### Task 9: 피드 화면 지우기

**Files:**

- Delete: `src/pages/FeedPage.tsx`, `FeedPage.styles.ts`, `FeedDetailPage.tsx`, `FeedDetailPage.styles.ts`, `FeedWriting.tsx`, `src/pages/suspense/FeedPageSuspense.tsx`, `FeedDetailPageSuspense.tsx`, `src/components/feed/*`, `src/components/comment/*`(피드 화면만 쓰면), `src/components/pack_feed_writing/FeedContentWriting.tsx`(피드 작성만 쓰면), `src/hooks/useFeedDetail.ts`, `src/hooks/useUploadFeed.ts`, `src/api/feedUploadApi.ts`, `src/types/FeedUpload.ts`(쓰는 곳이 없으면)
- Modify: `src/router/AppRouter.tsx`, `src/constants/routePaths.ts`(`feeds`, `feedDetail`, `feedWriting` 지움), `src/api/feedApi.ts`·`src/hooks/useFeeds.ts`(`fetchFeedById`, `toggleFeedBookmark`, `fetchFeedLikers`, 피드 댓글 함수, `useFeedById`, `useFeedBookmark`, `useComments`, `useCommentActions`, `useFeedActions`, `useFeeds` 중 쓰는 곳이 없어진 것), `src/constants/queryKeys.ts`, `src/components/mypage/MyPageSection.tsx`, `src/components/mypage/MyPageContent.tsx`

- [ ] **Step 1: 테스트를 쓴다** — `test('예전 피드 주소는 404 화면이다')`(`/feed`, `/feed/1`, `/feed-writing`, `AppRouter`로 그린다). 마이페이지: `test('피드 항목은 링크가 아니고 "북마크한 피드" 묶음은 없다')`(마이페이지 목 응답은 `server.use`로 준다).
- [ ] **Step 2: 실패를 본다**
- [ ] **Step 3: 지운다.** 파일마다 `grep -rn "<이름>" src`로 쓰는 곳이 없는지 확인하고 지운다. 피드 좋아요(`toggleFeedLike`, `useFeedLike`)와 후기 API는 남긴다.
- [ ] **Step 4: 통과를 본다** — `npm test`, `npx tsc -b`, `npm run lint`, `npm run build`
- [ ] **Step 5: 커밋** `refactor: 피드 화면과 그 화면만 쓰던 코드를 지움`

---

### Task 10: 전체 확인

- [ ] **Step 1**: `npm test && npx tsc -b && npm run lint && npm run build`
- [ ] **Step 2: 브라우저 확인**(개발 서버, 목 모드, "데모 계정으로 시작")
  1. 팩 상세(1280px, 375px): "후기 0" 빈 화면 → "후기 남기기" → 사진을 골라 등록 → 카드 맨 앞, "후기 1", 목록·홈의 팩 카드 "후기 1개".
  2. **새로고침 뒤에도 올린 사진이 보인다**(Review Focus 5).
  3. 고치기(사진 그대로 글만), 지우기 확인, 좋아요.
  4. 로그아웃 상태에서 "후기 남기기"와 좋아요 → 로그인(이메일·데모 둘 다) → 그 팩 상세로 돌아온다.
  5. 취미 목록 "최근 후기"(있을 때, 없을 때), 홈 "최근 후기".
  6. `/feed`, `/feed/1`, `/feed-writing`이 404 화면이다.
  7. 콘솔 오류 없음.
- [ ] **Step 3: high 검토 한 번**(브랜치 전체). 나온 것을 고친다.
- [ ] **Step 4: PR 나누기**(Global Constraints의 PR 줄).
