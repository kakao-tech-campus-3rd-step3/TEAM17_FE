# 카드에서 저장 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 팩 카드의 사진 오른쪽 아래에 저장 버튼을 두어, 카드가 보이는 모든 곳에서 상세에 들어가지 않고 저장하고 푼다.

**Architecture:** `PackCard`의 바깥을 `div`로 감싸고 그 안에 지금의 링크와 새 버튼을 형제로 둔다(링크 안에 버튼을 넣지 않는다). 버튼은 상세의 저장이 쓰는 `useStarterPackBookmark`와 `useRequireLogin`을 그대로 부른다. 목록 쿼리의 값은 그 훅이 이미 바꾼다.

**Tech Stack:** React 19, TypeScript 5.8, React Router 6, TanStack Query 5, styled-components 6, MSW 2, Vitest + Testing Library.

**Spec:** `docs/renewal-design-10-card-save.md`

## Global Constraints

- 브랜치 `feat/card-save`(develop에서). PR 하나로 `develop`에 보낸다. 커밋은 `타입: 한국어 설명`, 꼬리말 없음. 올리기(push)와 PR 만들기는 사용자 확인을 받는다.
- 서버, 목 서버, 시드는 바꾸지 않는다.
- 카드의 다른 값(크기, 간격, 글자, 정보 순서, 링크의 이름)은 바꾸지 않는다. 지금의 `PackCard.test.tsx`는 고치지 않고 통과해야 한다.
- 색·둥글기는 `src/styles/system.ts`의 토큰만 쓴다. 주황(`brand`)을 쓰지 않는다.
- 치수(설계 5장): 원 34px·아이콘 18px·사진 안쪽 12px, 휴대폰 28px·16px·8px. 누르는 자리는 사방 5px(휴대폰 8px) 넓힌다.
- 버튼 이름은 `"{팩 이름} 저장"`. 다른 문구를 지어내지 않는다.
- 각 작업 끝에 `npx tsc -b`, `npm run lint`, `npx vitest run`이 통과한다.

## Review Focus

1. 버튼을 눌렀을 때 카드의 링크가 같이 눌려 상세로 가는 것 → 버튼은 링크의 자손이 아니다(작업 1).
2. 로그인하지 않고 누르는 것 → 요청을 보내지 않고 로그인 화면으로 간다(작업 1).
3. 마이페이지 "저장한 팩" 탭에서 푸는 것 → 그 카드가 목록에서 빠지고 탭의 수가 준다. 다른 카드는 그대로다(작업 2).
4. 저장 요청이 실패하는 것 → 눌림과 수가 원래대로 돌아온다(작업 2).
5. 세션 확인이 끝나기 전에 누르는 것 → 아무 일도 하지 않는다(`useRequireLogin`의 기존 동작, 작업 1).

---

### Task 1: 카드에 저장 버튼

**Files:**

- Modify: `src/components/pack/PackCard.tsx`, `src/components/pack/PackCard.styles.ts`
- Test: `src/components/pack/PackCard.test.tsx`

**Interfaces:**

- Consumes: `useStarterPackBookmark(id)`의 `toggleBookmark`, `useRequireLogin()`, `pack.isBookmarked`.
- Produces:
  - `PackCard`의 구조: `Wrap(div)` > `Card(Link, 지금 내용 그대로)` + `Save(button)`.
  - `Save`: `type="button"`, `aria-label={`${pack.name} 저장`}`, `aria-pressed={pack.isBookmarked}`, `onClick={() => requireLogin(toggleBookmark)}`.
  - 스타일 `Wrap`(`position: relative; min-width: 0`), `Save`. `Card`의 `min-width: 0`은 `Wrap`으로 옮긴다.

`Save`의 자리: 버튼이 링크의 형제라서 사진이 아니라 `Wrap`을 기준으로 놓는다. 사진은 카드 맨 위의 정사각이므로 사진의 아래 끝은 카드 폭만큼 내려온 곳이다. `position: absolute; top: 0; right: 12px; margin-top: calc(100% - 46px)`로 둔다(절대 위치 요소의 `margin-top` 퍼센트는 감싼 요소의 폭이 기준이다. 46 = 원 34 + 여백 12). 휴대폰은 `right: 8px; margin-top: calc(100% - 36px)`.

- [ ] **1단계: 실패하는 테스트** (`PackCard.test.tsx`에 더한다. 로그인은 `signInMock`, 요청은 `server.events`로 본다)

```tsx
test('저장 버튼은 팩 이름을 달고 카드 링크 밖에 있다');
// getByRole('button', { name: `${pack2.name} 저장` }), button.closest('a') === null, 링크는 여전히 하나
test('저장한 팩이면 눌린 상태다');
// isBookmarked: true → aria-pressed="true", false → "false"
test('로그인한 회원이 누르면 저장 요청을 보낸다');
// POST /api/starterPack/packs/{id}/bookmark 한 번 (주소는 src/api의 toggleStarterPackBookmark 그대로)
test('로그인하지 않고 누르면 요청 없이 로그인 화면으로 간다');
```

- [ ] **2단계:** `npx vitest run src/components/pack/PackCard.test.tsx` → 새 테스트 FAIL(버튼 없음).
- [ ] **3단계:** 구현한다.
- [ ] **4단계:** `npx tsc -b; npm run lint; npx vitest run` → PASS.
- [ ] **5단계: 커밋** `feat: 팩 카드에서 바로 저장하는 버튼을 더함`

### Task 2: 목록에서 눌렀을 때의 화면

**Files:**

- Test: `src/pages/HobbyPackListPage.test.tsx`, `src/pages/MyPage.test.tsx`
- Modify: 테스트가 드러내는 문제가 있을 때만 `src/hooks/useStarterPacks.ts`

- [ ] **1단계: 테스트**

```tsx
// HobbyPackListPage.test
test('카드의 저장을 누르면 그 카드가 눌린 상태가 되고 저장 수가 1 는다');
test('저장 요청이 실패하면 눌림과 수가 원래대로 돌아온다'); // POST 를 500으로 바꿔서
// MyPage.test
test('저장한 팩 탭에서 저장을 풀면 그 카드가 빠지고 탭의 수가 준다');
```

- [ ] **2단계:** `npx vitest run src/pages/HobbyPackListPage.test.tsx src/pages/MyPage.test.tsx`. 통과하면 훅이 이미 맞게 동작하는 것이다(작업 1이 만든 동작을 지키는 테스트로 둔다). 실패하면 원인을 찾아 훅을 고친다.
- [ ] **3단계:** `npx tsc -b; npm run lint; npx vitest run` → PASS.
- [ ] **4단계: 커밋** `test: 목록과 마이페이지에서 카드 저장이 화면에 반영되는지 확인`

### Task 3: 브라우저 확인

- [ ] 목 모드(`jangbibbal-dev`)에서 1280px과 390px로 본다: 홈의 카드에서 저장 → 눌림과 수, 마이페이지 "저장한 팩"에 보임, 거기서 풀면 빠짐, 버튼을 눌러도 상세로 가지 않음, 키보드 Tab으로 링크 다음에 버튼에 초점, 로그아웃 상태에서 누르면 로그인 화면.
- [ ] 버튼의 자리를 숫자로 확인한다: 원의 오른쪽·아래가 사진 끝에서 12px(390px에서는 8px), "구성품" 알약과 위아래 위치가 같다.
- [ ] 확인하지 못한 것은 PR에 적는다(사진이 있는 팩 위의 모습).
