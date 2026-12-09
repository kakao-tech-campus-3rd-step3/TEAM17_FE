import fs from 'fs';
import path from 'path';
import { describe, expect, test } from 'vitest';

import { color } from '@/styles/system';

const ROOT = path.resolve(__dirname, '../..');

const listDir = (dir: string, keep: (name: string) => boolean) => {
  const abs = path.join(ROOT, dir);
  if (!fs.existsSync(abs)) return [];
  return fs
    .readdirSync(abs)
    .filter((name) => keep(name) && !name.includes('.test.'))
    .map((name) => `${dir}/${name}`);
};

const isStyles = (name: string) => name.endsWith('.styles.ts');
const COMMON = new Set([
  'Header.styles.ts',
  'Footer.styles.ts',
  'Section.styles.ts',
  'Skeleton.styles.ts',
  'Button.styles.ts',
  'Toggle.styles.ts',
  'TextField.styles.ts',
  'EmptyState.styles.ts',
  'ErrorUI.tsx',
]);
const PAGES = new Set([
  'Home.styles.ts',
  'HobbyPackListPage.styles.ts',
  'PackDetailPage.styles.ts',
  'MyPage.styles.ts',
  'ProfileEditPage.styles.ts',
]);

// 색 규칙으로 옮긴 화면들. 이 파일들에는 토큰을 거치지 않은 색과 모바일 기준 문자열이 없어야 한다.
const files = [
  ...listDir('src/components/common', (name) => COMMON.has(name)),
  ...listDir('src/components/home', (name) => isStyles(name) || name === 'Hero.tsx'),
  ...listDir('src/components/pack', (name) => isStyles(name) || name === 'HobbyVisual.tsx'),
  ...listDir('src/components/packdetail', isStyles),
  ...listDir('src/components/review', isStyles),
  ...listDir('src/components/packform', isStyles),
  ...listDir('src/components/profile', isStyles),
  ...listDir('src/pages', (name) => PAGES.has(name)),
  ...listDir('src/pages/dev', isStyles),
];

// 아직 옮기지 않은 파일. 옮길 때마다 줄이고, 다 옮기면 빈 배열이 된다.
const PENDING: string[] = [];

// 그 자리에만 있는 색. 히어로는 브랜드 면이고, 취미 색(팔레트)은 히어로 칩, 취미 칩, 가격 사다리의 차이 표시만 쓴다.
const ALLOWED: Record<string, string[]> = {
  'src/components/home/Hero.styles.ts': ['#b8642a', 'rgba(255, 255, 255, 0.18)'],
  'src/components/home/Hero.tsx': ['tokens.palette.'],
  'src/components/pack/HobbyVisual.tsx': ['tokens.palette['],
  'src/components/packdetail/PriceLadder.styles.ts': [
    'tokens.palette.cobalt',
    'tokens.palette.brown',
  ],
};

const FORBIDDEN = [
  /#[0-9a-fA-F]{3,8}\b/g,
  /rgba?\([^)]*\)/g,
  /tokens\.colors\./g,
  /tokens\.palette[.[]/g,
  /max-width:\s*768px/g,
];

describe('색 규칙', () => {
  test.each(files.filter((file) => !PENDING.includes(file)))(
    '%s에 토큰을 거치지 않은 색이 없다',
    (file) => {
      let source = fs.readFileSync(path.join(ROOT, file), 'utf8');
      (ALLOWED[file] ?? []).forEach((allowed) => {
        source = source.split(allowed).join('');
      });
      const found = FORBIDDEN.flatMap((pattern) => source.match(pattern) ?? []);
      expect(found).toEqual([]);
    }
  );

  test('검사 범위로 적은 공용·화면 파일이 모두 있다', () => {
    const expected = [
      ...[...COMMON].map((name) => `src/components/common/${name}`),
      ...[...PAGES].map((name) => `src/pages/${name}`),
    ];
    expect(expected.filter((file) => !files.includes(file))).toEqual([]);
  });

  test('PENDING에는 검사 범위의 파일만 있다', () => {
    expect(PENDING.filter((file) => !files.includes(file))).toEqual([]);
  });

  test('색 역할 값이 설계 문서와 같다', () => {
    expect(color).toEqual({
      brand: '#FF6400',
      brandHover: '#E55A00',
      brandPressed: '#CC4F00',
      text: '#1C1C1C',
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
      brandSoft: '#FCE9DA',
    });
  });
});
