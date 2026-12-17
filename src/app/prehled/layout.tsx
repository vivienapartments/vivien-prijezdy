import type { ReactNode } from 'react';
import { PametCesty } from './PametCesty';

export default function PrehledLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <PametCesty />
      {children}
    </>
  );
}
