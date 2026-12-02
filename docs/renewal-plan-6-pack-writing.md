# 장비빨 리뉴얼 6단계: 팩 올리기·고치기·지우기 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 로그인한 회원이 `/starterpack/new`에서 팩을 올리고, `/starterpack/:id/edit`에서 자기 팩을 고치고, 팩 상세에서 지울 수 있게 한다.

**Architecture:** 입력 규칙은 zod 스키마 하나(`packFormSchema`)에 두고 폼(react-hook-form)과 테스트가 같이 쓴다. 목 서버는 같은 규칙으로 팩 쓰기·고치기·지우기(지워짐 표시)를 흉내 낸다. 올리기와 고치기는 같은 폼 컴포넌트(`PackForm`)를 쓰고, 화면 두 개가 초기값과 제출만 다르게 준다.

**Tech Stack:** Vite 7, React 19, TypeScript 5.8, React Router 6, styled-components 6, TanStack Query 5, react-hook-form 7, zod 4, @hookform/resolvers 5, MSW 2, Vitest 5, Testing Library, jsdom.

**Spec:** `docs/renewal-design-6-pack-writing.md`. 공용 컴포넌트와 색은 `docs/renewal-design-4-design-system.md`.

## Global Constraints

- **의존성**: 새 패키지를 넣지 않는다. `fireEvent`를 쓴다(`user-event` 없음).
- **파일·lint**: `.tsx`는 컴포넌트만 export. 스키마·함수·상수는 `.ts`. 색은 `@/styles/system`의 토큰만, 새 스타일 파일은 `src/styles/system.test.ts`의 검사 범위에 넣는다.
- **테스트**: 그리는 테스트는 `// @vitest-environment jsdom`, `renderWithProviders`, `setupMockServer()`/`signInMock()`/`DEMO_AUTH`. 사진 줄이기는 `vi.mock('@/utils/image')`.
- **규칙 값**(스펙 5.2 그대로): 팩 이름 앞뒤 공백 뺀 1~40자, 설명 0~200자, 구성품 1~30개, 품목 이름 앞뒤 공백 뺀 1~60자, 가격 0 이상 100,000,000 미만 정수, 링크는 비었거나 `toSafeExternalUrl`이 받는 주소(보낼 때 그 `href`), 해시태그 10개·15자·`/^[가-힣a-zA-Z0-9]+$/`·중복 없음, 대표 사진 0~1장.
- **문구**(스펙 그대로, 이 밖에는 만들지 않는다): "팩 올리기", "팩 고치기", "올리기", "저장", "취소", "구성품 더하기", "이 팩을 지울까요?", "지우기", "고치기", "아직 팩이 없어요", 머리 줄 "이름", "가격", "구매 링크", "선택", 칸 이름 "취미", "팩 이름", "설명", "구성품", "해시태그", "대표 사진", 합계 칸 "합계"·"구성품 N개 · 구매처 N곳", 오류 "취미를 골라 주세요", "팩 이름을 적어 주세요", "구성품을 하나 이상 적어 주세요", "이름을 적어 주세요", "가격을 적어 주세요", "주소가 올바르지 않아요". 알림창 금지.
- **로그인이 필요한 화면·동작**은 로그아웃이면 로그인으로 보냈다가 돌아온다(`useRequireLogin`, 또는 화면 진입 시 같은 방식).
- **커밋**: `타입: 한국어 설명`, 트레일러 없음, 테스트는 같은 커밋, 모든 커밋에서 `npm test`·`npx tsc -b`·`npm run lint` 통과. 커밋 전에 바뀐 파일만 `npx prettier --check`.
- **PR**: 한 브랜치(`feat/pack-writing`)에서 구현하고 끝에 나눈다. 예정: ① 규칙·목 서버·API(Task 1~3) ② 팩 올리기·고치기 화면(Task 4~5) ③ 팩 상세 지우기와 404(Task 6) ④ 목록 빈 화면·주소 정리(Task 7).

## Review Focus

1. **가격 칸에 붙여넣기("69,900원", "₩69900", 공백 섞임)** — 숫자만 남겨 69900이 되어야 한다. (Task 4 테스트)
2. **한글 입력(IME) 중 Enter** — 글자를 조합하는 중의 Enter로 줄이 생기지 않아야 한다(`isComposing`). (Task 4 테스트)
3. **자동 보관본이 다른 회원 것이거나 깨진 JSON** — 다른 회원의 보관본은 쓰지 않고, 깨졌으면 빈 폼으로 연다. (Task 5 테스트)
4. **고치기 화면을 받는 중에 폼이 빈 값으로 먼저 그려지기** — 팩을 받기 전에는 폼을 그리지 않는다(빈 값이 기본값으로 굳지 않게). (Task 5 테스트)
5. **지운 뒤 뒤로 가기로 그 팩 상세에 돌아오기** — 404 화면이다(캐시에 남은 팩을 보이지 않는다). (Task 6 테스트)

## 파일 구조

| 파일                                                                                                                                                              | 하는 일                                                                                            |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `src/utils/packForm.ts` (새로)                                                                                                                                    | `packFormSchema`, `PackFormValues`, `emptyPackForm`, `toPackRequest`, `fromPack`, 가격 문자열 처리 |
| `src/types/StarterPack.ts`                                                                                                                                        | `PackRequest` 타입                                                                                 |
| `src/api/starterPackApi.ts`                                                                                                                                       | `createStarterPack`·`updateStarterPack`이 `PackRequest`를 받음                                     |
| `src/mocks/handlers/packHandlers.ts`                                                                                                                              | 팩 올리기·고치기·지우기, 지워진 팩 거르기                                                          |
| `src/utils/uploadPhoto.ts` (새로)                                                                                                                                 | 줄여서 올리기(후기에서 옮김)                                                                       |
| `src/hooks/usePackActions.ts` (새로)                                                                                                                              | `usePackActions()` — 만들기·고치기·지우기와 무효화                                                 |
| `src/hooks/useStarterPacks.ts`                                                                                                                                    | `useStarterPackById`가 `notFound`                                                                  |
| `src/components/packform/PackForm.tsx` 등 (새로)                                                                                                                  | 폼 전체, 구성품 줄, 해시태그 입력, 합계 칸                                                         |
| `src/pages/PackWritePage.tsx`, `PackEditPage.tsx` (새로)                                                                                                          | 두 화면                                                                                            |
| `src/components/packdetail/PackTop.tsx`                                                                                                                           | 내 팩이면 고치기·지우기                                                                            |
| 지우기: `src/pages/PackWriting.tsx`, `src/components/pack_feed_writing/*`, `src/hooks/useUploadPack.ts`, `src/api/packUploadApi.ts`, `src/types/PackUpload.ts` 등 | Task 5                                                                                             |

---

### Task 1: 입력 규칙 스키마와 요청 만들기

**Files:**

- Create: `src/utils/packForm.ts`, `src/utils/packForm.test.ts`
- Modify: `src/types/StarterPack.ts`

**Interfaces:**

- Produces:

```ts
// types/StarterPack.ts — 서버로 보내는 팩 본문(스펙 5.1). price는 보내지 않는다.
export interface PackRequest {
  categoryId: number;
  name: string;
  description: string;
  mainImageUrl: string;
  items: { name: string; price: number; linkUrl: string }[];
  hashtagNames: string[];
}

// utils/packForm.ts — 폼 값. 가격은 입력칸 글자 그대로(쉼표 없이 숫자만) 둔다.
export type PackFormItem = { name: string; price: string; linkUrl: string };
export type PackFormValues = {
  categoryId: number | null;
  name: string;
  description: string;
  items: PackFormItem[];
  hashtags: string[];
};
export const PACK_LIMITS: {
  name: 40;
  description: 200;
  items: 30;
  itemName: 60;
  priceDigits: 8;
  tags: 10;
  tagLength: 15;
};
export const PACK_MESSAGES: {
  category: '취미를 골라 주세요';
  name: '팩 이름을 적어 주세요';
  noItems: '구성품을 하나 이상 적어 주세요';
  itemName: '이름을 적어 주세요';
  itemPrice: '가격을 적어 주세요';
  itemLink: '주소가 올바르지 않아요';
};
export const emptyPackForm: () => PackFormValues; // 빈 품목 줄 하나
export const isBlankItem: (item: PackFormItem) => boolean; // 세 칸 모두 공백
export const digitsOnly: (raw: string) => string; // 숫자만 남기고 앞 0 정리, 8자리까지
export const formatPrice: (digits: string) => string; // "69900" → "69,900"
export const packFormSchema: z.ZodType<PackFormValues>; // 모두 빈 줄은 검사 전에 빼고 본다
export const toPackRequest: (values: PackFormValues, mainImageUrl: string) => PackRequest;
export const fromPack: (pack: StarterPack) => PackFormValues; // 고치기 초기값, 가격 없는 품목은 ""
```

오류의 경로는 react-hook-form이 칸에 붙일 수 있게 `items.N.name`처럼 원래 줄 번호다(빈 줄을 뺀 번호가 아니다). 구성품이 모두 비었으면 `items` 경로에 `noItems`.

- [ ] **Step 1: 테스트를 쓴다** (`packForm.test.ts`)

```ts
const ok = {
  categoryId: 2,
  name: '솔로 캠핑',
  description: '',
  hashtags: [],
  items: [{ name: '텐트', price: '69900', linkUrl: '' }],
};
const issues = (v: PackFormValues) =>
  packFormSchema.safeParse(v).error?.issues.map((i) => [i.path.join('.'), i.message]) ?? [];

test('필수만 채우면 통과하고, 0원 품목도 된다');
test('취미·팩 이름이 없으면 그 칸에 문구'); // [['categoryId', '취미를 골라 주세요'], ['name', '팩 이름을 적어 주세요']]
test('팩 이름 40자는 통과, 41자는 실패(문구 없이 넘침)');
test('모두 빈 줄은 빼고 보고, 남는 줄이 없으면 구성품 문구');
test('이름이나 가격만 빈 줄은 그 칸 경로에 문구', () => {
  expect(issues({ ...ok, items: [ok.items[0], { name: '매트', price: '', linkUrl: '' }] })).toEqual(
    [['items.1.price', '가격을 적어 주세요']]
  );
});
test('품목 이름 60자 통과, 61자 실패; 가격 99999999 통과, 100000000 실패');
test('링크: 빈 값과 https 주소는 통과, javascript:와 "naver"는 "주소가 올바르지 않아요"');
test('구성품 30줄 통과, 31줄 실패');
test('toPackRequest: 빈 줄을 빼고, 가격은 숫자로, 링크는 정리된 주소로, 앞뒤 공백을 뺀다', () => {
  expect(
    toPackRequest(
      {
        ...ok,
        name: ' 솔로 ',
        items: [
          { name: ' 텐트 ', price: '69900', linkUrl: ' https://www.decathlon.co.kr/p ' },
          { name: '', price: '', linkUrl: '' },
        ],
      },
      ''
    )
  ).toEqual({
    categoryId: 2,
    name: '솔로',
    description: '',
    mainImageUrl: '',
    hashtagNames: [],
    items: [{ name: '텐트', price: 69900, linkUrl: 'https://www.decathlon.co.kr/p' }],
  });
});
test(
  'digitsOnly와 formatPrice: "₩69,900원 " → "69900" → "69,900", "000123" → "123", 9자리는 8자리까지'
);
test('fromPack: 팩을 폼 값으로, 가격 없는 품목은 빈 가격');
```

- [ ] **Step 2: 실패를 본다** — `npx vitest run src/utils/packForm.test.ts`
- [ ] **Step 3: 구현한다.** 스키마는 `z.object`에 `.superRefine`으로 빈 줄 처리와 줄별 경로를 직접 붙인다. 링크 검사는 `toSafeExternalUrl`.
- [ ] **Step 4: 통과를 본다** — 같은 명령, `npx tsc -b`
- [ ] **Step 5: 커밋** `feat: 팩 입력 규칙 스키마와 요청 만들기`

---

### Task 2: 목 서버 팩 올리기·고치기·지우기와 API

**Files:**

- Modify: `src/mocks/handlers/packHandlers.ts`, `src/api/starterPackApi.ts`, `src/hooks/useStarterPacks.ts`(`useStarterPackActions`가 쓰는 타입만 맞춘다)
- Test: `src/mocks/handlers/packHandlers.test.ts`

**Interfaces:**

- Consumes: `packFormSchema`가 아니라 같은 규칙을 목 서버가 따로 검사한다(요청 모양이 다르다). `PackRequest`(Task 1).
- Produces:
  - `createStarterPack(data: PackRequest): Promise<StarterPack>`, `updateStarterPack(id: number, data: PackRequest): Promise<StarterPack>`, `deleteStarterPack(id)`(지금 것).
  - 목: `POST */api/starterPack/packs`, `PATCH */api/starterPack/packs/:id`, `DELETE */api/starterPack/packs/:id`(204). 검사 순서 CSRF 403 → 세션 401 → 대상 없음·지워짐 404 → 남의 팩 403 → 규칙 400.
  - 목 팩에 `deleted?: boolean`. 팩 목록·취미별 목록에서 빼고, 상세·좋아요·저장·댓글은 404.
  - 새 팩: `id` = 가장 큰 id + 1, `memberId`·`authorNickname`은 세션 회원, `categoryName`은 취미 이름, `price` = 품목 합, `createdAt`·`updatedAt` = 지금, 해시태그 id는 지금 가장 큰 해시태그 id + 1부터, 좋아요·저장·댓글 수 0. 고치면 `updatedAt`만 새로.
  - 대표 사진이 목 업로드 사진이면 팩을 지우거나 사진을 바꿀 때 `removeImage`(후기와 같다).

- [ ] **Step 1: 테스트를 쓴다**

```ts
test('팩을 올리면 합계가 품목 합이고 작성자는 세션 회원이며 목록에 나온다');
test('세션 없이 401, 규칙에 어긋나면 400(이름 41자, 구성품 0개, 가격 음수, 링크 javascript:)');
test('남의 팩을 고치거나 지우면 403'); // 회원 2를 넣고 팩 하나의 memberId를 2로
test('고치면 바뀐 값과 새 updatedAt, createdAt은 그대로');
test('지우면 목록·취미별 목록에서 빠지고 상세는 404, 그 팩의 후기는 packDeleted');
test('지운 팩을 다시 지우거나 고치면 404');
```

- [ ] **Step 2: 실패를 본다** — `npx vitest run src/mocks/handlers/packHandlers.test.ts`
- [ ] **Step 3: 구현한다.**
- [ ] **Step 4: 통과를 본다** — `npx vitest run src/mocks`, `npx tsc -b`
- [ ] **Step 5: 커밋** `feat: 목 서버에 팩 올리기·고치기·지우기 추가`

---

### Task 3: 사진 올리기 공용, 팩 쓰기 훅, 없는 팩 알리기

**Files:**

- Create: `src/utils/uploadPhoto.ts`, `src/hooks/usePackActions.ts`, `src/hooks/usePackActions.test.tsx`
- Modify: `src/hooks/useReviews.ts`(공용 함수를 쓰게), `src/hooks/useStarterPacks.ts`

**Interfaces:**

- Produces:

```ts
// utils/uploadPhoto.ts — 줄이고(못 줄이면 원본) 올릴 주소를 받아 보내고, 파일 주소를 돌려준다.
export async function uploadPhoto(file: File, dirName: 'feed' | 'packs'): Promise<string>;

// hooks/usePackActions.ts
export function usePackActions(): {
  create: UseMutationResult<StarterPack, Error, { values: PackFormValues; photo: PhotoDraft }>;
  update: UseMutationResult<
    StarterPack,
    Error,
    { id: number; values: PackFormValues; photo: PhotoDraft }
  >;
  remove: UseMutationResult<void, Error, { id: number }>;
};
// 대표 사진: file이 있으면 올려서 그 주소, 없으면 imageUrl 그대로("" = 없음)
export type PhotoDraft = { imageUrl: string; file: File | null };
// 세 동작 모두 성공하면 QUERY_KEYS.starterPacks.all과 QUERY_KEYS.feeds.lists를 무효화한다.
// remove 성공 시 그 팩의 상세 캐시(QUERY_KEYS.starterPacks.detail(id))는 지운다(removeQueries).

// hooks/useStarterPacks.ts — useStarterPackById의 반환에 더한다.
notFound: boolean; // 마지막 응답이 404면 true
```

- [ ] **Step 1: 테스트를 쓴다**

```tsx
test('팩을 올리면 새 팩을 돌려주고 팩 목록을 다시 받는다');
test('대표 사진 파일이 있으면 packs 폴더로 올리고 그 주소로 보낸다'); // 요청 본문의 mainImageUrl이 mock-uploads 주소
test('지우면 그 팩 상세 캐시를 지운다'); // 같은 화면의 useStarterPackById(id)가 notFound
test('useStarterPackById는 404면 notFound가 true이고, 다른 오류면 false다');
```

`useReviews.test.tsx`가 그대로 통과해야 한다(공용 함수로 옮긴 뒤).

- [ ] **Step 2: 실패를 본다**
- [ ] **Step 3: 구현한다.** `notFound`는 쿼리 오류에 `parseAxiosError(error).status === 404`.
- [ ] **Step 4: 통과를 본다** — `npx vitest run src/hooks`, `npx tsc -b`, `npm run lint`
- [ ] **Step 5: 커밋** `feat: 사진 올리기를 공용으로 빼고 팩 쓰기 훅 추가`

---

### Task 4: 팩 입력 폼

**Files:**

- Create: `src/components/packform/PackForm.tsx`, `PackForm.styles.ts`, `ItemRows.tsx`, `HashtagInput.tsx`, `PackSummary.tsx`, `PackForm.test.tsx`
- Modify: `src/styles/system.test.ts`(검사 범위에 `src/components/packform/*.styles.ts`)

**Interfaces:**

- Consumes: Task 1의 스키마·함수, `TextField`, `TogglePill`, `Button`, `ReviewForm`과 같은 사진 고르기 동작
- Produces:

```ts
// 올리기와 고치기가 같이 쓴다. 검사를 통과하면 onSubmit을 부른다.
export default function PackForm(props: {
  title: '팩 올리기' | '팩 고치기';
  submitLabel: '올리기' | '저장';
  initial: PackFormValues;
  initialImageUrl: string;
  busy: boolean;
  onSubmit: (values: PackFormValues, photo: PhotoDraft) => void;
  onCancel: () => void;
  onChange?: (values: PackFormValues) => void; // 자동 보관용
}): JSX.Element;
```

모양은 스펙 6.1과 시안 v2. react-hook-form은 `useForm({ resolver: zodResolver(packFormSchema), defaultValues: initial, mode: 'onSubmit', reValidateMode: 'onChange', shouldFocusError: true })`, 구성품은 `useFieldArray`. 가격 칸은 `Controller`로 `digitsOnly`를 거쳐 저장하고 화면에는 `formatPrice` + "원". 링크 칸은 초점이 없고 값이 있으면 `getStoreName(link) ?? new URL(link).host`(주소가 아니면 원문)를 보인다. 대표 사진 칸이 비어 있으면 가운데에 고른 취미의 `HobbyFill` 아이콘을 보인다(취미를 안 골랐으면 아이콘 없음).

- [ ] **Step 1: 테스트를 쓴다**

```tsx
test(
  '필수 칸을 비운 채 올리기를 누르면 보내지 않고, 칸마다 문구가 나오고 첫 틀린 칸에 초점이 간다'
);
test(
  '가격 칸에서 Enter를 누르면 새 줄이 생기고 그 이름 칸에 초점이 간다; 30줄이면 생기지 않고 "구성품 더하기"가 꺼진다'
);
test('한글 조합 중 Enter로는 줄이 생기지 않는다'); // keyDown에 isComposing: true
test('가격 칸에 "₩69,900원"을 붙이면 "69,900원"으로 보이고 합계에 더해진다');
test('합계 칸: 가격이 빈 줄은 0원, 빈 줄은 개수에서 빠지고, 구매처는 링크의 쇼핑몰 수');
test('×는 줄을 빼고, 줄이 하나면 그 줄을 비운다');
test('링크 칸은 초점이 없으면 구매처만, 초점이 가면 전체 주소');
test(
  '해시태그: 띄어쓰기·쉼표·Enter로 확정, 맞지 않는 글자는 들어가지 않고, 중복은 더하지 않고, 10개면 입력칸이 꺼진다'
);
test('통과하면 onSubmit에 폼 값과 사진(file, imageUrl)을 넘긴다');
test('고치기 initial로 열면 값이 채워져 있다');
```

- [ ] **Step 2: 실패를 본다** — `npx vitest run src/components/packform`
- [ ] **Step 3: 구현한다.**
- [ ] **Step 4: 통과를 본다** — 같은 명령, `npx tsc -b`, `npm run lint`
- [ ] **Step 5: 커밋** `feat: 팩 입력 폼 추가`

---

### Task 5: 팩 올리기·고치기 화면과 예전 화면 지우기

**Files:**

- Create: `src/pages/PackWritePage.tsx`, `PackEditPage.tsx`, `PackWritePage.test.tsx`, `PackEditPage.test.tsx`, `src/utils/packDraft.ts`, `src/utils/packDraft.test.ts`
- Modify: `src/router/AppRouter.tsx`, `src/constants/routePaths.ts`(`packWriting` → `packNew: '/starterpack/new'`, `packEdit: (id) => '/starterpack/${id}/edit'`), `src/components/home/Hero.tsx`
- Delete: `src/pages/PackWriting.tsx`, `PackWriting.test.tsx`, `src/components/pack_feed_writing/*`, `src/hooks/useUploadPack.ts`, `src/api/packUploadApi.ts`, `src/types/PackUpload.ts`, 그 밖에 이로써 쓰는 곳이 없어진 것(`grep`으로 확인)

**Interfaces:**

- Consumes: `PackForm`, `usePackActions`, `useStarterPackById`(`notFound`), `fromPack`, `emptyPackForm`, `useAuth`
- Produces:

```ts
// utils/packDraft.ts — 회원별 자동 보관(키에 회원 id). 깨졌거나 모양이 다르면 null.
export const loadPackDraft: (userId: number) => PackFormValues | null;
export const savePackDraft: (userId: number, values: PackFormValues) => void;
export const clearPackDraft: (userId: number) => void;
```

- `/starterpack/new`: 로그인 확인 중이면 아무것도 그리지 않고, 로그아웃이면 로그인으로(돌아올 곳은 경로 + 쿼리). 초기값 = 보관본 ?? `emptyPackForm()`에 `?category=`의 취미(보관본에 취미가 없을 때만). 성공하면 보관본을 지우고 `navigate(packDetail, { replace: true })`. 취소는 보관본을 지우고 `navigate(-1)`(방문 기록이 없으면 홈).
- `/starterpack/:id/edit`: 로그인 확인은 위와 같다. 받는 중 스켈레톤, `notFound`면 404 화면, 그 밖의 오류는 오류 화면, 남의 팩이면 `navigate(packDetail, { replace: true })`. 팩을 받은 뒤에만 폼을 그린다. 저장 성공 시 상세로 바꿔 이동.
- 라우트: 두 화면은 `Layout` 안, `LegacyPageContainer` 밖. `/pack-writing`은 `<Navigate to={'/starterpack/new' + search} replace />`. `/starterpack/new` 라우트를 `/starterpack/:id`보다 먼저 둔다.

- [ ] **Step 1: 테스트를 쓴다**

```tsx
// packDraft.test.ts
test('회원별로 보관하고 다른 회원의 보관본은 읽지 않는다');
test('깨진 JSON이나 모양이 다른 값이면 null');
// PackWritePage.test.tsx
test('로그아웃이면 로그인으로 가고, 돌아올 곳에 쿼리가 남는다'); // 테스트 안의 작은 확인 컴포넌트가 /login에서 state.from.pathname + state.from.search를 보인다
test('?category=running이면 러닝이 골라져 있다');
test('보관본이 있으면 보관본으로 채우고, 보관본의 취미가 주소보다 먼저다');
test('올리면 새 팩 상세로 가고 보관본이 지워진다');
test('취소하면 보관본이 지워진다');
test('올리기에 실패하면 입력이 그대로 남고 다시 누를 수 있다'); // POST를 500으로
// PackEditPage.test.tsx
test('내 팩이면 값이 채워진 폼이 열리고, 저장하면 상세로 간다');
test('팩을 받는 중에는 폼을 그리지 않는다');
test('남의 팩이면 상세로, 없는 팩이면 404 화면');
// 라우트
test('/pack-writing?category=camping은 /starterpack/new?category=camping으로 간다');
```

- [ ] **Step 2: 실패를 본다**
- [ ] **Step 3: 구현하고 예전 화면을 지운다.** 지우는 파일마다 `grep -rn` 확인.
- [ ] **Step 4: 통과를 본다** — `npm test`, `npx tsc -b`, `npm run lint`, `npm run build`
- [ ] **Step 5: 커밋** 둘로 나눈다. `feat: 팩 올리기·고치기 화면 추가`, `refactor: 예전 팩 작성 화면과 그 부품을 지움`

---

### Task 6: 팩 상세의 고치기·지우기와 404

**Files:**

- Modify: `src/components/packdetail/PackTop.tsx`, `PackTop.styles.ts`, `src/pages/PackDetailPage.tsx`
- Test: `src/pages/PackDetailPage.test.tsx`

**Interfaces:**

- Consumes: `usePackActions().remove`, `useStarterPackById().notFound`, `useAuth().user?.userId`, `ROUTE_PATHS.packEdit`, `buildListPath`

- 작성자 줄 오른쪽 끝에 "고치기"(`ButtonLink variant="text"`), "지우기"(`Button variant="text"`), 내 팩(`pack.memberId === user.userId`)일 때만. 지우기는 그 아래 줄에 "이 팩을 지울까요?"·"지우기"(`danger` 글자, 보내는 중 표시)·"취소". 지우면 `navigate(buildListPath(hobby), { replace: true })`(취미를 모르면 `/starterpack`). 실패하면 확인 줄을 그대로 둔다.
- `PackDetailPage`: `notFound`면 404 화면(`ErrorPage`).

- [ ] **Step 1: 테스트를 쓴다**

```tsx
test('내 팩에만 고치기·지우기가 있고, 고치기는 /starterpack/1/edit');
test('지우기는 "이 팩을 지울까요?"를 거쳐 지우고 그 취미 목록으로 간다');
test('지운 팩 상세에 다시 오면 404 화면이다'); // 지운 뒤 같은 QueryClient로 다시 그리거나 뒤로 가기
test('없는 팩 id는 404 화면이고 "다시 시도"가 없다');
```

- [ ] **Step 2: 실패를 본다** — `npx vitest run src/pages/PackDetailPage.test.tsx`
- [ ] **Step 3: 구현한다.**
- [ ] **Step 4: 통과를 본다** — 같은 명령, `npx tsc -b`, `npm run lint`
- [ ] **Step 5: 커밋** `feat: 팩 상세에서 내 팩 고치기·지우기, 없는 팩은 404`

---

### Task 7: 목록 빈 화면, 팩 올리기 링크, 로그인 뒤 쿼리

**Files:**

- Modify: `src/pages/HobbyPackListPage.tsx`, `HobbyPackListPage.styles.ts`, `HobbyPackListPage.test.tsx`, `src/pages/Login.tsx`, `src/pages/Login.test.tsx`

- 목록의 팩 0개: `<EmptyState message="아직 팩이 없어요"><ButtonLink variant="solid" size="lg" to={'/starterpack/new?category=' + hobby.slug}>팩 올리기</ButtonLink></EmptyState>`. 예전 `Empty` 스타일은 지운다.
- 로그인(이메일·데모 둘 다): `navigate((from?.pathname ?? '/') + (from?.search ?? ''), { replace: true })`.

- [ ] **Step 1: 테스트를 쓴다**

```tsx
test('팩이 0개면 "아직 팩이 없어요"와 그 취미가 붙은 "팩 올리기"'); // href '/starterpack/new?category=camping'
test('로그인 뒤 돌아갈 때 쿼리도 붙는다'); // from: { pathname: '/starterpack/new', search: '?category=running' }
```

`HobbyPackListPage.test.tsx`의 예전 "팩 올리기 버튼 하나만" 단언은 새 화면에 맞게 바꾼다.

- [ ] **Step 2: 실패를 본다**
- [ ] **Step 3: 구현한다.**
- [ ] **Step 4: 통과를 본다** — `npm test`, `npx tsc -b`, `npm run lint`
- [ ] **Step 5: 커밋** `feat: 목록 빈 화면과 팩 올리기 링크에 취미를 붙이고 로그인 뒤 쿼리를 지킴`

---

### Task 8: 전체 확인

- [ ] **Step 1**: `npm test && npx tsc -b && npm run lint && npm run build`
- [ ] **Step 2: 브라우저 확인**(개발 서버, 목 모드, "데모 계정으로 시작")
  1. 1280px·375px에서 `/starterpack/new`: 빈 채 올리기 → 문구와 초점, Enter로 줄 더하기, 가격 붙여넣기, 합계, 해시태그, 대표 사진.
  2. 쓰다가 다른 메뉴로 갔다 돌아오면 이어서 쓰인다. 취소하면 비워진다.
  3. 올리면 새 팩 상세, 그 취미 목록 맨 끝(합계 순서)에 새 팩.
  4. 고치기: 값이 채워져 열리고, 품목을 하나 빼고 저장 → 상세 합계가 바뀐다.
  5. 지우기 확인 → 목록으로, 뒤로 가기 → 404 화면, 그 팩에 후기가 있었다면 홈·목록의 후기 카드가 "삭제된 팩이에요".
  6. 로그아웃 상태로 목록 빈 화면(조건으로 0개 만들기)의 "팩 올리기" → 로그인 → 그 취미가 골라진 올리기 화면.
  7. `/pack-writing` → `/starterpack/new`. 콘솔 오류 없음.
- [ ] **Step 3: high 검토 한 번**(브랜치 전체). 나온 것을 고친다.
- [ ] **Step 4: PR 나누기**(Global Constraints의 PR 줄).
