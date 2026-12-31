/** The logo: the sun coming up out of the water, with its light on it. No frame, so it sits on any page colour. */
export const Sunrise = ({ size }: { size: number }) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 512 512">
    <path className="logo-sun" d="M106 260A150 150 0 0 1 406 260Z" />
    <g stroke="currentColor" strokeWidth="38" strokeLinecap="round"><path d="M76 318H436" /><path d="M134 384H378" /><path d="M194 450H318" /></g>
  </svg>
);
