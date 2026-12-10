import { HOBBIES } from '@/constants/categories';

import type { Hobby } from '@/constants/categories';

// 회원의 취미(프로필 설계 5.2). 올린 팩과 쓴 후기에서 취미별 글 수를 세어, 글이 있는 취미만 많은 순서로 준다.
// 글 수가 같으면 HOBBIES의 순서다(sort는 순서를 지킨다).
export const hobbiesOf = (
  packs: { categoryId: number }[],
  reviews: { category: { categoryId: number } }[]
): Hobby[] => {
  const counts = new Map<number, number>();
  const count = (id: number) => counts.set(id, (counts.get(id) ?? 0) + 1);
  packs.forEach((pack) => count(pack.categoryId));
  reviews.forEach((review) => count(review.category.categoryId));

  return HOBBIES.filter((hobby) => counts.has(hobby.id)).sort(
    (a, b) => counts.get(b.id)! - counts.get(a.id)!
  );
};
