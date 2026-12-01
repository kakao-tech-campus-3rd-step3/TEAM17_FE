import { tokens } from '@/styles/tokens';

// 4단계 디자인 시스템(docs/renewal-design-4-design-system.md). 화면 코드는 색을 역할 이름으로 쓴다.
// 바탕과 글자는 무채색이고, 주황(brand)은 브랜드, 지금 고른 것, 화면의 주된 행동 하나에만 쓴다.
export const color = {
  brand: tokens.palette.orange,
  brandHover: '#E55A00',
  brandPressed: '#CC4F00',
  text: tokens.palette.ink,
  textSub: '#6B6B6B',
  textHint: '#A0A0A0',
  onFill: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceSub: '#F2F2F0',
  surfaceSubHover: '#E8E8E5',
  line: '#E8E8E5',
  lineStrong: '#D4D4D0',
  barSub: '#BDBDB8',
  danger: '#D92D20',
  // 히어로 보드에만 쓴다
  brandSoft: tokens.palette.board,
} as const;

// 검정 버튼의 hover와 눌림. 색 역할이 아니라 solid 버튼의 상태 값이라 따로 둔다.
export const shade = {
  solidHover: '#333333',
  solidPressed: '#000000',
} as const;

export const fontSize = {
  display: '32px',
  title1: '30px',
  title2: '24px',
  title3: '20px',
  title4: '18px',
  body1: '16px',
  body2: '15px',
  body3: '14px',
  caption: '13px',
  micro: '12px',
} as const;

export const fontWeight = {
  medium: 500,
  semibold: 600,
  bold: 700,
  extrabold: 800,
  black: 900,
} as const;

export const space = {
  4: '4px',
  8: '8px',
  12: '12px',
  16: '16px',
  20: '20px',
  24: '24px',
  28: '28px',
  40: '40px',
  48: '48px',
  64: '64px',
} as const;

export const radius = {
  pill: '999px',
  card: '28px',
  cardMobile: '20px',
  panel: '24px',
  field: '14px',
  chip: '26%',
  circle: '50%',
} as const;

export const media = {
  mobile: '@media (max-width: 768px)',
  // 터치 화면에서 누른 요소가 hover 모양으로 남지 않게 hover는 이 안에 둔다
  hover: '@media (hover: hover)',
  reducedMotion: '@media (prefers-reduced-motion: reduce)',
} as const;

export const layout = {
  frameMax: '1360px',
  gutter: '40px',
  gutterMobile: '16px',
} as const;
