import PanelLayout from '@/components/layout/PanelLayout';

export default function CFOLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <PanelLayout role="CFO">{children}</PanelLayout>;
}
