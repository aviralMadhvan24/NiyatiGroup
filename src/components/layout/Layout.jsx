import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import WhatsAppButton from '../ui/WhatsAppButton';
import ScrollToTop from '../ui/ScrollToTop';

const Layout = ({ children }) => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);

  return (
  <div className="relative bg-[var(--niyati-bg)] min-h-screen overflow-hidden">
    <Navbar />
    <main className="pt-[76px] xl:pt-[112px]">{children}</main>
    <Footer />
    {!/^\/(admin|staff)/.test(pathname) && <WhatsAppButton />}
    <ScrollToTop />
  </div>
  );
};

export default Layout;
