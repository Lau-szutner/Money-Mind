'use client';

import { CalendarPanel } from './CalendarPanel';
import { StocksPanel } from './StocksPanel';

interface RightPanelProps {
  mobile?: boolean;
}

export function RightPanel({ mobile = false }: RightPanelProps) {
  return (
    <aside
      className={
        mobile
          ? 'flex w-72 shrink-0 flex-col gap-4'
          : 'hidden w-72 shrink-0 flex-col gap-4 xl:flex'
      }
    >
      <StocksPanel />
      <CalendarPanel />
    </aside>
  );
}
