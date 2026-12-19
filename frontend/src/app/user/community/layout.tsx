import { PropsWithChildren } from 'react';
import CommunityLayoutShell from '@/app/user/community/CommunityLayoutShell';

export const metadata = {
  title: 'Money Mind - Comunidad',
  description: 'Compartí ideas y aprendé junto a la comunidad de MoneyMind.',
};

export default function CommunityLayout({ children }: PropsWithChildren) {
  return (
    <CommunityLayoutShell>
      {<div className="p-10">{children}</div>}
    </CommunityLayoutShell>
  );
}
