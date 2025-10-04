'use client';

import { usePathname } from 'next/navigation';
import Header from './Header';
import Footer from './Footer';

export default function ConditionalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  
  // Hide Header and Footer for admin, manager, and employee panel routes
  const hideLayout = 
    pathname?.startsWith('/admin') || 
    pathname?.startsWith('/manager') || 
    pathname?.startsWith('/employee');

  return (
    <>
      {!hideLayout && <Header />}
      <main className={hideLayout ? '' : 'pt-16 md:pt-20'}>
        {children}
      </main>
      {!hideLayout && <Footer />}
    </>
  );
}
