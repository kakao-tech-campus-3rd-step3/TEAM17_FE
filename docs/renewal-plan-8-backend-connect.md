# 실제 서버 연결 구현 계획 (프론트엔드)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 프론트엔드가 목 모드를 끄면 실제 서버에 그대로 붙게 하고, 회원 탈퇴와 개인정보 처리방침 화면을 더한다.

**Architecture:** 있는 화면의 모양은 그대로 둔다. 목 서버에 새 API 두 개(`POST /api/auth/demo`, `DELETE /api/auth/me`)를 먼저 더해 계약을 고정하고, 로그인·가입·마이페이지가 그 계약을 쓰게 한다. 서버 주소는 언제나 같은 도메인의 `/api/...`이고, 로컬은 Vite가, 운영은 Vercel rewrite가 서버로 넘긴다.

**Tech Stack:** React 19, TypeScript 5.8, React Router 6, TanStack Query 5, styled-components 6, zod + react-hook-form, MSW 2, Vitest + Testing Library.

**Spec:** 백엔드 포크의 `docs/renewal-design-backend.md` 11장(`C:/TEAM17_BE/docs/renewal-design-backend.md`). 응답 모양은 같은 저장소 `docs/renewal-plan-backend.md`의 "계약"과 같다.

## Global Constraints

- 브랜치 `feat/backend-connect`(develop에서, 작업 1~6). 작업 7은 배포 때 따로 `chore/vercel-rewrite`(develop에서). PR은 `develop`으로, PR 위에 PR을 쌓지 않는다.
- 커밋은 `타입: 한국어 설명`, 꼬리말(Co-Authored-By 등) 없음. 올리기(push)와 PR 만들기는 사용자 확인을 받는다.
- **새 화면 문구와 모양은 작업 0의 시안에서 사용자가 확정한 것만 쓴다.** 이 문서의 "제안 문구"는 시안에 넣을 초안이다. 다른 문구를 지어내지 않는다.
- 문구는 도메인 용어(팩, 구성품·품목, 후기, 댓글, 저장)를 쓴다. 제목은 짧은 명사형.
- 색·글자 크기·둥글기는 `src/styles/system.ts`의 토큰만 쓴다. 새 스타일 파일은 `system.test.ts`의 `PAGES`에 넣는다.
- 목 모드가 기본이다. `VITE_USE_MOCK=true`에서 지금 되던 것이 모두 그대로 된다.
- 공개 저장소다. 시안 HTML(`.superpowers/`)과 비밀 값은 커밋하지 않는다.
- 각 작업 끝에 `npx tsc -b`, `npm run lint`, `npx vitest run`이 통과한다.

## Review Focus

1. 데모 계정에 "회원 탈퇴"가 보이는 것 → `provider === 'DEMO'`면 그리지 않는다(작업 4 테스트).
2. 탈퇴가 실패(403, 네트워크)했는데 로그아웃 상태가 되는 것 → 실패하면 로그인 상태와 화면을 그대로 두고 알린다(작업 4 테스트).
3. 로그인 전에 가려던 경로에 `&`나 `?`가 든 것(`/mypage?tab=mine`) → 카카오 `state`의 확인 값 뒤에 그대로 담겨 돌아온다(작업 2 테스트).
4. 가입에서 서버가 409(이메일·닉네임 중복)를 준 것 → 서버의 `message`를 폼 아래에 보인다(작업 3 테스트).
5. 목 모드인데 카카오 버튼이 보이는 것 → 목 모드에서는 카카오 버튼을 그리지 않는다(작업 2 테스트).

---

### Task 0: 시안 확인 (구현 전)

- [ ] 가입 한 화면, 마이페이지의 "회원 탈퇴" 자리와 확인, 개인정보 처리방침 화면을 시안(`.superpowers/brainstorm/` 아래 HTML, 커밋하지 않음)으로 만들어 사용자에게 보인다. 좌표는 새로 잡아도 지금 화면의 간격·크기 규칙을 따른다.
- [ ] 아래 제안 문구를 시안에 넣어 확정받는다.
  - 가입: 칸 이름 "닉네임", 오류 "한글, 영문, 숫자 2~20자로 적어 주세요"
  - 탈퇴: 버튼 "회원 탈퇴", 확인 "탈퇴할까요? 이메일과 프로필 사진은 지워지고, 올린 팩·후기·댓글은 '탈퇴한 회원' 이름으로 남아요.", 버튼 "탈퇴"·"취소", 실패 "탈퇴하지 못했어요. 다시 시도해 주세요"
  - 처리방침: 제목 "개인정보 처리방침", 푸터 링크 "개인정보 처리방침". 본문은 설계 11.1의 표를 문장으로 옮긴 초안
- [ ] 처리방침에 적을 연락처를 사용자에게 받는다(설계 15장).
- [ ] 댓글이 10개를 넘는 팩을 어떻게 보일지 사용자에게 확인받는다. 화면은 댓글을 한 번에 10개(`PACK_COMMENT_DEFAULT_SIZE`)만 청하고 다음 댓글을 여는 버튼이 없다. 목 서버는 `size`를 보지 않고 모두 주지만, 실제 서버는 먼저 쓴 순서로 그 수만큼만 준다. 그대로 붙이면 11번째부터의 댓글과 방금 쓴 댓글이 보이지 않는다. 고를 것: 한 번에 더 많이 청한다 / "댓글 더 보기" 버튼을 둔다. 정한 것은 작업 6에 옮겨 적고 거기서 구현한다(백엔드 PR 3 검토에서 나온 항목).
- [ ] 지운 댓글을 어떻게 보일지 사용자에게 확인받는다. 실제 서버는 답글이 남아 있는 지운 댓글을 `isDeleted: true`, 내용 빈 글자로 준다(답글이 없으면 목록에서 뺀다). 화면은 지금 `isDeleted`를 보지 않아 작성자 이름만 있는 빈 줄로 그린다. 문구와 모양을 시안에 넣어 정한다(백엔드 PR 4 검토에서 나온 항목).

확정된 문구와 치수는 이 문서의 해당 작업에 옮겨 적고 나서 작업 3~5를 시작한다. 작업 1·2·6은 기다리지 않는다.

**확정된 것 (2026-12-04, 시안 `backend-connect-v1`의 ①②④⑤):**

- 가입: 칸 순서 이메일, 비밀번호, 비밀번호 확인, 닉네임. 칸 이름 "닉네임", 안내 글 "닉네임을 입력해주세요", 오류 "한글, 영문, 숫자 2~20자로 적어 주세요". 모양은 지금 가입 화면 그대로. 버튼 아래 "개인정보 처리방침" 링크는 작업 5에서 넣는다.
- 탈퇴: 목록 아래 48px 띄우고 가는 줄(`color.line`) 하나, 줄 아래 20px에 글자 버튼 "회원 탈퇴". 누르면 그 자리에 확인 글(13px, 굵기 700, 줄 높이 1.6)과 그 아래 글자 버튼 "탈퇴"(`color.danger`)·"취소"(간격 14px). 확인 글 "탈퇴할까요? 이메일과 프로필 사진은 지워지고, 올린 팩·후기·댓글은 '탈퇴한 회원' 이름으로 남아요." 실패 글 "탈퇴하지 못했어요. 다시 시도해 주세요"(13px, 굵기 600, `color.danger`, 위 6px).
- 지운 댓글: 이름·프로필 사진 자리의 회색 동그라미만 남기고 글 자리에 "삭제된 댓글이에요"(`color.textSub`). 이름, "답글", 좋아요는 그리지 않는다. 답글은 그대로 아래에 그린다.
- 댓글이 10개를 넘을 때: 한 번에 100개를 청한다(`PACK_COMMENT_DEFAULT_SIZE`). 화면은 그대로다. 101번째부터는 보이지 않는다.
- 아직 정하지 않은 것: 처리방침 본문과 연락처, 서버 지역(작업 5).

### Task 1: 목 서버와 타입을 새 계약에 맞추기

**Files:**

- Modify: `src/mocks/handlers/authHandlers.ts`, `src/mocks/fixtures/seed.json`, `src/mocks/fixtures/seed.test.json`(회원의 `provider`를 `DEMO`로, 계약에 없는 칸 지움)
- Modify: `src/types/AuthTypes.ts`(`User`를 계약의 5칸으로, `provider`는 `'EMAIL' | 'KAKAO' | 'DEMO'`, `SignupRequest`는 `{ email, password, nickname }`), `src/types/auth.ts`(`AuthUser`에 `provider`)
- Modify: `src/api/auth.ts`
- Test: `src/mocks/handlers/authHandlers.test.ts`

**Interfaces:**

- Produces:
  - 목 `POST /api/auth/demo`: CSRF 없으면 403, 아니면 `provider`가 `DEMO`인 회원으로 세션을 만들고 본문 없이 200.
  - 목 `POST /api/auth/login`: 지금처럼 본문을 보지 않고 데모 회원으로 로그인시킨다(테스트가 쓰고 있다).
  - 목 `GET /api/auth/me`: `{ userId, email, nickname, profileImageUrl, provider }`만 준다.
  - 목 `DELETE /api/auth/me`: CSRF 403 → 세션 없음 401 → 데모 회원 403 → 그 밖에는 세션을 지우고 그 회원을 비활성으로 바꾼 뒤 204.
  - `src/api/auth.ts`: `demoLogin(): Promise<User>`(`POST /api/auth/demo` 뒤 `GET /api/auth/me`), `withdraw(): Promise<void>`(`DELETE /api/auth/me`).
  - `AuthUser = Pick<User, 'userId' | 'email' | 'nickname' | 'profileImageUrl' | 'provider'>`.

- [ ] **1단계: 실패하는 테스트**

```ts
test('demo는 데모 회원으로 로그인시키고 본문이 없다', async () => {
  /* POST /api/auth/demo → 200, 이어서 GET /me 의 provider 가 'DEMO' */
});
test('me는 계약의 다섯 칸만 준다', async () => {
  expect(Object.keys(me).sort()).toEqual(
    ['email', 'nickname', 'profileImageUrl', 'provider', 'userId']
  );
});
test('데모 회원은 탈퇴할 수 없다(403)', async () => {});
test('다른 회원은 탈퇴하면 세션이 끝난다(204, 이어서 me 401)', async () => {
  /* getDb().members 에 EMAIL 회원을 넣고 그 회원으로 세션을 만든 뒤 */
});
test('탈퇴는 CSRF 토큰이 없으면 403, 로그인 안 했으면 401', async () => {});
```

- [ ] **2단계:** `npx vitest run src/mocks/handlers/authHandlers.test.ts` → FAIL.
- [ ] **3단계:** 구현한다. `User`를 줄여서 `tsc`가 알려 주는 곳(예전 칸을 읽는 코드)을 고친다.
- [ ] **4단계:** 전체 통과.
- [ ] **5단계: 커밋** `feat: 목 서버에 데모 로그인과 회원 탈퇴를 더함`

### Task 2: 로그인 화면

**Files:**

- Modify: `src/pages/Login.tsx`, `src/components/login/KakaoLoginButton.tsx`, `src/hooks/useAuth.ts`(`useDemoLogin`), `src/constants/queryKeys.ts`
- Delete: `src/assets/google.png`, `src/assets/naver.png`(다른 곳에서 쓰지 않으면)
- Test: `src/pages/Login.test.tsx`

**Interfaces:**

- Consumes: `demoLogin()`(작업 1).
- Produces:
  - "데모 계정으로 시작"은 목 모드와 실제 모드 모두에서 보이고 `useDemoLogin`(`demoLogin()`)을 부른다. 끝나면 지금처럼 가려던 경로로 간다.
  - Google·네이버 버튼은 없다.
  - 카카오 버튼은 `IS_MOCK`이 거짓일 때만 그린다. `KakaoLoginButton`은 `returnPath: string`을 받는다. 누르면 임의 확인 값(`crypto.randomUUID()`)을 `kakao_state` 쿠키(`Path=/`, `Max-Age=600`, `SameSite=Lax`, https면 `Secure`)에 넣고, 인가 주소의 `state`에 `확인 값:returnPath`를 담는다. 서버가 둘을 맞춰 본다(백엔드 설계 9.3). 쿠키가 없거나 다르면 서버는 로그인시키지 않고 `/login`으로 돌려보낸다.

- [ ] **1단계: 실패하는 테스트**

```tsx
test('Google·네이버 버튼이 없다', () => {});
test('데모 계정으로 시작을 누르면 /api/auth/demo를 부르고 가려던 곳으로 간다', async () => {
  /* state.from = { pathname: '/mypage', search: '?tab=mine' } 로 그리고, 누른 뒤 위치가 /mypage?tab=mine */
});
test('목 모드에서는 카카오 버튼이 없다', () => {});
test('실제 모드에서 카카오 주소의 state에 가려던 경로가 담긴다', () => {
  /* vi.stubEnv 로 VITE_USE_MOCK=false, VITE_KAKAO_* 를 주고, location.href 대입을 가로채
     new URL(href).searchParams.get('state') 가 '<확인 값>:/mypage?tab=mine' 이고,
     document.cookie 의 kakao_state 가 그 확인 값과 같다 */
});
```

- [ ] **2단계:** `npx vitest run src/pages/Login.test.tsx` → FAIL.
- [ ] **3단계:** 구현한다. `onDemoLogin`이 빈 이메일로 `login`을 부르던 것을 `useDemoLogin`으로 바꾼다.
- [ ] **4단계:** 전체 통과.
- [ ] **5단계: 커밋** `feat: 로그인 화면에서 데모 로그인을 실제 API로 부르고 Google·네이버 버튼을 지움`

### Task 3: 회원가입을 한 화면으로

**Files:**

- Create: `src/pages/Signup.tsx`(지금 `SignupAccount.tsx`를 옮겨 닉네임 칸을 더함)
- Delete: `src/pages/SignupProfile.tsx`, `src/pages/SignupAccount.tsx`
- Modify: `src/types/SignupZodSchema.ts`, `src/constants/routePaths.ts`(`signup: '/signup'`. `signupProfile`·`signupAccount` 지움), `src/router/AppRouter.tsx`, 가입 링크가 있는 곳(`Login.tsx`)
- Test: `src/pages/Signup.test.tsx`, `src/types/SignupZodSchema.test.ts`

**Interfaces:**

- Produces:
  - `signupSchema`: `email`(이메일 형식), `password`(8~72자), `confirmPassword`(같아야 함), `nickname`(`^[가-힣a-zA-Z0-9]{2,20}$`). `step1Schema`·`step2Schema`는 지운다.
  - 화면은 `POST /api/auth/signup`에 `{ email, password, nickname }`을 보낸다. `sessionStorage`의 `signupStep1`을 쓰지 않는다.
  - 서버가 409를 주면 본문의 `message`를 폼 아래에 보인다.

- [ ] **1단계: 실패하는 테스트.** 목 서버는 가입을 흉내 내지 않으므로 테스트가 `server.use(http.post('*/api/auth/signup', ...))`로 받는다.

```ts
// SignupZodSchema.test.ts
test.each(['민수', 'minsu01', '장비빨러20'])('닉네임 %s 는 통과', ...);
test.each(['a', '탈퇴한 회원', '가'.repeat(21), 'a_b'])('닉네임 %s 는 실패', ...);
test('비밀번호 7자는 실패, 비밀번호 확인이 다르면 실패', ...);
```

```tsx
// Signup.test.tsx
test('이메일·비밀번호·닉네임만 보낸다', async () => {
  expect(received).toEqual({ email: 'a@b.co', password: 'password1', nickname: '민수' });
});
test('생년월일·성별·전화번호 칸이 없다', () => {});
test('409면 서버의 message를 보인다', async () => {});
test('가입하면 로그인 화면으로 간다', async () => {});
test('/signup/profile 과 /signup/account 주소는 없다', () => {});
```

- [ ] **2단계:** → FAIL.
- [ ] **3단계:** 구현한다. 칸 이름과 오류 문구는 작업 0에서 확정한 것을 쓴다.
- [ ] **4단계:** 전체 통과.
- [ ] **5단계: 커밋** `feat: 회원가입을 이메일·비밀번호·닉네임 한 화면으로 줄임`

### Task 4: 마이페이지 회원 탈퇴

**Files:**

- Modify: `src/pages/MyPage.tsx`, `src/pages/MyPage.styles.ts`, `src/hooks/useAuth.ts`(`useWithdraw`), `src/constants/queryKeys.ts`
- Test: `src/pages/MyPage.test.tsx`

**Interfaces:**

- Consumes: `withdraw()`, `AuthUser.provider`(작업 1).
- Produces:
  - 마이페이지 맨 아래에 "회원 탈퇴"가 있다. `user.provider === 'DEMO'`면 그리지 않는다.
  - 누르면 그 자리에서 확인을 연다(팩 상세의 "이 팩을 지울까요?"와 같은 방식, `PackTop.tsx`). "탈퇴"를 누르면 `withdraw()`를 부른다.
  - 성공하면 `useAuth().logout()`과 같은 정리(받아 둔 팩·후기 목록 버리기 포함)를 하고 홈으로 간다.
  - 실패하면 로그인 상태와 화면을 그대로 두고 실패 문구를 보인다.

- [ ] **1단계: 실패하는 테스트**

```tsx
test('데모 계정에는 회원 탈퇴가 없다', () => {});
test('회원 탈퇴를 누르면 무엇이 지워지고 남는지 보이고, 취소하면 닫힌다', async () => {});
test('탈퇴하면 DELETE /api/auth/me를 부르고 홈으로 가며 로그아웃 상태가 된다', async () => {});
test('탈퇴가 실패하면 로그인 상태가 그대로이고 실패를 알린다', async () => {
  /* server.use 로 403 을 주고, 마이페이지에 남아 있는지와 실패 문구 */
});
```

- [ ] **2단계:** `npx vitest run src/pages/MyPage.test.tsx` → FAIL.
- [ ] **3단계:** 구현한다. 문구와 치수는 작업 0에서 확정한 것을 쓴다.
- [ ] **4단계:** 전체 통과.
- [ ] **5단계: 커밋** `feat: 마이페이지에 회원 탈퇴를 더함`

### Task 5: 개인정보 처리방침 화면

**Files:**

- Create: `src/pages/Privacy.tsx`, `src/pages/Privacy.styles.ts`
- Modify: `src/constants/routePaths.ts`(`privacy: '/privacy'`), `src/router/AppRouter.tsx`, `src/components/common/Footer.tsx`, `src/pages/Signup.tsx`(처리방침 링크), `src/styles/system.test.ts`(`PAGES`)
- Test: `src/pages/Privacy.test.tsx`, `src/components/common/Footer.test.tsx`, `src/pages/Signup.test.tsx`

**Interfaces:**

- Produces: `/privacy`는 로그인 없이 열린다. 본문은 설계 11.1의 일곱 항목(받는 항목, 쓰는 곳, 보관 기간, 맡기는 곳, 국외 이전, 제3자 제공, 연락처)을 작업 0에서 확정한 문장으로 싣는다. 푸터와 가입 화면에서 이 화면으로 가는 링크가 있다.

- [ ] **1단계: 실패하는 테스트**

```tsx
test('로그인 없이 /privacy가 열리고 제목과 일곱 항목이 있다', () => {});
test('푸터의 개인정보 처리방침 링크는 /privacy로 간다', () => {});
test('가입 화면의 개인정보 처리방침 링크는 /privacy로 간다', () => {});
test('문의 링크는 레포를 새 창으로 연다', () => {}); // 지금 있는 테스트, 그대로 통과
```

- [ ] **2단계:** → FAIL.
- [ ] **3단계:** 구현한다. 국외 이전의 서버 지역은 배포 점검표에서 고른 지역으로 적는다. 아직 정해지지 않았으면 이 작업을 배포 점검표 2단계 뒤로 미룬다.
- [ ] **4단계:** 전체 통과.
- [ ] **5단계: 커밋** `feat: 개인정보 처리방침 화면을 더함`

### Task 6: 로컬에서 실제 서버에 붙기

**Files:**

- Modify: `src/api/s3Api.ts`(`x-amz-acl` 헤더 지움), `vite.config.ts`(개발 서버가 `/api`를 `http://localhost:8080`으로 넘김), `.env.example`
- Modify: `docs/renewal-design-3-domain.md`(2장 8의 "서버·네트워크 공부를 겸한다" 구절을 지운다. 목적·근거에 개인 사정을 적지 않는다)
- Test: `src/api/s3Api.test.ts`

**Interfaces:**

- Produces:
  - `uploadToS3`는 `Content-Type` 헤더만 보낸다.
  - `npm run dev`에서 `VITE_USE_MOCK=false`, `VITE_API_URL=`(빈 값)이면 `/api/...` 요청이 로컬 백엔드(`./gradlew bootTestRun`, 8080)로 간다.
  - `.env.example`: `VITE_USE_MOCK=true`, `VITE_API_URL=`, `VITE_KAKAO_CLIENT_ID=`, `VITE_KAKAO_REDIRECT_URI=`(값 없음, 이름만).

- [ ] **1단계: 실패하는 테스트**

```ts
test('사진을 올릴 때 x-amz-acl 헤더를 보내지 않는다', async () => {
  /* msw 로 PUT 을 받아 request.headers.get('x-amz-acl') 가 null, content-type 은 파일의 타입 */
});
```

- [ ] **2단계:** → FAIL.
- [ ] **3단계:** 구현한다. Vite 넘기기는 `server.proxy`에 `'/api': 'http://localhost:8080'`을 더한다.
- [ ] **4단계:** 전체 통과. 백엔드를 로컬에 띄울 수 있으면 `VITE_USE_MOCK=false npm run dev`로 "데모 계정으로 시작" → 팩 올리기 → 후기 쓰기를 브라우저에서 한 번 해 본다.
- [ ] **5단계: 커밋** `chore: 로컬 개발 서버가 /api를 백엔드로 넘기게 하고 쓰지 않는 올리기 헤더를 지움`

### Task 7: Vercel rewrite (배포 점검표 4단계에서)

Railway의 api 서비스 주소가 생긴 뒤에 한다. 브랜치 `chore/vercel-rewrite`, PR 하나.

**Files:**

- Modify: `vercel.json`
- Test: `src/vercelConfig.test.ts`

**Interfaces:**

- Produces: `rewrites`의 첫 규칙이 `{ "source": "/api/:path*", "destination": "<api 서비스 주소>/api/:path*" }`이고, 그 뒤에 지금의 `{ "source": "/(.*)", "destination": "/" }`가 온다.

- [ ] **1단계: 실패하는 테스트**

```ts
test('/api 넘기기가 화면 경로 규칙보다 앞에 있다', () => {
  const { rewrites } = JSON.parse(readFileSync('vercel.json', 'utf8'));
  expect(rewrites[0].source).toBe('/api/:path*');
  expect(rewrites[0].destination).toMatch(/^https:\/\/.+\/api\/:path\*$/);
  expect(rewrites.at(-1)).toEqual({ source: '/(.*)', destination: '/' });
});
```

- [ ] **2단계:** → FAIL.
- [ ] **3단계:** `vercel.json`을 고친다.
- [ ] **4단계:** 전체 통과.
- [ ] **5단계: 커밋** `chore: Vercel이 /api 요청을 백엔드로 넘기게 함`
