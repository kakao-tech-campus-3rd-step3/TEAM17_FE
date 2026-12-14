import type { ReactNode } from 'react';

import characterBase from '@/assets/character-base.webp';
import { Character, Message, Wrap } from '@/components/common/EmptyState.styles';

// 빈 화면: 캐릭터 그림, 한 줄 상태 문구, 할 일이 있으면 버튼 하나(후기 설계 6.4).
export function EmptyState({ message, children }: { message: string; children?: ReactNode }) {
  return (
    <Wrap>
      <Character src={characterBase} alt="" width={112} height={112} />
      <Message>{message}</Message>
      {children}
    </Wrap>
  );
}
