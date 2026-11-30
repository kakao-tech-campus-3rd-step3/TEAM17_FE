# 장비빨 리뉴얼 2단계: 홈, 취미별 목록, 팩 상세 구현 계획

**Goal:** 홈, 취미별 팩 목록, 팩 상세를 새 디자인으로 만들어 라우트를 교체하고, 공통 GNB·푸터를 바꾸고, 옛 화면 코드를 지운다.

**Architecture:** 화면은 새 컴포넌트로 만들고 라우트를 하나씩 옮긴다. 데이터는 1단계 API·훅을 그대로 쓰되, 팩은 `useStarterPack()` 한 번으로 받아 `categoryId`로 나눈다. 계산은 순수 함수(utils)에 두고 화면은 그것을 그린다. 쓰기 동작은 모두 `useRequireLogin`을 거친다.

**Tech Stack:** Vite 7, React 19, TypeScript 5.8, React Router 6, styled-components 6, TanStack Query 5, axios, MSW 2, Vitest 5, Testing Library(React, jest-dom), jsdom.

**Spec:** `docs/renewal-design-2-screens.md` (전체 설계는 `docs/renewal-design.md`). 둘이 다르면 2단계 화면은 앞의 문서를 따른다.

## Global Constraints

- **스택·의존성**: 새 패키지를 넣지 않는다. `@testing-library/user-event`는 없으니 `fireEvent`를 쓴다.
- **폴더·파일**: 노션 코딩 컨벤션의 레이어형. `PascalCase.tsx` + 같은 자리의 `.styles.ts`(named export), 훅 `useXxx.ts`, 순수 함수 `src/utils/*.ts`, 상수 `src/constants/*.ts`. import 순서는 외부, `@/`, 상대경로, 타입, 스타일·에셋.
- **포맷**: `.prettierrc`(세미콜론, 작은따옴표, printWidth 100, trailingComma es5), 들여쓰기 2칸, LF. 커밋 전에 바뀐 파일을 `npx prettier --check`로 본다.
- **TypeScript 설정**: 타입만 가져올 때 `import type`(verbatimModuleSyntax). `enum` 금지(erasableSyntaxOnly). lib가 ES2022라 `toSorted`, `findLast`, `Object.groupBy`를 쓰지 않는다. 테스트 파일도 `tsc -b`로 검사된다.
- **lint(react-refresh)**: `.tsx` 파일은 컴포넌트만 export한다. 상수·함수는 `.ts`에 둔다. 예외는 테스트 도우미 `src/test/renderWithProviders.tsx` 하나다(함수 하나만 export하고, 파일 최상위에 컴포넌트를 두지 않는다). `.test.` 파일은 이 규칙에서 빠진다.
- **테스트 환경**: 기본 환경은 node다. 화면·훅을 그리는 `*.test.tsx`는 첫 줄에 `// @vitest-environment jsdom`을 둔다.
- **import 위치**: 팩·댓글 훅은 `@/hooks/useStarterPacks`, `useFeeds`는 `@/hooks/useFeeds`, `useAuth`는 `@/hooks/useAuth`, API 함수는 `@/api/starterPackApi`, `toStarterPack`은 `@/adapters/starterPackAdapter`, `pageOf`는 `@/mocks/handlers/utils`, seed는 `import seed from '@/mocks/fixtures/seed.json'`, `ErrorUI`·`Skeleton`은 `@/components/common/ErrorUI`·`@/components/common/Skeleton`(default export), 404 화면은 `@/pages/404Page`(default export `ErrorPage`), 기본 프로필 사진은 `@/assets/defaultProfile.png`.
- **이름 대응**: 화면의 "저장"은 코드의 bookmark다(`useStarterPackBookmark`, `bookmarkCount`, `isBookmarked`). `useStarterPack()`은 팩 배열을 `starterPack`이라는 이름으로 돌려준다.
- **스타일**: 새 컴포넌트는 `import { tokens } from '@/styles/tokens'`로 `tokens.palette.*`를 직접 쓴다(theme 프롭을 읽지 않는다). 색은 `orange #FF6400`, `tangerine #FF8F45`, `apricot #FFB27A`, `peach #FFD2B3`, `board #FCE9DA`, `cobalt #2F5BFF`, `ink #1C1C1C`, `brown #8A4A1C`. 스펙의 "살구 바탕"(조건 알약, 구매처 태그, 사다리의 이 팩 줄)은 `board`이고, 히어로 칩의 "살구"는 `apricot`이다. 글꼴은 Pretendard 하나, 제목 800~900. 모바일 경계는 `@media (max-width: 768px)`(코드베이스 관례).
- **시안**: 모양(크기·간격·색 배치)은 확정 시안 hero-a-v2, hobby-list-v3, pack-detail-v4c, compare-options-v2(A. 가격 사다리), home-v5(취미 둘러보기·섹션 제목·후기 카드·푸터만)에 맞춘다. 시안 HTML은 저장소에 없고 각 Task를 맡길 때 함께 준다. 시안 속 예시 문구, home-v5의 히어로와 "상황별로 찾기"는 쓰지 않는다.
- **그리드와 긴 제목**: 카드 그리드는 `repeat(n, minmax(0, 1fr))`, 제목은 한 줄 말줄임.
- **화면 문구**: 스펙에 적힌 문구만 쓴다. 안내·경고 문구와 `alert()`를 쓰지 않는다. 데이터나 합의에 없는 정보를 그리지 않는다. 기존 `COMMENT_CONSTANTS`나 `components/comment/*`의 문구를 가져오지 않는다.
- **숫자 표기**: 금액은 `n.toLocaleString('ko-KR') + '원'`. 차액은 싼 쪽 `−`(U+2212), 비싼 쪽 `+`를 붙인다. 시작 가격은 `formatStartingPrice`, 가격 기준은 `formatPriceBasis`.
- **외부 링크**: `toSafeExternalUrl`을 통과한 링크만 `<a target="_blank" rel={EXTERNAL_LINK_REL}>`로 그린다.
- **로그인이 필요한 동작**: 저장·좋아요·댓글·답글·댓글 좋아요는 `useRequireLogin()`으로 감싼다. 기존 훅은 로그인 확인 없이 낙관적 갱신을 하기 때문이다.
- **취미를 모르는 팩**(어시스턴트 판단): `getHobbyById(pack.categoryId)`가 undefined면 취미 칩을 그리지 않고, 사진 대신 채우는 자리는 `board` 바탕만 두고, 취미 이름 자리는 비운다.
- **지우기 규칙**(스펙 7장): 옛 화면 파일은 교체 뒤 아무도 가져다 쓰지 않으면(`grep`으로 확인) 파일째 지운다. API 함수와 훅(`updateStarterPack`, `deleteStarterPack`, `useStarterPackActions`, `fetchStarterPackByCategory` 등)은 쓰는 곳이 없어도 남긴다(3단계와 실제 BE에서 쓴다).
- **커밋**: `타입: 한국어 설명`, 타입은 feat, fix, docs, style, refactor, test, chore, perf, ci, revert. 동작이 바뀌면 `feat`/`fix`, 옮기기·이름 바꾸기·지우기만이면 `refactor`. 트레일러(Co-Authored-By 등)를 넣지 않는다. 각 Task에 적은 커밋 단위로 나누고, 테스트는 그 코드와 같은 커밋에 넣는다. 모든 커밋에서 `npm test`와 `npx tsc -b`가 통과한다.
- **브랜치**: 작업은 `feat/renewal-screens` 한 브랜치에서 하고, 끝난 뒤 아래 "PR 나누기"의 Task 경계로 브랜치를 나눠 쌓는다. push와 PR은 사용자 확인 뒤, 머지는 사용자가 한다.
- **공개 레포**: 상품 이미지, 실제 사람의 닉네임·글을 넣지 않는다. 시안 HTML을 커밋하지 않는다.

## Review Focus

1. **세션 확인 중 클릭**: `/api/auth/me`가 끝나기 전(`loading: true`)에 저장을 누른 로그인 사용자가 `/login`으로 튕기면 안 된다. 아무 일도 일어나지 않아야 한다. → Task 13 `useRequireLogin` 테스트.
2. **이상한 링크**: BE가 `linkUrl: null`을 주거나 링크 앞에 NBSP·전각 공백이 붙어도 카드와 상세가 깨지지 않고, 구매처 태그·↗ 링크·구매처 수가 같은 기준을 따른다. → Task 2 테스트.
3. **손으로 고친 주소**: `/starterpack?category=nope&cond=bogus&sort=sideways` 같은 주소도 캠핑·조건 없음·낮은 순으로 열린다. → Task 5 `parseListParams` 테스트, Task 12 화면 테스트.
4. **없는 팩 주소**: `/starterpack/abc`는 404 화면, `/starterpack/999`는 오류 화면과 "다시 시도"가 나오고 앱이 멈추지 않는다. → Task 14 테스트.
5. **합계가 같은 팩**: 목록과 가격 사다리에서 같은 합계 팩의 순서가 늘 같고(id 오름차순), 사다리 차액 칸은 "0원"이다. → Task 1, Task 15 테스트.

## 계획에서 정한 것 (스펙에 없던 것)

스펙 9장처럼 어시스턴트가 정한 것이다. 사용자가 바꾸면 따른다.

1. 홈 입문 팩 행에서 저장 수가 같으면 id 오름차순(Task 11).
2. 가격 사다리에서 다른 팩 줄은 그 팩 상세로 가는 링크, 이 팩 줄은 링크가 아니다(Task 15).
3. 빈 입력이면 댓글·답글 "등록" 버튼이 꺼진다(Task 16).
4. 답글 입력칸은 보이는 문구 없이 화면 읽기용 라벨 "답글"과 버튼 "등록"만 둔다(Task 16).
5. 취미를 모르는 팩은 취미 칩·이름을 그리지 않는다(Global Constraints).
6. 세션을 확인하는 동안(`loading`) GNB 오른쪽을 비운다. 로그인한 사람에게 "로그인"이 잠깐 보였다 바뀌지 않게 하려는 것이다(Task 8).

## 파일 구조

- 상수·함수: `src/constants/packConditions.ts`·`categories.ts`(수정), `src/utils/packFilters.ts`·`store.ts`·`externalLink.ts`·`packPrice.ts`(수정), `src/utils/packReviews.ts`·`listParams.ts`·`packLadder.ts`·`share.ts`(새로)
- 목: `src/mocks/db.ts`, `src/mocks/fixtures/seed.json`, `src/mocks/handlers/packHandlers.ts`(수정)
- 테스트 도구: `src/test/setup.ts`, `src/test/renderWithProviders.tsx`, `src/test/LocationProbe.tsx`, `src/test/mockServer.ts`(새로), `vite.config.ts`(수정)
- 훅: `src/hooks/useActiveHobbyId.ts`, `src/hooks/useRequireLogin.ts`(새로)
- 공통: `src/components/common/Header.tsx`·`Footer.tsx`·`Layout.tsx`(다시 씀), `src/components/common/LegacyPageContainer.tsx`(새로)
- 팩 공용: `src/components/pack/HobbyVisual.tsx`, `src/components/pack/PackCard.tsx`(새로)
- 홈: `src/pages/Home.tsx`(다시 씀), `src/components/home/Hero.tsx`·`HobbyBrowse.tsx`·`HobbyPackRows.tsx`·`HomeReviews.tsx`(새로)
- 목록: `src/pages/HobbyPackListPage.tsx`(새로)
- 상세: `src/pages/PackDetailPage.tsx`, `src/components/packdetail/PackTop.tsx`·`PackItems.tsx`·`PriceLadder.tsx`·`PackReviews.tsx`·`PackComments.tsx`(새로)
- 지움: 옛 홈·목록·상세 화면과 그것만 쓰던 파일(각 Task에 적음)

---

### Task 1: 조건과 정렬을 2단계 결정에 맞추기

**Files:**

- Modify: `src/constants/packConditions.ts`, `src/utils/packFilters.ts`, `src/utils/packPrice.ts`
- Test: `src/utils/packFilters.test.ts`, `src/utils/packPrice.test.ts`

**Interfaces:**

- Produces:
  - `type PackCondition = 'oneStore' | 'hasReview'`
  - `PACK_CONDITIONS: ReadonlyArray<{ key: PackCondition; label: string }>` = `[{ key: 'oneStore', label: '한 곳에서 다 사기' }, { key: 'hasReview', label: '후기 있는 팩' }]`
  - `matchesCondition(pack: StarterPack, condition: PackCondition, reviewCount: number): boolean`
  - `filterPacks(packs: StarterPack[], conditions: PackCondition[], reviewCounts: ReadonlyMap<number, number>): StarterPack[]` — `reviewCounts`에 없는 팩은 후기 0개
  - `sortByTotal(packs, order)`는 이름·인자 그대로, 같은 합계는 asc·desc 모두 id 오름차순

- [ ] **Step 1: 테스트 고치기**
  - `packFilters.test.ts`에서 `under100k`·`under300k`·`fewItems` 테스트와 `withItemCount` 도우미를 지운다. `oneStore` 테스트는 세 번째 인자 `0`을 넘긴다. `'빈 조건이면 그대로 돌려준다'`는 `filterPacks(packs, [], new Map())`로 고친다. `under300k`를 쓰던 `filterPacks` 테스트와 그 fixture는 아래 테스트로 바꾼다.
  - 추가(`makePack`의 기본 id가 1이므로 id를 꼭 넘긴다):

```ts
test('hasReview는 후기가 1개 이상일 때만 true다', () => {
  const pack = makePack({ id: 7 });
  expect(matchesCondition(pack, 'hasReview', 1)).toBe(true);
  expect(matchesCondition(pack, 'hasReview', 0)).toBe(false);
});

test('여러 조건은 모두 만족하는 팩만 남기고, 후기 수가 없는 팩은 0개로 본다', () => {
  const coupang = 'https://www.coupang.com/a';
  const oneStoreReviewed = makePack({ id: 1, items: [{ name: 'x', linkUrl: coupang }] });
  const oneStoreOnly = makePack({ id: 2, items: [{ name: 'x', linkUrl: coupang }] });
  const multiReviewed = makePack({
    id: 3,
    items: [
      { name: 'x', linkUrl: coupang },
      { name: 'y', linkUrl: 'https://www.11st.co.kr/b' },
    ],
  });
  const counts = new Map([
    [1, 2],
    [3, 1],
  ]);
  const all = [oneStoreReviewed, oneStoreOnly, multiReviewed];
  expect(filterPacks(all, ['oneStore', 'hasReview'], counts)).toEqual([oneStoreReviewed]);
  expect(filterPacks([oneStoreOnly], ['hasReview'], new Map())).toEqual([]);
});

test('합계가 같으면 asc·desc 모두 id 오름차순이다', () => {
  const p3 = makePack({ id: 3, price: 100 });
  const p1 = makePack({ id: 1, price: 100 });
  const p2 = makePack({ id: 2, price: 200 });
  expect(sortByTotal([p3, p2, p1], 'asc').map((p) => p.id)).toEqual([1, 3, 2]);
  expect(sortByTotal([p3, p2, p1], 'desc').map((p) => p.id)).toEqual([2, 1, 3]);
});
```

- `packPrice.test.ts`에서 `getNearestPacks` describe와 import를 지운다.

- [ ] **Step 2: 실패 확인** — Run: `npx vitest run src/utils` / Expected: FAIL(`hasReview`가 조건이 아님, 인자 수 불일치)

- [ ] **Step 3: 구현** — 위 Interfaces와 동작대로.
  - `packConditions.ts`는 위 두 export만 남기고 금액·개수 상수를 지운다.
  - `packFilters.ts`의 `matchesCondition`·`filterPacks`를 위 시그니처로 바꾼다. `hasReview`는 `reviewCount > 0`. `FEW_ITEMS_LIMIT`·`UNDER_100K_LIMIT`·`UNDER_300K_LIMIT`·`getItemCount` import를 지운다.
  - `sortByTotal`의 비교에 `a.id - b.id`를 마지막 기준으로 더한다(desc를 비교 함수 부호 반전으로 만들지 않는다).
  - `packPrice.ts`에서 `getNearestPacks`를 지운다.

- [ ] **Step 4: 통과 확인** — Run: `npm test && npx tsc -b` / Expected: PASS, 타입 오류 0

- [ ] **Step 5: 커밋(각각)**
  - `feat: 조건을 한 곳 구매와 후기 있는 팩 두 개로 바꿈`
  - `feat: 같은 합계 팩은 id 순서로 정렬`
  - `refactor: 쓰지 않게 된 getNearestPacks 삭제`

---

### Task 2: 구매처 판별과 안전 링크를 같은 기준으로

**Files:**

- Modify: `src/utils/externalLink.ts`, `src/utils/store.ts`
- Test: `src/utils/externalLink.test.ts`, `src/utils/store.test.ts`, `src/utils/packFilters.test.ts`

**Interfaces:**

- Produces:
  - `toSafeExternalUrl(raw: string | null | undefined): string | null` — `(raw ?? '').trim()`으로 시작한다. 나머지 규칙 그대로.
  - `getStoreName(url: string | null | undefined): string | null` — `toSafeExternalUrl(url)`가 null이면 null, 아니면 그 결과의 hostname에 지금 규칙(STORE_DOMAINS, 모르는 호스트는 `www.`를 뗀 이름)을 적용한다. `getStoreNames`, `getStoreCount`는 시그니처 그대로.

- [ ] **Step 1: 테스트 추가** — 보이지 않는 문자는 반드시 이스케이프로 적는다(그냥 공백으로 바뀌면 테스트가 처음부터 통과해 버린다).
  - `externalLink.test.ts`의 `test.each`에 `[null, null]`, `[undefined, null]`.
  - `store.test.ts`의 `test.each`에 `['\u00A0https://www.coupang.com/x', '쿠팡']`, `['\u3000https://smartstore.naver.com/x', '네이버']`. 그리고:

```ts
test('링크가 null이면 null이고 구매처 수에서 빠진다', () => {
  expect(getStoreName(null)).toBeNull();
  const items = [
    { name: 'x', linkUrl: null as unknown as string },
    { name: 'y', linkUrl: 'https://www.coupang.com/a' },
  ];
  expect(getStoreCount({ items })).toBe(1);
});
```

- `packFilters.test.ts`: `matchesCondition(withLinks('\u00A0https://www.coupang.com/a', 'https://www.coupang.com/b'), 'oneStore', 0)`이 `true`.

- [ ] **Step 2: 실패 확인** — Run: `npx vitest run src/utils` / Expected: FAIL(null에서 TypeError, NBSP 행이 null)
- [ ] **Step 3: 구현** — 위 Interfaces대로.
- [ ] **Step 4: 통과 확인** — Run: `npm test && npx tsc -b` / Expected: PASS
- [ ] **Step 5: 커밋(각각)**
  - `fix: 안전 링크 검사가 null 링크에서 멈추지 않도록 수정`
  - `fix: 구매처 판별도 안전 링크 검사를 거치도록 수정`

---

### Task 3: 취미 상수

**Files:**

- Modify: `src/constants/categories.ts`
- Test: `src/constants/categories.test.ts`(새로)

**Interfaces:**

- Produces:

```ts
export type HobbyIconName = 'tent' | 'shoe' | 'dumbbell' | 'muffin' | 'pan' | 'book';
export type PaletteKey = keyof typeof tokens.palette;
export interface Hobby {
  id: number;
  name: string;
  slug: string;
  color: PaletteKey;
  iconColor: PaletteKey | 'white';
  icon: HobbyIconName;
}
export const HOBBIES: readonly Hobby[]; // GNB 순서
export const getHobbyById: (id: number) => Hobby | undefined;
export const getHobbyBySlug: (slug: string | null) => Hobby | undefined;
export const OPTIONS; // 지금과 같은 값·순서: { id, name }[] (id 오름차순)
```

- 값(GNB 순서): 캠핑 `{ id: 2, slug: 'camping', color: 'orange', iconColor: 'white', icon: 'tent' }`, 러닝 `{ 3, 'running', 'cobalt', 'white', 'shoe' }`, 헬스 `{ 5, 'fitness', 'tangerine', 'white', 'dumbbell' }`, 베이킹 `{ 1, 'baking', 'peach', 'orange', 'muffin' }`, 요리 `{ 6, 'cooking', 'apricot', 'white', 'pan' }`, 독서 `{ 4, 'reading', 'ink', 'orange', 'book' }`.

- [ ] **Step 1: 테스트 작성**

```ts
test('HOBBIES는 GNB 순서와 주소 값을 갖는다', () => {
  expect(HOBBIES.map((h) => h.name)).toEqual(['캠핑', '러닝', '헬스', '베이킹', '요리', '독서']);
  expect(HOBBIES.map((h) => h.slug)).toEqual([
    'camping',
    'running',
    'fitness',
    'baking',
    'cooking',
    'reading',
  ]);
});

test('OPTIONS는 작성 화면이 쓰던 값·순서 그대로다', () => {
  expect(OPTIONS).toEqual([
    { id: 1, name: '베이킹' },
    { id: 2, name: '캠핑' },
    { id: 3, name: '러닝' },
    { id: 4, name: '독서' },
    { id: 5, name: '헬스' },
    { id: 6, name: '요리' },
  ]);
});

test('id와 주소 값으로 취미를 찾는다', () => {
  expect(getHobbyById(2)?.name).toBe('캠핑');
  expect(getHobbyById(1)).toMatchObject({ color: 'peach', iconColor: 'orange' });
  expect(getHobbyBySlug('reading')?.id).toBe(4);
  expect(getHobbyBySlug('nope')).toBeUndefined();
  expect(getHobbyBySlug(null)).toBeUndefined();
});
```

- [ ] **Step 2: 실패 확인** — Run: `npx vitest run src/constants` / Expected: FAIL(export 없음)
- [ ] **Step 3: 구현** — `OPTIONS`는 `HOBBIES`를 id 오름차순으로 정렬해 `{ id, name }`만 남겨 만든다(표가 두 벌이 되지 않게). `tokens`는 타입 질의에만 쓰므로 `import type { tokens }`로 가져온다.
- [ ] **Step 4: 통과 확인** — Run: `npm test && npx tsc -b && npm run lint` / Expected: PASS
- [ ] **Step 5: 커밋** — `feat: 취미 상수에 GNB 순서·주소 값·색·아이콘 추가`

---

### Task 4: 후기 함수

**Files:**

- Create: `src/utils/packReviews.ts`
- Test: `src/utils/packReviews.test.ts`

**Interfaces:**

- Consumes: `FeedPost`(`@/types/Feed`, `packId?: number`, `createdAt: string`)
- Produces:
  - `countReviewsByPack(feeds: readonly Pick<FeedPost, 'packId'>[]): Map<number, number>` — `packId`가 number인 피드만 센다(null·undefined는 뺀다).
  - `getLinkedReviews(feeds: readonly FeedPost[], packId?: number): FeedPost[]` — `packId`가 number인 피드(인자를 주면 그 팩 것만), `createdAt` 내림차순(문자열 비교). 입력 배열은 바꾸지 않는다.

- [ ] **Step 1: 테스트 작성** — 피드 만드는 도우미 `feed(id, createdAt, packId?)`를 테스트 파일에 둔다.

```ts
test('팩마다 연결된 후기 수를 센다', () => {
  const counts = countReviewsByPack([
    { packId: 2 },
    { packId: 2 },
    { packId: 5 },
    {},
    { packId: null as unknown as number },
  ]);
  expect([...counts.entries()]).toEqual([
    [2, 2],
    [5, 1],
  ]);
});

test('연결된 후기만 최신순으로 고르고, 팩을 주면 그 팩 것만 고른다', () => {
  const f1 = feed(1, '2026-11-20T09:00:00', 2);
  const f2 = feed(2, '2026-11-25T18:30:00', 5);
  const f3 = feed(3, '2026-11-10T12:00:00');
  const input = [f1, f2, f3];
  expect(getLinkedReviews(input).map((f) => f.feedId)).toEqual([2, 1]);
  expect(getLinkedReviews(input, 2).map((f) => f.feedId)).toEqual([1]);
  expect(input.map((f) => f.feedId)).toEqual([1, 2, 3]);
});
```

- [ ] **Step 2: 실패 확인** — Run: `npx vitest run src/utils/packReviews.test.ts` / Expected: FAIL(모듈 없음)
- [ ] **Step 3: 구현** — 위 시그니처대로.
- [ ] **Step 4: 통과 확인** — Run: `npm test && npx tsc -b` / Expected: PASS
- [ ] **Step 5: 커밋** — `feat: 팩에 연결된 후기를 세고 고르는 함수 추가`

---

### Task 5: 취미별 목록 주소 함수

**Files:**

- Create: `src/utils/listParams.ts`
- Test: `src/utils/listParams.test.ts`

**Interfaces:**

- Consumes: `HOBBIES`, `getHobbyBySlug`, `Hobby`(Task 3), `PACK_CONDITIONS`, `PackCondition`(Task 1)
- Produces:
  - `type ListSort = 'asc' | 'desc'`, `interface ListParams { hobby: Hobby; conditions: PackCondition[]; sort: ListSort }`
  - `parseListParams(params: URLSearchParams): ListParams` — `category`가 없거나 모르는 값이면 `HOBBIES[0]`. `cond`는 여러 개 받되 `PACK_CONDITIONS`에 있는 값만, 그 순서로, 중복 없이. `sort`는 `'desc'`일 때만 desc.
  - `buildListPath(hobby: Hobby, conditions?: PackCondition[], sort?: ListSort): string` — `/starterpack?category=<slug>`, 조건은 `PACK_CONDITIONS` 순서로 `&cond=<key>`, desc면 `&sort=desc`.

- [ ] **Step 1: 테스트 작성**

```ts
test('비어 있으면 캠핑·조건 없음·낮은 순', () => {
  expect(parseListParams(new URLSearchParams(''))).toMatchObject({
    hobby: { slug: 'camping' },
    conditions: [],
    sort: 'asc',
  });
});

test('조건은 정해진 순서로 중복 없이, desc만 높은 순', () => {
  const p = parseListParams(
    new URLSearchParams('category=reading&cond=hasReview&cond=oneStore&cond=hasReview&sort=desc')
  );
  expect(p).toMatchObject({
    hobby: { slug: 'reading' },
    conditions: ['oneStore', 'hasReview'],
    sort: 'desc',
  });
});

test('모르는 값은 기본값으로', () => {
  expect(
    parseListParams(new URLSearchParams('category=nope&cond=bogus&sort=sideways'))
  ).toMatchObject({ hobby: { slug: 'camping' }, conditions: [], sort: 'asc' });
});

test('목록 주소를 만든다', () => {
  expect(buildListPath(getHobbyBySlug('running')!)).toBe('/starterpack?category=running');
  expect(buildListPath(getHobbyBySlug('camping')!, ['hasReview', 'oneStore'], 'desc')).toBe(
    '/starterpack?category=camping&cond=oneStore&cond=hasReview&sort=desc'
  );
});
```

- [ ] **Step 2: 실패 확인** — Run: `npx vitest run src/utils/listParams.test.ts` / Expected: FAIL(모듈 없음)
- [ ] **Step 3: 구현** — 위 Interfaces와 동작대로.
- [ ] **Step 4: 통과 확인** — Run: `npm test && npx tsc -b` / Expected: PASS
- [ ] **Step 5: 커밋** — `feat: 취미별 목록 주소를 읽고 만드는 함수 추가`

---

### Task 6: 목 DB 버전, 임시 fixture 보강, 댓글 좋아요 핸들러

**Files:**

- Modify: `src/mocks/db.ts`, `src/mocks/fixtures/seed.json`, `src/mocks/handlers/packHandlers.ts`
- Test: `src/mocks/db.test.ts`, `src/mocks/handlers/packHandlers.test.ts`

**Interfaces:**

- Produces:
  - `export const SEED_VERSION = 2` (`src/mocks/db.ts`). localStorage 키는 그대로 `'jangbibbal-mock-db-v1'`, 값은 `{ version: number; db: MockDb }`. 읽은 값의 `version`이 `SEED_VERSION`과 다르거나 모양이 다르면 seed로 시작한다. 저장은 늘 이 모양으로 한다.
  - 핸들러 `POST */api/starterPack/comments/:commentId/like`: `checkCsrf` → 세션 없으면 401 → 댓글 없으면 404 → 그 댓글 레코드의 `isLiked`를 뒤집고 `likeCount`를 ±1(최소 0) → `saveDb()` → `{ likeCount, isLiked }`. 좋아요 상태는 댓글 레코드에 둔다(MockDb 모양을 바꾸지 않는다).
- fixture(값은 그대로 쓴다):
  - 팩 `createdAt` / `updatedAt`: 1 `2026-09-14T10:00:00` / `2026-11-02T09:30:00`, 2 `2026-09-20T14:00:00` / 같음, 3 `2026-10-01T08:00:00` / `2026-10-28T21:10:00`, 4 `2026-10-11T11:00:00` / 같음, 5 `2026-10-15T07:30:00` / `2026-11-20T07:30:00`, 6 `2026-10-22T19:00:00` / 같음, 7 `2026-11-03T12:00:00` / 같음.
  - 새 팩 8 `[임시] 캠핑 E`: 캠핑, 품목 텐트 200000(`https://www.coupang.com/vp/products/0000018`), 타프 90000(`https://www.gmarket.co.kr/vp/products/0000019`), 의자 50000(`https://www.11st.co.kr/vp/products/0000020`), `price` 340000, 날짜 `2026-11-10T10:00:00` 둘 다.
  - 새 팩 9 `[임시] 캠핑 F`: 캠핑, 품목 텐트 250000(`https://www.coupang.com/vp/products/0000021`), 침낭 100000(`https://smartstore.naver.com/vp/products/0000022`), 매트 70000(`https://www.coupang.com/vp/products/0000023`), `price` 420000, 날짜 `2026-11-18T16:00:00` 둘 다.
  - 새 팩의 나머지 필드는 기존 캠핑 팩과 같은 형식: 설명·사진 `''`, 해시태그는 캠핑 팩과 같게, 좋아요·저장·댓글 수 0, 작성자 데모 계정(memberId 1). 팩 1은 좋아요하지 않은 상태로 둔다.
  - 피드 `createdAt`: 1 `2026-11-20T09:00:00`, 2 `2026-11-25T18:30:00`, 3 `2026-11-10T12:00:00`. 피드 수와 `packId`는 그대로.

- [ ] **Step 1: 테스트 고치고 추가**
  - `db.test.ts`: `'저장본의 버전이 다르면 seed로 다시 시작한다'`, `'버전이 같으면 저장본을 쓴다'`. node 환경이라 localStorage는 기존 테스트처럼 흉내 낸다: `const store = new Map<string, string>(); vi.stubGlobal('localStorage', { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) })`. 앞 테스트는 `store.set('jangbibbal-mock-db-v1', JSON.stringify({ version: SEED_VERSION - 1, db: { ...seed, packs: [] } }))` 뒤 모듈을 다시 읽고(`vi.resetModules()` + `await import('./db')`) `getDb().packs.length`가 `seed.packs.length`인지 본다. 뒤 테스트는 같은 방식으로 `version: SEED_VERSION`이면 팩이 0개인지 본다.
  - `packHandlers.test.ts`: 팩 수 단언과 제목을 7 → 9, 캠핑 4 → 6으로 고친다. 추가:

```ts
test('팩에 작성일·수정일이 있다', async () => {
  expect(await fetchStarterPackById(3)).toMatchObject({
    createdAt: '2026-10-01T08:00:00',
    updatedAt: '2026-10-28T21:10:00',
  });
});

test('댓글 좋아요는 로그인해야 하고 누를 때마다 뒤집힌다', async () => {
  getDb().session = { memberId: 1 };
  const comment = await createPackComment(1, '첫 댓글');
  expect(await togglePackCommentLike(comment.id)).toEqual({ likeCount: 1, isLiked: true });
  expect(await togglePackCommentLike(comment.id)).toEqual({ likeCount: 0, isLiked: false });
  getDb().session = null;
  await expect(togglePackCommentLike(comment.id)).rejects.toMatchObject({
    response: { status: 401 },
  });
});
```

- [ ] **Step 2: 실패 확인** — Run: `npx vitest run src/mocks` / Expected: FAIL
- [ ] **Step 3: 구현** — 위 Interfaces와 fixture 그대로.
- [ ] **Step 4: 통과 확인** — Run: `npm test && npx tsc -b` / Expected: PASS
- [ ] **Step 5: 커밋(각각)** — 테스트는 이렇게 나눠 넣는다: db 테스트는 첫 커밋, 팩 수 고침과 '작성일·수정일'은 둘째, 댓글 좋아요는 셋째.
  - `feat: 목 DB에 seed 버전을 두고 버전이 바뀌면 seed로 다시 시작`
  - `chore: 임시 fixture에 날짜와 캠핑 팩 2개 추가`
  - `feat: 목 서버에 팩 댓글 좋아요 핸들러 추가`

---

### Task 7: 컴포넌트 테스트 도구와 취미 그림

**Files:**

- Create: `src/test/setup.ts`, `src/test/renderWithProviders.tsx`, `src/test/LocationProbe.tsx`, `src/test/mockServer.ts`, `src/components/pack/HobbyVisual.tsx`, `src/components/pack/HobbyVisual.styles.ts`
- Modify: `vite.config.ts`(test.setupFiles)
- Test: `src/test/renderWithProviders.test.tsx`, `src/components/pack/HobbyVisual.test.tsx`

**Interfaces:**

- Consumes: `AuthContext`(`@/contexts/AuthContext`), `AuthContextType`(`@/types/auth`), `theme`(`@/styles/theme`), `server`(`@/mocks/server`), `getDb`·`resetDb`(`@/mocks/db`), `Hobby`·`HobbyIconName`(Task 3)
- Produces:
  - `LocationProbe()` — `src/test/LocationProbe.tsx`의 유일한 export(default). `useLocation()`으로 `<output data-testid="location">{pathname}{search}|{state?.from?.pathname ?? ''}</output>`을 그린다.
  - `renderWithProviders(ui: ReactElement, options?: { route?: string; path?: string; auth?: Partial<AuthContextType> }): RenderResult` — 감싸는 순서: `ThemeProvider(theme)` → `QueryClientProvider`(렌더마다 새 `QueryClient`, `defaultOptions.queries.retry: false`) → `AuthContext.Provider`(기본 `{ user: null, isLogin: false, loading: false, login() {}, logout() {} }`에 `auth`를 덮음) → `MemoryRouter initialEntries={[route ?? '/']}` → `Routes`: `path`(기본 `'*'`)에 `ui`, `path`를 주면 `'*'`에 `<LocationProbe />`. 이 파일은 함수 하나만 export하고 최상위에 컴포넌트를 두지 않는다.
  - `src/test/mockServer.ts`: `DEMO_AUTH: Partial<AuthContextType>` = `{ isLogin: true, loading: false, user: { userId: 1, email: 'demo@example.com', nickname: '데모 계정', profileImageUrl: null } }`. `setupMockServer(): void` — `beforeAll(server.listen({ onUnhandledRequest: 'error' }))`, `beforeEach(resetDb)`, `afterEach(server.resetHandlers + vi.restoreAllMocks)`, `afterAll(server.close)`. `signInMock(): void` — `getDb().session = { memberId: 1 }`.
  - `HobbyIcon({ name }: { name: HobbyIconName | 'wrench' })` — `aria-hidden` SVG, `fill="currentColor"`, 아래 값 그대로.
  - `HobbyChip({ hobby, size }: { hobby: Hobby; size: number })` — `size`px 정사각, 모서리 26%, 바탕 `tokens.palette[hobby.color]`, 아이콘 60%, 아이콘 색은 `iconColor`(`'white'`면 `#fff`).
  - `HobbyFill({ hobby, iconSize = '44%' }: { hobby: Hobby; iconSize?: string })` — 부모를 꽉 채우는 취미 색 바탕, 가운데 아이콘(`iconSize`).
- 아이콘 SVG(시안 그대로):
  - tent `viewBox="0 0 130 116"`: `<path fill-rule="evenodd" d="M65 0 L130 116 H0 Z M65 50 L92 116 H38 Z"/>`
  - shoe `viewBox="0 0 160 90"`: `<path d="M6 64 C6 44 14 24 28 12 L56 6 C64 24 80 34 104 38 C132 42 152 52 154 68 V78 H6 Z"/><rect x="6" y="80" width="148" height="10" rx="5"/>`
  - dumbbell `viewBox="0 0 160 80"`: `<rect x="0" y="22" width="18" height="36" rx="6"/><rect x="20" y="4" width="26" height="72" rx="9"/><rect x="44" y="32" width="72" height="16" rx="6"/><rect x="114" y="4" width="26" height="72" rx="9"/><rect x="142" y="22" width="18" height="36" rx="6"/>`
  - muffin `viewBox="0 0 120 112"`: `<path d="M8 56 C8 22 34 4 60 4 C86 4 112 22 112 56 Z"/><path d="M16 62 H104 L93 110 H27 Z"/>`
  - pan `viewBox="0 0 180 100"`: `<circle cx="54" cy="50" r="48"/><rect x="96" y="41" width="84" height="18" rx="9"/>`
  - book `viewBox="0 0 150 100"`: `<path d="M70 16 C52 4 26 2 4 10 V94 C26 86 52 88 70 98 Z"/><path d="M80 16 C98 4 124 2 146 10 V94 C124 86 98 88 80 98 Z"/>`
  - wrench `viewBox="0 0 50 50"`: `<path fill-rule="evenodd" d="M40.19 1.48C37.1.09 33.67-.34 30.33.27 27 .88 23.93 2.49 21.54 4.88 19.14 7.28 17.53 10.34 16.93 13.68c-.51 2.78-.3 5.63.6 8.29L2.18 37.32C.78 38.71 0 40.6 0 42.57s.78 3.86 2.18 5.25C3.57 49.22 5.46 50 7.43 50s3.86-.78 5.25-2.18l15.35-15.35c2.66.89 5.51 1.1 8.29.6 3.33-.61 6.4-2.22 8.8-4.61 2.39-2.4 4-5.46 4.61-8.8.61-3.33.18-6.77-1.21-9.86-.32-.71-.97-1.22-1.74-1.36-.77-.14-1.56.11-2.11.66l-8.96 8.96-3.77-3.78 8.96-8.96c.55-.55.8-1.34.66-2.11-.14-.77-.65-1.42-1.36-1.74z"/>` (`Logo.svg`의 안쪽 윤곽은 옮기지 않는다)

- [ ] **Step 1: 테스트 설정** — `src/test/setup.ts`: `import '@testing-library/jest-dom/vitest'`와 `afterEach(cleanup)`. `vite.config.ts`의 `test.setupFiles: ['./src/test/setup.ts']`. node 환경 테스트도 이 파일을 읽으므로 `npm test` 전체가 통과하는지 본다. jsdom에서는 axios 기본(XHR) 어댑터가 MSW와 CSRF 헤더로 동작한다(확인함). 어댑터를 바꾸지 않는다.

- [ ] **Step 2: 실패하는 테스트 작성**
  - `renderWithProviders.test.tsx`(`setupMockServer()`): 테스트 안에 `useStarterPack()`의 `starterPack.length`를 그리는 작은 컴포넌트를 두고 `await screen.findByText('9')`. `signInMock()` 뒤 `await expect(toggleStarterPackLike(1)).resolves.toMatchObject({ isLiked: true, likeCount: 4 })`. path `/x`, route `/x`에서 `navigate('/login', { state: { from: { pathname: '/x' } } })`를 부르는 버튼을 누르면 `getByTestId('location')`이 `/login|/x`.
  - `HobbyVisual.test.tsx`: 아이콘 7개가 모두 `svg[aria-hidden="true"]`로 그려진다. `HobbyChip`은 글자가 없다.

- [ ] **Step 3: 실패 확인** — Run: `npx vitest run src/test src/components/pack` / Expected: FAIL(모듈 없음)
- [ ] **Step 4: 구현** — 위 Interfaces대로.
- [ ] **Step 5: 통과 확인** — Run: `npm test && npx tsc -b && npm run lint` / Expected: PASS
- [ ] **Step 6: 커밋(각각)**
  - `chore: 컴포넌트 테스트 설정과 공용 렌더 도우미 추가`
  - `feat: 취미 아이콘과 색 칩 컴포넌트 추가`

---

### Task 8: GNB·푸터와 레이아웃

**Files:**

- Create: `src/hooks/useActiveHobbyId.ts`, `src/components/common/LegacyPageContainer.tsx`
- Modify(다시 씀): `src/components/common/Header.tsx`, `Header.styles.ts`, `Footer.tsx`, `Footer.styles.ts`, `Layout.tsx`
- Modify: `src/router/AppRouter.tsx`
- Delete: `src/assets/Logo.svg`(Header가 유일한 사용처)
- Test: `src/components/common/Header.test.tsx`, `src/components/common/Footer.test.tsx`

**Interfaces:**

- Consumes: `HOBBIES`(Task 3), `parseListParams`, `buildListPath`(Task 5), `useStarterPackById`, `useAuth`, `HobbyIcon`(Task 7), `ROUTE_PATHS`
- Produces:
  - `useActiveHobbyId(): number | undefined` — `useMatch(ROUTE_PATHS.starterPacks)`가 맞으면 `parseListParams(searchParams).hobby.id`. ``useMatch(`${ROUTE_PATHS.starterPacks}/:id`)``가 맞으면 `useStarterPackById(id)`가 준 팩의 `categoryId`(같은 쿼리 키라 요청이 늘지 않는다). 그 밖은 undefined. `useParams`는 쓰지 않는다(피드 상세의 id도 준다). 훅은 조건 없이 부르고 id가 없으면 0을 넘긴다.
  - `Header()`·`Footer()`는 props가 없다. `Layout`은 `<Header/><Outlet/><Footer/>`. `LegacyPageContainer`는 `<LayoutStyle><Outlet/></LayoutStyle>`.
- 동작(스펙 5.1):
  - 왼쪽 `HobbyIcon name="wrench"` + "장비빨"(`orange`, 22px, 800) → 홈.
  - 가운데 `<nav aria-label="취미">`에 HOBBIES 순서 링크 6개(`buildListPath(hobby)`). `NavLink`가 아니라 `Link`로 만들고 `aria-current={hobby.id === activeId ? 'page' : undefined}`를 직접 준다(NavLink는 search를 무시해 여섯 개 모두 활성이 된다). 현재 취미는 `orange`·굵게.
  - 오른쪽: `loading`이면 비운다(어시스턴트 판단). 로그아웃이면 "로그인" 링크(`/login`, aria-label 없이 `Link`만). 로그인이면 지금처럼 "로그아웃" 버튼(`logout()`)과 프로필 버튼(`/mypage`, 지금 아이콘 lucide `UserIcon`).
  - 높이 데스크톱 76px, 모바일 56px. 모바일은 첫 줄 로고·오른쪽, 둘째 줄 취미 메뉴 가로 스크롤(스크롤바 숨김). 모양은 hobby-list-v3의 GNB.
  - 푸터: "장비빨"과 "문의" 링크(`https://github.com/kakao-tech-campus-3rd-step3/TEAM17_FE`, 새 창, `rel="noopener noreferrer"`)만. 모양은 home-v5의 푸터에서 다른 링크를 뺀 것.
  - 라우터: `<Route element={<Layout/>}>` 안에 `<Route element={<LegacyPageContainer/>}>`를 두고 지금 있는 라우트를 모두 그 안으로 옮긴다. 새 화면은 Task 11, 12, 14에서 이 감싸개 밖으로 나온다. 그래서 옛 화면의 가운데 정렬·여백은 그대로이고 GNB·푸터만 전체 폭이 된다.

- [ ] **Step 1: 테스트 작성**
  - `Header.test.tsx`:
    - `'취미 메뉴 6개가 GNB 순서로 목록 주소를 가리킨다'`: `within(screen.getByRole('navigation', { name: '취미' })).getAllByRole('link')`의 href가 `/starterpack?category=camping` … `reading` 순서.
    - `'목록에서는 그 취미에만 aria-current가 붙는다'`: path `/starterpack`, route `/starterpack?category=running` → 링크 "러닝"에 `aria-current="page"`, "캠핑"에는 없음.
    - `'팩 상세에서는 그 팩의 취미에 aria-current가 붙는다'`: `setupMockServer()`, path `/starterpack/:id`, route `/starterpack/5` → `waitFor`로 "러닝"에 `aria-current="page"`가 붙을 때까지 기다린다.
    - `'확인 중이면 오른쪽이 비고, 로그아웃이면 로그인 링크'`: `auth: { loading: true }` → 링크 "로그인" 없음. 기본 → 링크 "로그인"의 href `/login`.
  - `Footer.test.tsx`: 링크 "문의"의 href가 레포 주소, `target="_blank"`.
- [ ] **Step 2: 실패 확인** — Run: `npx vitest run src/components/common` / Expected: FAIL
- [ ] **Step 3: 구현** — 위 Interfaces와 동작대로.
- [ ] **Step 4: 통과 확인** — Run: `npm test && npx tsc -b && npm run lint && npm run build` / Expected: PASS
- [ ] **Step 5: 커밋(각각)**
  - `feat: 취미 메뉴가 있는 새 GNB와 푸터로 교체` — `useActiveHobbyId`, Header·Footer와 테스트. 이 커밋에서 `Layout.tsx`는 `<LayoutStyle><Header /><Outlet /><Footer /></LayoutStyle>`로 바꾸고 안 쓰게 된 import를 지운다.
  - `refactor: 옛 화면을 LegacyPageContainer로 감싸 GNB·푸터를 전체 폭으로`
  - `refactor: 쓰지 않게 된 Logo.svg 삭제`

---

### Task 9: 팩 카드

**Files:**

- Create: `src/components/pack/PackCard.tsx`, `src/components/pack/PackCard.styles.ts`
- Test: `src/components/pack/PackCard.test.tsx`

**Interfaces:**

- Consumes: `getPackTotal`, `getItemCount`(`@/utils/packPrice`), `getStoreCount`(Task 2), `getHobbyById`(Task 3), `HobbyFill`(Task 7), `ROUTE_PATHS.starterPackDetail`, `toStarterPack`과 seed(테스트)
- Produces:
  - `PackCard({ pack, reviewCount }: { pack: StarterPack; reviewCount: number })`
  - `PackGrid`(`PackCard.styles.ts`의 named export): 데스크톱 `repeat(4, minmax(0, 1fr))` 간격 24px, 모바일 `repeat(2, minmax(0, 1fr))` 간격 20px 12px.
- 동작(스펙 5.3, 모양은 hobby-list-v3의 카드): 카드 전체가 `/starterpack/{id}` 링크 하나. 정사각 이미지(모서리 28px, 모바일 20px), `mainImageUrl`이 비면 `HobbyFill`. 이미지 왼쪽 아래 흰 알약 "구성품 N개"(숫자만 `orange`). 제목 한 줄 말줄임, 합계 24px 900, "구매처 N곳"과 후기가 있으면 " · 후기 N개"(후기 수만 `orange`), 작성자 사진(`authorProfileImageUrl`, 없으면 기본 프로필) + 닉네임, 오른쪽 "저장 N"(`bookmarkCount`, 글자).

- [ ] **Step 1: 테스트 작성**(서버 없이 `toStarterPack(seed.packs[i])`을 넘긴다)
  - `'카드는 팩 상세로 가는 링크 하나다'`: 팩 2 → 링크 1개, href `/starterpack/2`.
  - `'구성품 수, 제목, 합계, 구매처 수, 작성자, 저장 수를 보여 준다'`: 팩 2 → 링크의 textContent에 `구성품 3개`, `[임시] 캠핑 B`, `155,000원`, `구매처 3곳`, `데모 계정`, `저장 1`.
  - `'후기가 있으면 후기 수를, 없으면 아무것도'`: `reviewCount 1`로 그린 `container.textContent`에 `후기 1개`, `reviewCount 0`으로 그린 `container.textContent`에 `후기`가 없다(두 번 그리므로 각 렌더의 `container`로 본다).
  - `'대표 사진이 있으면 그 사진을 그린다'`: `mainImageUrl: 'https://example.com/a.jpg'` → `img[src="https://example.com/a.jpg"]`가 있다. 빈 값이면 `img[src=""]`가 없다.
- [ ] **Step 2: 실패 확인** — Run: `npx vitest run src/components/pack/PackCard.test.tsx` / Expected: FAIL
- [ ] **Step 3: 구현** — 위 Interfaces와 동작대로.
- [ ] **Step 4: 통과 확인** — Run: `npm test && npx tsc -b && npm run lint` / Expected: PASS
- [ ] **Step 5: 커밋** — `feat: 홈과 목록이 같이 쓰는 팩 카드 추가`

---

### Task 10: 홈 히어로

**Files:**

- Create: `src/components/home/Hero.tsx`, `src/components/home/Hero.styles.ts`
- Test: `src/components/home/Hero.test.tsx`

**Interfaces:**

- Consumes: `HobbyIcon`(Task 7), `ROUTE_PATHS.packWriting`
- Produces: `Hero()` (props 없음)
- 동작(스펙 5.2-1, 모양은 hero-a-v2 그대로):
  - 보드(3, 바탕 `board`) : 사이드 카드(1), 모서리 24px, 사이 16px. 모바일은 보드 아래 사이드 카드가 가로 띠(문구 왼쪽, 버튼 오른쪽, 장식 없음).
  - 크기 규칙: 보드에 `container-type: inline-size`, `--u: clamp(46px, calc(7cqw + 18px), 92px)`, 간격 `--g: calc(var(--u) * .18)`. 칩은 정사각 `u × u`(모서리 0.26u)와 알약 `2u × u` 두 가지. 글자 `0.8u`/줄 높이 `u`/900/자간 -0.04em. 줄은 가운데 기준으로 홀수 줄 왼쪽, 짝수 줄 오른쪽으로 `0.6u` 민다. 보드 위아래 여백 0.5u, 0.6u. 줄은 보드 밖으로 넘쳐 잘린다.
  - 칩 색: s1 `orange`/흰 아이콘, s2 `tangerine`/흰, s3 `apricot`/흰, s4 `peach`/`orange`, s5 `cobalt`/흰, s6 `ink`/`orange`. 줄 구성(왼쪽 4개, 글자, 오른쪽 4개):

| 줄  | 왼쪽                                        | 글자       | 오른쪽                                        | 미는 쪽 |
| --- | ------------------------------------------- | ---------- | --------------------------------------------- | ------- |
| 1   | 알약 s4, 정사각 s3, 알약 s2, 정사각 s1+텐트 | 캠핑도     | 알약 s3, 정사각 s4, 알약 s5, 정사각 s2        | 왼쪽    |
| 2   | 정사각 s2, 알약 s4, 정사각 s3, 알약 s3      | 러닝도     | 정사각 s5+러닝화, 알약 s4, 정사각 s1, 알약 s2 | 오른쪽  |
| 3   | 알약 s5, 정사각 s4, 알약 s3, 정사각 s2+덤벨 | 처음이라면 | 알약 s4, 정사각 s3, 알약 s1, 정사각 s4        | 왼쪽    |
| 4   | 정사각 s3, 알약 s2, 정사각 s4, 알약 s4      | 장비빨부터 | 정사각 s6+렌치, 알약 s3, 정사각 s1, 알약 s5   | 오른쪽  |

- 보드 위 가운데 "취미 스타터팩, 장비빨"(800, 색 `#B8642A`). 화면 읽기에는 `h1` "캠핑도 러닝도 처음이라면 장비빨부터"만 읽히고 보드 그림은 `aria-hidden`.
- 사이드 카드(`orange`): "당신의 꿀템을" / "기다리고 있어요"(흰색 26px 800), 흰 알약 링크 "내 조합 올리기" → `/pack-writing`, 오른쪽 아래 흐린 렌치 장식(`aria-hidden`).
- 진입 모션은 CSS로만 한다: 처음 그릴 때 한 번, 줄이 0.06초 간격(`animation-delay`)으로 옆에서 제자리로 미끄러져 들어오고, `@media (prefers-reduced-motion: reduce)`면 `animation: none`. JS로 `matchMedia`를 부르지 않는다(jsdom에 없다).

- [ ] **Step 1: 테스트 작성**
  - `'h1 하나만 읽히고 보드 그림은 숨긴다'`: `getByRole('heading', { level: 1, name: '캠핑도 러닝도 처음이라면 장비빨부터' })`, 다른 heading 없음, 보드 줄 묶음에 `aria-hidden="true"`.
  - `'"내 조합 올리기"는 팩 작성으로 간다'`: 링크 href `/pack-writing`.
- [ ] **Step 2: 실패 확인** — Run: `npx vitest run src/components/home/Hero.test.tsx` / Expected: FAIL
- [ ] **Step 3: 구현** — 위 Interfaces와 동작대로.
- [ ] **Step 4: 통과 확인** — Run: `npm test && npx tsc -b && npm run lint` / Expected: PASS
- [ ] **Step 5: 커밋** — `feat: 홈 히어로(줄글 보드와 팩 올리기 카드) 추가`

---

### Task 11: 홈 화면 교체

**Files:**

- Create: `src/components/home/HobbyBrowse.tsx`, `HobbyPackRows.tsx`, `HomeReviews.tsx`(각 `.styles.ts`)
- Modify(다시 씀): `src/pages/Home.tsx`
- Modify: `src/router/AppRouter.tsx`(홈 라우트를 `LegacyPageContainer` 밖으로)
- Delete: `src/components/home/banner/`, `src/components/home/starterpreview/`, `src/components/home/feedpreview/`, `src/components/home/StarterPackList/`(파일 이름 `StarterpackDetail.styles.ts`의 소문자 p 주의), `src/components/category/`, `src/assets/icon-shopping-cart.svg`, `src/assets/icon-camera.svg`
- Test: `src/components/home/HobbyBrowse.test.tsx`, `HobbyPackRows.test.tsx`, `HomeReviews.test.tsx`, `src/pages/Home.test.tsx`

**Interfaces:**

- Consumes: `useStarterPack()`, `useFeeds()`, `countReviewsByPack`, `getLinkedReviews`(Task 4), `getMinTotal`, `formatStartingPrice`, `getPackTotal`, `HOBBIES`, `getHobbyById`(Task 3), `buildListPath`(Task 5), `HobbyChip`, `HobbyFill`(Task 7), `PackCard`, `PackGrid`(Task 9), `Hero`(Task 10), `Skeleton`, `ErrorUI`, `toStarterPack`과 seed(테스트)
- Produces: `HobbyBrowse({ packs }: { packs: StarterPack[] })`, `HobbyPackRows({ packs, reviewCounts }: { packs: StarterPack[]; reviewCounts: ReadonlyMap<number, number> })`, `HomeReviews({ reviews, packs }: { reviews: FeedPost[]; packs: StarterPack[] })`
- 동작(스펙 5.2):
  - 순서: 히어로, 취미 둘러보기, 취미별 입문 팩 행, 이 조합으로 시작한 사람들. 섹션마다 `<section aria-labelledby>` + `h2`. 본문 최대 폭 1360px, 좌우 여백 40px(모바일 16px).
  - 팩·피드 중 하나라도 받는 중이면 `aria-busy="true"` 묶음 안에 `Skeleton`, 팩 목록 오류면 `<ErrorUI type="unknown" message={error} onRetry={refresh} />`. 히어로는 데이터와 상관없이 그린다.
  - 피드 요청이 실패하면 빈 피드로 후기 수를 세지 않는다. 카드의 "후기 N개"와 후기 섹션을 그리지 않고 나머지를 그린다(홈은 후기가 없어도 쓸 수 있는 화면이라 오류 화면으로 막지 않는다).
  - 취미 둘러보기(h2 "취미 둘러보기", 모양은 home-v5): HOBBIES 6칸(모바일 3칸), 칸마다 정사각 둥근 칩(모서리 22%, 안은 `HobbyFill iconSize="52%"`) + 이름 + 팩이 있을 때만 `formatStartingPrice(getMinTotal(그 취미 팩))`. 칸 전체가 `buildListPath(hobby)` 링크.
  - 입문 팩 행: 팩이 있는 취미만 HOBBIES 순서로. h2 `{취미} 입문 팩` 앞에 `HobbyChip`(46px), 오른쪽 "전체보기" 링크(`buildListPath(hobby)`). 카드는 `bookmarkCount` 내림차순(어시스턴트 판단: 같으면 id 오름차순) 최대 4개.
  - 이 조합으로 시작한 사람들(모양은 home-v5의 후기 카드): `getLinkedReviews(feeds)` 중 연결된 팩이 `packs`에 있는 것만 최대 3개. 없으면 섹션을 그리지 않는다. 카드: 취미 태그(`getHobbyById(feed.category.categoryId)?.name`), 내용(`description`), 닉네임(`author.name`), 팩 알약 링크(`/starterpack/{packId}`: 작은 원형 팩 사진 또는 `HobbyFill`, 팩 이름, 합계). 후기 사진과 "전체보기"는 없다.

- [ ] **Step 1: 테스트 작성**
  - 섹션 테스트는 서버 없이 seed를 props로 넘긴다(`toStarterPack`으로 바꾼 팩, 피드는 seed 피드를 `FeedPost` 모양으로 바꾼 것).
    - `HobbyBrowse.test.tsx` `'팩이 있는 취미만 시작 가격을 보여 준다'`: 이름이 "캠핑"으로 시작하는 링크의 textContent에 `15만원부터`, 러닝 `9만원부터`, 헬스 `7만원부터`, 베이킹 링크에는 `만원부터`가 없다. 링크 href는 `/starterpack?category=camping` 등.
    - `HobbyPackRows.test.tsx` `'팩이 있는 취미만 GNB 순서로, 캠핑은 저장 수가 많은 순으로 4개'`: h2가 `캠핑 입문 팩`, `러닝 입문 팩`, `헬스 입문 팩` 순서이고 `베이킹 입문 팩`은 없다. 섹션 "캠핑 입문 팩"의 카드 제목이 `[임시] 캠핑 A`, `[임시] 캠핑 B`, `[임시] 캠핑 D`, `[임시] 캠핑 C`.
    - `HomeReviews.test.tsx` `'연결된 후기만 최신순, 카드에 취미·닉네임·팩 링크'`: `[임시] 피드 2`가 `[임시] 피드 1`보다 앞, `[임시] 피드 3`은 없음, 첫 카드에 `러닝`, `데모 계정`, href `/starterpack/5`인 링크. 후기 배열이 비면 아무것도 그리지 않는다.
  - `Home.test.tsx`(`setupMockServer()`, route `/`):
    - `'섹션이 정해진 순서로 나온다'`: `aria-busy` 묶음이 사라진 뒤 h1과 h2가 `취미 둘러보기`, `캠핑 입문 팩` … `이 조합으로 시작한 사람들` 순서.
    - `'연결된 후기가 없으면 섹션이 없다'`: `server.use(http.get('*/api/feeds', () => HttpResponse.json(pageOf([]))))` → `aria-busy` 묶음이 사라지고 h2 `캠핑 입문 팩`이 보인 뒤 h2 `이 조합으로 시작한 사람들`이 없다.
- [ ] **Step 2: 실패 확인** — Run: `npx vitest run src/components/home src/pages/Home.test.tsx` / Expected: FAIL
- [ ] **Step 3: 구현** — 섹션 컴포넌트 → Home 조립 → 라우트 이동 → 옛 파일 삭제 순서로. Home을 새로 쓴 뒤 `grep -rnE "components/home/(banner|starterpreview|feedpreview|StarterPackList)|components/category|icon-shopping-cart|icon-camera" src --exclude-dir=banner --exclude-dir=starterpreview --exclude-dir=feedpreview --exclude-dir=StarterPackList --exclude-dir=category`가 비었는지 보고 지운다.
- [ ] **Step 4: 통과 확인** — Run: `npm test && npx tsc -b && npm run lint && npm run build` / Expected: PASS
- [ ] **Step 5: 커밋(각각)**
  - `feat: 홈 취미 둘러보기 섹션 추가`
  - `feat: 홈 취미별 입문 팩 행 추가`
  - `feat: 홈 '이 조합으로 시작한 사람들' 섹션 추가`
  - `feat: 홈 화면을 새 섹션으로 교체`
  - `refactor: 쓰지 않게 된 옛 홈 컴포넌트와 아이콘 삭제`

---

### Task 12: 취미별 팩 목록

**Files:**

- Create: `src/pages/HobbyPackListPage.tsx`, `src/pages/HobbyPackListPage.styles.ts`
- Modify: `src/router/AppRouter.tsx`(목록 라우트를 새 화면으로, `LegacyPageContainer` 밖으로), `src/constants/starterPack.ts`(아래 삭제 후 쓰는 곳이 없어진 `STARTER_PACK_CATEGORIES`, `STARTER_PACK_CONSTANTS`만 지운다. `CategoryKey`는 피드 화면이 쓰는 `CATEGORY_MAPPING`의 타입이라 둘 다 둔다)
- Delete: `src/pages/StarterListPage.tsx`, `src/pages/StarterListPage.styles.ts`, `src/pages/suspense/StarterListPageSuspense.tsx`, `src/components/card/StarterPackCard.tsx`, `src/components/card/StarterPackCard.styles.ts`
- Test: `src/pages/HobbyPackListPage.test.tsx`

**Interfaces:**

- Consumes: `useStarterPack()`, `useFeeds()`, `countReviewsByPack`(Task 4), `filterPacks`, `sortByTotal`, `PACK_CONDITIONS`(Task 1), `getMinTotal`, `formatStartingPrice`, `parseListParams`, `buildListPath`(Task 5), `HobbyChip`(Task 7), `PackCard`, `PackGrid`(Task 9), `Skeleton`, `ErrorUI`, `ROUTE_PATHS.packWriting`
- Produces: `HobbyPackListPage()` (default export)
- 동작(스펙 5.4, 모양은 hobby-list-v3):
  - 상태는 주소에서만 읽는다(`useSearchParams` → `parseListParams`). 조건·정렬을 바꾸면 `buildListPath(...)`로 만든 주소로 이동한다(`replace` 없이, 뒤로 가기가 된다).
  - 팩·피드 중 하나라도 받는 중이면 `aria-busy="true"` 묶음 안에 `Skeleton`, 팩 목록 오류면 `<ErrorUI type="unknown" message={error} onRetry={refresh} />`.
  - "후기 있는 팩" 조건이 켜졌는데 피드 요청이 실패했으면 "팩 0개" 대신 `<ErrorUI type="unknown" onRetry={피드 다시 받기} />`를 보인다. 조건이 꺼져 있으면 카드의 "후기 N개" 없이 목록을 그린다.
  - 보이는 팩 = `sortByTotal(filterPacks(그 취미 팩, conditions, reviewCounts), sort)`.
  - 머리: `HobbyChip` + h1 취미 이름(32px 900) + "팩 N개 · N만원부터"(보이는 팩 기준, 0개면 "팩 0개"만). 오른쪽 정렬 토글: 버튼 "낮은 순"·"높은 순"(`aria-pressed`, 선택된 쪽 검정).
  - 조건 알약: `PACK_CONDITIONS` 순서의 버튼(`aria-pressed`, 켜지면 `orange` 바탕 흰 글씨, 꺼지면 `board` 바탕 `brown` 글씨). 누르면 그 조건을 켜고 끈다. 모바일은 한 줄 가로 스크롤.
  - 팩이 0개면 카드 대신 검정 알약 링크 "내 조합 올리기"(`/pack-writing`) 하나. 설명 문구 없음.

- [ ] **Step 1: 테스트 작성**(`setupMockServer()`, path `/starterpack`, 값은 `findBy*`로 기다린다)
  - `'주소에 취미가 없으면 캠핑을 합계 낮은 순으로'`: route `/starterpack` → h1 `캠핑`, 텍스트 `팩 6개 · 15만원부터`, 카드 제목 순서 `[임시] 캠핑 B`, `A`, `D`, `C`, `E`, `F`.
  - `'높은 순을 누르면 순서가 뒤집힌다'`: 버튼 "높은 순" 클릭 → 첫 카드 `[임시] 캠핑 F`, "높은 순"의 `aria-pressed="true"`.
  - `'한 곳에서 다 사기'`: 버튼 클릭 → `팩 2개 · 19만원부터`, 카드 `[임시] 캠핑 A`, `[임시] 캠핑 D`.
  - `'후기 있는 팩'`: route `/starterpack?category=camping&cond=hasReview` → `팩 1개 · 15만원부터`, 카드 `[임시] 캠핑 B`, 카드에 `후기 1개`.
  - `'두 조건을 같이 걸어 0개면 버튼 하나만'`: route `/starterpack?category=camping&cond=oneStore&cond=hasReview` → `팩 0개`, 링크 "내 조합 올리기" href `/pack-writing`, `/starterpack/`로 가는 카드 링크 없음.
  - `'팩이 없는 취미'`: route `/starterpack?category=reading` → h1 `독서`, `팩 0개`.
  - `'모르는 값은 기본값으로'`: route `/starterpack?category=nope&cond=bogus&sort=sideways` → h1 `캠핑`, `팩 6개 · 15만원부터`.
- [ ] **Step 2: 실패 확인** — Run: `npx vitest run src/pages/HobbyPackListPage.test.tsx` / Expected: FAIL
- [ ] **Step 3: 구현** — 화면 → 라우트 교체 → 옛 파일·상수 삭제 순서로. 지우기 전 importer가 없는지 `grep`으로 본다.
- [ ] **Step 4: 통과 확인** — Run: `npm test && npx tsc -b && npm run lint && npm run build` / Expected: PASS
- [ ] **Step 5: 커밋(각각)**
  - `feat: 취미별 팩 목록 화면 추가`
  - `feat: 목록 라우트를 새 화면으로 교체`
  - `refactor: 쓰지 않게 된 옛 목록 코드 삭제`

---

### Task 13: 로그인 요구 훅과 공유 함수

**Files:**

- Create: `src/hooks/useRequireLogin.ts`, `src/utils/share.ts`
- Test: `src/hooks/useRequireLogin.test.tsx`, `src/utils/share.test.ts`

**Interfaces:**

- Consumes: `useAuth`, `ROUTE_PATHS.login`, `renderWithProviders`·`DEMO_AUTH`(Task 7)
- Produces:
  - `useRequireLogin(): (action: () => void) => void` — `loading`이면 아무것도 하지 않는다. 로그아웃이면 `navigate(ROUTE_PATHS.login, { state: { from: location } })`(`useLocation()`의 Location 객체, `replace` 없이). 로그인이면 `action()`.
  - `sharePage(input: { url: string; title: string }): Promise<'shared' | 'copied' | 'failed'>` — `navigator.share`가 있으면 그것(성공 `'shared'`, 실패·취소 `'failed'`), 없으면 `navigator.clipboard.writeText(url)`(성공 `'copied'`, 실패 `'failed'`).

- [ ] **Step 1: 테스트 작성**
  - `useRequireLogin.test.tsx`(path `/starterpack/:id`, route `/starterpack/1`, 테스트 컴포넌트의 버튼이 `run(() => { called = true; })`를 부른다):
    - `'확인 중이면 아무 일도 없다'`: `auth: { loading: true }` → 클릭 뒤 `called`는 false, `queryByTestId('location')`은 null.
    - `'로그아웃이면 로그인으로 가고 돌아올 곳을 남긴다'`: 클릭 → `getByTestId('location')`이 `/login|/starterpack/1`.
    - `'로그인이면 동작을 실행한다'`: `auth: DEMO_AUTH` → `called`가 true.
  - `share.test.ts`(node, `vi.stubGlobal('navigator', …)`): share가 있으면 `{ title, url }`로 부르고 `'shared'`, share가 거절되면 `'failed'`, share가 없고 clipboard가 되면 `'copied'`, clipboard가 거절되면 `'failed'`.
- [ ] **Step 2: 실패 확인** — Run: `npx vitest run src/hooks/useRequireLogin.test.tsx src/utils/share.test.ts` / Expected: FAIL
- [ ] **Step 3: 구현** — 위 Interfaces와 동작대로.
- [ ] **Step 4: 통과 확인** — Run: `npm test && npx tsc -b && npm run lint` / Expected: PASS
- [ ] **Step 5: 커밋(각각)**
  - `feat: 로그인이 필요한 동작 앞에서 로그인으로 보내는 useRequireLogin 훅 추가`
  - `feat: 공유하거나 주소를 복사하는 sharePage 함수 추가`

---

### Task 14: 팩 상세 기본(요약, 구성품, 저장·좋아요·공유)

**Files:**

- Create: `src/pages/PackDetailPage.tsx`(+ `.styles.ts`), `src/components/packdetail/PackTop.tsx`, `src/components/packdetail/PackItems.tsx`(각 `.styles.ts`)
- Modify: `src/router/AppRouter.tsx`(상세 라우트를 새 화면으로, `LegacyPageContainer` 밖으로)
- Delete: `src/pages/StarterPackDetailPage.tsx`, `src/pages/StarterPackDetailPage.styles.ts`, `src/pages/suspense/StarterPackDetailPageSuspense.tsx`
- Test: `src/pages/PackDetailPage.test.tsx`

**Interfaces:**

- Consumes: `useStarterPackById`, `useStarterPackLike(id)`(`toggleLike`), `useStarterPackBookmark(id)`(`toggleBookmark`), `useRequireLogin`, `sharePage`(Task 13), `getPackTotal`, `getItemCount`, `getStoreCount`, `getStoreName`, `formatPriceBasis`, `toSafeExternalUrl`, `EXTERNAL_LINK_REL`, `getHobbyById`, `HobbyChip`, `HobbyFill`, `ErrorUI`, `ErrorPage`, `Skeleton`, seed(테스트)
- Produces: `PackDetailPage()`(default export), `PackTop({ pack }: { pack: StarterPack })`, `PackItems({ pack }: { pack: StarterPack })`
- 동작(스펙 5.5-1~3, 모양은 pack-detail-v4c):
  - id는 `Number(useParams().id)`. 양의 정수가 아니면 `<ErrorPage/>`. 받는 중이면 `Skeleton`, 오류면 `<ErrorUI type="unknown" message={error} onRetry={refresh} />`.
  - 최대 폭 1160px. 경로 "취미 / 팩 이름"(글자, 링크 아님). 뒤로 버튼 없음.
  - 위 영역(데스크톱 2단, 모바일 1단): 대표 사진(정사각, 모바일 4:3, 없으면 `HobbyFill iconSize="36%"`) + 해시태그 알약 / 취미 칩(`HobbyChip` 36px + 취미 이름 17px 900), h1 팩 이름(40px 900), 작성자, 설명(있을 때만), 요약 칸, 버튼 "저장"(`orange`, 넓게), "좋아요", "공유".
  - 요약 칸은 `<dl>`로 그린다: 칸마다 `<dt>`(합계·구성품·구매처)와 `<dd>`(`N원`, `N개`, `N곳`). 합계 칸이 더 넓다.
  - 저장·좋아요: `useRequireLogin()`으로 감싸 `toggleBookmark`·`toggleLike`. 눌린 상태는 글자를 바꾸지 않고 채운 아이콘과 `aria-pressed`.
  - 공유: `sharePage({ url: window.location.origin + useLocation().pathname, title: pack.name })`(라우터의 위치를 쓴다. 테스트의 MemoryRouter에서 `window.location.pathname`은 `/`다). `'copied'`면 공유 아이콘을 2초 동안 체크 아이콘으로 바꾸고, `aria-live="polite"`인 화면 읽기 전용 영역에 "링크를 복사했어요"를 넣는다. 눈에 보이는 안내 문구는 없다.
  - 구성품: h2 "구성품" 오른쪽에 `formatPriceBasis(pack)`(null이면 없음). 목록 위 테두리 2px 검정. 품목 줄마다 이름, 구매처 태그(`board` 바탕, `brown` 글씨, `getStoreName`이 null이면 없음, 모바일은 이름 아래), 가격(없으면 빈칸), ↗ 링크(`toSafeExternalUrl`이 null이면 없음, `target="_blank"`, `rel={EXTERNAL_LINK_REL}`, 접근성 이름 `{품목 이름} {구매처}에서 보기 (새 창)`).

- [ ] **Step 1: 테스트 작성**(`setupMockServer()`, path `/starterpack/:id`)
  - `'요약 칸과 가격 기준'`: route `/starterpack/3` → h1 `[임시] 캠핑 C`. 요약 값은 `within(screen.getByText('합계').closest('dl')!)` 안에서 `290,000원`, `3개`, `3곳`을 본다(Task 15의 사다리가 같은 합계를 한 번 더 그린다). 텍스트 `2026년 10월 가격`.
  - `'구성품: 가격이 없는 품목은 빈칸, 구매처 태그와 새 창 링크'`: 텐트 줄에 `150,000원`과 `G마켓`, 침낭 줄에 `원`이 없음, 버너 줄에 `60,000원`과 `네이버`. 링크 `텐트 G마켓에서 보기 (새 창)`의 href는 seed 팩 3 첫 품목의 `linkUrl`, `target="_blank"`, `rel="noopener noreferrer nofollow"`.
  - `'유효하지 않은 링크 품목은 태그도 링크도 없다'`: `server.use`로 팩 3의 첫 품목 링크를 `javascript:alert(1)`로 바꾼 응답 → 텐트 줄에 링크와 구매처 태그가 없고, 요약 `dl` 안의 구매처는 `2곳`.
  - `'로그아웃 상태에서 저장을 누르면 로그인으로 간다'`: route `/starterpack/1`, 버튼 "저장" 클릭 → `getByTestId('location')`이 `/login|/starterpack/1`.
  - `'로그인 상태에서 저장을 누르면 눌린 상태가 된다'`: `auth: DEMO_AUTH`, `signInMock()` → 클릭 → "저장"의 `aria-pressed="true"`.
  - `'공유: share가 없으면 주소를 복사하고 화면 읽기에만 알린다'`: `navigator.share` 없음, `navigator.clipboard.writeText`를 성공하는 mock으로 → 클릭 → `writeText`가 `/starterpack/1`로 끝나는 주소로 불림, `링크를 복사했어요`가 있다.
  - `'없는 팩'`: route `/starterpack/abc` → h1 `404 Error!!!`(404 화면). route `/starterpack/999` → `오류가 발생했습니다`와 버튼 `다시 시도`.
- [ ] **Step 2: 실패 확인** — Run: `npx vitest run src/pages/PackDetailPage.test.tsx` / Expected: FAIL
- [ ] **Step 3: 구현** — 컴포넌트 → 화면 → 라우트 교체 → 옛 파일 삭제 순서로.
- [ ] **Step 4: 통과 확인** — Run: `npm test && npx tsc -b && npm run lint && npm run build` / Expected: PASS
- [ ] **Step 5: 커밋(각각)**
  - `feat: 팩 상세 화면(요약·구성품·저장·좋아요·공유) 추가`
  - `feat: 상세 라우트를 새 화면으로 교체`
  - `refactor: 쓰지 않게 된 옛 상세 코드 삭제`

---

### Task 15: 가격 사다리

**Files:**

- Create: `src/utils/packLadder.ts`, `src/components/packdetail/PriceLadder.tsx`(+ `.styles.ts`)
- Modify: `src/pages/PackDetailPage.tsx`(구성품 아래에 넣고 `useStarterPack()`으로 팩 전체를 받는다)
- Test: `src/utils/packLadder.test.ts`, `src/components/packdetail/PriceLadder.test.tsx`, `src/pages/PackDetailPage.test.tsx`(한 건 추가)

**Interfaces:**

- Consumes: `sortByTotal`(Task 1), `getPackTotal`, `getItemCount`, `getStoreCount`, `getHobbyById`, `buildListPath`(Task 5), `HobbyChip`, `toStarterPack`과 seed(테스트)
- Produces:
  - `getLadderRows(sorted: StarterPack[], currentId: number): StarterPack[]` — 최대 5줄(함수 안 상수). 5개 이하면 전부. 아니면 이 팩 위아래 2개씩, 한쪽 끝이면 반대쪽에서 채워 5개. 이 팩이 없으면 앞에서 5개.
  - `getBarRatio(total: number, maxTotal: number): number` — `maxTotal <= 0`이면 0, 아니면 `total / maxTotal`.
  - `PriceLadder({ pack, packs }: { pack: StarterPack; packs: StarterPack[] })` — `packs`는 모든 팩. 같은 취미 팩이 이 팩 하나뿐이면 `null`.
- 동작(스펙 5.5-4, 모양은 compare-options-v2의 A):
  - h2 `다른 {취미} 팩과 비교`, 오른쪽 링크 "합계순으로 전체 보기"(`buildListPath(취미)`).
  - 줄: 같은 취미 팩을 `sortByTotal(_, 'asc')`로 정렬해 `getLadderRows`로 고른다. 줄마다 `HobbyChip`, 팩 이름 + `구성품 N개 · 구매처 N곳`, 막대(길이 `getBarRatio(합계, 그 취미 팩 전체의 최대 합계)`), 합계, 차액. 다른 팩 줄은 그 팩 상세로 가는 링크, 이 팩 줄은 링크가 아니다(어시스턴트 판단).
  - 이 팩 줄: `board` 바탕, 막대 `orange`, 차액 자리에 `orange` 알약 "이 팩". 다른 줄 차액: 싼 쪽 `−N원`(`cobalt`), 비싼 쪽 `+N원`(`brown`), 같으면 부호 없이 `0원`(보조 글자색 `#6b6b6b`).
  - 모바일: 줄이 두 줄(이름·합계 / 막대·차액), "구성품·구매처"는 숨긴다.

- [ ] **Step 1: 테스트 작성**
  - `packLadder.test.ts`(id만 다른 팩 6개, 정렬된 순서 `[2, 1, 4, 3, 8, 9]`): 5개 이하면 전부, 현재 1 → `[2, 1, 4, 3, 8]`, 현재 9 → `[1, 4, 3, 8, 9]`, 현재 3 → `[1, 4, 3, 8, 9]`, 없는 id → `[2, 1, 4, 3, 8]`. `getBarRatio(195000, 420000)`이 `195000 / 420000`에 가깝고, `getBarRatio(0, 0)`은 0.
  - `PriceLadder.test.tsx`(서버 없이 `toStarterPack(seed.packs[i])`):
    - `'캠핑 A: 낮은 순 5줄과 이 팩 표시, 차액'`: 줄 이름 `[임시] 캠핑 B`, `A`, `D`, `C`, `E` 순서, 텍스트 `−40,000원`, `이 팩`, `+55,000원`, `+95,000원`, `+145,000원`.
    - `'줄에 구성품·구매처'`: `within(screen.getByRole('link', { name: /캠핑 B/ }))` 안에 `구성품 3개 · 구매처 3곳`.
    - `'합계가 같은 팩은 id 순서이고 차액은 0원'`: 같은 취미, 같은 합계의 팩 id 20과 id 10을 이 순서로 넘기고 이 팩은 id 10 → 줄 순서 10, 20, 20번 줄 차액 `0원`.
    - `'다른 팩 줄은 링크, 이 팩 줄은 링크가 아니다'`, `'"합계순으로 전체 보기"는 그 취미 목록'`: href `/starterpack?category=camping`.
    - `'같은 취미에 이 팩뿐이면 그리지 않는다'`: 팩 7 → 비어 있음.
  - `PackDetailPage.test.tsx`에 추가: route `/starterpack/3` → h2 `다른 캠핑 팩과 비교`가 보인다.
- [ ] **Step 2: 실패 확인** — Run: `npx vitest run src/utils/packLadder.test.ts src/components/packdetail src/pages/PackDetailPage.test.tsx` / Expected: FAIL
- [ ] **Step 3: 구현** — 위 Interfaces와 동작대로.
- [ ] **Step 4: 통과 확인** — Run: `npm test && npx tsc -b && npm run lint` / Expected: PASS. Task 14의 `PackDetailPage.test.tsx` 기존 테스트도 고치지 않고 통과한다.
- [ ] **Step 5: 커밋(각각)**
  - `feat: 가격 사다리 줄을 고르고 막대 비율을 구하는 함수 추가`
  - `feat: 팩 상세에 가격 사다리 추가`

---

### Task 16: 후기와 댓글

**Files:**

- Create: `src/components/packdetail/PackReviews.tsx`, `src/components/packdetail/PackComments.tsx`(각 `.styles.ts`)
- Modify: `src/pages/PackDetailPage.tsx`(사다리 아래에 후기, 그 아래 댓글. `useFeeds()`로 피드를 받는다)
- Test: `src/components/packdetail/PackReviews.test.tsx`, `src/components/packdetail/PackComments.test.tsx`

**Interfaces:**

- Consumes: `getLinkedReviews`(Task 4), `useFeeds()`, `usePackComments(packId)`(`comments`, `totalCount`), `usePackCommentActions(packId)`(`addComment(content, parentId?)`, Promise를 돌려주고 실패하면 거절), `usePackCommentLike(packId)`(`toggleLike(commentId)`), `useRequireLogin`(Task 13), `Comment`(`@/types/Feed`), `createPackComment`(테스트), `renderWithProviders`·`setupMockServer`·`signInMock`·`DEMO_AUTH`(Task 7)
- Produces: `PackReviews({ reviews }: { reviews: FeedPost[] })`(빈 배열이면 `null`), `PackComments({ packId }: { packId: number })`
- 동작(스펙 5.5-5, 5.5-6, 모양은 pack-detail-v4c):
  - 후기: h2 "이 조합으로 시작한 사람들", 카드마다 사진(`imageUrl`이 빈 문자열이면 사진 자리 없음), 내용, 작성자(기본 프로필 사진 + `author.name`). 상세는 `getLinkedReviews(feeds, pack.id)`를 넘긴다.
  - 댓글 머리: h2 `댓글 {totalCount}`. 입력칸(placeholder "댓글 남기기", 화면 읽기 라벨 "댓글") + 버튼 "등록"(내용을 다듬은 값이 비면 비활성, 어시스턴트 판단).
  - 댓글 줄은 `<ul>` 안의 `<li>`. 프로필(빈 문자열이면 기본 프로필), 닉네임(`author.name`), 내용. 아래 작은 회색 버튼 "답글"과 좋아요 버튼(하트 + 숫자, 접근성 이름 `좋아요 {likeCount}`, `aria-pressed={isLiked}`).
  - 답글: `comment.replies`를 한 단계 들여서 같은 줄 모양(답글 버튼 없음)으로 그린다. "답글"을 누르면 그 `<li>` 안에 입력칸이 열린다(한 번에 하나). 답글 입력칸은 보이는 문구 없이 화면 읽기 라벨 "답글"과 버튼 "등록"만 둔다(어시스턴트 판단). 등록하면 `addComment(내용, 그 댓글의 commentId)` 뒤 입력칸을 닫는다.
  - 등록·답글·좋아요는 모두 `useRequireLogin()`으로 감싼다. `addComment`가 실패하면 입력한 글을 지우지 않고 그대로 둔다(문구 없음, Promise 거절을 잡는다). 성공하면 비운다. 좋아요는 답글에도 같은 `toggleLike(commentId)`를 쓴다.
  - `comments`를 state로 복사하지 않고 훅이 준 값을 그대로 그린다. "신고" 버튼은 없다. `CommentSection`(피드 상세가 쓰는 공용 컴포넌트)은 고치지 않는다.

- [ ] **Step 1: 테스트 작성**
  - `PackReviews.test.tsx`: 후기 1개(`imageUrl: ''`) → h2 `이 조합으로 시작한 사람들`, 내용과 작성자 이름이 있고 후기 사진 `img`가 없다. 빈 배열 → 아무것도 그리지 않는다.
  - `PackComments.test.tsx`(`setupMockServer()`, path `/starterpack/:id`, route `/starterpack/1`). 테스트마다 `resetDb`로 댓글 0개에서 시작한다.
    - `'로그인 상태에서 댓글을 등록한다'`: `signInMock()`, `auth: DEMO_AUTH` → h2 `댓글 0` → 라벨 "댓글" 입력칸에 `첫 댓글` → "등록" → `첫 댓글`이 보이고 h2 `댓글 1`.
    - `'답글을 등록한다'`: `signInMock()`, 렌더 전에 `await createPackComment(1, '첫 댓글')`, `auth: DEMO_AUTH` → `const row = (await screen.findByText('첫 댓글')).closest('li')!` → `within(row)`의 "답글" 클릭 → `within(row).getByRole('textbox', { name: '답글' })`에 `답글이에요` → `within(row)`의 "등록" → `답글이에요`가 보이고 h2 `댓글 2`(목은 답글도 센다).
    - `'좋아요를 누르면 눌린 상태가 된다'`: `signInMock()`, 렌더 전에 `await createPackComment(1, '첫 댓글')`, `auth: DEMO_AUTH` → 버튼 `좋아요 0` 클릭 → 버튼 `좋아요 1`, `aria-pressed="true"`.
    - `'로그아웃 상태에서 등록하면 로그인으로 간다'`: 입력 `안녕` → "등록" → `getByTestId('location')`이 `/login|/starterpack/1`.
    - `'빈 입력이면 등록이 꺼져 있다'`: 버튼 "등록"이 disabled.
- [ ] **Step 2: 실패 확인** — Run: `npx vitest run src/components/packdetail` / Expected: FAIL
- [ ] **Step 3: 구현** — 위 Interfaces와 동작대로.
- [ ] **Step 4: 통과 확인** — Run: `npm test && npx tsc -b && npm run lint && npm run build` / Expected: PASS
- [ ] **Step 5: 커밋(각각)**
  - `feat: 팩 상세에 연결된 후기 섹션 추가`
  - `feat: 팩 상세 댓글(작성·답글·좋아요) 컴포넌트 추가`

---

## 마무리

**브라우저 확인**(목 모드, `npm run dev`, 1360px과 390px):

- 홈 → 취미 둘러보기 → 목록(조건·정렬·뒤로 가기) → 상세 → ↗ 링크가 새 창으로 열린다.
- 히어로 모양이 hero-a-v2와 같고, 처음 열 때만 모션이 있으며 움직임 줄이기 설정이면 없다.
- 이름이 아주 긴 팩(공백 없는 60자)을 목 데이터에 잠시 넣어 카드·사다리·상세 제목이 깨지지 않는지 본다(확인 뒤 되돌린다).
- 데모 계정으로 로그인 → 저장·좋아요·댓글·답글·댓글 좋아요가 반영되고, 로그아웃 상태에서 누르면 로그인 뒤 그 팩으로 돌아온다.
- 예전에 목 모드를 열었던 브라우저에서도 새 팩(캠핑 E·F)과 "가격 기준"이 보인다(seed 버전).
- 콘솔에 오류·경고가 없다.

**PR 나누기**(사용자 확인 뒤 push, 머지는 사용자). 기준은 "PR 하나 = 리뷰어가 한 가지만 확인하면 되는 단위"다. 보이지 않는 기반과 화면 하나씩을 나누고, 리뷰에서 고친 것은 고친 대상의 PR에 넣는다. 모두 `develop`으로 열고, 앞 PR이 머지되면 다음 PR을 연다.

1. 기반: 문서, Task 1~7 (`feat/renewal-screens-base`)
2. 공통 GNB·푸터: Task 8 (`feat/renewal-screens-layout`)
3. 홈: Task 9~11 (`feat/renewal-screens-home`)
4. 취미별 목록: Task 12 (`feat/renewal-screens-list`)
5. 팩 상세: Task 13~16 (`feat/renewal-screens-detail`)
