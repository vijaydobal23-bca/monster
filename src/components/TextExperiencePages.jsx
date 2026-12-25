import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { RevealChars, RevealLine, RevealWords } from "./RevealText";

gsap.registerPlugin(ScrollTrigger);

const MANIFESTO_WORDS = [
  { text: "FUEL", accent: false },
  { text: "THE", accent: false },
  { text: "NIGHT.", accent: true },
  { text: "BREAK", accent: false },
  { text: "EVERY", accent: false },
  { text: "LIMIT.", accent: true },
  { text: "ZERO", accent: false },
  { text: "HESITATION.", accent: false },
  { text: "PURE", accent: true },
  { text: "BLACK", accent: true },
  { text: "OPS", accent: true },
  { text: "ENERGY", accent: false },
  { text: "UNLEASHED.", accent: true },
];

const STATS = [
  { value: 160, suffix: "MG", label: "CAFFEINE CHARGE" },
  { value: 2, suffix: "X XP", label: "BLACK OPS 7 BONUS" },
  { value: 500, suffix: "ML", label: "TACTICAL CAN SIZE" },
];

const DROP_ROWS = [
  {
    id: "original",
    name: "ORIGINAL GREEN",
    tag: "SIGNATURE CITRUS • HIGH VOLTAGE",
    color: "#a6ff1a",
  },
  {
    id: "mango",
    name: "MANGO LOCO",
    tag: "EXOTIC JUICE BLEND • FULL THROTTLE",
    color: "#ff9b1a",
  },
  {
    id: "ultra",
    name: "ZERO ULTRA",
    tag: "ZERO SUGAR • CRISP GLACIER HIT",
    color: "#8ee2ff",
  },
];

/**
 * PAGE 3: Scroll-scrubbed kinetic manifesto, opposing marquee ribbons,
 * and animated stat counters.
 */
export function ManifestoPage({ sectionRef }) {
  const stageRef = useRef(null);
  const statRefs = useRef([]);

  useEffect(() => {
    const rootEl = sectionRef?.current;
    if (!rootEl) return undefined;

    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm) return undefined;

    const ctx = gsap.context(() => {
      // Progress bar synced across entire manifesto page
      gsap.fromTo(
        ".mp-progress-fill",
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: rootEl,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.4,
          },
        },
      );

      // Scroll-scrubbed word-by-word illumination reveal
      gsap.fromTo(
        ".mp-word",
        { opacity: 0.14, y: 14 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.08,
          ease: "power2.out",
          scrollTrigger: {
            trigger: rootEl,
            start: "top 15%",
            end: "62% bottom",
            scrub: 0.65,
          },
        },
      );

      // Opposing kinetic marquee bands driven directly by scroll
      gsap.fromTo(
        ".mp-ribbon-top",
        { xPercent: 8 },
        {
          xPercent: -26,
          ease: "none",
          scrollTrigger: {
            trigger: rootEl,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.5,
          },
        },
      );
      gsap.fromTo(
        ".mp-ribbon-bot",
        { xPercent: -24 },
        {
          xPercent: 6,
          ease: "none",
          scrollTrigger: {
            trigger: rootEl,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.5,
          },
        },
      );

      // Eyebrow & label masked reveals on entry
      gsap.from(".mp-eyebrow-reveal", {
        yPercent: 120,
        opacity: 0,
        duration: 0.65,
        stagger: 0.04,
        ease: "power4.out",
        scrollTrigger: {
          trigger: rootEl,
          start: "top 75%",
          toggleActions: "play none none reverse",
        },
      });

      // Stat cards slide up + numeric count-up animation
      gsap.from(".mp-stat-card", {
        y: 36,
        opacity: 0,
        duration: 0.7,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: {
          trigger: rootEl,
          start: "32% center",
          toggleActions: "play none none reverse",
          onEnter: () => {
            STATS.forEach((stat, idx) => {
              const el = statRefs.current[idx];
              if (!el) return;
              const counter = { val: 0 };
              gsap.to(counter, {
                val: stat.value,
                duration: 1.15,
                ease: "power2.out",
                onUpdate: () => {
                  el.textContent = `${Math.round(counter.val)}`;
                },
              });
            });
          },
        },
      });
    }, rootEl);

    return () => ctx.revert();
  }, [sectionRef]);

  return (
    <section
      id="manifesto-section"
      ref={sectionRef}
      className="tp-manifesto relative w-full bg-[#040603] z-10"
    >
      <div ref={stageRef} className="tp-sticky-stage tp-manifesto-stage">
        <div className="tp-grid-bg" aria-hidden="true" />
        <div className="tp-glow tp-glow-left" aria-hidden="true" />
        <div className="tp-glow tp-glow-right" aria-hidden="true" />

        {/* Subtle Tactical Scroll-Scrubbed Ribbons */}
        <div className="mp-ribbon-wrap mp-ribbon-wrap-top" aria-hidden="true">
          <div className="mp-ribbon mp-ribbon-top">
            <span>NO SLEEP &bull; NO LIMITS &bull; PURE ENERGY &bull; </span>
            <span>NO SLEEP &bull; NO LIMITS &bull; PURE ENERGY &bull; </span>
            <span>NO SLEEP &bull; NO LIMITS &bull; PURE ENERGY &bull; </span>
          </div>
        </div>

        <div className="mp-ribbon-wrap mp-ribbon-wrap-bot" aria-hidden="true">
          <div className="mp-ribbon mp-ribbon-bot">
            <span>MONSTER X BLACK OPS 7 &bull; UNLEASH THE BEAST &bull; </span>
            <span>MONSTER X BLACK OPS 7 &bull; UNLEASH THE BEAST &bull; </span>
            <span>MONSTER X BLACK OPS 7 &bull; UNLEASH THE BEAST &bull; </span>
          </div>
        </div>

        {/* Center Editorial Content */}
        <div className="tp-inner">
          <div className="mp-header">
            <span className="mp-badge font-nav">
              <RevealLine innerClassName="mp-eyebrow-reveal">
                01 // TACTICAL MANIFESTO
              </RevealLine>
            </span>
            <span className="mp-sub font-grit">
              <RevealWords
                text="CALL OF DUTY X MONSTER"
                innerClassName="mp-eyebrow-reveal"
              />
            </span>
          </div>

          <h2 className="mp-manifesto-text" aria-label="Fuel the night. Break every limit. Zero hesitation. Pure Black Ops energy unleashed.">
            {MANIFESTO_WORDS.map((item, i) => (
              <span
                key={`${item.text}-${i}`}
                className={`mp-word ${
                  item.accent ? "mp-word-accent font-grit" : "font-display"
                }`}
              >
                {item.text}{" "}
              </span>
            ))}
          </h2>

          {/* Animated Stat Counters */}
          <div className="mp-stats">
            {STATS.map((stat, i) => (
              <div key={stat.label} className="mp-stat-card">
                <div className="mp-stat-num font-display">
                  <span
                    ref={(el) => {
                      statRefs.current[i] = el;
                    }}
                  >
                    {stat.value}
                  </span>
                  <span className="mp-stat-suffix">{stat.suffix}</span>
                </div>
                <span className="mp-stat-label font-nav">{stat.label}</span>
              </div>
            ))}
          </div>

          {/* Scroll progress indicator */}
          <div className="mp-progress-track" aria-hidden="true">
            <div className="mp-progress-fill" />
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * PAGE 4: Kinetic 3-lane headline wall, interactive typographic flavor strips,
 * and final reveal CTA footer.
 */
export function DropFinalePage({
  sectionRef,
  onShopOpen,
  onBackToTop,
  onToast,
}) {
  const [activeFlavor, setActiveFlavor] = useState("original");

  useEffect(() => {
    const rootEl = sectionRef?.current;
    if (!rootEl) return undefined;

    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm) return undefined;

    const ctx = gsap.context(() => {
      // Staggered 3-lane opposing horizontal scroll glide
      gsap.fromTo(
        ".df-lane-1",
        { xPercent: -10 },
        {
          xPercent: 4,
          ease: "none",
          scrollTrigger: {
            trigger: rootEl,
            start: "top bottom",
            end: "55% center",
            scrub: 0.6,
          },
        },
      );
      gsap.fromTo(
        ".df-lane-2",
        { xPercent: 10 },
        {
          xPercent: -4,
          ease: "none",
          scrollTrigger: {
            trigger: rootEl,
            start: "top bottom",
            end: "55% center",
            scrub: 0.6,
          },
        },
      );
      gsap.fromTo(
        ".df-lane-3",
        { xPercent: -8 },
        {
          xPercent: 3,
          ease: "none",
          scrollTrigger: {
            trigger: rootEl,
            start: "top bottom",
            end: "55% center",
            scrub: 0.6,
          },
        },
      );

      // Masked character/line reveals for each lane
      gsap.from(".df-head-reveal", {
        yPercent: 120,
        skewY: 5,
        opacity: 0,
        duration: 0.8,
        stagger: 0.045,
        ease: "power4.out",
        scrollTrigger: {
          trigger: ".df-headlines",
          start: "top 80%",
          toggleActions: "play none none reverse",
        },
      });

      // Interactive flavor strips slide-up reveal
      gsap.from(".df-flavor-reveal", {
        yPercent: 120,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".df-flavor-list",
          start: "top 82%",
          toggleActions: "play none none reverse",
        },
      });

      // Final CTA reveal
      gsap.from(".df-cta-reveal", {
        yPercent: 125,
        skewY: 4,
        opacity: 0,
        duration: 0.72,
        stagger: 0.035,
        ease: "power4.out",
        scrollTrigger: {
          trigger: ".df-finale-cta",
          start: "top 88%",
          toggleActions: "play none none reverse",
        },
      });
    }, rootEl);

    return () => ctx.revert();
  }, [sectionRef]);

  return (
    <section
      id="drop-section"
      ref={sectionRef}
      className="tp-drop relative w-full bg-[#040603] z-10 overflow-x-clip"
    >
      {/* Top Lime Kinetic Accent Divider */}
      <div className="df-divider" aria-hidden="true" />

      <div className="df-container">
        <div className="mp-header">
          <span className="mp-badge font-nav">
            <RevealLine innerClassName="df-head-reveal">
              02 // DROP ZONE
            </RevealLine>
          </span>
          <span className="mp-sub font-grit">
            <RevealWords
              text="LOCK & LOAD YOUR FLAVOUR"
              innerClassName="df-head-reveal"
            />
          </span>
        </div>

        {/* 3-Lane Kinetic Headline Stack */}
        <div className="df-headlines">
          <div className="df-lane df-lane-1 font-display">
            <RevealChars
              text="CRACK IT OPEN."
              innerClassName="df-head-reveal"
              maskClassName="reveal-mask-display"
            />
          </div>
          <div className="df-lane df-lane-2 font-grit df-lane-lime">
            <RevealWords
              text="CLAIM YOUR CODE."
              innerClassName="df-head-reveal"
              maskClassName="reveal-mask-display"
            />
          </div>
          <div className="df-lane df-lane-3 font-display df-lane-outline">
            <RevealWords
              text="DOMINATE EVERY MATCH."
              innerClassName="df-head-reveal"
              maskClassName="reveal-mask-display"
            />
          </div>
        </div>

        {/* Interactive Typographic Flavor Strips */}
        <div className="df-flavor-list" role="list">
          {DROP_ROWS.map((row, idx) => {
            const isActive = activeFlavor === row.id;
            return (
              <button
                key={row.id}
                type="button"
                role="listitem"
                onMouseEnter={() => setActiveFlavor(row.id)}
                onFocus={() => setActiveFlavor(row.id)}
                onClick={() => {
                  setActiveFlavor(row.id);
                  if (onToast) onToast(`SELECTED — ${row.name}`);
                }}
                style={{ "--row-accent": row.color }}
                className={`df-flavor-row ${isActive ? "is-active" : ""}`}
              >
                <div className="df-flavor-left">
                  <span className="df-flavor-idx font-nav">0{idx + 1}</span>
                  <span className="df-flavor-name font-display">
                    <RevealLine innerClassName="df-flavor-reveal">
                      {row.name}
                    </RevealLine>
                  </span>
                </div>
                <div className="df-flavor-right">
                  <span className="df-flavor-tag font-nav">{row.tag}</span>
                  <span className="df-flavor-arrow" aria-hidden="true">
                    &rarr;
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Final Kinetic Call To Action */}
        <div className="df-finale-cta">
          <h2 className="df-cta-title">
            <span className="font-display">
              <RevealWords
                text="READY TO"
                innerClassName="df-cta-reveal"
                maskClassName="reveal-mask-display"
              />
            </span>{" "}
            <span className="font-grit glow-lime">
              <RevealChars
                text="DROP IN?"
                innerClassName="df-cta-reveal"
                maskClassName="reveal-mask-display"
              />
            </span>
          </h2>
          <p className="df-cta-sub font-nav">
            <RevealWords
              text="Grab the limited-edition Black Ops 7 12-Pack and unlock Double XP under every pull-tab."
              innerClassName="df-cta-reveal"
            />
          </p>
          <div className="df-cta-actions">
            <button
              type="button"
              onClick={onShopOpen}
              className="shop-btn df-shop-btn font-nav font-bold uppercase cursor-pointer"
            >
              SHOP LIMITED DROP
            </button>
            <button
              type="button"
              onClick={onBackToTop}
              className="social-btn df-top-btn font-nav font-bold uppercase cursor-pointer"
            >
              BACK TO TOP &uarr;
            </button>
          </div>
        </div>

        {/* Clean Minimal Footer */}
        <footer className="df-footer font-nav">
          <span>MONSTER ENERGY &times; CALL OF DUTY BLACK OPS 7</span>
          <span>&copy; {new Date().getFullYear()} UNLEASH THE BEAST</span>
        </footer>
      </div>
    </section>
  );
}
