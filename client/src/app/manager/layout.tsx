'use client';

import PanelLayout from '@/components/layout/PanelLayout';

export default function ManagerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <PanelLayout role="Manager">{children}</PanelLayout>;
}
