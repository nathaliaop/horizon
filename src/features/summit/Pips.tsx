import { t } from '@/i18n';
import { MAX_FLAMES, MAX_HEARTS } from '@/domain/game/readiness';

const upTo = (n: number) => Array.from({ length: n }, (_, i) => i);
/** Vitality, one heart each. */
export const Hearts = ({ n, size = 20 }: { n: number; size?: number }) => (
  <span className="pips" role="img" aria-label={t('{n} of {m} hearts', { n, m: MAX_HEARTS })}>{upTo(MAX_HEARTS).map((i) => (
    <svg key={i} aria-hidden="true" className={i < n ? undefined : 'off'} width={size} height={size} viewBox="0 0 30 28"><path d="M15 26C-6 12 3 0 10 2C13 3 15 6 15 8C15 6 17 3 20 2C27 0 36 12 15 26Z" fill="#D9405E" /></svg>))}</span>
);
/** Determination, one flame each. */
export const Flames = ({ n, size = 20 }: { n: number; size?: number }) => (
  <span className="pips" role="img" aria-label={t('{n} of {m} flames', { n, m: MAX_FLAMES })}>{upTo(MAX_FLAMES).map((i) => (
    <svg key={i} aria-hidden="true" className={i < n ? undefined : 'off'} width={size} height={size * 1.15} viewBox="0 0 26 30"><path d="M14 1C15 8 23 11 23 19C23 26 18 29 13 29C7 29 3 25 3 19C3 14 6 12 7 8C9 10 10 11 10 13C13 10 14 6 14 1Z" fill="#F0803C" /><path d="M13 16C15 19 17 20 17 23C17 26 15 27 13 27C11 27 9 26 9 23C9 21 12 19 13 16Z" fill="#FFD24D" /></svg>))}</span>
);
