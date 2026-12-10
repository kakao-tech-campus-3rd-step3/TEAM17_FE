# 프로필 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 작성자 이름을 누르면 그 회원의 사진·닉네임·소개·취미·올린 팩·쓴 후기를 보는 화면(`/members/:userId`)으로 가고, 로그인한 회원이 `/mypage/edit`에서 자기 사진·닉네임·소개를 고친다.

**Architecture:** 남의 페이지는 마이페이지와 같은 방식으로, 이미 받는 팩 목록과 후기 목록을 회원 번호로 거르고 회원 한 명 API(`GET /api/members/{userId}`)만 더 부른다. 프로필 줄과 탭 줄은 `src/components/profile/`로 떼어 두 화면이 같이 쓴다. 취미는 화면이 팩과 후기에서 센다. 고치기는 사진을 저장할 때 올리고 `PATCH /api/auth/me`를 부른 뒤, 응답으로 로그인 정보를 바꾼다(`useAuth().login`이 받아 둔 팩·후기 목록도 버린다).

**Tech Stack:** React 19, TypeScript 5.8, React Router 6, TanStack Query 5, styled-components 6, MSW 2, Vitest + Testing Library.

**Spec:** `docs/renewal-design-9-profile.md`. 서버 쪽 일은 백엔드 포크의 `docs/renewal-plan-profile.md`(`C:/TEAM17_BE/docs/renewal-plan-profile.md`)이고, 응답 모양은 그 문서의 "계약"이 정답이다.

## Global Constraints

- 브랜치 `feat/profile`(develop에서). PR 하나로 `develop`에 보낸다. 커밋은 `타입: 한국어 설명`, 꼬리말(Co-Authored-By 등) 없음. 올리기(push)와 PR 만들기는 사용자 확인을 받는다.
- 화면 문구는 설계 문서 그대로다. 다른 문구를 지어내지 않는다.
  - 남의 페이지: 탭 "올린 팩 N", "쓴 후기 N". 빈 탭 "아직 올린 팩이 없어요", "아직 쓴 후기가 없어요"(버튼 없음).
  - 마이페이지: 글자 버튼 "프로필 고치기".
  - 고치기 화면: 제목 "프로필 고치기", "사진 바꾸기", "기본 사진으로", 이름표 "닉네임"·"소개", 버튼 "취소"·"저장", 닉네임 규칙 "한글, 영문, 숫자 2~20자로 적어 주세요", 실패 "저장하지 못했어요. 다시 시도해 주세요". 닉네임 겹침은 서버 문구("이미 사용 중인 닉네임입니다.")를 그대로 보인다.
- 소개 칸에는 안내 글(placeholder)이나 예시 글을 넣지 않는다. 소개나 취미가 없으면 그 줄을 그리지 않는다.
- 탈퇴한 회원은 작성자 이름 `"탈퇴한 회원"`으로 가린다. 이 글자는 상수 하나(`USER_CONSTANTS.WITHDRAWN_NAME`)로만 쓴다.
- 색·글자 크기·둥글기는 `src/styles/system.ts`의 토큰만 쓴다. 새 스타일 파일은 `system.test.ts`의 검사 범위에 넣는다.
- 치수는 시안 `.superpowers/brainstorm/profile/profile-v1.html`에서 가져온다. 시안은 커밋하지 않는다.
  - 프로필 줄: 소개 15px(휴대폰 14px), 줄 높이 1.5, 닉네임 아래 6px. 취미 꼬리표는 높이 26px, 좌우 10px, 12px 굵기 600, 바탕 `surfaceSub`, 알약 모양, 서로 6px, 소개 아래 10px. "프로필 고치기"는 줄 오른쪽 끝 위쪽.
  - 고치기 화면: 본문 폭 560px, 여백 36px 40px 56px(휴대폰 24px 16px 40px), 제목 32px(휴대폰 24px) 굵기 900 아래 28px, 칸 사이 24px, 사진 72px와 버튼 사이 16px, 글자 버튼 사이 14px. 버튼 줄은 `PackForm.styles`의 `Actions`와 같다(간격 10px, 마지막 버튼이 남은 폭).
- 테스트 시드(`seed.test.json`)는 바꾸지 않는다. 회원 1번(데모 계정)이 팩 9개, 후기 3개를 갖고 있다.
- 각 작업 끝에 `npx tsc -b`, `npm run lint`, `npx vitest run`이 통과한다.

## Review Focus

1. 닉네임에 빈칸이 있는 데모 계정이 닉네임을 그대로 두고 소개만 고치는 것 → 규칙 오류 없이 저장된다(작업 5).
2. `/members/abc`, `/members/0`, `/members/01` → 요청을 보내지 않고 없는 페이지 화면(작업 3).
3. 세션을 확인하는 동안 자기 번호의 주소에 온 것 → 남의 페이지 모양을 그리지 않고 뼈대만 보이다가 마이페이지로 간다(작업 3).
4. 사진을 고른 뒤 "기본 사진으로"를 누르고 저장하는 것 → 사진을 올리지 않고 빈 값으로 저장한다(작업 5).
5. 팩은 받았는데 후기를 받지 못한 것 → 취미 줄을 그리지 않고, 올린 팩 탭은 그대로 보인다(작업 2, 3).

---

### Task 1: 목 서버와 타입

**Files:**

- Modify: `src/types/AuthTypes.ts`, `src/types/auth.ts`, `src/test/mockServer.ts`(`DEMO_AUTH`에 `bio: ''`)
- Modify: `src/mocks/db.ts`(`SEED_VERSION` 6), `src/mocks/fixtures/seed.json`, `src/mocks/handlers/authHandlers.ts`, `src/mocks/handlers/index.ts`
- Create: `src/mocks/handlers/memberHandlers.ts`
- Test: `src/mocks/handlers/authHandlers.test.ts`, `src/mocks/handlers/memberHandlers.test.ts`, `src/mocks/realSeed.test.ts`

**Interfaces:**

- Produces:
  - `User`에 `bio: string`. `AuthUser`의 `Pick`에 `'bio'`.
  - `MemberProfile = Pick<User, 'userId' | 'nickname' | 'profileImageUrl' | 'bio'>`, `ProfileUpdateRequest = { nickname: string; bio: string; profileImageUrl: string }`(둘 다 `AuthTypes.ts`).
  - 목 `GET /api/auth/me`가 `bio`를 준다(회원에 없으면 `""`. 테스트 시드의 회원에는 `bio`가 없다).
  - 목 `GET /api/members/:id`: `{ userId, nickname, profileImageUrl, bio }`. 없는 번호와 `withdrawn` 회원은 404(`notFound()`).
  - 목 `PATCH /api/auth/me`: 순서는 CSRF 403 → 로그인 401 → 규칙 400 → 닉네임 겹침 409(`{ message: '이미 사용 중인 닉네임입니다.' }`). 성공하면 me와 같은 모양을 준다.
    - `nickname`: 지금 값과 같으면 검사하지 않는다. 다르면 `/^[가-힣a-zA-Z0-9]{2,20}$/`, 다른 회원(탈퇴한 회원 제외)이 쓰고 있으면 409.
    - `bio`: 앞뒤 빈칸을 뗀다. 줄바꿈이 있거나 50자를 넘으면 400.
    - `profileImageUrl`: `""`, 지금 값, `${MOCK_UPLOAD_ORIGIN}/files/profile/`로 시작하는 주소만 받는다. 아니면 400.
    - 목 DB는 팩(`authorNickname`, `authorProfileImageUrl`)과 댓글(`author.name`, `author.profileImageUrl`)에 작성자를 복사해 두므로, 그 회원의 것을 함께 고친다. 후기는 읽을 때 회원에서 찾으므로 고칠 것이 없다.
  - `seed.json`: 데모 계정(1번)에 `bio: ""`. 회원 `{ userId: 2, email: null, nickname: "장비빨", profileImageUrl: "", provider: "EMAIL", bio: "" }`를 **둘째로** 더한다(목 로그인이 첫 회원으로 들어간다). 팩 17개의 `memberId`를 2로, `authorNickname`을 "장비빨"로 바꾼다.

- [ ] **1단계: 실패하는 테스트**

```ts
// authHandlers.test.ts
test('me는 bio를 준다'); // 기존 '계약의 다섯 칸만 준다'를 여섯 칸으로 고친다
test('내 정보를 고치면 바뀐 회원을 돌려주고 me에도 보인다');
test('닉네임을 그대로 두면 규칙을 검사하지 않는다'); // 데모 계정, 소개만 → 200
test('닉네임 규칙에 맞지 않으면 400, 다른 회원이 쓰고 있으면 409'); // db.members에 회원 2를 넣고
test('소개가 50자를 넘거나 줄바꿈이 있으면 400');
test('profile 폴더에 올린 주소가 아니면 400');
test('닉네임과 사진을 바꾸면 그 회원의 팩과 댓글의 작성자도 바뀐다');
test('CSRF 토큰이 없으면 403, 로그인 안 했으면 401');
// memberHandlers.test.ts
test('로그인 없이 회원 한 명의 네 칸을 준다'); // email, provider 없음
test('없는 번호와 탈퇴한 회원은 404');
// realSeed.test.ts
test('팩 17개는 모두 회원 "장비빨"의 것이고 데모 계정은 팩이 없다');
```

- [ ] **2단계:** `npx vitest run src/mocks` → 새 테스트 FAIL.
- [ ] **3단계:** 구현한다.
- [ ] **4단계:** `npx tsc -b && npm run lint && npx vitest run` → PASS. `AuthUser`를 직접 만드는 테스트가 타입 오류를 내면 `bio: ''`를 더한다.
- [ ] **5단계: 커밋** `feat: 목 서버에 소개, 회원 한 명 받기, 내 정보 고치기를 더하고 시드 팩의 작성자를 장비빨로 바꿈`

### Task 2: 프로필 줄, 취미, 탭 줄

**Files:**

- Create: `src/utils/memberHobbies.ts`, `src/components/profile/ProfileHeader.tsx`, `src/components/profile/ProfileTabs.tsx`, `src/components/profile/Profile.styles.ts`
- Modify: `src/pages/MyPage.tsx`, `src/pages/MyPage.styles.ts`(`Profile`, `Avatar`, `Name`, `Tabs`를 옮김), `src/styles/system.test.ts`(`...listDir('src/components/profile', isStyles)`)
- Test: `src/utils/memberHobbies.test.ts`, `src/pages/MyPage.test.tsx`

**Interfaces:**

- Consumes: 작업 1의 `AuthUser.bio`.
- Produces:
  - `hobbiesOf(packs: { categoryId: number }[], reviews: { category: { categoryId: number } }[]): Hobby[]`. 취미별 글 수(팩 수 + 후기 수)가 1 이상인 취미만, 글이 많은 순서로. 같으면 `HOBBIES`의 순서. `HOBBIES`에 없는 번호는 버린다.
  - `<ProfileHeader nickname profileImageUrl bio hobbies action? />`. `hobbies: Hobby[] | null`(null이면 아직 받지 못한 것). 닉네임은 `h1`, 소개는 `p`, 취미는 `<ul aria-label="취미">`. 소개가 `""`면 `p`가 없고, 취미가 null이거나 비면 `ul`이 없다. `action`은 줄 오른쪽 끝에 둔다.
  - `<ProfileTabs label tabs current onSelect />`. `tabs: { key: string; label: string; count: number | null }[]`. 지금 마이페이지의 탭 줄 마크업(`role="group"`, `TogglePill`, 이름과 수를 묶은 `span`)을 그대로 옮긴다.
  - 마이페이지가 둘을 쓴다. 취미는 내가 올린 팩과 내가 쓴 후기를 **둘 다 받은 뒤에만** `hobbiesOf`로 세고, 그 전이나 하나라도 받지 못하면 `null`이다.

- [ ] **1단계: 실패하는 테스트**

```ts
// memberHobbies.test.ts
test('글이 많은 취미가 먼저다', () => {
  const packs = [{ categoryId: 2 }, { categoryId: 2 }, { categoryId: 3 }];
  const reviews = [3, 3, 1].map((categoryId) => ({ category: { categoryId } }));
  expect(hobbiesOf(packs, reviews).map((h) => h.name)).toEqual(['러닝', '캠핑', '베이킹']);
});
test('글 수가 같으면 취미 상수의 순서다'); // 팩 [1, 3, 2] → ['캠핑', '러닝', '베이킹']
test('모르는 취미 번호는 버리고, 글이 없으면 빈 배열이다'); // 팩 [99] → [], 둘 다 [] → []
// MyPage.test.tsx
test('소개와 취미를 프로필 줄에 보인다'); // DEMO_AUTH의 user에 bio '주말마다 달립니다' → 글자가 보이고, 목록 '취미'에 항목이 하나 이상
test('소개가 없으면 소개 줄이 없고, 글이 없는 회원은 취미 줄이 없다'); // userId 99 회원 → queryByRole('list', { name: '취미' }) null
test('후기를 받지 못하면 취미 줄을 그리지 않는다'); // server.use로 /api/feeds 500  (Review Focus 5)
```

- [ ] **2단계:** `npx vitest run src/utils/memberHobbies.test.ts src/pages/MyPage.test.tsx` → 새 테스트 FAIL.
- [ ] **3단계:** 구현한다. 기존 마이페이지 테스트는 고치지 않고 통과해야 한다(모양과 이름이 그대로다).
- [ ] **4단계:** `npx tsc -b && npm run lint && npx vitest run` → PASS.
- [ ] **5단계: 커밋** `feat: 프로필 줄에 소개와 취미를 보임`

### Task 3: 남의 페이지

**Files:**

- Create: `src/pages/MemberPage.tsx`, `src/hooks/useMember.ts`
- Modify: `src/api/auth.ts`(`getMember`), `src/constants/queryKeys.ts`(`members`), `src/constants/routePaths.ts`(`member`), `src/router/AppRouter.tsx`
- Test: `src/pages/MemberPage.test.tsx`

**Interfaces:**

- Consumes: 작업 1의 목 `GET /api/members/:id`와 `MemberProfile`, 작업 2의 `ProfileHeader`·`ProfileTabs`·`hobbiesOf`.
- Produces:
  - `ROUTE_PATHS.member: (id: number) => `/members/${id}``. 라우터에 `/members/:userId`(로그인 필요 없음).
  - `getMember(userId: number): Promise<MemberProfile>`, `QUERY_KEYS.members = { all: ['members'], detail: (id: number) => ['members', 'detail', id] }`.
  - `useMember(userId: number)`: `{ member, loaded, notFound, error, refresh }`. `useStarterPackById`와 같은 모양이다(`retry: false`, 404면 `notFound`).
  - `MemberPage`:
    - 번호는 `parsePackId(useParams().userId)`로 읽는다. null이면 `ErrorPage`(`@/pages/404Page`)이고 요청을 보내지 않는다.
    - 세션을 확인하는 동안(`useAuth().loading`)에는 뼈대만 그린다.
    - 로그인한 회원의 번호면 `<Navigate replace>`로 `/mypage?tab=mine`(주소의 `tab`이 `reviews`면 `/mypage?tab=reviews`)으로 보낸다.
    - 회원이 404면 `ErrorPage`, 그 밖의 실패는 `ErrorUI`와 "다시 시도", 받는 동안은 뼈대.
    - 탭은 `?tab=packs`·`?tab=reviews`. 없거나 모르는 값이면 올린 팩. 바꿀 때 `replace`.
    - 올린 팩은 `useStarterPack()`을 `pack.memberId`로 걸러 번호가 큰 것부터, 쓴 후기는 `useReviews({ memberId, size: 100 })`. 목록의 뼈대·실패·빈 화면 규칙은 마이페이지와 같고(후기 탭은 팩 목록도 받아야 그린다), 빈 화면에 버튼이 없다. 후기 카드는 `hobbyTag`를 켠다.
    - 본문 틀은 `MyPage.styles`의 `Main`을 쓴다. 문서 제목은 `닉네임 | 장비빨`.

- [ ] **1단계: 실패하는 테스트.** `renderWithProviders(<MemberPage />, { route: '/members/1', path: '/members/:userId' })`.

```ts
test('로그인 없이 회원의 닉네임, 올린 팩, 쓴 후기 수를 본다'); // h1 '데모 계정', '올린 팩 9', '쓴 후기 3'
test('저장한 팩 탭이 없다');
test('쓴 후기 탭을 누르면 후기 카드가 나오고 주소가 ?tab=reviews가 된다');
test('글이 없는 회원은 빈 문구만 있고 버튼이 없다'); // getDb().members에 회원 2를 넣고 /members/2
test('내 번호의 주소로 오면 마이페이지의 같은 탭으로 간다'); // DEMO_AUTH, /members/1 → location '/mypage?tab=mine', /members/1?tab=reviews → '/mypage?tab=reviews'
test('세션을 확인하는 동안에는 닉네임을 그리지 않는다'); // auth: { loading: true } → queryByRole('heading') null  (Review Focus 3)
test('없는 회원은 없는 페이지 화면이다'); // /members/999
test('숫자가 아닌 번호는 요청 없이 없는 페이지 화면이다'); // 'abc', '0', '01'. server.use로 /api/members/* 호출을 센다  (Review Focus 2)
test('회원 정보를 받지 못하면 다시 시도를 보인다'); // 500 → '다시 시도' 누르면 닉네임
test('후기를 받지 못해도 올린 팩 탭은 보이고 취미 줄은 없다'); // (Review Focus 5)
```

- [ ] **2단계:** `npx vitest run src/pages/MemberPage.test.tsx` → FAIL.
- [ ] **3단계:** 구현한다.
- [ ] **4단계:** `npx tsc -b && npm run lint && npx vitest run` → PASS.
- [ ] **5단계: 커밋** `feat: 회원의 올린 팩과 쓴 후기를 보는 화면을 더함`

### Task 4: 작성자 링크

**Files:**

- Create: `src/components/profile/AuthorLink.tsx`
- Modify: `src/constants/User.ts`(`WITHDRAWN_NAME: '탈퇴한 회원'`), `src/components/profile/Profile.styles.ts`
- Modify: `src/components/packdetail/PackTop.tsx`, `PackReviews.tsx`, `PackComments.tsx`
- Test: `src/pages/PackDetailPage.test.tsx`, `src/components/packdetail/PackReviews.test.tsx`, `PackComments.test.tsx`

**Interfaces:**

- Consumes: 작업 3의 `ROUTE_PATHS.member`.
- Produces:
  - `<AuthorLink userId name decorative?>{children}</AuthorLink>`.
    - `name`이 `USER_CONSTANTS.WITHDRAWN_NAME`이면 링크 없이 `children`만 그린다.
    - `userId`가 로그인한 회원의 번호면 `/mypage?tab=mine`, 아니면 `ROUTE_PATHS.member(userId)`.
    - `decorative`면 `aria-hidden="true"`, `tabIndex={-1}`(사진만 감싼 둘째 링크에 쓴다).
    - 모양은 지금 그대로다(글자 색을 물려받고 밑줄 없음). 마우스를 올리거나 키보드 초점이 닿았을 때만 밑줄.
  - 쓰는 곳:
    - 팩 상세 맨 위: 사진과 이름을 한 링크로 묶는다(`pack.memberId`, `pack.authorNickname`). "고치기"·"지우기"는 링크 밖이다.
    - 팩 상세의 후기: `Who` 안의 사진과 이름을 한 링크로 묶는다(`review.author.userId`).
    - 댓글과 답글: 사진과 이름이 다른 칸에 있어서 이름을 링크로 하고, 사진은 `decorative` 링크로 감싼다(`comment.author.id`).
  - 팩 카드와 `ReviewCard`(홈·목록·마이페이지의 후기 카드)는 고치지 않는다.

- [ ] **1단계: 실패하는 테스트**

```ts
// PackDetailPage.test.tsx (로그아웃 상태, 팩 1)
test('맨 위의 작성자 이름은 그 회원의 페이지로 가는 링크다'); // getByRole('link', { name: '데모 계정' }) href '/members/1'
test('내 팩에서는 작성자 이름이 마이페이지의 내가 올린 팩으로 간다'); // DEMO_AUTH → '/mypage?tab=mine'
// PackReviews.test.tsx
test('후기 작성자는 그 회원의 페이지로 가는 링크다');
test('탈퇴한 회원의 후기에는 작성자 링크가 없다'); // server.use로 author.name '탈퇴한 회원' → 글자는 있고 링크는 없음
// PackComments.test.tsx
test('댓글 작성자 이름은 링크이고, 사진 링크는 화면 읽기와 탭 순서에서 빠진다'); // 이름이 같은 링크가 하나만 잡힌다
test('탈퇴한 회원의 댓글에는 작성자 링크가 없다');
```

- [ ] **2단계:** 세 파일을 돌려 새 테스트 FAIL.
- [ ] **3단계:** 구현한다.
- [ ] **4단계:** `npx tsc -b && npm run lint && npx vitest run` → PASS.
- [ ] **5단계: 커밋** `feat: 팩 상세·후기·댓글의 작성자를 그 회원의 페이지로 이음`

### Task 5: 프로필 고치기 화면

**Files:**

- Create: `src/pages/ProfileEditPage.tsx`, `src/pages/ProfileEditPage.styles.ts`
- Modify: `src/api/auth.ts`(`updateProfile`), `src/hooks/useAuth.ts`(`useUpdateProfile`), `src/utils/uploadPhoto.ts`(`dirName`에 `'profile'`), `src/types/SignupZodSchema.ts`(`NICKNAME_RULE`, `NICKNAME_MESSAGE`를 내보내고 스키마가 그것을 씀)
- Modify: `src/constants/routePaths.ts`(`myPageEdit: '/mypage/edit'`), `src/constants/queryKeys.ts`(`auth.updateProfile`), `src/router/AppRouter.tsx`(`ProtectedRoute` 안), `src/pages/MyPage.tsx`("프로필 고치기"), `src/styles/system.test.ts`(`PAGES`에 `ProfileEditPage.styles.ts`)
- Test: `src/pages/ProfileEditPage.test.tsx`, `src/pages/MyPage.test.tsx`

**Interfaces:**

- Consumes: 작업 1의 목 `PATCH /api/auth/me`와 `ProfileUpdateRequest`, `PhotoDraft`(`@/hooks/usePackActions`), `useAuth().login`.
- Produces:
  - `updateProfile(data: ProfileUpdateRequest): Promise<User>`(`PATCH /api/auth/me`).
  - `useUpdateProfile()`: 변수 `{ nickname: string; bio: string; photo: PhotoDraft }`. `photo.file`이 있으면 `uploadPhoto(file, 'profile')`의 주소, 없으면 `photo.imageUrl`을 보낸다. 성공하면(옵션의 `onSuccess`) `login(응답)`을 부르고 `QUERY_KEYS.auth.user`를 응답으로 채우고 `QUERY_KEYS.members.all`을 무효로 한다.
  - `ProfileEditPage`(`/mypage/edit`, 설계 6.5):
    - 사진: 지금 사진(없으면 기본 그림) 72px. "사진 바꾸기"는 `PackForm`의 `PhotoPick`처럼 `label` 안에 숨긴 `input[type=file][accept="image/*"]`을 둔 글자 버튼 모양이다. 고르면 바로 미리 보이고 올리지는 않는다. 사진이 있을 때(고른 사진 포함)만 "기본 사진으로"가 보이고, 누르면 `{ imageUrl: '', file: null }`이 된다.
    - 닉네임: `TextField`, 처음 값은 지금 닉네임, `maxLength` 20. "저장"을 누를 때 **지금 닉네임과 다르고** `NICKNAME_RULE`에 맞지 않으면 `NICKNAME_MESSAGE`를 칸 아래에 보이고 보내지 않는다.
    - 소개: `TextField`, `limit={50}`, `maxLength={50}`, 안내 글 없음. 앞뒤 빈칸을 떼어 보낸다.
    - 버튼: "취소"(`outline`, `lg`)는 `/mypage`로 간다. "저장"(`solid`, `lg`)은 보내는 동안 `loading`이고 그동안 "취소"는 `disabled`다. 바뀐 것이 없어도 저장한다.
    - 성공하면 `/mypage`로 바꿔 이동(`replace`)한다.
    - 실패: 409면 서버 문구(`parseAxiosError(error).message`)를 닉네임 칸 아래에 보인다. 그 밖에는 버튼 위에 `role="alert"`로 "저장하지 못했어요. 다시 시도해 주세요". 쓴 값과 고른 사진은 그대로 둔다.
    - 제목은 `h1`, 문서 제목은 `프로필 고치기 | 장비빨`.
  - 마이페이지의 `ProfileHeader`에 `action`으로 `<ButtonLink variant="text" to={ROUTE_PATHS.myPageEdit}>프로필 고치기</ButtonLink>`.

- [ ] **1단계: 실패하는 테스트.** `renderWithProviders(<ProfileEditPage />, { route: '/mypage/edit', path: '/mypage/edit', auth: { ...DEMO_AUTH, login } })`, `login = vi.fn()`, 먼저 `signInMock()`.

```ts
test('지금 닉네임과 소개가 칸에 들어 있고 소개 칸에 안내 글이 없다');
test('닉네임과 소개를 고쳐 저장하면 로그인 정보를 바꾸고 마이페이지로 간다'); // login이 { nickname: '새이름', bio: '주말마다 달립니다' }를 담아 불리고 location '/mypage'
test('닉네임을 그대로 두고 소개만 고치면 규칙 오류 없이 저장된다'); // '데모 계정' 그대로  (Review Focus 1)
test('바꾼 닉네임이 규칙에 맞지 않으면 문구를 보이고 보내지 않는다'); // '새 이름' → NICKNAME_MESSAGE, PATCH 호출 0번
test('다른 회원이 쓰는 닉네임이면 서버 문구를 닉네임 칸 아래에 보인다'); // db.members에 '장비빨'을 넣고
test('사진을 고르면 미리 보이고, 저장하면 profile 폴더에 올린 주소를 보낸다'); // userEvent.upload(getByLabelText('사진 바꾸기'), file) → login의 profileImageUrl에 '/files/profile/'
test('사진을 고른 뒤 기본 사진으로를 누르면 올리지 않고 빈 값으로 저장한다'); // presigned-urls 호출 0번, profileImageUrl ''  (Review Focus 4)
test('사진이 없으면 기본 사진으로가 없다');
test('저장하지 못하면 알리고 쓴 값을 그대로 둔다'); // server.use로 PATCH 500 → role alert, 칸의 값 유지
test('보내는 동안 취소를 누를 수 없다'); // delay로 응답을 늦춤
test('취소를 누르면 마이페이지로 간다');
// MyPage.test.tsx
test('프로필 고치기 링크가 고치기 화면으로 간다'); // href '/mypage/edit'
```

- [ ] **2단계:** `npx vitest run src/pages/ProfileEditPage.test.tsx src/pages/MyPage.test.tsx` → FAIL.
- [ ] **3단계:** 구현한다. 미리보기 주소(`URL.createObjectURL`)는 `PackForm`과 같은 방식으로 바꾸거나 떠날 때 푼다.
- [ ] **4단계:** `npx tsc -b && npm run lint && npx vitest run` → PASS.
- [ ] **5단계: 커밋** `feat: 프로필 사진·닉네임·소개를 고치는 화면을 더함`

### Task 6: 브라우저에서 확인

코드를 더하지 않는다. 고칠 것이 나오면 그 작업의 테스트부터 더해 고친다.

- [ ] **1단계: 목 모드.** 개발 서버 `jangbibbal-dev`를 띄우고 데모로 로그인해 1280px, 768px, 375px에서 본다.
  - 홈의 팩 → 팩 상세 맨 위 "장비빨"을 누르면 `/members/2`: 올린 팩 17, 쓴 후기 0, 취미 여섯 개가 캠핑, 러닝, 헬스, 베이킹, 요리, 독서 순서, 저장한 팩 탭 없음.
  - 마이페이지 → "프로필 고치기" → 소개를 쓰고 사진을 골라 저장 → 마이페이지에 바로 보인다. 다시 들어가 "기본 사진으로" → 저장.
  - 닉네임을 "장비빨"로 바꿔 저장 → 닉네임 칸 아래에 "이미 사용 중인 닉네임입니다.".
  - 팩을 하나 올리고 댓글을 쓴 뒤 그 이름을 누르면 마이페이지의 "내가 올린 팩"으로 간다.
  - 휴대폰 폭에서 소개 50자가 잘리지 않고 줄이 넘어가는지, 취미 꼬리표가 줄바꿈되는지 본다.
- [ ] **2단계: 실제 서버.** 백엔드 포크의 `feat/profile`(또는 그것이 합쳐진 `develop`)에서 `./gradlew bootTestRun`(Docker Desktop 필요)을 띄우고, 개발 서버 `jangbibbal-dev-real`로 1단계의 흐름을 다시 본다. 더해서 확인한다.
  - 데모 계정이 닉네임을 그대로 두고 소개만 고칠 수 있다.
  - 올린 프로필 사진이 `/api/files/profile/...`로 보이고, 닉네임을 바꾸면 전에 올린 팩의 작성자 이름도 바뀐다.
  - 백엔드 브랜치가 아직 없으면 이 단계는 하지 않고, PR 설명에 "실제 서버로는 확인하지 않음"이라고 적는다.
- [ ] **3단계:** 본 것을 PR 설명의 근거에 적는다.
