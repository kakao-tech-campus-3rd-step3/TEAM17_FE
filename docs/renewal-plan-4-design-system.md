# 장비빨 리뉴얼 4단계: 디자인 시스템 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 색 역할·크기 토큰과 공용 컴포넌트(버튼, 토글 알약, 정렬 토글, 입력칸, 섹션 제목)를 만들고, 홈·목록·상세·GNB·푸터의 색을 새 규칙으로 옮기고, 개발용 쇼케이스 페이지를 둔다.

**Architecture:** 새 토큰은 `src/styles/system.ts` 한 파일에 두고 화면 코드는 역할 이름으로 색을 쓴다. 공용 컴포넌트는 `src/components/common`에 styled-components로 만든다. 지금 화면은 색과 모바일 기준만 토큰으로 옮기고 크기 숫자는 건드리지 않는다. 옮긴 파일에 토큰을 거치지 않은 색이 남지 않는지는 테스트 하나가 지킨다.

**Tech Stack:** Vite 7, React 19, TypeScript 5.8, React Router 6, styled-components 6, Vitest 5, Testing Library(React, jest-dom), jsdom.

**Spec:** `docs/renewal-design-4-design-system.md`. 화면 규칙은 `docs/renewal-design-2-screens.md`가 그대로 살아 있고, 둘이 다르면 앞의 문서를 따른다.

## Global Constraints

- **의존성**: 새 패키지를 넣지 않는다. `@testing-library/user-event`가 없으니 `fireEvent`를 쓴다.
- **폴더·파일**: `PascalCase.tsx` + 같은 자리의 `.styles.ts`(named export). `.tsx` 파일은 컴포넌트만 export한다(react-refresh). 상수·함수·타입 값은 `.ts`에 둔다.
- **TypeScript**: 타입만 가져올 때 `import type`. `enum` 금지. lib는 ES2022다. 테스트 파일도 `tsc -b`로 검사된다.
- **테스트 환경**: 기본은 node. 컴포넌트를 그리는 `*.test.tsx`는 첫 줄에 `// @vitest-environment jsdom`을 두고 `@/test/renderWithProviders`의 `renderWithProviders`로 그린다.
- **색 값**(스펙 5.2 그대로): `brand #FF6400`, `brandHover #E55A00`, `brandPressed #CC4F00`, `text #1C1C1C`, `textSub #6B6B6B`, `textHint #A0A0A0`, `onFill #FFFFFF`, `surface #FFFFFF`, `surfaceSub #F2F2F0`, `surfaceSubHover #E8E8E5`, `line #E8E8E5`, `lineStrong #D4D4D0`, `barSub #BDBDB8`, `danger #D92D20`, `brandSoft #FCE9DA`.
- **지금 화면의 크기는 바꾸지 않는다**: 글자 크기, 간격, 모서리 숫자는 그대로 둔다. 바뀌는 것은 스펙 5.3의 색과 8.1의 버튼 치수 두 곳뿐이다.
- **hover는 `@media (hover: hover)` 안에 둔다.** 터치 화면에서 눌렀던 요소가 hover 모양으로 남지 않게 한다.
- **화면 문구**: 새 문구를 지어내지 않는다. 안내 문구와 `alert()`를 쓰지 않는다. 쇼케이스 페이지의 보기용 글자는 예외다(배포본에 들어가지 않는다).
- **2단계 규칙 유지**: 화면 뿌리의 `line-height: normal`, `word-break: keep-all`, 숫자 폭 고정, 사용자 글의 `overflow-wrap: anywhere`, 쓰기 동작의 `useRequireLogin`, 오류 화면을 보이는 조건.
- **포맷**: 커밋 전에 바뀐 파일을 `npx prettier --check`로 본다.
- **커밋**: `타입: 한국어 설명`. 트레일러(Co-Authored-By 등)를 넣지 않는다. 테스트는 그 코드와 같은 커밋에 넣는다. 모든 커밋에서 `npm test`, `npx tsc -b`, `npm run lint`가 통과한다.
- **공개 저장소**: 시안 HTML, 상품 사진, 실제 사람의 닉네임을 커밋하지 않는다.

## Review Focus

스펙이 말하지 않지만 쓰는 사람이 만날 입력과 상황이다. 각 줄의 검사는 괄호 안 Task에 들어 있다.

1. **보내는 중인 버튼을 다시 누른다.** 두 번 보내지지 않고 버튼 폭이 흔들리지 않아야 한다. (Task 2 테스트, Task 11 브라우저 확인)
2. **입력칸에 `error=""`나 한도를 넘는 글자, 값이 없는 상태가 온다.** 빈 오류 문구는 오류가 아니고, 한도를 넘으면 글자 수가 그 사실을 알리고, 값이 없으면 `0/한도`다. (Task 4 테스트)
3. **터치 화면에서 버튼을 누른 뒤 hover 모양이 남는다.** 남지 않아야 한다. (Task 2·3 구현 규칙, Task 11 브라우저 확인)
4. **320px 폭의 팩 상세.** 좌우 여백이 22px에서 24px이 되어도 저장·좋아요·공유가 한 줄에 들어야 한다. (Task 11 브라우저 확인)
5. **가로로 스크롤되는 조건 알약 줄에서 키보드 포커스 테두리.** 잘리지 않아야 한다. 테두리 2px에 띄움 2px이라 지금 칸 안쪽 여백 4px과 같다. (Task 11 브라우저 확인)

## 파일 구조

| 파일                                                                                                                                                                  | 하는 일                                         |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| `src/styles/system.ts` (새로)                                                                                                                                         | 색 역할, 글자, 간격, 모서리, 화면 폭 토큰       |
| `src/styles/system.test.ts` (새로)                                                                                                                                    | 옮긴 파일에 토큰을 거치지 않은 색이 없는지 검사 |
| `src/styles/GlobalStyle.ts`                                                                                                                                           | 포커스 테두리 한 줄                             |
| `src/components/common/Button.tsx`, `Button.styles.ts`, `Button.test.tsx` (새로)                                                                                      | 버튼, 링크 버튼, 보내는 중 고리                 |
| `src/components/common/Toggle.tsx`, `Toggle.styles.ts`, `Toggle.test.tsx` (새로)                                                                                      | 토글 알약, 정렬 토글                            |
| `src/components/common/TextField.tsx`, `TextField.styles.ts`, `TextField.test.tsx` (새로)                                                                             | 입력칸(한 줄, 여러 줄)                          |
| `src/components/common/Section.styles.ts` (옮김)                                                                                                                      | 홈의 `HomeSection.styles.ts`를 옮긴 섹션 틀     |
| `src/components/common/ErrorUI.tsx`, `Skeleton.styles.ts`                                                                                                             | 모양만 바꿈                                     |
| `src/pages/dev/DesignShowcase.tsx`, `DesignShowcase.styles.ts`, `DesignShowcase.test.tsx` (새로)                                                                      | 쇼케이스 페이지                                 |
| `src/router/AppRouter.tsx`                                                                                                                                            | 개발 서버에서만 `/dev/design`                   |
| 홈·목록·상세·GNB·푸터의 `.styles.ts`와 `Hero.tsx`, `HobbyVisual.tsx`, `PackCard.tsx`, `PackTop.tsx`, `PackComments.tsx`, `HobbyPackListPage.tsx`, `HobbyPackRows.tsx` | 색 옮기기, 공용 컴포넌트로 바꾸기               |

---

### Task 1: 토큰, 포커스 테두리, 색 검사

**Files:**

- Create: `src/styles/system.ts`, `src/styles/system.test.ts`
- Modify: `src/styles/GlobalStyle.ts`

**Interfaces:**

- Produces:

```ts
// src/styles/system.ts
export const color: {
  brand;
  brandHover;
  brandPressed;
  text;
  textSub;
  textHint;
  onFill;
  surface;
  surfaceSub;
  surfaceSubHover;
  line;
  lineStrong;
  barSub;
  danger;
  brandSoft;
}; // 값은 Global Constraints. brand·text·brandSoft는 tokens.palette의 orange·ink·board를 가리킨다
export const fontSize: {
  display: '32px';
  title1: '30px';
  title2: '24px';
  title3: '20px';
  title4: '18px';
  body1: '16px';
  body2: '15px';
  body3: '14px';
  caption: '13px';
  micro: '12px';
};
export const fontWeight: { medium: 500; semibold: 600; bold: 700; extrabold: 800; black: 900 };
export const space: {
  4: '4px';
  8: '8px';
  12: '12px';
  16: '16px';
  20: '20px';
  24: '24px';
  28: '28px';
  40: '40px';
  48: '48px';
  64: '64px';
};
export const radius: {
  pill: '999px';
  card: '28px';
  cardMobile: '20px';
  panel: '24px';
  field: '14px';
  chip: '26%';
  circle: '50%';
};
export const media: { mobile: '@media (max-width: 768px)'; hover: '@media (hover: hover)' };
export const layout: { frameMax: '1360px'; gutter: '40px'; gutterMobile: '16px' };
```

- [ ] **Step 1: 색 검사 테스트를 쓴다** (`src/styles/system.test.ts`, node 환경)

검사 대상은 아래 범위의 파일 중 `.test.`가 아닌 것이다. 파일을 읽는 방법은 `fs`든 `import.meta.glob(..., { query: '?raw' })`든 좋다.

- `src/components/common/{Header,Footer,Section,Skeleton,Button,Toggle,TextField}.styles.ts`, `src/components/common/ErrorUI.tsx`
- `src/components/{home,pack,packdetail}/*.styles.ts`, `src/components/home/Hero.tsx`, `src/components/pack/HobbyVisual.tsx`
- `src/pages/{Home,HobbyPackListPage,PackDetailPage}.styles.ts`, `src/pages/dev/*.styles.ts`

```ts
// 아직 옮기지 않은 파일. Task마다 줄어들고 Task 11에서 빈 배열이 된다.
const PENDING: string[] = [
  /* 지금 범위에 있는 파일 전부 */
];
// 히어로는 브랜드 면이라 그 자리에만 있는 색 두 개를 남긴다.
const ALLOWED: Record<string, string[]> = {
  'src/components/home/Hero.styles.ts': ['#b8642a', 'rgba(255, 255, 255, 0.18)'],
};

test.each(files)('%s에 토큰을 거치지 않은 색이 없다', (path) => {
  // 금지: /#[0-9a-fA-F]{3,8}\b/, /rgba?\(/, 'tokens.colors.', "'@media (max-width: 768px)'"
  // ALLOWED에 적힌 문자열은 지우고 본다. PENDING에 있는 파일은 건너뛴다.
  expect(found).toEqual([]);
});

test('범위에 없는 파일이 PENDING에 남아 있지 않다', () => {
  expect(PENDING.filter((path) => !files.includes(path))).toEqual([]);
});

test('색 역할 값이 스펙과 같다', () => {
  expect(color).toEqual({ brand: '#FF6400' /* …Global Constraints의 15개 */ });
});
```

- [ ] **Step 2: 돌려서 실패를 본다**

Run: `npx vitest run src/styles/system.test.ts`
Expected: FAIL (`@/styles/system`이 없다)

- [ ] **Step 3: `src/styles/system.ts`를 쓴다.** 위 Interfaces 그대로, 전부 `as const`.

- [ ] **Step 4: 포커스 테두리를 `GlobalStyle.ts`에 넣는다.**

```css
a:focus-visible, button:focus-visible, summary:focus-visible, [tabindex]:focus-visible {
  outline: 2px solid ${color.text};
  outline-offset: 2px;
}
```

입력칸(`input`, `textarea`)은 넣지 않는다. 입력칸의 초점 모양은 Task 4가 정한다.

- [ ] **Step 5: 돌려서 통과를 본다**

Run: `npx vitest run src/styles/system.test.ts && npx tsc -b`
Expected: PASS

- [ ] **Step 6: 커밋** `feat: 디자인 시스템 토큰과 색 검사 추가`

---

### Task 2: 버튼

**Files:**

- Create: `src/components/common/Button.tsx`, `Button.styles.ts`, `Button.test.tsx`

**Interfaces:**

- Consumes: `color`, `fontSize`, `fontWeight`, `radius`, `media` (Task 1)
- Produces:

```ts
// Button.styles.ts
export type ButtonVariant = 'primary' | 'solid' | 'outline' | 'text';
export type ButtonSize = 'lg' | 'md' | 'sm';

// Button.tsx
export function Button(
  props: {
    variant?: ButtonVariant; // 기본 'solid'
    size?: ButtonSize; // 기본 'md'. variant가 'text'면 무시한다
    loading?: boolean;
  } & React.ComponentPropsWithRef<'button'>
): JSX.Element;

export function ButtonLink(
  props: {
    variant?: ButtonVariant;
    size?: ButtonSize;
  } & import('react-router-dom').LinkProps
): JSX.Element;
```

치수와 색은 스펙 8.1의 두 표 그대로다. 공통: `display: inline-flex`, 가운데 정렬, `gap: 8px`, `border-radius: 999px`, `white-space: nowrap`, `cursor: pointer`, `text-decoration: none`. `outline` 말고는 테두리가 없다. `text` 모양은 높이 28px, 여백 0, 13px 굵기 600, `gap: 4px`.

- [ ] **Step 1: 테스트를 쓴다**

```tsx
test('꺼진 버튼은 눌러도 동작하지 않는다', () => {
  const onClick = vi.fn();
  renderWithProviders(
    <Button disabled onClick={onClick}>
      등록
    </Button>
  );
  fireEvent.click(screen.getByRole('button', { name: '등록' }));
  expect(onClick).not.toHaveBeenCalled();
});

test('보내는 중인 버튼은 이름을 지키고, 바쁘다고 알리고, 눌러도 동작하지 않는다', () => {
  const onClick = vi.fn();
  renderWithProviders(
    <Button loading onClick={onClick}>
      등록
    </Button>
  );
  const button = screen.getByRole('button', { name: '등록' });
  expect(button).toHaveAttribute('aria-busy', 'true');
  expect(button).toBeDisabled();
  fireEvent.click(button);
  expect(onClick).not.toHaveBeenCalled();
});

test('보내는 중이 아니면 aria-busy를 달지 않는다', () => {
  renderWithProviders(<Button>등록</Button>);
  expect(screen.getByRole('button')).not.toHaveAttribute('aria-busy');
});

test('aria-pressed와 type을 그대로 넘긴다', () => {
  renderWithProviders(
    <Button type="submit" aria-pressed>
      저장
    </Button>
  );
  const button = screen.getByRole('button', { name: '저장' });
  expect(button).toHaveAttribute('aria-pressed', 'true');
  expect(button).toHaveAttribute('type', 'submit');
});

test('ButtonLink는 링크다', () => {
  renderWithProviders(<ButtonLink to="/pack-writing">내 조합 올리기</ButtonLink>);
  expect(screen.getByRole('link', { name: '내 조합 올리기' })).toHaveAttribute(
    'href',
    '/pack-writing'
  );
});
```

- [ ] **Step 2: 돌려서 실패를 본다** — `npx vitest run src/components/common/Button.test.tsx`, FAIL(모듈 없음)

- [ ] **Step 3: 구현한다**

- `Button`은 `disabled={disabled || loading}`, `aria-busy={loading || undefined}`를 준다. `type`의 기본값을 정하지 않는다(부르는 쪽이 준다).
- 보내는 중: 자식을 `opacity: 0`인 span으로 감싸 자리를 지키고(접근성 이름이 남는다), 그 위 가운데에 16px 고리를 `position: absolute`로 둔다. 고리는 `currentColor` 2px 테두리의 한쪽을 투명하게 한 원이고 0.8초에 한 바퀴 돈다. `@media (prefers-reduced-motion: reduce)`에서는 돌지 않는다.
- 꺼짐: `&:disabled:not([aria-busy='true']) { opacity: 0.4; }`, `&:disabled { cursor: default; }`.
- hover는 `${media.hover}` 안에서 `&:hover:not(:disabled)`, 눌림은 `&:active:not(:disabled)`.
- `&[aria-pressed='true'] svg { fill: currentColor; }`.
- `ButtonLink`는 같은 스타일을 `styled(Link)`에 입힌다. 모양 props는 `$variant`, `$size`로 넘겨 DOM에 새지 않게 한다.

- [ ] **Step 4: 돌려서 통과를 본다** — 같은 명령, PASS. `npx tsc -b`, `npm run lint`도 본다.

- [ ] **Step 5: 커밋** `feat: 공용 버튼 추가`

---

### Task 3: 토글 알약과 정렬 토글

**Files:**

- Create: `src/components/common/Toggle.tsx`, `Toggle.styles.ts`, `Toggle.test.tsx`

**Interfaces:**

- Produces:

```ts
// 조건 알약. pressed를 aria-pressed로 낸다.
export function TogglePill(
  props: { pressed: boolean } & React.ComponentPropsWithRef<'button'>
): JSX.Element;
// 정렬 토글의 바탕. role="group". aria-label은 부르는 쪽이 준다.
export function SegmentedGroup(props: React.ComponentPropsWithRef<'div'>): JSX.Element;
export function SegmentedOption(
  props: { pressed: boolean } & React.ComponentPropsWithRef<'button'>
): JSX.Element;
```

치수와 상태는 스펙 8.2, 8.3 그대로다. `TogglePill`은 `white-space: nowrap`, 모바일에서 `flex: none`. `SegmentedGroup`은 `display: inline-flex`, `padding: 4px`, `border-radius: 999px`, 바탕 `surfaceSub`. 두 버튼 모두 `type="button"`을 기본으로 준다.

- [ ] **Step 1: 테스트를 쓴다**

```tsx
test('TogglePill은 pressed를 aria-pressed로 알리고 누르면 onClick을 부른다', () => {
  const onClick = vi.fn();
  const { rerender } = renderWithProviders(
    <TogglePill pressed={false} onClick={onClick}>
      후기 있는 팩
    </TogglePill>
  );
  const pill = screen.getByRole('button', { name: '후기 있는 팩' });
  expect(pill).toHaveAttribute('aria-pressed', 'false');
  fireEvent.click(pill);
  expect(onClick).toHaveBeenCalledTimes(1);
  rerender(
    <TogglePill pressed onClick={onClick}>
      후기 있는 팩
    </TogglePill>
  );
  expect(pill).toHaveAttribute('aria-pressed', 'true');
});

test('정렬 토글은 group 안에 선택지가 있고 고른 것만 aria-pressed가 true다', () => {
  renderWithProviders(
    <SegmentedGroup aria-label="합계 정렬">
      <SegmentedOption pressed>낮은 순</SegmentedOption>
      <SegmentedOption pressed={false}>높은 순</SegmentedOption>
    </SegmentedGroup>
  );
  const group = screen.getByRole('group', { name: '합계 정렬' });
  expect(within(group).getByRole('button', { name: '낮은 순' })).toHaveAttribute(
    'aria-pressed',
    'true'
  );
  expect(within(group).getByRole('button', { name: '높은 순' })).toHaveAttribute(
    'aria-pressed',
    'false'
  );
});
```

- [ ] **Step 2: 실패를 본다** — `npx vitest run src/components/common/Toggle.test.tsx`
- [ ] **Step 3: 구현한다.** 꺼짐·hover 규칙은 Task 2와 같다.
- [ ] **Step 4: 통과를 본다**
- [ ] **Step 5: 커밋** `feat: 토글 알약과 정렬 토글 추가`

---

### Task 4: 입력칸

**Files:**

- Create: `src/components/common/TextField.tsx`, `TextField.styles.ts`, `TextField.test.tsx`

**Interfaces:**

- Produces:

```ts
export function TextField(
  props: {
    label: string;
    hideLabel?: boolean; // true면 이름표를 visuallyHidden으로 둔다
    error?: string; // 빈 문자열과 undefined는 오류가 아니다
    limit?: number; // 주면 입력칸 아래 오른쪽에 "글자수/한도"를 보인다
    multiline?: boolean; // true면 textarea
    value?: string;
  } & Omit<React.ComponentPropsWithRef<'input'>, 'value'>
): JSX.Element;
```

`limit`은 입력을 막지 않는다(`maxLength`를 달지 않는다). 한도를 넘으면 글자 수 요소에 `data-over="true"`를 주고 색이 `danger`가 된다. 넘었을 때 오류 문구를 보일지는 부르는 화면이 `error`로 정한다. 모양과 상태는 스펙 8.4 그대로다. 초점: `&:focus { outline: none; border-color: ${color.text}; }`.

- [ ] **Step 1: 테스트를 쓴다**

```tsx
test('이름표로 입력칸을 찾는다. 숨긴 이름표도 같다', () => {
  renderWithProviders(
    <>
      <TextField label="팩 이름" />
      <TextField label="한 줄 소개" hideLabel />
    </>
  );
  expect(screen.getByLabelText('팩 이름')).toBeInTheDocument();
  expect(screen.getByLabelText('한 줄 소개')).toBeInTheDocument();
});

test('오류 문구가 있으면 aria-invalid이고 문구가 aria-describedby로 이어진다', () => {
  renderWithProviders(<TextField label="팩 이름" error="오류 문구" />);
  const input = screen.getByLabelText('팩 이름');
  expect(input).toHaveAttribute('aria-invalid', 'true');
  expect(input).toHaveAccessibleDescription(expect.stringContaining('오류 문구'));
});

test('오류 문구가 빈 문자열이면 오류가 아니다', () => {
  renderWithProviders(<TextField label="팩 이름" error="" />);
  expect(screen.getByLabelText('팩 이름')).not.toHaveAttribute('aria-invalid');
});

test('글자 수를 보인다. 값이 없으면 0이다', () => {
  const { rerender } = renderWithProviders(<TextField label="팩 이름" limit={50} />);
  expect(screen.getByText('0/50')).toBeInTheDocument();
  rerender(<TextField label="팩 이름" limit={50} value="캠핑" onChange={() => {}} />);
  expect(screen.getByText('2/50')).toBeInTheDocument();
});

test('한도를 넘으면 글자 수가 그 사실을 표시한다', () => {
  renderWithProviders(<TextField label="팩 이름" limit={3} value="캠핑장비" onChange={() => {}} />);
  expect(screen.getByText('4/3')).toHaveAttribute('data-over', 'true');
});

test('multiline이면 textarea다', () => {
  renderWithProviders(<TextField label="소개" multiline />);
  expect(screen.getByLabelText('소개').tagName).toBe('TEXTAREA');
});
```

- [ ] **Step 2: 실패를 본다** — `npx vitest run src/components/common/TextField.test.tsx`
- [ ] **Step 3: 구현한다.** id는 `useId()`로 만든다. `aria-describedby`에는 있는 것만 넣는다(오류 문구 id, 글자 수 id). 글자 수는 `(value ?? '').length`.
- [ ] **Step 4: 통과를 본다**
- [ ] **Step 5: 커밋** `feat: 공용 입력칸 추가`

---

### Task 5: 섹션 틀 옮기기, 스켈레톤과 오류 화면

**Files:**

- Move: `src/components/home/HomeSection.styles.ts` → `src/components/common/Section.styles.ts`
- Modify: 그 파일을 가져다 쓰는 홈 컴포넌트의 import, `src/components/common/Skeleton.styles.ts`, `src/components/common/ErrorUI.tsx`
- Test: `src/components/common/ErrorUI.test.tsx` (새로)

**Interfaces:**

- Produces: `Section`, `SectionHead`, `SectionTitle` (이름 그대로, 자리만 `@/components/common/Section.styles`)
- `ErrorUI`의 props와 default export는 그대로다.

- [ ] **Step 1: 섹션 틀을 옮긴다.** `git mv` 뒤 import를 고치고 `tokens.palette.ink` → `color.text`, `MOBILE` 상수 → `media.mobile`. `grep -rn "HomeSection.styles" src`가 비어야 한다.

- [ ] **Step 2: 스켈레톤 색을 바꾼다.** 바탕 `color.surfaceSub`, 흐르는 띠 `color.surfaceSubHover`. `@media (prefers-reduced-motion: reduce)`에서 애니메이션을 멈춘다.

- [ ] **Step 3: 오류 화면 테스트를 쓴다**

```tsx
test('종류에 맞는 제목과 문구, 넘긴 동작의 버튼만 보인다', () => {
  const onRetry = vi.fn();
  renderWithProviders(<ErrorUI type="network" onRetry={onRetry} />);
  expect(screen.getByRole('heading', { name: '네트워크 연결 오류' })).toBeInTheDocument();
  expect(screen.getByText('인터넷 연결을 확인해주세요.')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: '다시 시도' }));
  expect(onRetry).toHaveBeenCalledTimes(1);
  expect(screen.queryByRole('button', { name: '홈으로' })).toBeNull();
});

test('message를 주면 기본 문구 대신 보인다', () => {
  renderWithProviders(<ErrorUI type="unknown" message="직접 준 문구" />);
  expect(screen.getByText('직접 준 문구')).toBeInTheDocument();
});
```

- [ ] **Step 4: 통과하는지 본다.** 지금 코드로도 통과해야 한다(모양을 바꾸는 동안 동작을 지키는 테스트다).

- [ ] **Step 5: 오류 화면 모양을 바꾼다.** 종류별 색 상자 네 개를 없애고 상자 하나(`padding: 40px 0 20px`, 가운데 정렬, 바탕·테두리 없음)로 둔다. 제목 20px 굵기 800 `color.text`, 문구 15px `color.textSub`, 인라인 `style={{ color }}`를 지운다. 버튼은 `Button`으로 바꾼다: "다시 시도"와 "로그인하기"는 `variant="solid" size="md"`, "홈으로"는 `variant="outline" size="md"`. `tokens.colors` import가 남지 않는다.

- [ ] **Step 6: `PENDING`에서 `home/HomeSection.styles.ts`(옮겨서 없어진 경로), `Skeleton.styles.ts`, `ErrorUI.tsx`를 뺀다.** `npm test && npx tsc -b && npm run lint` PASS.

- [ ] **Step 7: 커밋** 둘로 나눈다. `refactor: 홈 섹션 틀을 공용으로 옮김`, `style: 스켈레톤과 오류 화면을 새 색 규칙으로 바꿈`

---

### Task 6: 쇼케이스 페이지

**Files:**

- Create: `src/pages/dev/DesignShowcase.tsx`, `DesignShowcase.styles.ts`, `DesignShowcase.test.tsx`
- Modify: `src/router/AppRouter.tsx`

**Interfaces:**

- Consumes: Task 1~5의 모든 export
- Produces: default export `DesignShowcase`, 경로 `/dev/design`

- [ ] **Step 1: 테스트를 쓴다**

```tsx
test('색 역할 15개의 이름과 값을 보인다', () => {
  renderWithProviders(<DesignShowcase />);
  Object.entries(color).forEach(([name, value]) => {
    const row = screen.getByTestId(`color-${name}`);
    expect(row).toHaveTextContent(name);
    expect(row).toHaveTextContent(value);
  });
});

test('버튼의 꺼짐과 보내는 중, 입력칸의 오류와 글자 수 초과를 고정해서 보인다', () => {
  renderWithProviders(<DesignShowcase />);
  expect(screen.getAllByRole('button').some((b) => b.getAttribute('aria-busy') === 'true')).toBe(
    true
  );
  expect(
    screen
      .getAllByRole('button')
      .some((b) => (b as HTMLButtonElement).disabled && !b.hasAttribute('aria-busy'))
  ).toBe(true);
  expect(
    screen.getAllByRole('textbox').some((i) => i.getAttribute('aria-invalid') === 'true')
  ).toBe(true);
  expect(document.querySelector('[data-over="true"]')).not.toBeNull();
});
```

- [ ] **Step 2: 실패를 본다** — `npx vitest run src/pages/dev`

- [ ] **Step 3: 페이지를 쓴다.** 섹션 순서: 색(견본, 이름, 값, 쓰는 곳), 글자 10단계와 굵기, 간격, 모서리, 버튼(모양 4 × 크기 3, 그리고 꺼짐·보내는 중·눌려 있음·링크), 토글 알약(꺼짐, 켜짐, 쓸 수 없음), 정렬 토글, 입력칸(비어 있음, 채워짐, 오류, 쓸 수 없음, 글자 수, 글자 수 초과, 여러 줄), 화면 상태(스켈레톤, 오류 화면). hover·눌림·포커스는 고정하지 않는다. 섹션 제목은 `SectionTitle`을 쓴다. 틀은 최대 `layout.frameMax`, 좌우 `layout.gutter`(모바일 `gutterMobile`).

- [ ] **Step 4: 개발 서버에서만 경로를 건다.** `AppRouter.tsx`:

```tsx
// 배포 빌드에서는 import.meta.env.DEV가 false로 바뀌어 이 줄과 페이지 코드가 묶음에서 빠진다.
const DesignShowcase = import.meta.env.DEV
  ? lazy(() => import('@/pages/dev/DesignShowcase'))
  : null;
// <Route element={<Layout />}> 바로 아래, LegacyPageContainer 밖:
{
  DesignShowcase && (
    <Route
      path="/dev/design"
      element={
        <Suspense fallback={null}>
          <DesignShowcase />
        </Suspense>
      }
    />
  );
}
```

- [ ] **Step 5: 통과와 배포본을 확인한다**

Run: `npm test && npx tsc -b && npm run lint && npm run build && grep -rl "dev/design" dist | wc -l`
Expected: 테스트 PASS, 마지막 숫자 `0`

- [ ] **Step 6: 커밋** `feat: 개발용 디자인 쇼케이스 페이지 추가`

---

### Task 7: GNB, 푸터, 홈 색 옮기기

**Files:**

- Modify: `src/components/common/Header.styles.ts`, `Footer.styles.ts`, `src/components/home/{Hero,HobbyBrowse,HobbyPackRows,HomeReviews}.styles.ts`, `src/components/home/Hero.tsx`, `src/components/home/HobbyPackRows.tsx`, `src/pages/Home.styles.ts`

모든 파일에서 `const MOBILE = '@media (max-width: 768px)'`를 지우고 `media.mobile`을 쓴다. `tokens.palette.ink` → `color.text`, 글자·바탕의 `#fff` → 글자면 `color.onFill`, 바탕이면 `color.surface`. 그 밖의 색은 아래 표대로 바꾼다.

| 파일        | 컴포넌트                         | 지금                                   | 바뀐 뒤                               |
| ----------- | -------------------------------- | -------------------------------------- | ------------------------------------- |
| Header      | `Logo`, `MenuLink[aria-current]` | `palette.orange`                       | `color.brand`                         |
| Header      | `Menu` 아래 줄                   | `#f0e2d6`                              | `color.line`                          |
| Header      | `ProfileButton` 바탕             | `palette.board`                        | `color.surfaceSub`                    |
| Footer      | `Wrap` 위 줄 / 글자              | `#f0e2d6` / `#8a8a8a`                  | `color.line` / `color.textSub`        |
| Footer      | `Brand`                          | `palette.orange`                       | `color.brand`                         |
| Hero        | `Board`                          | `palette.board`                        | `color.brandSoft`                     |
| Hero        | `Side` 바탕                      | `palette.orange`                       | `color.brand`                         |
| Hero        | `Kicker`, `SideDeco`             | `#b8642a`, `rgba(255, 255, 255, 0.18)` | 그대로(`ALLOWED`)                     |
| Hero.tsx    | `SWATCHES`의 `'#fff'`            |                                        | `color.onFill` (팔레트 참조는 그대로) |
| HobbyBrowse | `Price`                          | `palette.orange`                       | `color.text` (굵기 600 그대로)        |
| HomeReviews | `Card`, `Thumb` 바탕             | `palette.board`                        | `color.surfaceSub`                    |
| HomeReviews | `Tag` 글자                       | `palette.brown`                        | `color.text`                          |
| HomeReviews | `Who`                            | `palette.brown`                        | `color.textSub`                       |

- [ ] **Step 1: 표대로 바꾼다.**
- [ ] **Step 2: 홈의 "전체보기"를 `ButtonLink`로 바꾼다.** `HobbyPackRows.styles.ts`의 `MoreLink`를 지우고 `<ButtonLink variant="outline" size="sm" to={…}>`를 쓴다(치수가 `sm`과 같다). 스타일 파일이 비면 파일을 지운다.
- [ ] **Step 3: `PENDING`에서 이 Task의 파일을 뺀다.**
- [ ] **Step 4: 확인** — `npm test && npx tsc -b && npm run lint` PASS. 기존 홈·GNB·푸터 테스트가 그대로 통과한다.
- [ ] **Step 5: 커밋** `style: GNB, 푸터, 홈을 새 색 규칙으로 옮김`

---

### Task 8: 팩 카드와 사진 없는 자리

**Files:**

- Modify: `src/components/pack/HobbyVisual.tsx`, `src/components/pack/PackCard.tsx`, `PackCard.styles.ts`, `src/constants/categories.ts`
- Test: `src/constants/categories.test.ts`

**Interfaces:**

- Produces:

```ts
// src/constants/categories.ts
// 회색 바탕 위 아이콘 색. 취미 색 그대로, peach와 apricot만 흐려서 orange.
export const getSubtleIconColor = (hobby: Hobby): PaletteKey;

// src/components/pack/HobbyVisual.tsx
export function HobbyFill(props: { hobby: Hobby; iconSize?: string; tone?: 'fill' | 'subtle' }): JSX.Element;
// tone 기본값 'fill'은 지금 그대로. 'subtle'은 바탕 color.surfaceSub, 아이콘 tokens.palette[getSubtleIconColor(hobby)]
```

- [ ] **Step 1: 테스트를 쓴다** (`categories.test.ts`에 더한다)

```ts
test('회색 바탕 위 아이콘 색은 취미 색이고, peach와 apricot만 orange다', () => {
  const byColor = (c: string) => HOBBIES.find((h) => h.color === c)!;
  expect(getSubtleIconColor(byColor('peach'))).toBe('orange');
  expect(getSubtleIconColor(byColor('apricot'))).toBe('orange');
  ['orange', 'cobalt', 'tangerine', 'ink'].forEach((c) =>
    expect(getSubtleIconColor(byColor(c))).toBe(c)
  );
});
```

- [ ] **Step 2: 실패를 본다** — `npx vitest run src/constants/categories.test.ts`
- [ ] **Step 3: 구현한다.** `HobbyVisual.tsx`의 `'#fff'`는 `color.onFill`. `PackCard.tsx`는 `<HobbyFill hobby={hobby} tone="subtle" />`.
- [ ] **Step 4: 팩 카드 색을 바꾼다.**

| 컴포넌트                  | 지금                               | 바뀐 뒤                                   |
| ------------------------- | ---------------------------------- | ----------------------------------------- |
| `Media` 바탕              | `palette.board`                    | `color.surfaceSub`                        |
| `Count` 바탕 / `b`        | `#fff` / `palette.orange`          | `color.surface` / `color.text`            |
| `Stores` / `b`            | `palette.brown` / `palette.orange` | `color.textSub` / `color.text`            |
| `Author` 글자 / 사진 자리 | `#6b6b6b` / `palette.peach`        | `color.textSub` / `color.surfaceSubHover` |

- [ ] **Step 5: `PENDING`에서 뺀다. 확인** — `npm test && npx tsc -b && npm run lint` PASS. `PackCard.test.tsx`의 "모르는 취미면 아이콘 없이 빈 칸"이 그대로 통과한다.
- [ ] **Step 6: 커밋** `style: 팩 카드와 사진 없는 자리를 무채색 바탕으로 바꿈`

---

### Task 9: 취미 목록 화면

**Files:**

- Modify: `src/pages/HobbyPackListPage.tsx`, `HobbyPackListPage.styles.ts`

- [ ] **Step 1: 공용 컴포넌트로 바꾼다.**
  - `SortToggle`/`SortButton` → `SegmentedGroup`/`SegmentedOption`. `role="group"`은 컴포넌트가 주므로 지우고 `aria-label="합계 정렬"`은 남긴다. `aria-pressed={…}` → `pressed={…}`.
  - `Condition` → `TogglePill` (`pressed={conditions.includes(key)}`).
  - `WriteLink` → `<ButtonLink variant="solid" size="lg" to={ROUTE_PATHS.packWriting}>`.
  - 스타일 파일에서 `SortToggle`, `SortButton`, `Condition`, `WriteLink`를 지운다. `SortToggle`에 있던 `margin-left: auto`는 `Head` 안의 감싸는 요소나 `SegmentedGroup`에 `style`로 주지 말고, 스타일 파일에 `export const Sort = styled(SegmentedGroup)\`margin-left: auto;\``로 둔다.
- [ ] **Step 2: 남은 색을 바꾼다.** `Meta` 글자 `#6b6b6b` → `color.textSub`, `Meta b` `palette.orange` → `color.text`, `Title` → `color.text`.
- [ ] **Step 3: `PENDING`에서 뺀다. 확인** — `npm test && npx tsc -b && npm run lint` PASS. `HobbyPackListPage.test.tsx`가 고치지 않고 통과해야 한다(역할과 이름, `aria-pressed`가 그대로다). 테스트를 고쳐야 한다면 컴포넌트가 계약을 바꾼 것이니 컴포넌트를 고친다.
- [ ] **Step 4: 커밋** `refactor: 취미 목록의 정렬·조건·버튼을 공용 컴포넌트로 바꿈`

---

### Task 10: 팩 상세 화면

**Files:**

- Modify: `src/components/packdetail/{PackTop,PackItems,PackReviews,PackComments,PriceLadder}.styles.ts`, `PackTop.tsx`, `PackComments.tsx`, `src/pages/PackDetailPage.styles.ts`
- Test: `src/components/packdetail/PackComments.test.tsx`

- [ ] **Step 1: 댓글 등록 버튼의 테스트를 더한다** (`PackComments.test.tsx`. 그 파일의 기존 준비 코드를 쓴다)

```tsx
test('등록을 보내는 동안 버튼은 바쁘다고 알리고, 입력이 비면 그냥 꺼져 있다', async () => {
  // 준비: 그 파일의 renderComments()로 로그인 상태를 그리고, 댓글 등록 요청이 끝나지 않게 붙잡아 둔다
  const submit = screen.getByRole('button', { name: '등록' });
  expect(submit).toBeDisabled();
  expect(submit).not.toHaveAttribute('aria-busy');
  fireEvent.change(screen.getByLabelText(/* 그 파일이 쓰는 댓글 입력 이름표 */), {
    target: { value: '좋아요' },
  });
  fireEvent.click(submit);
  await waitFor(() => expect(submit).toHaveAttribute('aria-busy', 'true'));
});
```

- [ ] **Step 2: 실패를 본다** — `npx vitest run src/components/packdetail/PackComments.test.tsx`
- [ ] **Step 3: 버튼을 공용 컴포넌트로 바꾼다.**
  - `PackComments.tsx`: `Submit` → `<Button type="submit" variant="solid" size="md" disabled={!content} loading={busy}>등록</Button>`. `SmallButton` → `<Button variant="text" …>` (답글 버튼과 좋아요 버튼 모두, 넘기던 props는 그대로).
  - `PackTop.tsx`: `Button` → 공용 `Button variant="outline" size="lg"`, `SaveButton` → 스타일 파일의 `export const SaveButton = styled(Button)\`flex: 1; min-width: 0;\``에 `variant="primary" size="lg"`. 높이가 52px, 좌우가 24px이 된다.
  - 스타일 파일에서 `Submit`, `SmallButton`, 예전 `Button`을 지운다.
- [ ] **Step 4: 색을 바꾼다.**

| 파일           | 컴포넌트                                    | 지금                             | 바뀐 뒤                                                             |
| -------------- | ------------------------------------------- | -------------------------------- | ------------------------------------------------------------------- |
| PackTop        | `Photo` 바탕                                | `palette.board`                  | `color.surfaceSub`, `PackTop.tsx`는 `<HobbyFill … tone="subtle" />` |
| PackTop        | `Tag` 바탕 / 글자                           | `board` / `brown`                | `color.surfaceSub` / `color.text`                                   |
| PackTop        | `Author` 사진 자리                          | `palette.apricot`                | `color.surfaceSubHover`                                             |
| PackTop        | `Description`                               | `#333`                           | `color.text`                                                        |
| PackTop        | `Summary > div` 바탕 / `dt`                 | `board` / `brown`                | `color.surfaceSub` / `color.textSub`                                |
| PackItems      | `Basis`                                     | `brown`                          | `color.textSub`                                                     |
| PackItems      | `Item` 아래 줄                              | `#f1e4d9`                        | `color.line`                                                        |
| PackItems      | `StoreTag` 바탕 / 글자                      | `board` / `brown`                | `color.surfaceSub` / `color.text`                                   |
| PackReviews    | `Card` 바탕                                 | `board`                          | `color.surfaceSub`                                                  |
| PackReviews    | `Who` 글자 / 사진 자리                      | `brown` / `peach`                | `color.textSub` / `color.surfaceSubHover`                           |
| PackComments   | `Form` 테두리                               | `#f1e4d9`                        | `color.line`                                                        |
| PackComments   | `Input` 안내 글자                           | `#a0a0a0`                        | `color.textHint`                                                    |
| PackComments   | `Avatar`                                    | `peach`                          | `color.surfaceSubHover`                                             |
| PriceLadder    | `RowMeta`                                   | `#6b6b6b`                        | `color.textSub`                                                     |
| PriceLadder    | `Bar` / `BarFill`                           | `#f6eee8` / `peach`              | `color.surfaceSub` / `color.barSub`                                 |
| PriceLadder    | `Diff`                                      | `cobalt` / `brown` / `'#6b6b6b'` | `cobalt`와 `brown`은 그대로, 같을 때 `color.textSub`                |
| PriceLadder    | `CurrentTag`                                | `orange` / `#fff`                | `color.brand` / `color.onFill`                                      |
| PriceLadder    | `CurrentRow` 바탕 / 그 안 `Bar` / `BarFill` | `board` / `#fff` / `orange`      | `color.surfaceSub` / `color.surface` / `color.brand`                |
| PackDetailPage | `Crumb`                                     | `#6b6b6b`                        | `color.textSub`                                                     |

`PriceLadder`의 `MoreLink`("합계순으로 전체 보기")는 공용 버튼으로 옮기지 않는다. 색만 `color.text`로 바꾸고 `outline`의 hover(`${media.hover}` 안에서 바탕 `color.surfaceSub`)와 눌림(바탕 `color.surfaceSubHover`)을 더한다. `PackItems`의 `ItemLink`(40px 원 링크)도 같은 방식이다.

- [ ] **Step 5: `PENDING`을 빈 배열로 만든다. 확인** — `npm test && npx tsc -b && npm run lint` PASS.
- [ ] **Step 6: 커밋** 둘로 나눈다. `refactor: 팩 상세의 버튼을 공용 컴포넌트로 바꿈`, `style: 팩 상세를 새 색 규칙으로 옮김`

---

### Task 11: 전체 확인

- [ ] **Step 1: 자동 검사**

Run: `npm test && npx tsc -b && npm run lint && npm run build && grep -rl "dev/design" dist | wc -l`
Expected: 모두 통과, 마지막 숫자 `0`

- [ ] **Step 2: 남은 것이 없는지 본다**

Run: `grep -rn "tokens.palette.board\|tokens.palette.brown" src/components/common src/components/home src/components/pack src/components/packdetail src/pages/Home.styles.ts src/pages/HobbyPackListPage.styles.ts src/pages/PackDetailPage.styles.ts`
Expected: `PriceLadder.styles.ts`의 `Diff`(brown) 한 줄만

- [ ] **Step 3: 브라우저 확인** (개발 서버, "데모 계정으로 시작"으로 로그인)
  1. 홈, 목록(캠핑·러닝·베이킹·독서), 팩 상세를 1280px과 375px에서 본다. 주황은 로고, GNB의 현재 취미, 히어로, 취미 칩과 취미 칸, 켜진 조건 알약, 고른 정렬, 저장 버튼, 사다리의 "이 팩"에만 있다.
  2. 사진 없는 팩 카드와 팩 상세 대표 사진 자리가 회색 바탕에 취미 색 아이콘이다. 베이킹과 요리는 주황 아이콘이다.
  3. 팩 상세를 320px에서 본다. 저장·좋아요·공유가 한 줄이다.
  4. 팩 상세에서 댓글을 등록한다. 보내는 동안 버튼 폭이 그대로이고 고리가 돈다. 연달아 눌러도 댓글이 하나만 달린다.
  5. 375px 목록에서 Tab으로 조건 알약에 초점을 옮긴다. 포커스 테두리가 잘리지 않는다.
  6. 375px(터치 흉내)에서 조건 알약과 버튼을 누른 뒤 hover 색이 남지 않는다.
  7. `/dev/design`이 열리고 모든 섹션이 보인다. GNB와 푸터에 그 링크가 없다.
  8. 콘솔에 오류와 styled-components의 알 수 없는 prop 경고가 없다.

- [ ] **Step 4: 고칠 것이 나오면 그 화면의 Task 커밋과 같은 종류의 커밋으로 고친다.**
