# Team17\_FE

> 

---

## 👥 팀 소개

|                                 프로필                                |    이름    |    역할    |                  GitHub                 |
| :----------------------------------------------------------------: | :------: | :------: | :-------------------------------------: |
| <img src="https://github.com/ppre1ude.png?size=100" width="100" /> | ppre1ude | Frontend (Team Leader) | [ppre1ude](https://github.com/ppre1ude) |
|  <img src="https://github.com/s-sumin.png?size=100" width="100" /> | s-sumin | Frontend (Tech Leader) |  [s-sumin](https://github.com/s-sumin) |


---

## 🚀 시작하기

```bash
# 레포지토리 클론 (SSH)
git clone git@github.com:kakao-tech-campus-3rd-step3/Team17_FE.git

# 또는 HTTPS
# git clone https://github.com/kakao-tech-campus-3rd-step3/Team17_FE.git

# 프로젝트 폴더로 이동
cd Team17_FE

# 패키지 설치
npm install

# 개발 서버 실행
npm run dev
```

> 빌드: `npm run build` · 프리뷰: `npm run preview` · 테스트: `npm test` (Vitest)

### 목 모드로 실행하기

백엔드 없이 화면을 확인하려면 목 모드로 실행합니다.

```bash
# .env.example을 .env.local로 복사 (VITE_USE_MOCK=true가 설정되어 있습니다)
cp .env.example .env.local

npm run dev
```

* API 응답은 MSW(Mock Service Worker)가 **임시 fixture 데이터**로 제공합니다. 실제 서비스 데이터가 아닙니다.
* 목 서버의 상태는 브라우저 localStorage에 유지됩니다.
* 로그인 페이지의 `데모 계정으로 시작` 버튼으로 로그인할 수 있습니다.

---

## 🌿 브랜치 전략

* **main** : 릴리스 브랜치. 리뷰를 거친 뒤에만 반영합니다.
* **develop** : 통합 브랜치. PR의 대상 브랜치입니다.
* **feat/기능명** : 기능 개발 브랜치. develop에서 분기하고, develop으로 PR을 올립니다.
* **release/\*** : 릴리스 준비 브랜치
* **refactor/\*** : 리팩터링 브랜치
* **hotfix/\*** : 긴급 수정 브랜치

### 커밋 컨벤션

`타입: 한국어 설명` 형식으로 작성합니다.

* 타입: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`, `perf`, `ci`, `revert`
* 예: `feat: 로그인 페이지에 데모 계정 버튼 추가`

---

## 🧰 기술 스택

### UI / 프레임워크

* React
* React DOM
* React Router DOM

### 스타일링

* `@emotion/react`, `@emotion/styled` (필요 시 `@emotion/babel-plugin` 사용)
* `styled-components` (페이지/컴포넌트 단위로 병행 사용 가능)
* `pretendard` (웹 폰트)

### 유틸리티 & 아이콘

* `lucide-react`

### 개발 환경 & 품질

* Vite, `@vitejs/plugin-react`
* TypeScript
* ESLint(`@eslint/js`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`), `globals`
* 타입 정의: `@types/react`, `@types/react-dom`, `@types/node`

---

## 🧱 프로젝트 구조 (레이어형)

```
src/
├─ api/         xxxApi.ts — 서버 I/O만 담당
├─ adapters/    BE 응답 → FE 모델 변환
├─ components/  PascalCase.tsx + 같은 이름의 .styles.ts (named export)
├─ constants/   복수형 소문자 파일 (예: queryKeys.ts, routePaths.ts)
├─ contexts/
├─ hooks/       useXxx.ts
├─ mocks/       MSW 핸들러, fixture, 목 db
├─ pages/
├─ router/      AppRouter.tsx
├─ styles/
├─ types/
└─ utils/
```

### import 순서

1. 외부 패키지
2. `@/` 별칭 경로
3. 상대 경로
4. 타입
5. 스타일/에셋

---

## 🧪 개발자 패널 (DevPanel)

개발/QA 편의 기능을 화면에 상시 고정 제공합니다.

* **라우팅 패널** – 버튼 하나로 지정 경로로 이동(`react-router-dom`)
* **색상 패널** – 등록된 테마 컬러 미리보기·클립보드 복사
* **글씨 크기 패널** – 디자인 토큰/폰트 사이즈 미리보기 · 실제 px 값 복사

> 스크린샷은 이슈/위키에 추가 예정입니다.

---

## 🔧 환경 변수 & 실행 설정

### 1) 환경 파일 구성

프로젝트 루트에 환경별 `.env` 파일을 생성합니다.

```
.env                 # 공통
.env.development     # 개발 환경
.env.production      # 배포 환경
```

**예시**

```env
# .env.development
VITE_API_BASE_URL=http://localhost:3000
VITE_USE_MOCK=true

# .env.production
VITE_API_BASE_URL=https://api.example.com
VITE_USE_MOCK=false
```

* `VITE_` 접두사는 **Vite**에서 환경 변수를 노출하기 위해 필수입니다.
* `VITE_USE_MOCK` – MSW(Mock Service Worker) 사용 여부.
* `VITE_API_BASE_URL` – API 기본 엔드포인트.

### 2) 환경값 사용 가이드 (TypeScript)

```ts
const toBool = (v: unknown) => String(v) === 'true';

export const config = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000',
  useMock: toBool(import.meta.env.VITE_USE_MOCK),
} as const;

export const isDev = import.meta.env.DEV;
export const isProd = import.meta.env.PROD;
```

* `import.meta.env.MODE` → `"development" | "production" | "test"`
* 가독성 향상을 위해 `isDev`, `isProd` 헬퍼를 함께 제공합니다.

---

## ✅ PR 체크리스트 (권장)

* [ ] 기능/수정에 대한 설명이 포함되어 있는가?
* [ ] 스크린샷/동영상(시각적 변화가 있을 경우)이 있는가?
* [ ] 테스트/빌드를 통과했는가?
* [ ] 관련 이슈 연결(`#123`)
* [ ] 셀프리뷰 후 린트/포맷 적용(`npm run lint`, `npm run format` 등 팀 스크립트 기준)

---

## 📄 라이선스

사내/학습 프로젝트 성격에 맞게 추후 결정합니다. 오픈소스 공개 시에는 `MIT` 또는 `Apache-2.0`을 고려하세요.
