import { Outlet } from 'react-router-dom';

import { LayoutStyle } from '@/components/common/Layout.styles';

// 옛 화면의 가운데 정렬·여백을 그대로 둔다. 새 화면의 라우트는 이 감싸개 밖에 둔다.
export default function LegacyPageContainer() {
  return (
    <LayoutStyle>
      <Outlet />
    </LayoutStyle>
  );
}
