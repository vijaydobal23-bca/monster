/**
 * Lightweight JSX helpers for GSAP masked text reveal animations.
 * Keeps parent transforms separate from child `.reveal-inner` spans so
 * ScrollTrigger choreography never conflicts with text reveal timelines.
 */

export function RevealLine({
  children,
  className = "",
  innerClassName = "",
  maskClassName = "",
}) {
  return (
    <span className={`reveal-mask ${maskClassName}`}>
      <span className={`reveal-inner ${innerClassName} ${className}`}>
        {children}
      </span>
    </span>
  );
}

export function RevealWords({
  text,
  className = "",
  innerClassName = "",
  maskClassName = "",
}) {
  const words = text.split(" ");
  return (
    <>
      {words.map((word, i) => (
        <span
          key={`${word}-${i}`}
          className={`reveal-mask ${maskClassName}`}
        >
          <span className={`reveal-inner ${innerClassName} ${className}`}>
            {word}
            {i < words.length - 1 ? "\u00A0" : ""}
          </span>
        </span>
      ))}
    </>
  );
}

export function RevealChars({
  text,
  className = "",
  innerClassName = "",
  maskClassName = "",
}) {
  return (
    <>
      {Array.from(text).map((ch, i) => (
        <span key={`${ch}-${i}`} className={`reveal-mask ${maskClassName}`}>
          <span className={`reveal-inner ${innerClassName} ${className}`}>
            {ch === " " ? "\u00A0" : ch}
          </span>
        </span>
      ))}
    </>
  );
}
