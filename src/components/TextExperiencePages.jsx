import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { RevealChars, RevealLine, RevealWords } from "./RevealText";

gsap.registerPlugin(ScrollTrigger);

const MANIFESTO_LINES = [
  { text: "FUEL THE NIGHT.", accent: false, font: "display" },
  { text: "BREAK EVERY LIMIT.", accent: true, font: "grit" },
  { text: "ZERO HESITATION.", accent: false, font: "display" },
  { text: "BLACK OPS 7.", accent: true, font: "display" },
];

const SPECS = [
  { value: 160, unit: "MG", label: "CAFFEINE" },
  { value: 2, unit: "× XP", label: "BO7 DROP" },
  { value: 500, unit: "ML", label: "FULL CAN" },
];

const FLAVORS = [
  {
    id: "original",
    code: "OG-01",
    index: "01",
    name: "ORIGINAL GREEN",
    specs: "160 MG CAFFEINE  /  500 ML  /  DOUBLE XP PULL-TAB",
    marquee: "ORIGINAL GREEN • CLASSIC HIGH VOLTAGE • ",
    accent: "#a6ff1a",
  },
  {
    id: "mango",
    code: "ML-02",
    index: "02",
    name: "MANGO LOCO",
    specs: "EXOTIC JUICE BLEND  /  500 ML  /  DOUBLE XP PULL-TAB",
    marquee: "MANGO LOCO • FULL THROTTLE NECTAR • ",
    accent: "#ff8c1a",
  },
  {
    id: "ultra",
    code: "ZU-03",
    index: "03",
    name: "ZERO ULTRA",
    specs: "ZERO SUGAR  /  500 ML  /  DOUBLE XP PULL-TAB",
    marquee: "ZERO ULTRA • CRISP ARCTIC HIT • ",
    accent: "#6ee0ff",
  },
];

/**
 * PAGE 3 — Brutalist Editorial Manifesto ("FUEL THE NIGHT")
 * Dual-layer scroll-scrubbed clip-path fill sweep on monumental type,
 * colossal ghost watermark, full-bleed diagonal acid-lime spec slash,
 * and raw hairline telemetry readout. Zero cards, zero blur blobs.
 */
export function ManifestoPage({ sectionRef }) {
  const numRefs = useRef([]);
  const pctRef = useRef(null);

  useEffect(() => {
    const rootEl = sectionRef?.current;
    if (!rootEl) return undefined;

    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm) {
      rootEl.querySelectorAll(".mf-fill").forEach((el) => {
        el.style.clipPath = "inset(0 0% 0 0)";
      });
      if (pctRef.current) pctRef.current.textContent = "100%";
      return undefined;
    }

    const ctx = gsap.context(() => {
      // Master scrubbed timeline across the 280vh sticky manifesto stage
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: rootEl,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.55,
          onUpdate: (self) => {
            if (pctRef.current) {
              const p = Math.round(self.progress * 100);
              pctRef.current.textContent = `${String(p).padStart(2, "0")}%`;
            }
          },
        },
      });

      // Colossal ghost watermark drifts slowly behind the poster
      gsap.fromTo(
        ".mf-watermark",
        { yPercent: 18, xPercent: -4 },
        {
          yPercent: -20,
          xPercent: 4,
          ease: "none",
          scrollTrigger: {
            trigger: rootEl,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.5,
          },
        },
      );

      // ACT 1: Razor-sharp left-to-right fill sweep over hollow outline type
      tl.fromTo(
        ".mf-fill",
        { clipPath: "inset(0 100% 0 0)" },
        {
          clipPath: "inset(0 0% 0 0)",
          stagger: 0.22,
          duration: 0.36,
          ease: "power2.inOut",
        },
        0.04,
      );

      // Subtle lateral tension drift as the lines lock in
      tl.fromTo(
        ".mf-line-odd",
        { xPercent: -2.5 },
        { xPercent: 0.5, duration: 1.0, ease: "none" },
        0,
      );
      tl.fromTo(
        ".mf-line-even",
        { xPercent: 3 },
        { xPercent: -0.5, duration: 1.0, ease: "none" },
        0,
      );

      // ACT 2: Full-bleed diagonal acid-lime spec slash cuts in cleanly
      tl.fromTo(
        ".mf-slash-band",
        { yPercent: 120, opacity: 0.9 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.42,
          ease: "power3.out",
        },
        0.58,
      );

      tl.fromTo(
        ".mf-spec-col",
        { yPercent: 40, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          stagger: 0.08,
          duration: 0.28,
          ease: "power3.out",
        },
        0.72,
      );

      // Live numeric count-up triggered when the lime slash arrives
      ScrollTrigger.create({
        trigger: rootEl,
        start: "48% center",
        once: false,
        onEnter: () => {
          SPECS.forEach((spec, idx) => {
            const el = numRefs.current[idx];
            if (!el) return;
            const c = { val: 0 };
            gsap.to(c, {
              val: spec.value,
              duration: 0.95,
              ease: "power2.out",
              onUpdate: () => {
                el.textContent = `${Math.round(c.val)}`;
              },
            });
          });
        },
      });

      // Micro top rule fill
      tl.fromTo(
        ".mf-rule-fill",
        { scaleX: 0 },
        { scaleX: 1, duration: 1.0, ease: "none" },
        0,
      );
    }, rootEl);

    return () => ctx.revert();
  }, [sectionRef]);

  return (
    <section
      id="manifesto-section"
      ref={sectionRef}
      className="mf-section relative w-full z-10"
    >
      <div className="mf-stage">
        <div className="tp-grain" aria-hidden="true" />

        {/* Colossal background cropped watermark */}
        <div className="mf-watermark font-display" aria-hidden="true">
          UNLEASH
        </div>

        {/* Razor hairline top metadata */}
        <div className="mf-topbar font-nav">
          <span>MONSTER ENERGY &times; BO7</span>
          <span className="mf-topbar-mid">MANIFESTO</span>
          <span ref={pctRef} className="mf-pct">
            00%
          </span>
          <div className="mf-rule-track" aria-hidden="true">
            <div className="mf-rule-fill" />
          </div>
        </div>

        {/* ACT 1 — Monumental Dual-Layer Sweep Typography */}
        <div
          className="mf-poster"
          aria-label="Fuel the night. Break every limit. Zero hesitation. Black Ops 7."
        >
          {MANIFESTO_LINES.map((line, i) => {
            const fontClass =
              line.font === "grit" ? "font-grit mf-grit" : "font-display";
            const sideClass = i % 2 === 0 ? "mf-line-odd" : "mf-line-even";
            return (
              <div
                key={line.text}
                className={`mf-line ${sideClass} ${fontClass} ${
                  line.accent ? "mf-line-accent" : ""
                }`}
              >
                <span className="mf-outline" aria-hidden="true">
                  {line.text}
                </span>
                <span className="mf-fill">{line.text}</span>
              </div>
            );
          })}
        </div>

        {/* ACT 2 — Full-Bleed Diagonal Acid-Lime Spec Slash */}
        <div className="mf-slash-band">
          <div className="mf-slash-inner">
            <div className="mf-slash-specs">
              {SPECS.map((spec, idx) => (
                <div key={spec.label} className="mf-spec-col">
                  <div className="mf-spec-value font-display">
                    <span
                      ref={(el) => {
                        numRefs.current[idx] = el;
                      }}
                    >
                      {spec.value}
                    </span>
                    <span className="mf-spec-unit">{spec.unit}</span>
                  </div>
                  <span className="mf-spec-label font-nav">{spec.label}</span>
                </div>
              ))}
            </div>
            <div className="mf-slash-ticker font-nav" aria-hidden="true">
              <div className="mf-slash-ticker-track">
                <span>
                  SERVED ICE COLD &mdash; ZERO APOLOGIES &mdash; BLACK OPS 7
                  LIMITED EDITION &mdash; DOUBLE XP UNDER EVERY TAB
                  &mdash;&nbsp;
                </span>
                <span>
                  SERVED ICE COLD &mdash; ZERO APOLOGIES &mdash; BLACK OPS 7
                  LIMITED EDITION &mdash; DOUBLE XP UNDER EVERY TAB
                  &mdash;&nbsp;
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * PAGE 4 — Brutalist Interactive Drop Poster ("CRACK IT OPEN")
 * Jagged torn-edge entry, monumental edge-to-edge scrolling type,
 * color-flood interactive flavor takeover with colossal ghost code,
 * claw-slashed unboxed closing CTA, and cropped mega-wordmark footer.
 */
export function DropFinalePage({
  sectionRef,
  onShopOpen,
  onBackToTop,
  onToast,
}) {
  const [activeId, setActiveId] = useState("original");
  const wordmarkRef = useRef(null);
  const activeFlavor = FLAVORS.find((f) => f.id === activeId) || FLAVORS[0];

  const updateSpot = (clientX, clientY) => {
    const el = wordmarkRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${clientX - rect.left}px`);
    el.style.setProperty("--my", `${clientY - rect.top}px`);
    el.classList.add("is-hovering");
  };

  const clearSpot = () => {
    if (wordmarkRef.current) {
      wordmarkRef.current.classList.remove("is-hovering");
    }
  };

  useEffect(() => {
    const rootEl = sectionRef?.current;
    if (!rootEl) return undefined;

    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm) {
      const fillEl = rootEl.querySelector(".df-stroke-fill");
      if (fillEl) fillEl.style.clipPath = "inset(0 0% 0 0)";
      return undefined;
    }

    const ctx = gsap.context(() => {
      // Opposing monumental headline scroll tension
      gsap.fromTo(
        ".df-row-1",
        { xPercent: -6 },
        {
          xPercent: 2,
          ease: "none",
          scrollTrigger: {
            trigger: ".df-wall",
            start: "top bottom",
            end: "bottom top",
            scrub: 0.6,
          },
        },
      );
      gsap.fromTo(
        ".df-row-2",
        { xPercent: 7 },
        {
          xPercent: -2.5,
          ease: "none",
          scrollTrigger: {
            trigger: ".df-wall",
            start: "top bottom",
            end: "bottom top",
            scrub: 0.6,
          },
        },
      );
      gsap.fromTo(
        ".df-row-3",
        { xPercent: -5 },
        {
          xPercent: 2,
          ease: "none",
          scrollTrigger: {
            trigger: ".df-wall",
            start: "top bottom",
            end: "bottom top",
            scrub: 0.6,
          },
        },
      );

      // Scroll-scrubbed fill sweep on "OWN THE LOBBY."
      gsap.fromTo(
        ".df-stroke-fill",
        { clipPath: "inset(0 100% 0 0)" },
        {
          clipPath: "inset(0 0% 0 0)",
          ease: "none",
          scrollTrigger: {
            trigger: ".df-wall",
            start: "top 68%",
            end: "bottom 52%",
            scrub: 0.55,
          },
        },
      );

      // Sharp masked entry on the top two headline lanes
      gsap.from(".df-wall-reveal", {
        yPercent: 118,
        skewY: 4,
        opacity: 0,
        duration: 0.78,
        stagger: 0.04,
        ease: "power4.out",
        scrollTrigger: {
          trigger: ".df-wall",
          start: "top 82%",
          toggleActions: "play none none reverse",
        },
      });

      // Flavor index hairline & name entrance
      gsap.from(".df-item-reveal", {
        yPercent: 115,
        opacity: 0,
        duration: 0.65,
        stagger: 0.09,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".df-index",
          start: "top 84%",
          toggleActions: "play none none reverse",
        },
      });

      // Monster claw scratch slash drawing in behind closing CTA
      gsap.fromTo(
        ".df-claw-stroke",
        { strokeDashoffset: 360 },
        {
          strokeDashoffset: 0,
          stagger: 0.12,
          duration: 0.85,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".df-outro",
            start: "top 78%",
            toggleActions: "play none none reverse",
          },
        },
      );

      gsap.from(".df-outro-reveal", {
        yPercent: 120,
        skewY: 4,
        opacity: 0,
        duration: 0.74,
        stagger: 0.035,
        ease: "power4.out",
        scrollTrigger: {
          trigger: ".df-outro",
          start: "top 82%",
          toggleActions: "play none none reverse",
        },
      });

      // Colossal bottom footer wordmark rising subtly
      gsap.fromTo(
        ".df-mega-wordmark",
        { yPercent: 28 },
        {
          yPercent: 0,
          ease: "none",
          scrollTrigger: {
            trigger: ".df-footer-wrap",
            start: "top bottom",
            end: "bottom bottom",
            scrub: 0.6,
          },
        },
      );
    }, rootEl);

    return () => ctx.revert();
  }, [sectionRef]);

  return (
    <section
      id="drop-section"
      ref={sectionRef}
      style={{ "--drop-accent": activeFlavor.accent }}
      className="df-section relative w-full z-10 overflow-x-clip"
    >
      <div className="tp-grain" aria-hidden="true" />

      {/* Torn Acid-Lime Entry Edge (matches Page 2 rip DNA) */}
      <div className="df-torn-cap" aria-hidden="true" />

      {/* PART 1 — Monumental Edge-to-Edge Kinetic Poster Wall */}
      <div className="df-wall">
        <div className="df-eyebrow font-nav">
          <span>DROP ZONE</span>
          <span>500 ML &bull; LIMITED EDITION</span>
        </div>

        <h2
          className="df-wall-stack"
          aria-label="Crack it open. Claim the code. Own the lobby."
        >
          <span className="df-wall-row df-row-1 font-display">
            <RevealChars
              text="CRACK IT OPEN."
              innerClassName="df-wall-reveal"
              maskClassName="reveal-mask-display"
            />
          </span>
          <span className="df-wall-row df-row-2 font-grit df-accent-lime">
            <RevealWords
              text="CLAIM THE CODE."
              innerClassName="df-wall-reveal"
              maskClassName="reveal-mask-display"
            />
          </span>
          <span className="df-wall-row df-row-3 font-display df-stroke-wrap">
            <span className="df-stroke-base" aria-hidden="true">
              OWN THE LOBBY.
            </span>
            <span className="df-stroke-fill">OWN THE LOBBY.</span>
          </span>
        </h2>
      </div>

      {/* PART 2 — Full-Bleed Color-Flood Interactive Flavor Index */}
      <div className="df-index-band">
        <div className="df-flavor-wash" aria-hidden="true" />
        <div className="df-ghost-code font-display" aria-hidden="true">
          {activeFlavor.code}
        </div>

        <div className="df-index" role="list">
          {FLAVORS.map((flavor) => {
            const isActive = flavor.id === activeId;
            return (
              <button
                key={flavor.id}
                type="button"
                role="listitem"
                onMouseEnter={() => setActiveId(flavor.id)}
                onFocus={() => setActiveId(flavor.id)}
                onClick={() => {
                  setActiveId(flavor.id);
                  if (onToast) onToast(`LOCKED IN — ${flavor.name}`);
                }}
                style={{ "--item-accent": flavor.accent }}
                className={`df-item ${isActive ? "is-active" : ""}`}
              >
                <div className="df-item-main">
                  <span className="df-item-idx font-nav">{flavor.index}</span>
                  <span className="df-item-name font-display">
                    <RevealLine innerClassName="df-item-reveal">
                      {flavor.name}
                    </RevealLine>
                  </span>
                </div>

                <div className="df-item-meta">
                  <span className="df-item-specs font-nav">{flavor.specs}</span>
                  <span className="df-item-go font-nav" aria-hidden="true">
                    &#8599;
                  </span>
                </div>

                {isActive && (
                  <div className="df-item-ticker font-nav" aria-hidden="true">
                    <div className="df-item-ticker-track">
                      <span>{flavor.marquee}</span>
                      <span>{flavor.marquee}</span>
                      <span>{flavor.marquee}</span>
                      <span>{flavor.marquee}</span>
                    </div>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* PART 3 — Unboxed Monumental Closing CTA with Live Claw Slash */}
      <div className="df-outro">
        <svg
          className="df-claw-bg"
          viewBox="0 0 240 280"
          fill="none"
          aria-hidden="true"
        >
          <path
            className="df-claw-stroke"
            d="M42 18 C62 82, 54 176, 36 264"
            stroke="#a6ff1a"
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray="360"
            strokeDashoffset="360"
          />
          <path
            className="df-claw-stroke"
            d="M118 8 C136 90, 128 190, 108 272"
            stroke="#a6ff1a"
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray="360"
            strokeDashoffset="360"
          />
          <path
            className="df-claw-stroke"
            d="M196 24 C208 92, 198 182, 178 258"
            stroke="#a6ff1a"
            strokeWidth="11"
            strokeLinecap="round"
            strokeDasharray="360"
            strokeDashoffset="360"
          />
        </svg>

        <div className="df-outro-inner">
          <h2 className="df-outro-title" aria-label="Ready to drop in?">
            <span className="font-display">
              <RevealWords
                text="READY TO"
                innerClassName="df-outro-reveal"
                maskClassName="reveal-mask-display"
              />
            </span>
            <span className="font-grit df-outro-accent">
              <RevealChars
                text="DROP IN?"
                innerClassName="df-outro-reveal"
                maskClassName="reveal-mask-display"
              />
            </span>
          </h2>

          <div className="df-outro-bar">
            <p className="df-outro-copy font-nav">
              <RevealWords
                text="Limited Black Ops 7 12-Pack. Double XP & Operator Blueprint code inside every pull-tab."
                innerClassName="df-outro-reveal"
              />
            </p>
            <button
              type="button"
              onClick={onShopOpen}
              className="df-primary-btn font-nav font-bold uppercase cursor-pointer"
            >
              <span>GRAB THE 12-PACK</span>
              <span aria-hidden="true">&#8599;</span>
            </button>
          </div>
        </div>
      </div>

      {/* PART 4 — Brutalist Hairline Metadata + Colossal Cropped Wordmark */}
      <footer className="df-footer-wrap">
        <div className="df-footer-meta font-nav">
          <span>MONSTER ENERGY &times; CALL OF DUTY BLACK OPS 7</span>
          <button
            type="button"
            onClick={onBackToTop}
            className="df-back-top cursor-pointer"
          >
            BACK TO TOP &uarr;
          </button>
          <span>&copy; {new Date().getFullYear()} UNLEASH THE BEAST</span>
        </div>

        <div
          ref={wordmarkRef}
          className="df-mega-wordmark font-display"
          aria-hidden="true"
          onMouseMove={(e) => updateSpot(e.clientX, e.clientY)}
          onMouseEnter={(e) => updateSpot(e.clientX, e.clientY)}
          onMouseLeave={clearSpot}
          onTouchStart={(e) => {
            if (e.touches[0]) updateSpot(e.touches[0].clientX, e.touches[0].clientY);
          }}
          onTouchMove={(e) => {
            if (e.touches[0]) updateSpot(e.touches[0].clientX, e.touches[0].clientY);
          }}
          onTouchEnd={clearSpot}
        >
          <span className="df-wm-ghost">MONSTER&times;BO7</span>
          <span className="df-wm-reveal">
            <span className="df-fire-text">MONSTER&times;BO7</span>
          </span>
        </div>
      </footer>
    </section>
  );
}
