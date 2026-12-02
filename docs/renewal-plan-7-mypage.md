# 마이페이지 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 로그인한 회원이 저장한 팩, 내가 올린 팩, 내가 쓴 후기를 `/mypage` 한 화면에서 보고, 저장한 팩에서 바로 그 팩의 후기 입력칸으로 간다.

**Architecture:** 새 요청 없이 이미 받는 팩 목록(`useStarterPack`)을 작성자·저장 여부로 거르고, 후기는 `useReviews`에 `memberId` 거르기를 더해 받는다. "후기 남기기"는 이동 상태 `{ writeReview: true }`로 팩 상세를 열고, 후기 섹션이 그 표시를 한 번 읽어 새 후기 입력칸을 연다. 예전 마이페이지 코드와 API는 지운다.

**Tech Stack:** React 19, TypeScript 5.8, React Router 6, TanStack Query 5, styled-components 6, MSW 2, Vitest + Testing Library.

**Spec:** `docs/renewal-design-7-mypage.md`

## Global Constraints

- 브랜치 `feat/mypage`(develop에서). 커밋은 `타입: 한국어 설명`, 꼬리말(Co-Authored-By 등) 없음.
- 화면 문구는 설계 2장 그대로: "저장한 팩 N", "내가 올린 팩 N", "내가 쓴 후기 N", "후기 남기기", "아직 저장한 팩이 없어요"/"팩 둘러보기", "아직 올린 팩이 없어요"/"팩 올리기", "아직 쓴 후기가 없어요"/"저장한 팩 보기". 다른 문구를 지어내지 않는다.
- 색·글자 크기·둥글기는 `src/styles/system.ts`의 토큰만 쓴다. 새 스타일 파일은 `system.test.ts`의 `PAGES`에 넣는다.
- 사진·글자·버튼 크기는 시안 `.superpowers/brainstorm/1840-1796193768/content/mypage-v1.html`에서 가져온다(프로필 사진 72/56px, 닉네임 26/21px, "후기 남기기" 높이 40/36px, 빈 화면 버튼 `outline`). 시안은 커밋하지 않는다.
- 각 작업 끝에 `npx tsc -b`, `npm run lint`, `npx vitest run`이 통과한다.

## Review Focus

1. 로그아웃 상태에서 받아 둔 팩 목록으로 로그인 직후 "아직 저장한 팩이 없어요"가 잠깐 보이는 것 → 작업 2가 목록을 버린다.
2. 로그아웃 상태로 `{ writeReview: true }`를 들고 팩 상세에 오는 것 → 입력칸을 열지 않고, 로그인으로 보내지도 않는다(작업 3 테스트).
3. 새로 고침이나 뒤로·앞으로 가기로 입력칸이 다시 열리는 것 → 표시는 읽자마자 지운다(작업 3 테스트).
4. 주소의 `?tab=` 값이 모르는 값이거나 비어 있는 것 → 저장한 팩(작업 4 테스트).
5. 지운 팩에 쓴 후기 → 내가 쓴 후기에 남고 "삭제된 팩이에요"(작업 4 테스트).

---

### Task 1: 후기를 쓴 회원으로 거르기

**Files:**

- Modify: `src/api/feedApi.ts`(`fetchFeeds`의 `options`)
- Modify: `src/hooks/useReviews.ts`(`ReviewFilter`)
- Modify: `src/constants/queryKeys.ts`(`feeds.reviews`의 filter 타입)
- Modify: `src/mocks/handlers/feedHandlers.ts`(`listFeeds`)
- Test: `src/mocks/handlers/feedHandlers.test.ts`

**Interfaces:**

- Produces: `ReviewFilter = { packId?: number; categoryId?: number; memberId?: number; size: number }`. `useReviews({ memberId, size })`가 그 회원의 후기만 최신순으로 준다. `fetchFeeds(page, size, { packId?, categoryId?, memberId? })`는 `memberId`를 쿼리로 보낸다.

- [ ] **1단계: 실패하는 테스트**

`feedHandlers.test.ts`에 추가. `db.feeds`에 회원 1의 후기 2개(`createdAt` 다르게)와 회원 2의 후기 1개를 넣고(`db.members`에 회원 2도 넣는다):

```ts
test('memberId로 그 회원의 후기만 최신순으로 준다', async () => {
  const { data } = await axiosInstance.get('/api/feeds', { params: { memberId: 1, size: 100 } });
  expect(data.content.map((p: FeedPost) => p.author.userId)).toEqual([1, 1]);
  expect(data.content.map((p: FeedPost) => p.feedId)).toEqual([
    /* 늦게 쓴 것, 먼저 쓴 것 */
  ]);
});
```

- [ ] **2단계:** `npx vitest run src/mocks/handlers/feedHandlers.test.ts` → 새 테스트 FAIL(회원 2의 후기도 나온다).
- [ ] **3단계:** `listFeeds`에 `memberId` 쿼리 거르기(`post.author.userId === Number(memberId)`), `fetchFeeds`·`ReviewFilter`·`queryKeys`에 `memberId` 추가, `useReviews`가 `memberId`를 넘긴다.
- [ ] **4단계:** 같은 명령 → PASS. 전체 `npx vitest run` 통과.
- [ ] **5단계: 커밋** `feat: 후기를 쓴 회원으로 거르기`

### Task 2: 로그인·로그아웃하면 팩·후기 목록을 다시 받기

**Files:**

- Modify: `src/contexts/Authprovider.tsx`
- Test: `src/contexts/Authprovider.test.tsx`(새 파일)

**Interfaces:**

- Produces: `login()`과 `logout()`이 끝나면 `QUERY_KEYS.starterPacks.all`, `QUERY_KEYS.feeds.all` 아래 쿼리가 초기 상태로 돌아가고(받아 둔 값 없음), 화면에 붙은 쿼리는 다시 받는다(`queryClient.resetQueries`).

- [ ] **1단계: 실패하는 테스트**

`setupMockServer()`를 쓰고, `QueryClient`를 직접 만들어 `QueryClientProvider` + `MemoryRouter` 안에 `AuthProvider`와, `useAuth()`의 `login`·`logout`을 부르는 버튼 두 개를 그린다. 그리기 전에 `queryClient.setQueryData(QUERY_KEYS.starterPacks.list, [])`와 `queryClient.setQueryData(QUERY_KEYS.feeds.reviews({ size: 3 }), { content: [] })`로 받아 둔 값을 넣는다.

```ts
test('로그인하면 받아 둔 팩·후기 목록을 버린다', async () => {
  // 로그인 버튼(login(DEMO_AUTH.user)) 누른 뒤
  await waitFor(() =>
    expect(queryClient.getQueryData(QUERY_KEYS.starterPacks.list)).toBeUndefined()
  );
  expect(queryClient.getQueryData(QUERY_KEYS.feeds.reviews({ size: 3 }))).toBeUndefined();
});
test('로그아웃해도 받아 둔 팩·후기 목록을 버린다', async () => {
  /* 같은 확인 */
});
```

- [ ] **2단계:** `npx vitest run src/contexts/Authprovider.test.tsx` → FAIL(값이 남아 있다).
- [ ] **3단계:** `AuthProvider`에서 `useQueryClient()`로 두 범위를 `resetQueries` 하는 함수를 만들어 `handleLogin`의 끝과 `handleLogout`의 `finally`에서 부른다. 첫 세션 확인(`checkSession`)에서는 부르지 않는다.
- [ ] **4단계:** 같은 명령 → PASS. 전체 통과.
- [ ] **5단계: 커밋** `fix: 로그인·로그아웃하면 받아 둔 팩과 후기 목록을 다시 받음`

### Task 3: 팩 상세가 "후기 입력칸 열기" 표시를 받기

**Files:**

- Modify: `src/constants/routePaths.ts`(상태 타입)
- Modify: `src/components/packdetail/PackReviews.tsx`
- Modify: `src/components/packdetail/ReviewForm.tsx`(`autoFocus`)
- Modify: `src/test/renderWithProviders.tsx`(`route`가 이동 상태도 받게)
- Test: `src/components/packdetail/PackReviews.test.tsx`

**Interfaces:**

- Produces: `export type PackDetailState = { writeReview?: boolean }`(`routePaths.ts`). 팩 상세로 `state: { writeReview: true } satisfies PackDetailState`를 들고 오면, 로그인 상태일 때 새 후기 입력칸이 열린 채 시작하고 글 칸(`textbox` "후기")에 초점이 있다.
- Produces: `ReviewForm`의 새 prop `autoFocus?: boolean`(글 칸에 넘긴다). 초점이 가면 브라우저가 그 자리로 스크롤한다.
- Produces: `renderWithProviders`의 `route?: string | { pathname: string; search?: string; state?: unknown }`.

- [ ] **1단계: 실패하는 테스트** (`PackReviews.test.tsx`)

이동 상태를 보이는 작은 확인용 컴포넌트를 테스트 파일 안에 둔다: `function StateProbe() { return <output data-testid="state">{JSON.stringify(useLocation().state)}</output>; }`. 렌더는 `<><PackReviews pack={pack} /><StateProbe /></>`.

```ts
test('writeReview 표시를 들고 오면 새 후기 입력칸이 열려 있고 글 칸에 초점이 있으며, 표시는 바로 지워진다', async () => {
  // route: { pathname: '/starterpack/1', state: { writeReview: true } }, auth: DEMO_AUTH
  const box = await screen.findByRole('textbox', { name: '후기' });
  expect(document.activeElement).toBe(box);
  await waitFor(() => expect(screen.getByTestId('state').textContent).toBe('null'));
});
test('로그아웃 상태면 표시가 있어도 입력칸을 열지 않는다', async () => {
  // 같은 route, auth 없음
  await screen.findByRole('heading', { name: /^후기/ }); // 섹션이 그려진 뒤
  expect(screen.queryByRole('textbox', { name: '후기' })).toBeNull();
});
```

- [ ] **2단계:** `npx vitest run src/components/packdetail/PackReviews.test.tsx` → 두 새 테스트 중 첫 번째 FAIL.
- [ ] **3단계:** `PackReviews`의 `open` 첫 값을 `location.state?.writeReview && user ? { kind: 'new' } : null`로, 표시가 있으면 마운트 때 같은 주소로 `navigate({ pathname, search, hash }, { replace: true, state: null })`. 새 후기 `ReviewForm`에 `autoFocus={처음 표시로 열렸는지}`를 넘긴다(직접 "후기 남기기"를 눌러 열 때는 지금처럼). `renderWithProviders`의 `route` 타입을 넓힌다.
- [ ] **4단계:** 같은 명령 → PASS. 전체 통과.
- [ ] **5단계: 커밋** `feat: 팩 상세가 후기 입력칸을 연 채로 열릴 수 있게 함`

### Task 4: 새 마이페이지 화면과 주소

**Files:**

- Rewrite: `src/pages/MyPage.tsx`(예전 내용을 통째로 바꾼다)
- Create: `src/pages/MyPage.styles.ts`
- Create: `src/pages/MyPage.test.tsx`
- Modify: `src/router/AppRouter.tsx`, `src/router/AppRouter.test.tsx`
- Modify: `src/styles/system.test.ts`(`PAGES`에 `'MyPage.styles.ts'`)

**Interfaces:**

- Consumes: 작업 1 `useReviews({ memberId, size: 100 })`, 작업 3 `PackDetailState`, `useStarterPack()`의 `{ starterPack, loaded, error, refresh }`, `useAuth().user`(`ProtectedRoute` 안이라 있다), `PackCard`, `PackGrid`(`@/components/pack/PackCard.styles`), `ReviewCard`·`Cards`(`@/components/review/...`), `TogglePill`, `EmptyState`, `Button`·`ButtonLink`, `ErrorUI`, `Skeleton`, `defaultProfile`.
- Produces: 주소 `/mypage`(로그인 필요), `?tab=saved|mine|reviews`.

화면 결정(설계 6장):

- `type MyTab = 'saved' | 'mine' | 'reviews'`. `?tab=`이 셋 중 하나가 아니면 `'saved'`. 탭을 누르면 `setSearchParams({ tab }, { replace: true })`.
- 저장한 팩 = `packs.filter((p) => p.isBookmarked)`(목록 순서). 내가 올린 팩 = `packs.filter((p) => p.memberId === user.userId)`를 `id` 큰 순. 후기의 팩은 `packs.find((p) => p.id === review.packId)`, 후기 카드는 `hobbyTag`.
- 탭 알약은 `role="group" aria-label="마이페이지 목록"` 안의 `TogglePill`. 수는 그 탭의 데이터를 받은 뒤에만 붙인다(`저장한 팩 2`), 받기 전에는 이름만.
- "후기 남기기"는 `ButtonLink variant="outline"`, `to={ROUTE_PATHS.starterPackDetail(id)}`, `state={{ writeReview: true }}`, 폭을 꽉 채운다.
- 빈 화면: "팩 둘러보기" → `ROUTE_PATHS.home`, "팩 올리기" → `ROUTE_PATHS.packNew`, "저장한 팩 보기"는 버튼으로 `tab=saved`로 바꾼다.
- 받는 동안 `Skeleton`, 받아 둔 것 없이 실패하면 `ErrorUI type="unknown"` + 다시 시도(`HobbyPackListPage`와 같다). 후기 탭은 후기 쪽 `loaded`·`error`·`refresh`로 같게.
- 제목 `h1`은 닉네임, `<title>마이페이지 | 장비빨</title>`. 사진은 `user.profileImageUrl || defaultProfile`, `alt=""`.
- 휴대폰(`media.mobile`)에서 알약 줄은 줄바꿈 없이 옆으로 밀린다(`overflow-x: auto`).
- 주소: `/mypage`를 `LegacyPageContainer` 밖, `Layout` 아래로 옮기고 `ProtectedRoute`로 감싼다. `/mypage/:userId`와 `/mypage/*` 줄은 지운다.

- [ ] **1단계: 실패하는 테스트** (`MyPage.test.tsx`, `setupMockServer()`, `signInMock()`, `auth: DEMO_AUTH`)

후기를 넣는 도우미: `const addFeed = (feedId: number, memberId: number, packId: number, description: string, createdAt: string) => getDb().feeds.push({ feedId, memberId, packId, description, createdAt, feedType: 'REVIEW', likeCount: 0, commentCount: 0, bookmarkCount: 0, imageUrl: '', categoryId: 1, hashtags: [] })`.

```ts
test('처음 열면 저장한 팩 탭이고, 저장한 팩만 카드와 "후기 남기기"로 보인다', async () => {
  getDb().bookmarks.packIds = [1, 5];
  // route '/mypage'
  expect(await screen.findByRole('button', { name: '저장한 팩 2' })).toHaveAttribute(
    'aria-pressed',
    'true'
  );
  expect(screen.getByText('솔로 캠핑 최소 구성')).toBeInTheDocument();
  expect(screen.getByText('러닝 기본 최소 구성')).toBeInTheDocument();
  expect(screen.queryByText('2인 오토캠핑 가성비 구성')).toBeNull();
  expect(
    screen.getAllByRole('link', { name: '후기 남기기' }).map((a) => a.getAttribute('href'))
  ).toEqual(['/starterpack/1', '/starterpack/5']);
});
test('프로필은 닉네임 제목과 사진', async () => {
  expect(await screen.findByRole('heading', { level: 1, name: '데모 계정' })).toBeInTheDocument();
});
test('?tab=mine이면 내가 올린 팩만 새로 올린 것부터', async () => {
  getDb().packs.find((p) => p.id === 2)!.memberId = 2;
  // route '/mypage?tab=mine'
  expect(await screen.findByRole('button', { name: '내가 올린 팩 16' })).toHaveAttribute(
    'aria-pressed',
    'true'
  );
  expect(screen.queryByText('2인 오토캠핑 가성비 구성')).toBeNull();
  const hrefs = screen.getAllByRole('link').map((a) => a.getAttribute('href'));
  expect(hrefs.filter((h) => h?.startsWith('/starterpack/'))[0]).toBe('/starterpack/17');
  expect(screen.queryAllByRole('link', { name: '후기 남기기' })).toHaveLength(0);
});
test('모르는 tab 값이면 저장한 팩', async () => {
  /* '/mypage?tab=zzz' → '저장한 팩 0' pressed */
});
test('탭을 누르면 주소의 tab이 바뀐다', async () => {
  /* 같은 route 안 SearchProbe로 '?tab=reviews' 확인 */
});
test('내가 쓴 후기만 최신순으로, 지운 팩의 후기는 "삭제된 팩이에요"', async () => {
  getDb().members.push({ ...getDb().members[0], userId: 2, nickname: '다른 회원' });
  addFeed(1, 1, 1, '첫 후기', '2026-11-01T00:00:00');
  addFeed(2, 1, 3, '지운 팩 후기', '2026-11-02T00:00:00');
  addFeed(3, 2, 1, '남의 후기', '2026-11-03T00:00:00');
  getDb().packs.find((p) => p.id === 3)!.deleted = true;
  // route '/mypage?tab=reviews'
  expect(await screen.findByRole('button', { name: '내가 쓴 후기 2' })).toHaveAttribute(
    'aria-pressed',
    'true'
  );
  expect(screen.queryByText('남의 후기')).toBeNull();
  expect(screen.getByText('삭제된 팩이에요')).toBeInTheDocument();
});
test('빈 화면 3개와 버튼 행선지', async () => {
  // bookmarks 없음 → '아직 저장한 팩이 없어요', link '팩 둘러보기' href '/'
  // 모든 팩 memberId 2 → tab=mine '아직 올린 팩이 없어요', link '팩 올리기' href '/starterpack/new'
  // 후기 없음 → tab=reviews '아직 쓴 후기가 없어요', button '저장한 팩 보기' 누르면 '저장한 팩 0' pressed
});
test('"후기 남기기"를 누르면 팩 상세에서 새 후기 입력칸이 열려 있다', async () => {
  // <Routes>에 '/mypage' → <MyPage />, '/starterpack/:id' → <PackDetailPage /> 둘 다 그린다
  getDb().bookmarks.packIds = [1];
  fireEvent.click(await screen.findByRole('link', { name: '후기 남기기' }));
  expect(await screen.findByRole('textbox', { name: '후기' })).toHaveFocus();
});
```

`AppRouter.test.tsx`에 추가: `/mypage/3`은 404 화면(`404 Error!!!`)이다.

- [ ] **2단계:** `npx vitest run src/pages/MyPage.test.tsx src/router/AppRouter.test.tsx` → FAIL.
- [ ] **3단계:** 위 화면 결정대로 `MyPage.tsx`, `MyPage.styles.ts`를 쓰고 `AppRouter.tsx`를 고친다. `system.test.ts`의 `PAGES`에 `'MyPage.styles.ts'`를 넣는다.
- [ ] **4단계:** 같은 명령 → PASS. 전체 통과.
- [ ] **5단계: 브라우저 확인.** 개발 서버(`jangbibbal-dev`)에서 데모 계정으로 시작 → 팩 두 개 저장 → 머리글 마이페이지 → 세 탭, 빈 화면, "후기 남기기" → 상세 입력칸. 1100px과 375px에서 가로 스크롤 없음(알약 줄만 밀림).
- [ ] **6단계: 커밋** `feat: 마이페이지를 저장한 팩·내가 올린 팩·내가 쓴 후기로 새로 만듦`

### Task 5: 예전 마이페이지 코드 지우기

**Files:**

- Delete: `src/components/mypage/`(전부), `src/contexts/MyPageContext.tsx`, `src/hooks/useMyPageContext.ts`, `src/constants/myPageTabs.ts`, `src/constants/myPage.ts`, `src/api/userApi.ts`, `src/hooks/useUser.ts`
- Modify: `src/types/User.ts`(`SessionUser`만 남긴다), `src/constants/routePaths.ts`(`userPage` 삭제)
- Delete: `src/assets/`의 `icon-grid.svg`, `icon-smile.svg`, `shuttle.png`, `camera.png` — 지우기 전에 `grep -rn "<파일 이름>" src`로 남은 사용처가 없는지 본다. 있으면 그 그림은 남긴다. `defaultProfile.png`는 남긴다.

- [ ] **1단계:** 지운다.
- [ ] **2단계:** `grep -rnE "useUserProfile|MyPageContext|useMyPageContext|userApi|myPageTabs|MY_PAGE_PREVIEW_LIMIT|userPage|UserProfile\b" src` → 아무것도 안 나온다.
- [ ] **3단계:** `npx tsc -b`, `npm run lint`, `npx vitest run` → 모두 통과.
- [ ] **4단계: 커밋** `refactor: 예전 마이페이지 코드와 API를 지움`
