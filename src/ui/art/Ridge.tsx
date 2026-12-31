/** The horizon behind the top of every page on a computer, in the colours of its section. A phone has no room for it. */
export const Ridge = () => (
  <svg className="ridge" aria-hidden="true" viewBox="0 0 900 123" preserveAspectRatio="xMaxYMax slice">
    <circle cx="718" cy="34" r="21" fill="var(--orb)" />
    <path d="M400 83L520 33 580 55 668 7 722 41 772 17 850 57 900 37V123H340Z" fill="color-mix(in srgb, var(--far) 60%, var(--sky))" />
    <path d="M470 97L590 61 660 75 746 37 812 71 900 49V123H420Z" fill="color-mix(in srgb, var(--near) 60%, var(--far))" />
  </svg>
);
