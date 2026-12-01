import { getSubtleIconColor } from '@/constants/categories';
import { color } from '@/styles/system';
import { tokens } from '@/styles/tokens';

import type { ReactNode } from 'react';
import type { Hobby, HobbyIconName } from '@/constants/categories';

import { Chip, Fill } from '@/components/pack/HobbyVisual.styles';

type IconName = HobbyIconName | 'wrench';

// 모양은 확정 시안 hero-a-v2 그대로. 색은 fill="currentColor"라서 감싸는 요소의 color를 따른다.
const ICONS: Record<IconName, { viewBox: string; shapes: ReactNode }> = {
  tent: {
    viewBox: '0 0 130 116',
    shapes: <path fillRule="evenodd" d="M65 0 L130 116 H0 Z M65 50 L92 116 H38 Z" />,
  },
  shoe: {
    viewBox: '0 0 160 90',
    shapes: (
      <>
        <path d="M6 64 C6 44 14 24 28 12 L56 6 C64 24 80 34 104 38 C132 42 152 52 154 68 V78 H6 Z" />
        <rect x="6" y="80" width="148" height="10" rx="5" />
      </>
    ),
  },
  dumbbell: {
    viewBox: '0 0 160 80',
    shapes: (
      <>
        <rect x="0" y="22" width="18" height="36" rx="6" />
        <rect x="20" y="4" width="26" height="72" rx="9" />
        <rect x="44" y="32" width="72" height="16" rx="6" />
        <rect x="114" y="4" width="26" height="72" rx="9" />
        <rect x="142" y="22" width="18" height="36" rx="6" />
      </>
    ),
  },
  muffin: {
    viewBox: '0 0 120 112',
    shapes: (
      <>
        <path d="M8 56 C8 22 34 4 60 4 C86 4 112 22 112 56 Z" />
        <path d="M16 62 H104 L93 110 H27 Z" />
      </>
    ),
  },
  pan: {
    viewBox: '0 0 180 100',
    shapes: (
      <>
        <circle cx="54" cy="50" r="48" />
        <rect x="96" y="41" width="84" height="18" rx="9" />
      </>
    ),
  },
  book: {
    viewBox: '0 0 150 100',
    shapes: (
      <>
        <path d="M70 16 C52 4 26 2 4 10 V94 C26 86 52 88 70 98 Z" />
        <path d="M80 16 C98 4 124 2 146 10 V94 C124 86 98 88 80 98 Z" />
      </>
    ),
  },
  wrench: {
    viewBox: '0 0 50 50',
    shapes: (
      <path
        fillRule="evenodd"
        d="M40.19 1.48C37.1.09 33.67-.34 30.33.27 27 .88 23.93 2.49 21.54 4.88 19.14 7.28 17.53 10.34 16.93 13.68c-.51 2.78-.3 5.63.6 8.29L2.18 37.32C.78 38.71 0 40.6 0 42.57s.78 3.86 2.18 5.25C3.57 49.22 5.46 50 7.43 50s3.86-.78 5.25-2.18l15.35-15.35c2.66.89 5.51 1.1 8.29.6 3.33-.61 6.4-2.22 8.8-4.61 2.39-2.4 4-5.46 4.61-8.8.61-3.33.18-6.77-1.21-9.86-.32-.71-.97-1.22-1.74-1.36-.77-.14-1.56.11-2.11.66l-8.96 8.96-3.77-3.78 8.96-8.96c.55-.55.8-1.34.66-2.11-.14-.77-.65-1.42-1.36-1.74z"
      />
    ),
  },
};

export function HobbyIcon({ name }: { name: IconName }) {
  const { viewBox, shapes } = ICONS[name];
  return (
    <svg viewBox={viewBox} fill="currentColor" aria-hidden="true">
      {shapes}
    </svg>
  );
}

export function HobbyChip({ hobby, size }: { hobby: Hobby; size: number }) {
  return (
    <Chip $size={size}>
      <HobbyFill hobby={hobby} iconSize="60%" />
    </Chip>
  );
}

// tone 'fill'은 취미 색으로 채운 칸(취미 칩, 홈의 취미 칸)이고,
// 'subtle'은 사진 없는 팩 자리라 회색 바탕에 취미 색 아이콘을 둔다.
export function HobbyFill({
  hobby,
  iconSize = '44%',
  tone = 'fill',
}: {
  hobby: Hobby;
  iconSize?: string;
  tone?: 'fill' | 'subtle';
}) {
  const fill =
    tone === 'subtle'
      ? { bg: color.surfaceSub, fg: tokens.palette[getSubtleIconColor(hobby)] }
      : {
          bg: tokens.palette[hobby.color],
          fg: hobby.iconColor === 'white' ? color.onFill : tokens.palette[hobby.iconColor],
        };
  return (
    <Fill $bg={fill.bg} $fg={fill.fg} $iconSize={iconSize}>
      <HobbyIcon name={hobby.icon} />
    </Fill>
  );
}
