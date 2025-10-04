'use client';

import PanelLayout from '@/components/layout/PanelLayout';

export default function EmployeeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <PanelLayout role="Employee">{children}</PanelLayout>;
}
