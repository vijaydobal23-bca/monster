export function MonsterClawLogoSVG() {
  return (
    <svg
      width={34}
      height={44}
      viewBox="0 0 64 84"
      fill="none"
      className="shrink-0 drop-shadow-[0_0_10px_rgba(145,255,20,0.7)]"
    >
      <path
        d="M7 10L16 8L21 15L18 38L20 60L15 79L12 63L14 38L11 18L5 14L7 10Z"
        fill="#92ff1a"
      />
      <path
        d="M25 6L36 4L40 13L36 40L39 66L32 83L28 65L31 38L27 16L22 11L25 6Z"
        fill="#92ff1a"
      />
      <path
        d="M45 9L56 8L59 16L52 24L54 46L48 76L44 60L47 38L45 18L41 13L45 9Z"
        fill="#92ff1a"
      />
    </svg>
  );
}

export function SocialIconSVG({ name }) {
  if (name === 'facebook') {
    return (
      <svg width={15} height={15} viewBox="0 0 24 24" fill="currentColor">
        <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
      </svg>
    );
  }
  if (name === 'instagram') {
    return (
      <svg
        width={15}
        height={15}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x={2} y={2} width={20} height={20} rx={5} ry={5} />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1={17.5} y1={6.5} x2={17.51} y2={6.5} />
      </svg>
    );
  }
  if (name === 'linkedin') {
    return (
      <svg width={14} height={14} viewBox="0 0 24 24" fill="currentColor">
        <path d="M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002zM7 8.48H3V21h4V8.48zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91l.04-1.68z" />
      </svg>
    );
  }
  return (
    <svg width={14} height={14} viewBox="0 0 24 24" fill="currentColor">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
    </svg>
  );
}
