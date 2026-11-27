# 장비빨 리뉴얼 1단계: 공통 기반 구현 계획

**Goal:** 백엔드 없이 목데이터로 돌아가는 앱의 기반을 만든다. 데이터 계약, 계산 함수, MSW, 데모 인증, CSRF, 컨벤션, 디자인 토큰이 여기에 들어간다. 화면 리디자인은 2단계부터다.

**Architecture:** 화면은 아직 기존 것을 그대로 쓴다. 대신 그 아래 층을 바꾼다.

- API 응답은 `src/adapters/`에서 BE DTO 모양을 FE 타입으로 바꾼다.
- 화면에 보여 줄 계산 값(합계, 구매처, 조건 필터)은 `src/utils/`의 순수 함수로 둔다.
- `VITE_USE_MOCK=true`면 MSW가 브라우저에서 `/api/*`를 가로챈다. 데이터는 seed JSON에서 시작해 localStorage에 쌓인다.

**Tech Stack:** Vite 7, React 19, TypeScript 5.8, React Router 6, styled-components 6, TanStack Query 5, axios 1, MSW 2, Vitest(새로 추가), @testing-library/react(새로 추가)

**Spec:** `docs/renewal-design.md`

## 전체 단계 (이 문서는 1단계만 다룬다)

| 단계                                    | 내용                               | 시작 조건                                                                       |
| --------------------------------------- | ---------------------------------- | ------------------------------------------------------------------------------- |
| **1. 공통 기반**                        | 이 문서                            | 없음                                                                            |
| 2. 홈 + 팩 상세                         | 새 화면 구현                       | 히어로 새 배치 시안, 모바일 시안, 팩 상세 구매처 시안 확인 + 시드 큐레이션 완료 |
| 3. 취미별 목록, 팩 작성·수정, 후기 작성 | 새 화면 구현                       | 각 화면의 정보 목록과 시안 확인                                                 |
| 4. 운영 기능                            | OG 미들웨어, 측정, 네이버 API 실험 | 2단계 배포                                                                      |
| 콘텐츠                                  | 실제 상품 시드 큐레이션            | 1단계 Task 5의 seed 구조 확정 후, 2단계 배포 전까지                             |

## Global Constraints

- **스택 유지**: 새 프레임워크나 상태 관리 라이브러리를 넣지 않는다. 새 의존성은 `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`, `msw`(모두 devDependencies)만 쓴다.
- **폴더 구조**: 노션 "코딩 컨벤션"의 레이어형을 따른다.
  - `PascalCase.tsx` + 같은 위치의 `.styles.ts`(named export)
  - 훅 `useXxx.ts`, API `xxxApi.ts`(입출력만), 상수는 복수형 소문자 파일
  - 쿼리 키 `constants/queryKeys.ts`, 경로 `constants/routePaths.ts`, 라우터 `router/AppRouter.tsx`
  - import 순서: 외부, `@/`, 상대경로, 타입, 스타일·에셋
- **커밋**: `타입: 한국어 설명`. 타입은 feat, fix, docs, style, refactor, test, chore, perf, ci, revert만 쓴다. Co-Authored-By 같은 트레일러는 넣지 않는다.
- **커밋 단위**: 예전 팀 이력처럼 논리 단위마다 작은 커밋으로 나눈다. 각 Task의 "커밋" 단계에 적힌 메시지 하나로 묶지 않는다.
  - 의존성·설정 변경(`chore:`), 함수나 모듈 하나(`feat:`), 버그 하나(`fix:`), 이동·이름 변경(`refactor:`), 문서(`docs:`)를 각각 따로 커밋한다.
  - 테스트는 그 테스트가 검증하는 코드와 같은 커밋에 넣는다.
  - 각 커밋 시점에 `npm test`(Task 1 이후)와 `npx tsc -b`가 통과해야 한다.
- **브랜치**: 최신 develop에서 `feat/renewal-foundation`을 만들어 작업한다. push와 PR 생성은 사용자 확인 후에 한다. 머지는 사용자가 한다.
- **API 호환**: BE 필드 이름은 바꾸거나 지우지 않는다. 추가만 한다. 새 필드는 품목 `price`, 피드 `packId`(선택), 팩 `createdAt`·`updatedAt`·`authorProfileImageUrl`(선택)이다.
- **화면 문구**: 보조 텍스트(경고, 안내 문구)는 두지 않는다. 데이터나 합의에 근거 없는 정보는 화면에 나오지 않게 한다.
- **포맷**: 레포의 `.prettierrc`(세미콜론, 작은따옴표, printWidth 100, trailingComma es5), 들여쓰기 2칸, LF를 따른다.
- **임시 fixture**: Task 5의 seed는 개발과 테스트용 임시 데이터다. 실제 상품 시드로 바꾸기 전에는 목 모드를 프로덕션에 배포하지 않는다.

## Review Focus

1. **품목 가격이 일부만 있는 팩**: 7개 중 5개만 가격이 있으면 합계를 품목 합으로 내면 안 된다. 팩 `price`로 대신한다. → Task 1 테스트 `getPackTotal`에 포함.
2. **시간대 없는 날짜 문자열**: BE `LocalDateTime`(`2025-11-30T23:30:00`)을 `new Date()`로 읽으면 UTC 환경에서 월이 바뀔 수 있다. 문자열에서 연·월을 직접 읽어야 한다. → Task 1 테스트 `formatPriceBasis`에 포함.
3. **단축·대문자·www 링크**: `naver.me`, `coupa.ng`, `link.coupang.com`, `WWW.COUPANG.COM`도 같은 구매처로 묶여야 한다. → Task 2 테스트 `getStoreName`에 포함.
4. **localStorage를 쓸 수 없는 브라우저**: 사파리 비공개 모드처럼 저장소 접근이 예외를 던져도 목 DB는 메모리로 동작해야 한다. → Task 5 테스트 `mockDb`에 포함.
5. **BE가 보낸 null 불리언**: `interactionStatusResponseDto`의 `isLiked`가 `null`이거나 키 자체가 없으면 `false`여야 한다. → Task 4 테스트 `toStarterPack`에 포함.

---

### Task 1: 가격 계산 함수 + Vitest 도입

**Files:**

- Modify: `package.json`(scripts `test`, `test:watch` 추가, devDependencies에 `vitest` 추가)
- Modify: `vite.config.ts`(`cert/` 파일이 없으면 https를 끄고, `test` 설정 추가)
- Modify: `src/types/StarterPack.ts`(Task 4 전에 필요한 최소 변경: `StarterPackItem.price?: number` 추가, `StarterPackItem.description`·`imageUrl`을 선택으로 변경(BE에서도 필수가 아님), `StarterPack.updatedAt?: string` 추가)
- Create: `src/utils/packPrice.ts`
- Test: `src/utils/packPrice.test.ts`

**Interfaces:**

- Produces:
  - `hasAllItemPrices(items: StarterPackItem[]): boolean`
  - `getPackTotal(pack: Pick<StarterPack, 'items' | 'price'>): number`
  - `getItemCount(pack: Pick<StarterPack, 'items'>): number`
  - `getMinTotal(packs: StarterPack[]): number | null`
  - `getNearestPacks(target: StarterPack, packs: StarterPack[]): { cheaper: StarterPack | null; pricier: StarterPack | null }`
  - `formatStartingPrice(amount: number): string`
  - `formatPriceBasis(pack: Pick<StarterPack, 'createdAt' | 'updatedAt'>): string | null`

- [ ] **Step 1: Vitest 설치와 설정**
  - `npm i -D vitest`를 실행하고, `package.json` scripts에 `"test": "vitest run"`, `"test:watch": "vitest"`를 넣는다.
  - `vite.config.ts`의 `server.https`는 `fs.existsSync('./cert/localhost-key.pem')`일 때만 켠다. 지금은 dev 서버와 Vitest 모두 인증서가 없으면 바로 죽는다.
  - 같은 파일에 `test: { environment: 'node', env: { VITE_API_URL: 'http://localhost' } }`를 넣는다. `/// <reference types="vitest/config" />`도 맨 위에 둔다.
  - 테스트 파일은 전역 대신 `import { test, expect } from 'vitest'`로 가져온다. `tsc -b`가 `src` 아래 테스트 파일까지 타입 검사하기 때문이다.

- [ ] **Step 2: 실패하는 테스트 작성** — `src/utils/packPrice.test.ts`

```ts
const item = (price?: number) => ({ name: 'x', linkUrl: 'https://www.coupang.com/a', price });

test('품목 가격이 모두 있으면 품목 합을 합계로 쓴다', () => {
  expect(getPackTotal({ price: 1, items: [item(189000), item(76000)] })).toBe(265000);
});
test('품목 가격이 하나라도 없으면 팩 price를 쓴다', () => {
  expect(getPackTotal({ price: 500000, items: [item(189000), item(undefined)] })).toBe(500000);
});
test('품목이 없으면 팩 price를 쓴다', () => {
  expect(getPackTotal({ price: 0, items: [] })).toBe(0);
});
test('최솟값: 팩이 없으면 null', () => {
  expect(getMinTotal([])).toBeNull();
});
test('가장 가까운 더 싼·비싼 팩, 같은 총액은 둘 다 아님', () => {
  // totals: target 501000, others 312000, 455000, 501000, 684000
  // expect cheaper.total === 455000, pricier.total === 684000
});
test('시작 가격 표기', () => {
  expect(formatStartingPrice(312000)).toBe('31만원부터');
  expect(formatStartingPrice(80000)).toBe('8만원부터');
  expect(formatStartingPrice(9500)).toBe('9,500원부터');
});
test('가격 기준: 수정일 우선, 시간대와 무관하게 문자열의 연월', () => {
  expect(
    formatPriceBasis({ createdAt: '2025-10-02T10:00:00', updatedAt: '2025-11-30T23:30:00' })
  ).toBe('2025년 11월 가격');
  expect(formatPriceBasis({ createdAt: '2025-01-31T23:59:59' })).toBe('2025년 1월 가격');
  expect(formatPriceBasis({})).toBeNull();
});
```

"가장 가까운 팩" 테스트는 주석에 적은 총액으로 팩 픽스처를 만들어 단언한다.

- [ ] **Step 3: 실패 확인**

  Run: `npx vitest run src/utils/packPrice.test.ts`
  Expected: FAIL (`getPackTotal` 등이 정의되지 않음)

- [ ] **Step 4: `src/utils/packPrice.ts` 구현**
  - `formatPriceBasis`는 `/^(\d{4})-(\d{2})/`로 연·월을 읽는다. `new Date()`를 쓰지 않는다.
  - `getNearestPacks`는 `target.id`를 빼고 `getPackTotal`로 비교한다.

- [ ] **Step 5: 통과 확인**

  Run: `npm test`
  Expected: PASS

- [ ] **Step 6: 커밋**

  `git commit -m "feat: 팩 합계·시작 가격·가격 기준 계산 함수 추가"`

---

### Task 2: 구매처 판별과 외부 링크 안전 처리

**Files:**

- Create: `src/constants/stores.ts`, `src/utils/store.ts`, `src/utils/externalLink.ts`
- Test: `src/utils/store.test.ts`, `src/utils/externalLink.test.ts`

**Interfaces:**

- Produces:
  - `STORE_DOMAINS: Record<string, string>` (도메인 → 구매처 이름)
  - `getStoreName(url: string): string | null` — 모르는 도메인이면 `www.`를 뗀 호스트, 잘못된 URL이면 `null`
  - `getStoreNames(items: Pick<StarterPackItem, 'linkUrl'>[]): string[]` — 중복 없이, 처음 나온 순서대로
  - `getStoreCount(pack: Pick<StarterPack, 'items'>): number`
  - `toSafeExternalUrl(raw: string): string | null` — http/https만 허용
  - `EXTERNAL_LINK_REL = 'noopener noreferrer nofollow'`

- [ ] **Step 1: `STORE_DOMAINS` 정의**

  호스트가 도메인과 같거나 `.도메인`으로 끝나면 그 구매처다.

  | 구매처   | 도메인                |
  | -------- | --------------------- |
  | 쿠팡     | coupang.com, coupa.ng |
  | 네이버   | naver.com, naver.me   |
  | G마켓    | gmarket.co.kr         |
  | 11번가   | 11st.co.kr            |
  | 옥션     | auction.co.kr         |
  | SSG      | ssg.com               |
  | 무신사   | musinsa.com           |
  | 29CM     | 29cm.co.kr            |
  | 오늘의집 | ohou.se               |
  | 컬리     | kurly.com             |

- [ ] **Step 2: 실패하는 테스트 작성**

```ts
test.each([
  ['https://www.coupang.com/vp/products/1', '쿠팡'],
  ['https://link.coupang.com/a/abc', '쿠팡'],
  ['https://coupa.ng/xyz', '쿠팡'],
  ['https://WWW.COUPANG.COM/vp/1', '쿠팡'],
  ['https://smartstore.naver.com/shop/products/1', '네이버'],
  ['https://naver.me/abc', '네이버'],
  ['https://www.example-shop.kr/item/1', 'example-shop.kr'],
  ['not a url', null],
])('getStoreName(%s) → %s', (url, name) => expect(getStoreName(url)).toBe(name));

test('구매처 수는 중복을 뺀다', () => {
  // 쿠팡 2개 + 네이버 1개 + 잘못된 URL 1개 → 2
});
test.each([
  ['javascript:alert(1)', null],
  ['ftp://a.com/x', null],
  ['coupang.com/x', null],
  ['  https://a.com/x  ', 'https://a.com/x'],
])('toSafeExternalUrl(%s) → %s', (raw, out) => expect(toSafeExternalUrl(raw)).toBe(out));
```

- [ ] **Step 3: 실패 확인**

  Run: `npx vitest run src/utils/store.test.ts src/utils/externalLink.test.ts`
  Expected: FAIL

- [ ] **Step 4: 구현**
  - `new URL()`로 파싱하고, 호스트는 소문자로 비교한다.
  - 잘못된 URL은 예외를 잡아 `null`로 돌려준다.

- [ ] **Step 5: 통과 확인**

  Run: `npm test`
  Expected: PASS

- [ ] **Step 6: 커밋**

  `git commit -m "feat: 링크 도메인으로 구매처 판별, 외부 링크 검증 추가"`

---

### Task 3: "조건으로 찾기" 필터

**Files:**

- Create: `src/constants/packConditions.ts`, `src/utils/packFilters.ts`
- Test: `src/utils/packFilters.test.ts`

**Interfaces:**

- Consumes: Task 1의 `getPackTotal`, `getItemCount`, Task 2의 `getStoreCount`
- Produces:
  - `type PackCondition = 'under100k' | 'under300k' | 'oneStore' | 'fewItems'`
  - `PACK_CONDITIONS: ReadonlyArray<{ key: PackCondition; label: string }>`
    - 라벨: `'10만원 이하'`, `'30만원 이하'`, `'한 곳에서 다 사기'`, `'구성품 5개 이하'`
  - `matchesCondition(pack: StarterPack, condition: PackCondition): boolean`
  - `filterPacks(packs: StarterPack[], conditions: PackCondition[]): StarterPack[]` — 조건은 AND로 묶는다. 빈 배열이면 그대로 돌려준다.
  - `sortByTotal(packs: StarterPack[], order: 'asc' | 'desc'): StarterPack[]` — 원본 배열은 바꾸지 않는다.

- [ ] **Step 1: 실패하는 테스트 작성**
  - 경계값을 확인한다. 합계 100000은 `under100k`에 들고, 100001은 안 든다. 300000도 같은 방식으로 확인한다.
  - `oneStore`: 구매처 1곳이면 true다. 0곳(링크가 전부 잘못됨)과 2곳은 false다.
  - `fewItems`: 품목 5개는 true, 6개는 false다.
  - `filterPacks`에 `['under300k', 'oneStore']`를 주면 두 조건을 모두 만족하는 팩만 남는다.
  - `sortByTotal`을 호출해도 입력 배열의 순서는 그대로다.

- [ ] **Step 2: 실패 확인**

  Run: `npx vitest run src/utils/packFilters.test.ts`
  Expected: FAIL

- [ ] **Step 3: 구현**

- [ ] **Step 4: 통과 확인**

  Run: `npm test`
  Expected: PASS

- [ ] **Step 5: 커밋**

  `git commit -m "feat: 조건으로 찾기 필터 함수 추가"`

---

### Task 4: 데이터 계약을 BE DTO에 맞추기

BE 기준(TEAM17_BE, 2026-11-27 확인):

- 팩 상세와 목록 항목은 `PackDetailResponseDto`다. 숫자 필드는 평평하게 오고, 좋아요·저장 상태는 `interactionStatusResponseDto: { isLiked, isBookmarked }`로 온다.
- 팩 목록 응답은 `{ packs: PackDetailResponseDto[] }`다.
- 팩 작성 요청은 `{ categoryId, name, price, mainImageUrl, description, items: { name, linkUrl, description, imageUrl }[], hashtagNames: string[] }`이다.
- 피드 작성 요청은 `{ description, imageUrl, categoryId, hashtagNames }`이다.

**Files:**

- Modify: `src/types/StarterPack.ts`
  - `StarterPack`에 `createdAt?`, `updatedAt?`, `authorProfileImageUrl?`를 추가하고 `isLiked`, `isBookmarked`는 필수로 바꾼다.
  - `StarterPackItem.price?`를 추가한다.
  - `StarterPackResponse`를 `{ packs: StarterPack[] }`로 바꾼다.
  - `StarterPackRequest.hashtags: number[]`를 `hashtagNames: string[]`로 바꾼다.
- Modify: `src/types/Feed.ts` — `CreatePostRequest`를 BE에 맞춘다(`productIds`, `feedType` 제거, `hashtagNames: string[]`, `packId?: number` 추가). `FeedPost.packId?: number`를 추가한다.
- Create: `src/adapters/starterPackAdapter.ts`
- Modify: `src/api/starterPackApi.ts` — 내부의 `normalizePack`, `normalizePackCollection`을 지우고 어댑터를 쓴다.
- Modify: 타입 변경으로 컴파일 오류가 나는 소비 코드(`tsc -b` 결과 기준. 예: `src/components/home/starterpreview/StarterPreview.tsx`, `src/pages/StarterListPage.tsx`)
- Test: `src/adapters/starterPackAdapter.test.ts`

**Interfaces:**

- Produces:
  - `type RawStarterPack`(BE DTO 모양. `interactionStatusResponseDto?: { isLiked: boolean | null; isBookmarked: boolean | null } | null`과 옛 응답의 `stats?`, `interactionStatus?`를 포함한다)
  - `toStarterPack(raw: RawStarterPack): StarterPack`
  - `toStarterPackList(raw: { packs?: RawStarterPack[] } | Record<string, RawStarterPack[]>): StarterPack[]`

- [ ] **Step 1: 실패하는 테스트 작성**
  - **BE 모양**: `interactionStatusResponseDto: { isLiked: true, isBookmarked: false }` → `isLiked === true`, `isBookmarked === false`.
  - **`null`과 누락**: `isLiked: null`이거나 `interactionStatusResponseDto`가 없으면 `false`.
  - **옛 모양 호환**: `stats.likeCount: 3`, `interactionStatus.isLiked: true` → `likeCount === 3`, `isLiked === true`.
  - **목록**: `{ packs: [a, b] }`와 `{ 캠핑: [a], 러닝: [b] }` 모두 길이 2.

- [ ] **Step 2: 실패 확인**

  Run: `npx vitest run src/adapters/starterPackAdapter.test.ts`
  Expected: FAIL

- [ ] **Step 3: 타입과 어댑터 구현, `starterPackApi.ts` 교체**
  - 목록 함수(`fetchStarterPack`, `fetchStarterPackByCategory`)는 `StarterPack[]`을 돌려준다.
  - 이 함수를 쓰는 훅(`useStarterPack` 등)의 반환 타입도 그에 맞춘다.

- [ ] **Step 4: 통과와 컴파일 확인**

  Run: `npm test && npx tsc -b`
  Expected: 테스트 PASS, 타입 오류 0

- [ ] **Step 5: 커밋**

  `git commit -m "refactor: 팩·피드 타입과 응답 변환을 BE DTO에 맞춤"`

---

### Task 5: MSW 목 레이어와 임시 fixture

**Files:**

- Modify: `package.json`(devDependencies `msw`, `"msw": { "workerDirectory": ["public"] }`)
- Create: `public/mockServiceWorker.js`(`npx msw init public --save`로 생성)
- Create: `src/mocks/fixtures/seed.json` — 임시 fixture
  - 카테고리 6개(id 1~6: 베이킹·캠핑·러닝·독서·헬스·요리, 기존 `constants/categories.ts`와 같은 순서)
  - 데모 회원 1명
  - 팩: 캠핑 4, 러닝 2, 헬스 1, 나머지 0. 콘텐츠가 적은 취미를 확인하기 위해서다.
  - 팩 이름은 `[임시] ...`로 시작한다. 링크는 실제 쇼핑몰 도메인 형식, 품목 일부는 `price`를 뺀다.
  - 피드 3개 중 2개에 `packId`가 있다.
- Create: `src/mocks/db.ts`, `src/mocks/handlers/packHandlers.ts`, `src/mocks/handlers/feedHandlers.ts`, `src/mocks/handlers/index.ts`, `src/mocks/browser.ts`, `src/mocks/server.ts`(테스트용 `msw/node`)
- Delete: `src/mocks/mock.ts`, `src/mocks/feedData.ts`. 참조가 남아 있으면 지운다(`grep -rn "mocks/mock\|mocks/feedData" src`).
- Modify: `src/main.tsx` — `VITE_USE_MOCK === 'true'`면 렌더 전에 `worker.start({ onUnhandledRequest: 'bypass' })`
- Create: `.env.example`(`VITE_USE_MOCK=true`, `VITE_API_URL=`), `.gitignore`에 `!.env.example`을 추가한다(지금은 `.env.*`가 이 파일까지 무시한다).
- Test: `src/mocks/db.test.ts`, `src/mocks/handlers/packHandlers.test.ts`

**Interfaces:**

- Produces:
  - `type MockDb = { categories; members; packs: RawStarterPack[]; feeds; session: { memberId: number } | null; likes: { packIds: number[]; feedIds: number[] }; bookmarks: { packIds: number[]; feedIds: number[] } }`
  - `getDb(): MockDb`, `saveDb(): void`, `resetDb(): void`
    - localStorage 키는 `'jangbibbal-mock-db-v1'`이다. 읽기와 쓰기는 `try/catch`로 감싸고, 실패하면 메모리만 쓴다.
  - `handlers: RequestHandler[]` — 모든 경로는 `*/api/...` 형태라서 어느 origin이든 가로챈다.
  - 이번 Task의 엔드포인트:
    - `GET /api/starterPack/packs`, `GET /api/starterPack/categories/:id/packs`, `GET /api/starterPack/packs/:id`
    - `POST /api/starterPack/packs/:id/like`, `POST /api/starterPack/packs/:id/bookmark`
    - `GET /api/starterPack/:packId/comments`, `POST /api/starterPack/:packId/comments`
    - `GET /api/feeds`, `GET /api/feeds/:id`, `POST /api/feeds/:id/like`
    - 응답 모양은 Task 4의 BE 기준과 같다. 팩은 `interactionStatusResponseDto`를 붙여서 준다.
    - 로그인이 필요한 요청을 세션 없이 보내면 401이다. 인증 핸들러는 Task 7에서 만든다.

- [ ] **Step 1: 실패하는 테스트 작성**
  - `db.test.ts`: `localStorage.getItem`과 `setItem`이 예외를 던지게 바꿔도, `getDb().packs.length`가 seed와 같고 `saveDb()`가 예외 없이 끝난다.
  - `packHandlers.test.ts`(`server.listen()` 후 `fetchStarterPack()` 호출): 팩 7개가 오고 `isLiked`가 boolean이다. `fetchStarterPackByCategory(2)`는 캠핑 4개다. 없는 id로 상세를 부르면 404다.

- [ ] **Step 2: 실패 확인**

  Run: `npx vitest run src/mocks`
  Expected: FAIL

- [ ] **Step 3: 구현**
  - `npm i -D msw`, `npx msw init public --save`를 실행한다.
  - fixture, db, 핸들러, `browser.ts`, `server.ts`, `main.tsx` 분기를 만든다.

- [ ] **Step 4: 통과 확인**

  Run: `npm test`
  Expected: PASS

- [ ] **Step 5: 브라우저에서 확인**
  - `.env.local`에 `VITE_USE_MOCK=true`를 넣고 `npm run dev`를 실행한다.
  - 홈의 BEST 스타터팩과 `/starterpack/:id`가 임시 fixture로 뜨는지 본다.
  - 콘솔에 `[MSW] Mocking enabled.`가 보이고, 네트워크 오류가 없어야 한다.

- [ ] **Step 6: 커밋**

  `git commit -m "feat: MSW 목 레이어와 임시 fixture 추가"`

---

### Task 6: CSRF 처리를 요청 인터셉터 한 곳으로

**Files:**

- Modify: `src/api/axiosInstance.ts`
  - `ensureCsrfToken`을 이 파일로 옮겨 export한다.
  - 요청 인터셉터는 메서드가 `post`, `put`, `patch`, `delete`이고 URL이 `/api/auth/csrf-token`이 아니면 `await ensureCsrfToken()`을 한 뒤 헤더를 붙인다.
  - 쓰이지 않는 `document.cookie` 읽기(`getCookieValue`)는 지운다. 교차 사이트에서는 읽히지 않는다.
- Delete: `src/utils/csrf.ts`
- Modify: `src/api/{auth,feedApi,feedUploadApi,packUploadApi,s3Api,starterPackApi,userApi}.ts` — `await ensureCsrfToken()` 호출 19곳을 지운다.
- Modify: `src/mocks/handlers/packHandlers.ts`, `feedHandlers.ts` — 쓰기 요청에 `X-XSRF-TOKEN`이 `'mock-csrf-token'`이 아니면 403을 준다.
- Create: `src/mocks/handlers/authHandlers.ts`의 `GET /api/auth/csrf-token` — 응답 헤더 `X-XSRF-TOKEN: mock-csrf-token`(나머지 인증 핸들러는 Task 7)
- Test: `src/api/axiosInstance.test.ts`

**Interfaces:**

- Produces: `ensureCsrfToken(): Promise<void>` (`@/api/axiosInstance`에서 export)

- [ ] **Step 1: 실패하는 테스트 작성** (`server`와 요청 카운터를 쓴다)
  - 토큰이 없을 때 `toggleStarterPackLike(1)`을 부르면 csrf-token 요청이 먼저 1번 가고, like 요청에 헤더가 붙는다.
  - PATCH(`updateStarterPack`)에도 헤더가 붙는다.
  - 새로 로드한 상태에서 쓰기 요청 3개를 `Promise.all`로 동시에 보내도 csrf-token 요청은 1번뿐이다.
  - GET 요청은 csrf-token 요청을 부르지 않는다.

- [ ] **Step 2: 실패 확인**

  Run: `npx vitest run src/api/axiosInstance.test.ts`
  Expected: FAIL (PATCH 헤더 누락, 동시 요청 시 중복 호출)

- [ ] **Step 3: 구현**

- [ ] **Step 4: 통과와 잔여 호출 확인**

  Run: `npm test && grep -rn "ensureCsrfToken()" src/api --include=*.ts | grep -v axiosInstance`
  Expected: 테스트 PASS, grep 결과 없음

- [ ] **Step 5: 커밋**

  `git commit -m "refactor: CSRF 토큰 보장을 요청 인터셉터로 일원화하고 PATCH 포함"`

---

### Task 7: 데모 인증과 세션 확인 중 스켈레톤

**Files:**

- Modify: `src/mocks/handlers/authHandlers.ts`
  - `POST /api/auth/login`: 데모 회원으로 세션을 저장한다. 요청 본문은 보지 않는다.
  - `GET /api/auth/me`: 세션이 없으면 401이다.
  - `POST /api/auth/logout`: 세션을 지운다.
  - `POST /api/auth/refresh`: 200을 준다.
- Modify: `src/pages/Login.tsx`
  - 목 모드면 `'데모 계정으로 시작'` 버튼을 보여 준다. 누르면 `useLogin`으로 로그인하고 이전 경로(없으면 `/`)로 이동한다.
  - 목 모드면 카카오·구글·네이버 버튼 영역을 렌더하지 않는다.
- Create: `src/constants/env.ts` — `export const IS_MOCK = import.meta.env.VITE_USE_MOCK === 'true';`
- Modify: `src/components/common/ProtectedRoute.tsx` — `loading`일 때 `null` 대신 `<SessionSkeleton />`을 보여 준다.
- Create: `src/components/common/SessionSkeleton.tsx`, `SessionSkeleton.styles.ts` — 기존 `Skeleton`을 재사용하고, 텍스트 없이 `aria-busy="true"`를 단다.
- Modify: `package.json` — devDependencies `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`
- Test: `src/components/common/ProtectedRoute.test.tsx`(`// @vitest-environment jsdom`), `src/mocks/handlers/authHandlers.test.ts`

**Interfaces:**

- Consumes: Task 6의 `ensureCsrfToken`, Task 5의 `getDb`
- Produces: `IS_MOCK: boolean`

- [ ] **Step 1: 실패하는 테스트 작성**
  - **ProtectedRoute**(AuthContext를 직접 감싼다):
    - `loading: true`면 `[aria-busy="true"]`가 있고 `/login`으로 이동하지 않는다.
    - `loading: false, isLogin: false`면 `/login`으로 이동한다.
    - `isLogin: true`면 children을 렌더한다.
  - **authHandlers**: login 전에는 `getUser()`가 401로 실패하고, `login({...})` 뒤에는 데모 회원을 돌려준다. `logout()` 뒤에는 다시 401이다.

- [ ] **Step 2: 실패 확인**

  Run: `npx vitest run src/components/common src/mocks/handlers/authHandlers.test.ts`
  Expected: FAIL

- [ ] **Step 3: 구현**

- [ ] **Step 4: 통과 확인**

  Run: `npm test`
  Expected: PASS

- [ ] **Step 5: 브라우저에서 확인** (목 모드)
  - `/mypage`에 들어가면 `/login`으로 간다. 소셜 버튼은 없다.
  - "데모 계정으로 시작"을 누르면 `/mypage`로 돌아온다.
  - 새로고침하면 스켈레톤이 보인 뒤 마이페이지가 뜬다.
  - 팩 좋아요를 누르면 403 없이 반영된다.

- [ ] **Step 6: 커밋**

  `git commit -m "feat: 목 모드 데모 계정 로그인과 세션 확인 스켈레톤 추가"`

---

### Task 8: 컨벤션에 맞춘 정리

**Files:**

- Move: `src/utils/queryKeys.ts` → `src/constants/queryKeys.ts`(import 경로를 모두 바꾼다)
- Create: `src/constants/routePaths.ts` — `ROUTE_PATHS`
  - 값: `home: '/'`, `login: '/login'`, `signupProfile: '/signup/profile'`, `signupAccount: '/signup/account'`, `starterPacks: '/starterpack'`, `starterPackDetail: (id: number) => \`/starterpack/${id}\``, `feeds: '/feed'`, `feedDetail: (id: number) => \`/feed/${id}\``, `myPage: '/mypage'`, `userPage: (userId: number) => \`/mypage/${userId}\``, `packWriting: '/pack-writing'`, `feedWriting: '/feed-writing'`
- Move: `src/router/Router.tsx` → `src/router/AppRouter.tsx`(export 이름 `AppRouter`). 라우트 경로는 `ROUTE_PATHS`를 쓴다.
- Modify: `src/App.tsx`
- Modify: `src/vite-env.d.ts`, `src/pages/FeedPage.tsx` 등 — 현재 lint 오류 2건을 고친다(`npm run lint`로 확인).
- Modify: `README.md` — FSD 설명을 노션 코딩 컨벤션의 레이어형 구조로 바꾼다. 브랜치 전략은 노션 FE Git 협업 가이드와 맞춘다. 목 모드 실행법(`.env.example`)을 추가한다.

- [ ] **Step 1: 이동과 이름 변경**

- [ ] **Step 2: 전체 확인**

  Run: `npm run lint && npx tsc -b && npm test && npm run build`
  Expected: lint 오류 0, 타입 오류 0, 테스트 PASS, 빌드 성공

- [ ] **Step 3: 커밋**

  `git commit -m "refactor: 쿼리 키·경로 상수·라우터를 코딩 컨벤션 위치로 정리"`
  `git commit -m "docs: README 구조·브랜치·목 모드 설명을 팀 컨벤션에 맞춤"`

---

### Task 9: 디자인 토큰, 글꼴, 문서 메타

**Files:**

- Modify: `src/styles/tokens.ts`
  - `palette`를 추가한다: `orange '#FF6400'`, `tangerine '#FF8F45'`, `apricot '#FFB27A'`, `peach '#FFD2B3'`, `board '#FCE9DA'`, `cobalt '#2F5BFF'`, `ink '#1C1C1C'`, `brown '#8A4A1C'`
  - `fonts`를 추가한다: `display: "'NanumSquareNeo', 'Pretendard', sans-serif"`, `body: "'Pretendard', sans-serif"`
  - 기존 `colors` 키는 유지한다. 기존 화면이 쓰고 있다. 2단계에서 화면을 바꾸면서 정리한다.
- Create: `src/assets/fonts/NanumSquareNeo-ExtraBold.woff2`, `src/assets/fonts/OFL.txt`
  - npm 패키지 `nanumsquareneo@0.0.5`의 `woff2/NanumSquareNeoTTF-dEb.woff2`를 복사한다. 패키지는 설치하지 않는다.
  - 라이선스 파일도 함께 둔다.
- Modify: `src/styles/GlobalStyle.ts` — `@font-face { font-family: 'NanumSquareNeo'; font-weight: 800; font-display: swap; src: url(woff2) }`
- Modify: `index.html` — `lang="ko"`, `<title>장비빨</title>`, `<meta name="description" content="취미를 시작할 때 필요한 장비 조합을 보여 주는 곳">`

- [ ] **Step 1: 구현**

- [ ] **Step 2: 확인**

  Run: `npm run build`
  Expected: 빌드 성공, `dist/assets/`에 woff2가 들어 있다.

  브라우저 확인: 개발자 도구 콘솔에서 `document.fonts.check("800 20px NanumSquareNeo")`를 실행하면 `true`가 나온다. 탭 제목은 "장비빨"이다.

- [ ] **Step 3: 커밋**

  `git commit -m "style: 리뉴얼 팔레트·글꼴 토큰 추가, 문서 제목과 설명 수정"`

---

## 마무리 (사용자 확인 후)

1. `git push -u origin feat/renewal-foundation`
2. develop으로 PR을 연다. 본문에는 바뀐 점, 테스트 결과, 목 모드 실행법, "임시 fixture라 프로덕션 배포 전 시드 교체 필요"를 적는다.
3. 머지는 사용자가 한다.
