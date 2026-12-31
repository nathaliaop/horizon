const COLOURS = ['#FFCF5C', '#D9405E', '#3E93C8', '#2C8049', '#6B4FC0', '#F0893A', '#fff'];
/** Scraps of cut paper, purely for joy. */
export const Confetti = () => (
  <div aria-hidden="true" style={{ position: 'fixed', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 2 }}>
    {Array.from({ length: 34 }, (_, i) => (
      <i key={i} style={{
        position: 'absolute', top: 0, left: `${(i * 37) % 100}%`, width: 10 + (i % 3) * 5, height: 8 + (i % 4) * 4, background: COLOURS[i % COLOURS.length],
        clipPath: i % 2 ? 'polygon(0 20%, 100% 0, 85% 100%, 10% 85%)' : 'polygon(50% 0, 100% 90%, 0 100%)',
        ['--spin' as string]: `${(i % 2 ? 1 : -1) * (300 + i * 20)}deg`,
        animation: `fall ${2.2 + (i % 5) * 0.35}s ${(i % 9) * 0.09}s cubic-bezier(.3,.4,.6,1) both`,
      }} />
    ))}
  </div>
);
