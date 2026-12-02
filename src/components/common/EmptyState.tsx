import type { ReactNode } from 'react';

import { Message, Wrap } from '@/components/common/EmptyState.styles';

// 빈 화면: 캐릭터 그림, 한 줄 상태 문구, 할 일이 있으면 버튼 하나(후기 설계 6.4).
// 캐릭터는 브랜드 단계에서 넣는다. 그때까지 그림 자리는 그리지 않는다.
export function EmptyState({ message, children }: { message: string; children?: ReactNode }) {
  return (
    <Wrap>
      <Message>{message}</Message>
      {children}
    </Wrap>
  );
}
