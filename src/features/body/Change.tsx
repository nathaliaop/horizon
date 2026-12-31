import type { ReactNode } from 'react';
import { num } from '@/i18n';

export const signed = (n: number, digits: 0 | 1 = 1): string => `${n > 0.04 ? '+' : n < -0.04 ? '−' : ''}${num(Math.abs(n), digits)}`;
/** How far a number went, with its sign. Plain ink: up is not always good and down is not always bad. */
export const Change = ({ now, before, unit = '', digits, children }: { now: number; before: number; unit?: string; digits?: 0 | 1; children?: ReactNode }) => (
  <span className="sm change"><b>{signed(now - before, digits)}{unit}</b> {children}</span>
);
