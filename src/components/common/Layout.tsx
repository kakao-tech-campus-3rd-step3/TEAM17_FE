import { Outlet } from 'react-router-dom';

import Footer from '@/components/common/Footer';
import Header from '@/components/common/Header';

import { LayoutStyle } from '@/components/common/Layout.styles';

export default function Layout() {
  return (
    <LayoutStyle>
      <Header />
      <Outlet />
      <Footer />
    </LayoutStyle>
  );
}
