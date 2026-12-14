# 캐릭터·브랜드 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 빈 화면, 404 화면, 홈 첫 카드, 탭 아이콘을 새 캐릭터로 채우고 안 쓰는 옛 그림 파일을 지운다.

**Architecture:** 얼굴 그림 두 장(WebP)을 `src/assets`에 넣고, 쓰는 세 곳(`EmptyState`, `ErrorPage`, `Hero`)이 각자 `import`해서 `<img alt="">`로 그린다. 캐릭터 컴포넌트는 만들지 않는다. 홈 카드의 원과 캐릭터는 카드를 덮는 절대 위치 상자 하나에 담고, 그 상자를 컨테이너로 삼아 `cqw`로 카드 폭에 비례해 줄인다.

**Tech Stack:** React 19, TypeScript 5.8, React Router 6, styled-components 6, Vitest + Testing Library.

**Spec:** `docs/renewal-design-11-brand.md`

## Global Constraints

- 브랜치 `feat/brand`(develop `d2e9951`에서). PR 하나로 `develop`에 보낸다. 커밋은 `타입: 한국어 설명`, 꼬리말 없음. 올리기(push)와 PR 만들기는 사용자 확인을 받는다.
- 새 의존성을 더하지 않는다. 서버, 목 서버, 시드는 바꾸지 않는다.
- 문구는 설계 그대로 쓴다: "찾는 페이지가 없어요", "주소가 잘못됐거나 지워진 페이지예요.", "홈으로 돌아가기", "처음 시작하는 사람에게" / "내 장비를 알려 주세요", "팩 올리기". 다른 문구를 지어내지 않는다.
- 글자 크기·색은 `src/styles/system.ts`의 토큰만 쓴다(`fontSize.title2` 24px, `title3` 20px, `body2` 15px, `body3` 14px, `color.text`, `color.textSub`, `color.brandSoft` = `#FCE9DA`).
- 그림은 모두 `alt=""`이고, 늦게 떠도 자리가 흔들리지 않게 `width`·`height` 속성을 단다.
- 각 작업 끝에 `npx tsc -b; npm run lint; npx vitest run`이 통과한다.

## Review Focus

1. 화면 읽기 프로그램이 그림을 읽는 것 → 세 곳의 그림 모두 `alt=""`(작업 1~3 테스트).
2. 그림이 늦게 떠서 글자와 버튼이 밀려 내려가는 것 → `width`·`height` 속성(작업 1, 2 테스트).
3. 네 곳의 404 중 하나만 위치가 다른 것 → 없는 주소 라우트를 감싸개 밖으로 옮기고 브라우저에서 제목 위치를 견준다(작업 2, 5).
4. 좁은 PC(800px)에서 원·캐릭터가 문구를 덮거나 버튼 위로 오는 것 → 버튼이 위, 문구는 덮이지 않음(작업 5).
5. 지운 파일을 아직 어딘가에서 부르는 것 → `npm run build`와 검색(작업 4).

---

### Task 0: 문서 커밋

- [ ] `docs/renewal-design-11-brand.md`와 이 계획을 커밋한다. `docs: 캐릭터·브랜드 설계와 구현 계획`

### Task 1: 빈 화면에 기본 얼굴

**Files:**

- Create: `src/assets/character-base.webp`
- Modify: `src/components/common/EmptyState.tsx`, `EmptyState.styles.ts`
- Test: `src/components/common/EmptyState.test.tsx`

**Interfaces:**

- Produces: `src/assets/character-base.webp`(400×400, 작업 3도 쓴다). 스타일 `Character`(`styled.img`, PC 112px, 휴대폰 88px).

- [ ] **1단계: WebP 만들기.** 원료 `.superpowers/brainstorm/character/hf/ga-base-400full.png`. 아래 변환 페이지를 스크래치패드에 두고 Edge 헤드리스로 연다(파일 접근을 허락해야 캔버스가 막히지 않는다).

```html
<!-- to-webp.html: 주소 # 뒤의 그림을 품질 0.9 WebP로 바꿔 <pre id="out">에 base64로 쓴다 -->
<img id="i" />
<script>
  const img = document.getElementById('i');
  img.onload = () => {
    const c = document.createElement('canvas');
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    c.getContext('2d').drawImage(img, 0, 0);
    const pre = document.createElement('pre');
    pre.id = 'out';
    pre.textContent = 'B64START' + c.toDataURL('image/webp', 0.9).split(',')[1] + 'B64END';
    document.body.appendChild(pre);
  };
  img.src = location.hash.slice(1);
</script>
```

```bash
"/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" --headless=new --disable-gpu --allow-file-access-from-files --virtual-time-budget=5000 \
  --dump-dom "file:///<스크래치패드>/to-webp.html#file:///C:/TEAM17_FE/.superpowers/brainstorm/character/hf/ga-base-400full.png" > dump.txt
grep -o '<pre id="out">B64START[A-Za-z0-9+/=]*B64END' dump.txt | sed 's/.*B64START//; s/B64END//' | base64 -d > src/assets/character-base.webp
```

Expected: 약 20KB(시험에서 20,220바이트), 파일 앞 12바이트가 `RIFF....WEBP`.

- [ ] **2단계: 실패하는 테스트.** 지금의 "그림은 그리지 않는다" 테스트를 바꾼다.

```tsx
test('EmptyState는 기본 얼굴, 문구, 넘긴 버튼을 차례로 그린다');
// img: src에 'character-base', alt="", width="112", height="112"
// img가 문구보다 앞(img.compareDocumentPosition(message) & DOCUMENT_POSITION_FOLLOWING)
// 버튼 '후기 남기기'가 있다
test('버튼 없이도 그린다'); // 그대로
```

- [ ] **3단계:** `npx vitest run src/components/common/EmptyState.test.tsx` → FAIL(그림 없음).
- [ ] **4단계: 구현.** 문구 위에 `<Character src={characterBase} alt="" width={112} height={112} />`. 스타일은 `width: 112px; height: 112px`, `media.mobile`에서 88px. `Wrap`의 간격(14px)과 문구는 그대로. "캐릭터는 브랜드 단계에서 넣는다" 주석을 지우고 첫 줄 주석은 남긴다.
- [ ] **5단계:** `npx tsc -b; npm run lint; npx vitest run` → PASS.
- [ ] **6단계: 커밋** `feat: 빈 화면에 캐릭터 기본 얼굴을 넣음`

### Task 2: 404 화면

**Files:**

- Create: `src/assets/character-lost.webp`, `src/pages/404Page.test.tsx`
- Modify: `src/pages/404Page.tsx`, `src/router/AppRouter.tsx`
- Modify (문구만): `src/pages/MemberPage.test.tsx`, `PackDetailPage.test.tsx`, `PackEditPage.test.tsx`, `Signup.test.tsx`, `src/router/AppRouter.test.tsx`
- Delete: `src/assets/errorimage.png`

**Interfaces:**

- Consumes: `ButtonLink`(`variant="primary" size="lg"`), `ROUTE_PATHS.home`.
- Produces: `ErrorPage`의 기본 내보내기와 이름은 그대로(부르는 세 페이지와 라우터는 고치지 않는다).

- [ ] **1단계: WebP 만들기.** 작업 1의 방법으로 `hf/ga-lost-400full.png` → `src/assets/character-lost.webp`. Expected 약 23KB.
- [ ] **2단계: 실패하는 테스트** (`404Page.test.tsx`, `renderWithProviders(<ErrorPage />)`)

```tsx
test('헤매는 얼굴, 제목, 설명, 홈으로 가는 링크를 그린다');
// heading level 1 '찾는 페이지가 없어요'
// getByText('주소가 잘못됐거나 지워진 페이지예요.')
// link '홈으로 돌아가기' href '/'
// img: src에 'character-lost', alt="", width="160", height="160"
```

그리고 다섯 테스트 파일의 `'404 Error!!!'`를 `'찾는 페이지가 없어요'`로 바꾼다(`MemberPage.test.tsx`는 `NOT_FOUND` 상수 하나).

- [ ] **3단계:** `npx vitest run src/pages src/router` → 404를 보는 테스트가 모두 FAIL.
- [ ] **4단계: 구현.** `ErrorPage`를 설계 6.2 표대로 다시 쓴다. 스타일은 지금처럼 같은 파일에 둔다.
  - `Wrap`: 세로 가운데 정렬, `padding: 72px 16px 104px`, 휴대폰 `48px 16px 72px`. 회색 바탕·`height: 100vh`·`tokens` import를 없앤다.
  - 그림 160px(휴대폰 128px) → 제목 PC 20px·휴대폰 16px → 설명 8px → 버튼 PC 28px·휴대폰 24px(각 요소의 `margin-top`).
  - 제목 `h1` `fontSize.title2`, `fontWeight.extrabold`, `color.text`, 휴대폰 `title3`. 설명 `p` `fontSize.body2`, `color.textSub`, 휴대폰 `body3`. 둘 다 `margin: 0`에서 시작.
  - 버튼 `<ButtonLink to={ROUTE_PATHS.home} variant="primary" size="lg">홈으로 돌아가기</ButtonLink>`. `useNavigate`를 없앤다.
  - `AppRouter.tsx`: `<Route path="*" element={<ErrorPage />} />`를 `LegacyPageContainer` 묶음 밖, `Layout` 묶음의 맨 끝으로 옮긴다.
  - `errorimage.png`를 지운다.
- [ ] **5단계:** `npx tsc -b; npm run lint; npx vitest run` → PASS.
- [ ] **6단계: 커밋** `feat: 404 화면을 캐릭터와 디자인 시스템 값으로 바꿈`

라우트 옮김은 이름으로 잡을 단서가 없어 테스트로 묶지 않는다. 작업 5에서 브라우저로 위치를 견준다.

### Task 3: 홈 첫 카드

**Files:**

- Modify: `src/components/home/Hero.tsx`, `Hero.styles.ts`
- Test: `src/components/home/Hero.test.tsx`

**Interfaces:**

- Consumes: 작업 1의 `src/assets/character-base.webp`.
- Produces: 스타일 `SideArt`, `SideCircle`, `SideCharacter`. `SideDeco`는 지운다.

- [ ] **1단계: 실패하는 테스트** (지금 두 테스트는 그대로 둔다)

```tsx
test('카드 문구는 "처음 시작하는 사람에게 / 내 장비를 알려 주세요"다');
// getByText('처음 시작하는 사람에게내 장비를 알려 주세요') (줄바꿈은 <br>), queryByText(/꿀템/) === null
test('카드의 캐릭터는 숨긴 장식이다');
// img: src에 'character-base', alt="", closest('[aria-hidden="true"]') !== null
```

- [ ] **2단계:** `npx vitest run src/components/home/Hero.test.tsx` → 새 테스트 FAIL.
- [ ] **3단계: 구현.**
  - 문구를 바꾸고, `SideDeco`(렌치) 자리에 `<SideArt aria-hidden="true"><SideCircle /><SideCharacter src={characterBase} alt="" width={190} height={190} /></SideArt>`.
  - `SideText`: `font-size: ${fontSize.title2}`, 휴대폰 `fontSize.body1`. `SideLink`: `fontSize.body2`, 휴대폰 `fontSize.body3`. 높이·바탕·`z-index: 1`은 그대로.
  - `SideArt`: `position: absolute; inset: 0; container-type: inline-size; pointer-events: none;` 휴대폰 `display: none`. 카드(`Side`)에는 테두리가 없어 이 상자의 폭이 곧 카드 폭이다. 넘친 부분은 `Side`의 `overflow: hidden`이 자른다.
  - 아래 값은 모두 카드 폭 358px 기준값 × `100cqw / 358`로 쓴다(예: `calc(100cqw * 250 / 358)`). 358px보다 넓어질 일은 없어(1440px 이상에서 358px) 상한을 두지 않는다.
    - `SideCircle`: 지름 250, `right: -36`, `bottom: -44`, `border-radius: 50%`, `background: color.brandSoft`.
    - `SideCharacter`: 폭·높이 190, `right: 4`, `bottom: -2`.
- [ ] **4단계:** `npx tsc -b; npm run lint; npx vitest run` → PASS.
- [ ] **5단계: 커밋** `feat: 홈 첫 카드에 새 문구와 캐릭터를 넣음`

### Task 4: 탭 아이콘과 안 쓰는 그림 정리

**Files:**

- Create: `public/favicon.svg`(`.superpowers/brainstorm/character/mini-v3.svg`를 그대로 복사)
- Modify: `index.html`
- Delete: `public/vite.svg`, `src/assets/404.png`, `tools.png`, `example.jpg`, `homeBaking.jpg`, `CategoryIcon.svg`, `CommunityIcon.svg`, `PlaceIcon.svg`, `icon-bookmark.svg`, `icon-heart.svg`, `icon-message-circle.svg`, `icon-users.svg`

- [ ] **1단계:** `index.html`의 `href="/vite.svg"`를 `href="/favicon.svg"`로 바꾸고, 파일을 복사하고 지운다. `<title>`은 그대로.
- [ ] **2단계: 확인**
  - `grep -rnE "vite\.svg|404\.png|tools\.png|example\.jpg|homeBaking|CategoryIcon|CommunityIcon|PlaceIcon|icon-(bookmark|heart|message-circle|users)|errorimage" src index.html` → 결과 없음.
  - `ls src/assets` → `character-base.webp`, `character-lost.webp`, `defaultProfile.png`, `icon-eye-off.svg`, `icon-eye.svg`, `kakao.svg`만 남는다.
  - `npx tsc -b; npm run lint; npx vitest run; npm run build` → PASS, `dist/index.html`에 `/favicon.svg`.
- [ ] **3단계: 커밋** `chore: 탭 아이콘을 캐릭터 얼굴로 바꾸고 안 쓰는 그림을 지움`

### Task 5: 브라우저 확인

목 모드(`jangbibbal-dev`)에서 본다. 확인하지 못한 것은 PR에 적는다.

- [ ] 홈 첫 카드를 1440·1280·1024·800px에서 본다: 원과 캐릭터가 카드 폭을 따라 줄고, 버튼이 그 위에 오고, 문구를 덮지 않는다. 390px에서는 한 줄 카드에 원·캐릭터가 없다.
- [ ] 404 네 곳(`/nope`, `/starterpack/999999`, 로그인 뒤 `/starterpack/999999/edit`, `/members/999999`)에서 제목의 화면 위치(`getBoundingClientRect().top`)가 같다. 390px에서도 한 번 본다.
- [ ] 빈 화면이 나오는 곳 하나에서 얼굴이 문구 위 112px(390px에서 88px)이다.
- [ ] 탭 아이콘: `/favicon.svg`가 200으로 오고 `link[rel=icon]`이 그것을 가리킨다.
