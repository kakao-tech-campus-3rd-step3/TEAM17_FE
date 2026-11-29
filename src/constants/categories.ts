import type { tokens } from '@/styles/tokens';

export type HobbyIconName = 'tent' | 'shoe' | 'dumbbell' | 'muffin' | 'pan' | 'book';
export type PaletteKey = keyof typeof tokens.palette;

export interface Hobby {
  id: number;
  name: string;
  slug: string;
  color: PaletteKey;
  iconColor: PaletteKey | 'white';
  icon: HobbyIconName;
}

// GNB 순서
export const HOBBIES: readonly Hobby[] = [
  { id: 2, name: '캠핑', slug: 'camping', color: 'orange', iconColor: 'white', icon: 'tent' },
  { id: 3, name: '러닝', slug: 'running', color: 'cobalt', iconColor: 'white', icon: 'shoe' },
  {
    id: 5,
    name: '헬스',
    slug: 'fitness',
    color: 'tangerine',
    iconColor: 'white',
    icon: 'dumbbell',
  },
  { id: 1, name: '베이킹', slug: 'baking', color: 'peach', iconColor: 'orange', icon: 'muffin' },
  { id: 6, name: '요리', slug: 'cooking', color: 'apricot', iconColor: 'white', icon: 'pan' },
  { id: 4, name: '독서', slug: 'reading', color: 'ink', iconColor: 'orange', icon: 'book' },
];

export const getHobbyById = (id: number): Hobby | undefined => HOBBIES.find((h) => h.id === id);

export const getHobbyBySlug = (slug: string | null): Hobby | undefined =>
  HOBBIES.find((h) => h.slug === slug);

export const OPTIONS = [...HOBBIES]
  .sort((a, b) => a.id - b.id)
  .map(({ id, name }) => ({ id, name }));
