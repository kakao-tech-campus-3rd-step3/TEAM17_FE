import { useLayoutEffect, useRef } from 'react';
import { Outlet, useLocation, useNavigationType } from 'react-router-dom';

import Footer from '@/components/common/Footer';
import Header from '@/components/common/Header';

// 다른 화면으로 가면(PUSH·REPLACE로 pathname이 바뀌면) 맨 위에서 시작한다. 뒤로·앞으로(POP)는 브라우저가
// 돌려놓는 자리를 그대로 두고, search만 바뀌는 이동(목록의 조건·정렬)은 보던 자리에 남는다.
// 그리기 전에 옮겨서 새 화면이 앞 화면의 스크롤 위치에 한 번 그려졌다가 뛰지 않게 한다.
export default function Layout() {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const lastPathname = useRef(pathname);

  useLayoutEffect(() => {
    if (pathname === lastPathname.current) return;
    lastPathname.current = pathname;
    if (navigationType !== 'POP') document.documentElement.scrollTop = 0;
  }, [pathname, navigationType]);

  return (
    <>
      <Header />
      <Outlet />
      <Footer />
    </>
  );
}
