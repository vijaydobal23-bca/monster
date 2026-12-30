import { Suspense, lazy, useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MonsterVolcanoEngine } from "./engine/MonsterVolcanoEngine";
import { MonsterClawLogoSVG, SocialIconSVG } from "./components/Icons";
import { ShopModal } from "./components/ShopModal";
import { RevealChars, RevealLine, RevealWords } from "./components/RevealText";
import { ManifestoPage, DropFinalePage } from "./components/TextExperiencePages";
import OpeningLoader, { shouldShowLoader } from "./components/OpeningLoader";

const CanShowcase = lazy(() => import("./components/CanShowcase"));

gsap.registerPlugin(ScrollTrigger);

const NAV_ITEMS = ["HOME", "UNLEASHED", "PRODUCT", "PROMOTION", "WHERE TO BUY"];
const SOCIALS = ["facebook", "instagram", "linkedin", "tiktok"];

export default function App() {
  const pageRef = useRef(null);
  const heroRef = useRef(null);
  const heroOverlayRef = useRef(null);
  const showcaseRef = useRef(null);
  const manifestoRef = useRef(null);
  const dropRef = useRef(null);
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const lenisRef = useRef(null);
  const heroRevealTlRef = useRef(null);
  const toastTimer = useRef(null);

  const [activeNav, setActiveNav] = useState("HOME");
  const [webglFailed, setWebglFailed] = useState(false);
  const [toast, setToast] = useState("");
  const [shopOpen, setShopOpen] = useState(false);
  const [mountShowcase, setMountShowcase] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [loaderActive, setLoaderActive] = useState(() => shouldShowLoader());

  function showToast(msg) {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2600);
  }

  useEffect(() => {
    if (!canvasRef.current) {
      setWebglFailed(true);
      return undefined;
    }

    let idleId = null;
    let fallbackTimer = null;
    const scheduleShowcaseMount = () => {
      if (idleId !== null || fallbackTimer !== null) return;
      if ("requestIdleCallback" in window) {
        idleId = window.requestIdleCallback(() => setMountShowcase(true), {
          timeout: 1200,
        });
      } else {
        fallbackTimer = window.setTimeout(() => setMountShowcase(true), 400);
      }
    };

    try {
      engineRef.current = new MonsterVolcanoEngine(canvasRef.current, {
        onCanReady: scheduleShowcaseMount,
      });
    } catch (err) {
      console.error("WebGL initialization failed:", err);
      setWebglFailed(true);
      scheduleShowcaseMount();
    }

    // Also mount showcase immediately if the user scrolls near it early
    let showcaseMountObserver = null;
    if (showcaseRef.current && "IntersectionObserver" in window) {
      showcaseMountObserver = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setMountShowcase(true);
            showcaseMountObserver.disconnect();
          }
        },
        { rootMargin: "1200px 0px" },
      );
      showcaseMountObserver.observe(showcaseRef.current);
    }

    // Pause hero volcano WebGL loop once completely scrolled off-screen
    let heroObserver = null;
    if (heroRef.current && "IntersectionObserver" in window) {
      heroObserver = new IntersectionObserver(
        ([entry]) => {
          if (engineRef.current) {
            engineRef.current.setPaused(!entry.isIntersecting);
          }
        },
        { threshold: 0 },
      );
      heroObserver.observe(heroRef.current);
    }

    return () => {
      if (idleId !== null && "cancelIdleCallback" in window) {
        window.cancelIdleCallback(idleId);
      }
      if (fallbackTimer !== null) clearTimeout(fallbackTimer);
      if (showcaseMountObserver) showcaseMountObserver.disconnect();
      if (heroObserver) heroObserver.disconnect();
      if (toastTimer.current) clearTimeout(toastTimer.current);
      if (engineRef.current) {
        engineRef.current.dispose();
        engineRef.current = null;
      }
    };
  }, []);

  // Lenis buttery smooth scrolling synced with GSAP ScrollTrigger
  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm) return undefined;

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.5,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);
    const updateLenis = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(updateLenis);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(updateLenis);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Pause background smooth scroll when opening loader or Shop Modal is open
  useEffect(() => {
    if (!lenisRef.current) return;
    if (shopOpen || loaderActive) lenisRef.current.stop();
    else lenisRef.current.start();
  }, [shopOpen, loaderActive]);

  // Smooth scroll-linked transition from Hero Volcano into full-bleed 3D Can Showcase
  // + GSAP masked text reveal animations for every hero text element
  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm) return undefined;

    const ctx = gsap.context(() => {
      // Staggered hero masked text reveals — waits for opening loader slats to lift
      const revealTl = gsap.timeline({
        defaults: { ease: "power4.out" },
        paused: shouldShowLoader(),
        delay: shouldShowLoader() ? 0 : 0.08,
      });
      heroRevealTlRef.current = revealTl;

      revealTl
        .from(".hero-brand-reveal", {
          yPercent: 120,
          opacity: 0,
          duration: 0.65,
          stagger: 0.07,
        })
        .from(
          ".hero-nav-reveal",
          {
            yPercent: 120,
            opacity: 0,
            duration: 0.55,
            stagger: 0.05,
          },
          "-=0.45",
        )
        .from(
          ".hero-eyebrow-reveal",
          {
            yPercent: 125,
            skewY: 4,
            opacity: 0,
            duration: 0.7,
            stagger: 0.04,
          },
          "-=0.4",
        )
        .from(
          ".hero-headline-reveal",
          {
            yPercent: 118,
            skewY: 5,
            opacity: 0,
            duration: 0.85,
            stagger: 0.08,
          },
          "-=0.52",
        )
        .from(
          ".hero-within-reveal",
          {
            yPercent: 120,
            rotate: 4,
            opacity: 0,
            duration: 0.72,
            stagger: 0.035,
          },
          "-=0.58",
        )
        .from(
          ".hero-caffeine-reveal",
          {
            yPercent: 130,
            scale: 0.88,
            skewX: -6,
            opacity: 0,
            duration: 0.78,
            stagger: 0.04,
            ease: "back.out(1.4)",
          },
          "-=0.52",
        )
        .from(
          ".hero-copy-reveal",
          {
            yPercent: 120,
            opacity: 0,
            duration: 0.6,
            stagger: 0.025,
          },
          "-=0.68",
        )
        .from(
          ".hero-cue-reveal",
          {
            yPercent: 120,
            opacity: 0,
            duration: 0.55,
          },
          "-=0.3",
        );

      if (heroRef.current && canvasRef.current) {
        gsap.to(canvasRef.current, {
          scale: 1.07,
          opacity: 0.15,
          ease: "none",
          scrollTrigger: {
            trigger: heroRef.current,
            start: "top top",
            end: "bottom top",
            scrub: 0.6,
          },
        });
      }

      if (heroRef.current && heroOverlayRef.current) {
        gsap.to(heroOverlayRef.current, {
          y: -60,
          opacity: 0,
          ease: "none",
          scrollTrigger: {
            trigger: heroRef.current,
            start: "top top",
            end: "75% top",
            scrub: 0.5,
          },
        });
      }

      if (showcaseRef.current) {
        ScrollTrigger.create({
          trigger: showcaseRef.current,
          start: "top 50%",
          end: "bottom 50%",
          onEnter: () => setActiveNav("PRODUCT"),
          onEnterBack: () => setActiveNav("PRODUCT"),
          onLeaveBack: () => setActiveNav("HOME"),
        });
      }

      if (manifestoRef.current) {
        ScrollTrigger.create({
          trigger: manifestoRef.current,
          start: "top 50%",
          end: "bottom 50%",
          onEnter: () => setActiveNav("PROMOTION"),
          onEnterBack: () => setActiveNav("PROMOTION"),
        });
      }

      if (dropRef.current) {
        ScrollTrigger.create({
          trigger: dropRef.current,
          start: "top 50%",
          end: "bottom bottom",
          onEnter: () => setActiveNav("WHERE TO BUY"),
          onEnterBack: () => setActiveNav("WHERE TO BUY"),
        });
      }
    }, pageRef);

    return () => ctx.revert();
  }, []);

  function handleCanvasClick(e) {
    if (engineRef.current) {
      engineRef.current.triggerSurge(e.clientX, e.clientY);
    }
  }

  function scrollToSection(ref) {
    if (!ref.current) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(ref.current, { duration: 1.25 });
    } else {
      ref.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function handleNavClick(item) {
    setActiveNav(item);
    setMenuOpen(false);
    if (item === "HOME") {
      scrollToSection(heroRef);
      showToast("MONSTER ENERGY — HOME");
    } else if (item === "PRODUCT") {
      setMountShowcase(true);
      scrollToSection(showcaseRef);
      showToast("EXPLORING 3D DROP");
    } else if (item === "PROMOTION") {
      scrollToSection(manifestoRef);
      showToast("TACTICAL MANIFESTO");
    } else if (item === "WHERE TO BUY") {
      scrollToSection(dropRef);
      showToast("DROP ZONE — FLAVOURS");
    } else if (item === "UNLEASHED") {
      scrollToSection(heroRef);
      if (engineRef.current) {
        engineRef.current.triggerSurge(
          window.innerWidth * 0.5,
          window.innerHeight * 0.5,
        );
      }
      showToast("VOLCANIC SURGE UNLEASHED");
    } else {
      showToast(`MONSTER ENERGY — ${item}`);
    }
  }

  function handleShopOpen() {
    if (engineRef.current) {
      engineRef.current.triggerSurge(
        window.innerWidth * 0.5,
        window.innerHeight * 0.5,
      );
    }
    setShopOpen(true);
  }

  function handleAddToCart() {
    setShopOpen(false);
    showToast("ADDED TO TACTICAL LOADOUT CART");
  }

  return (
    <div
      ref={pageRef}
      className="relative w-full min-h-screen bg-[#040603] overflow-x-clip"
    >
      {/* OPENING COMBINED LANDING LOADER */}
      {loaderActive && (
        <OpeningLoader
          onRevealStart={() => {
            if (heroRevealTlRef.current) heroRevealTlRef.current.play(0);
          }}
          onComplete={() => setLoaderActive(false)}
        />
      )}

      {/* FIXED TOP NAVIGATION BAR */}
      <header className="fixed top-0 left-0 right-0 z-30 w-full flex items-center justify-between gap-2 sm:gap-3 p-3 sm:p-6 md:px-8 md:py-6 safe-header pointer-events-none">
        {/* Top-Left: Monster Energy 3-Claw SVG + Wordmark */}
        <div
          className="flex items-center gap-2 sm:gap-2.5 cursor-pointer pointer-events-auto shrink-0"
          onClick={() => handleNavClick("HOME")}
        >
          <MonsterClawLogoSVG />
          <div className="flex flex-col leading-none">
            <span className="font-display text-base sm:text-xl tracking-wider text-white drop-shadow">
              <RevealLine innerClassName="hero-brand-reveal">
                MONSTER
              </RevealLine>
            </span>
            <span className="font-nav text-[9px] sm:text-[11px] tracking-[0.34em] sm:tracking-[0.38em] text-lime-300/90 font-bold mt-0.5">
              <RevealLine innerClassName="hero-brand-reveal">ENERGY</RevealLine>
            </span>
          </div>
        </div>

        {/* Top-Center: Translucent Frosted Glass Capsule Navbar */}
        <nav className="hidden lg:flex items-center gap-7 px-8 py-3 rounded-full nav-capsule pointer-events-auto">
          {NAV_ITEMS.map((item) => {
            const isActive = activeNav === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => handleNavClick(item)}
                className={`nav-link font-nav text-xs font-bold tracking-[0.16em] uppercase ${
                  isActive ? "text-white nav-link-active" : "text-white/80"
                }`}
              >
                <RevealLine innerClassName="hero-nav-reveal">{item}</RevealLine>
              </button>
            );
          })}
        </nav>

        {/* Top-Right: Shop Now Pill + Mobile/Tablet Menu Toggle */}
        <div className="flex items-center gap-2 pointer-events-auto shrink-0">
          <button
            type="button"
            onClick={handleShopOpen}
            className="shop-btn flex items-center gap-2 sm:gap-2.5 pl-3 sm:pl-4 pr-1 sm:pr-1.5 py-1 sm:py-1.5 rounded-full text-black font-nav font-bold text-[11px] sm:text-xs tracking-wider sm:tracking-widest uppercase cursor-pointer"
          >
            <RevealLine innerClassName="hero-nav-reveal">SHOP NOW</RevealLine>
            <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-white flex items-center justify-center shadow-sm">
              <svg
                width={12}
                height={12}
                viewBox="0 0 24 24"
                fill="none"
                stroke="#0a0d08"
                strokeWidth={2.8}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1={7} y1={17} x2={17} y2={7} />
                <polyline points="7 7 17 7 17 17" />
              </svg>
            </span>
          </button>

          <button
            type="button"
            aria-label={
              menuOpen ? "Close navigation menu" : "Open navigation menu"
            }
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="lg:hidden social-btn w-9 h-9 rounded-full flex items-center justify-center text-white cursor-pointer"
          >
            <svg
              width={16}
              height={16}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.4}
              strokeLinecap="round"
            >
              {menuOpen ? (
                <>
                  <line x1={6} y1={6} x2={18} y2={18} />
                  <line x1={18} y1={6} x2={6} y2={18} />
                </>
              ) : (
                <>
                  <line x1={4} y1={7} x2={20} y2={7} />
                  <line x1={4} y1={12} x2={20} y2={12} />
                  <line x1={4} y1={17} x2={20} y2={17} />
                </>
              )}
            </svg>
          </button>
        </div>

        {/* Mobile / Tablet Frosted Dropdown Menu */}
        {menuOpen && (
          <nav className="lg:hidden absolute top-full right-3 sm:right-6 mt-2 min-w-[190px] rounded-2xl p-3 flex flex-col gap-1 nav-capsule pointer-events-auto">
            {NAV_ITEMS.map((item) => {
              const isActive = activeNav === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => handleNavClick(item)}
                  className={`text-left px-3.5 py-2.5 rounded-xl font-nav text-xs font-bold tracking-[0.16em] uppercase transition-colors ${
                    isActive
                      ? "text-lime-300 bg-white/10"
                      : "text-white/85 hover:text-lime-300 hover:bg-white/5"
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </nav>
        )}
      </header>

      {/* SECTION 1: HERO VOLCANO & 3D MONSTER CAN */}
      <section
        id="hero-section"
        ref={heroRef}
        className="relative w-full hero-viewport overflow-hidden"
      >
        {/* Full-Screen 3D WebGL Canvas or CSS Fallback */}
        {webglFailed ? (
          <div className="webgl-fallback" />
        ) : (
          <canvas
            id="webgl-canvas"
            ref={canvasRef}
            onClick={handleCanvasClick}
          />
        )}

        {/* Clean Reference UI Overlay (Bottom-Right COMPLETELY EMPTY on desktop) */}
        <div
          ref={heroOverlayRef}
          className="relative z-10 w-full h-full flex flex-col justify-between p-4 pt-20 sm:p-6 sm:pt-28 md:p-8 md:pt-28 safe-hero-pad pointer-events-none"
        >
          {/* MIDDLE ROW: Left Social Stack & Upper-Right Tactical Copy */}
          <div className="w-full flex items-start justify-between my-auto pt-2 sm:pt-0 gap-3">
            <aside className="flex flex-col gap-2.5 sm:gap-3 pointer-events-auto shrink-0">
              {SOCIALS.map((name) => (
                <button
                  key={name}
                  type="button"
                  aria-label={name}
                  onClick={() =>
                    showToast(`MONSTER ENERGY ON ${name.toUpperCase()}`)
                  }
                  className="social-btn w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-white/90 cursor-pointer"
                >
                  <SocialIconSVG name={name} />
                </button>
              ))}
            </aside>

            <div className="max-w-[185px] sm:max-w-[295px] md:max-w-[335px] text-right pr-0.5 sm:pr-2">
              <p className="font-grit text-[10px] sm:text-xs md:text-sm leading-relaxed text-white/95 tracking-wide drop-shadow-[0_2px_12px_rgba(0,0,0,0.92)]">
                <RevealWords
                  text="TEAR INTO A CAN OF THE MEANEST ENERGY DRINK ON THE PLANET, MONSTER ENERGY X CALL OF DUTY BLACK OPS 7"
                  innerClassName="hero-copy-reveal"
                />
              </p>
            </div>
          </div>

          {/* BOTTOM ROW: Bottom-Left Campaign Headline + Center Scroll Cue */}
          <footer className="relative w-full flex items-end justify-between pb-1 sm:pb-2">
            <div className="flex flex-col items-start max-w-xl pr-8 md:pr-0">
              <span className="font-grit text-[11px] sm:text-sm md:text-base tracking-widest glow-lime mb-1">
                <RevealWords
                  text="CALL OF DUTY BLACK OPS 7"
                  innerClassName="hero-eyebrow-reveal"
                  maskClassName="reveal-mask-display"
                />
              </span>
              <h1 className="font-display text-[clamp(2.1rem,9.5vw,4.5rem)] leading-[0.92] text-white uppercase headline-shadow">
                <RevealWords
                  text="AWAKEN THE MONSTER"
                  innerClassName="hero-headline-reveal"
                  maskClassName="reveal-mask-display"
                />
              </h1>
              <div className="flex flex-wrap items-baseline gap-2 sm:gap-3.5 mt-1">
                <span className="font-display text-[clamp(1.75rem,8vw,3.75rem)] leading-none text-white uppercase headline-shadow">
                  <RevealChars
                    text="WITHIN"
                    innerClassName="hero-within-reveal"
                    maskClassName="reveal-mask-display"
                  />
                </span>
                <span className="font-grit text-[clamp(1.7rem,7.8vw,3.75rem)] leading-none glow-lime uppercase">
                  <RevealChars
                    text="CAFFEINE"
                    innerClassName="hero-caffeine-reveal"
                    maskClassName="reveal-mask-display"
                  />
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => scrollToSection(showcaseRef)}
              aria-label="Scroll to 3D can showcase"
              className="flex flex-col items-center gap-1 sm:gap-1.5 absolute right-0 md:right-auto md:left-1/2 md:-translate-x-1/2 bottom-1 sm:bottom-2 text-white/75 hover:text-lime-300 transition-colors pointer-events-auto cursor-pointer"
            >
              <span className="hidden sm:inline font-nav text-[10px] font-bold tracking-[0.28em] uppercase">
                <RevealLine innerClassName="hero-cue-reveal">Scroll</RevealLine>
              </span>
              <svg
                className="scroll-cue-arrow"
                width={18}
                height={18}
                viewBox="0 0 24 24"
                fill="none"
                stroke="#a6ff1a"
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>
          </footer>
        </div>
      </section>

      {/* FEATHERED SCROLL TRANSITION BRIDGE */}
      <div className="section-bridge" />

      {/* SECTION 2: FULL-BLEED SCROLL-DRIVEN 3D CAN SHOWCASE (lazy-mounted after hero is ready) */}
      <section
        id="showcase-section"
        ref={showcaseRef}
        className="relative z-10 w-full min-h-[700vh] bg-[#040603]"
      >
        {mountShowcase && (
          <Suspense fallback={<div className="can-showcase" />}>
            <CanShowcase onShopOpen={handleShopOpen} />
          </Suspense>
        )}
      </section>

      {/* SECTION 3: KINETIC TEXT MANIFESTO & ANIMATED STATS */}
      <ManifestoPage sectionRef={manifestoRef} />

      {/* SECTION 4: KINETIC DROP FINALE & INTERACTIVE FLAVOR STRIPS */}
      <DropFinalePage
        sectionRef={dropRef}
        onShopOpen={handleShopOpen}
        onBackToTop={() => scrollToSection(heroRef)}
        onToast={showToast}
      />

      {/* Interactive Shop Now Preview Modal */}
      {shopOpen && (
        <ShopModal
          onClose={() => setShopOpen(false)}
          onAddToCart={handleAddToCart}
        />
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 px-5 py-2.5 rounded-full toast-pill font-nav text-xs font-bold tracking-widest text-lime-300 uppercase pointer-events-none">
          {toast}
        </div>
      )}
    </div>
  );
}
