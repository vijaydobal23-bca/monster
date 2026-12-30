import { useEffect, useRef } from "react";
import gsap from "gsap";

// Set to true on live production if you want the loader only once per browser tab session
const SHOW_ONCE = false;
const BRAND = "Monster";
const SLICES = 6;
const SHARD_COUNT = 45;

export function shouldShowLoader() {
  if (typeof window === "undefined") return false;
  if (!SHOW_ONCE) return true;
  try {
    return !sessionStorage.getItem("loaderComboSeen");
  } catch {
    return true;
  }
}

export default function OpeningLoader({ onRevealStart, onComplete }) {
  const loaderRef = useRef(null);
  const seamRef = useRef(null);
  const ringRef = useRef(null);
  const countRefs = useRef([]);
  const shardRefs = useRef([]);
  const callbacksRef = useRef({ onRevealStart, onComplete });
  callbacksRef.current = { onRevealStart, onComplete };

  useEffect(() => {
    const loader = loaderRef.current;
    if (!loader) return undefined;

    if (SHOW_ONCE) {
      try {
        if (sessionStorage.getItem("loaderComboSeen")) {
          callbacksRef.current.onRevealStart?.();
          callbacksRef.current.onComplete?.();
          return undefined;
        }
      } catch {
        // Ignore storage errors (private mode, etc.)
      }
    }

    document.body.classList.add("ml-loading");
    let finished = false;
    let fallbackTimer = null;
    let finishTl = null;
    let onLoadHandler = null;
    let active = true;

    const ctx = gsap.context(() => {
      const reducedMotion =
        window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      // Both halves hold an identical scene, so the diagonal cut slices through the word
      const intro = gsap.timeline();
      loader.querySelectorAll(".ml-half").forEach((half) => {
        intro.from(
          half.querySelectorAll(".ml-strip"),
          {
            x: (i) => (i % 2 ? 1 : -1) * window.innerWidth,
            duration: 1.3,
            ease: "expo.out",
            stagger: 0.07,
          },
          0,
        );
      });
      if (reducedMotion) intro.progress(1);

      // Style 45 flying shards
      const colors = ["#8ee000", "#2f7d0a"];
      const cuts = [
        "polygon(50% 0,100% 100%,0 100%)",
        "polygon(0 0,100% 30%,25% 100%)",
        "polygon(20% 0,100% 0,80% 100%,0 100%)",
      ];
      shardRefs.current.forEach((el) => {
        if (!el) return;
        gsap.set(el, {
          width: gsap.utils.random(12, 60),
          height: gsap.utils.random(12, 80),
          background: gsap.utils.random(colors),
          clipPath: gsap.utils.random(cuts),
        });
      });

      const state = { p: 0 };

      // Liquid fill: wavy clip-path whose level follows loading progress
      const waters = loader.querySelectorAll(".ml-water");
      const wave = (time) => {
        const rest = 1 - state.p / 100; // 1 when empty, 0 when full
        const amp = 7 * Math.min(1, rest * 2.5); // waves settle near the top
        waters.forEach((w) => {
          const back = w.classList.contains("ml-water-back");
          const level = 88 - state.p * 0.8 - (back ? 3 * rest : 0);
          const pts = [];
          for (let x = 0; x <= 100; x += 2) {
            const y =
              level +
              Math.sin(x / (back ? 6 : 8) + time * (back ? -4 : 5)) * amp;
            pts.push(`${x}% ${y}%`);
          }
          w.style.clipPath = `polygon(${pts.join(",")},100% 100%,0% 100%)`;
        });
      };
      gsap.ticker.add(wave);
      loader._waveTick = wave;

      const render = () => {
        const rounded = Math.round(state.p);
        countRefs.current.forEach((c) => {
          if (c) c.textContent = rounded;
        });
        // Diagonal neon seam draws along the cut line as loading progresses
        const x = state.p;
        const y = 62 - 0.24 * x;
        if (seamRef.current) {
          seamRef.current.style.clipPath = `polygon(0 61.7%, ${x}% ${y - 0.3}%, ${x}% ${y + 0.3}%, 0 62.3%)`;
        }
      };

      const creep = gsap.to(state, {
        p: 90,
        delay: 1.1,
        duration: 3.4,
        ease: "power1.inOut",
        onUpdate: render,
      });

      function finish() {
        if (finished || !active) return;
        finished = true;
        creep.kill();

        const validShards = shardRefs.current.filter(Boolean);

        finishTl = gsap
          .timeline({
            onComplete() {
              gsap.ticker.remove(wave);
              document.body.classList.remove("ml-loading");
              if (SHOW_ONCE) {
                try {
                  sessionStorage.setItem("loaderComboSeen", "1");
                } catch {
                  // ignore
                }
              }
              callbacksRef.current.onComplete?.();
            },
          })
          .to(state, {
            p: 100,
            duration: 0.6,
            ease: "power2.inOut",
            onUpdate: render,
          })
          // Wind up, then punch
          .to(".ml-word", { scale: 0.7, duration: 0.35, ease: "power2.in" })
          .to(".ml-word", { scale: 1.6, duration: 0.25, ease: "expo.out" })
          .to(seamRef.current, { opacity: 0, duration: 0.15 }, "<")
          .fromTo(
            ringRef.current,
            { scale: 0, opacity: 1 },
            { scale: 8, opacity: 0, duration: 1, ease: "power2.out" },
            "<",
          )
          .fromTo(
            validShards,
            { x: 0, y: 0, opacity: 1, scale: 0.3 },
            {
              x: () => gsap.utils.random(-window.innerWidth, window.innerWidth),
              y: () =>
                gsap.utils.random(-window.innerHeight, window.innerHeight),
              scale: () => gsap.utils.random(1, 3),
              rotationX: "random(-720,720)",
              rotationZ: "random(-540,540)",
              opacity: 0,
              duration: 1.4,
              ease: "power3.out",
              immediateRender: false,
            },
            "<",
          )
          .add("cut", "-=1.15")
          .to(
            ".ml-half-top",
            { yPercent: -100, duration: 1.1, ease: "expo.inOut" },
            "cut",
          )
          .to(
            ".ml-half-bottom",
            { yPercent: 100, duration: 1.1, ease: "expo.inOut" },
            "cut",
          )
          .to(
            ".ml-slat",
            {
              yPercent: -100,
              duration: 0.8,
              ease: "expo.inOut",
              stagger: 0.08,
            },
            "cut+=0.6",
          )
          .call(
            () => {
              callbacksRef.current.onRevealStart?.();
            },
            null,
            "cut+=0.85",
          );
      }

      const minTime = new Promise((res) => setTimeout(res, 4600));
      const pageLoad = new Promise((res) => {
        if (document.readyState === "complete") {
          res();
        } else {
          onLoadHandler = res;
          window.addEventListener("load", onLoadHandler, { once: true });
        }
      });

      Promise.all([minTime, pageLoad]).then(finish);
      fallbackTimer = window.setTimeout(finish, 8000);
    }, loaderRef);

    return () => {
      active = false;
      if (loader._waveTick) {
        gsap.ticker.remove(loader._waveTick);
        loader._waveTick = null;
      }
      if (fallbackTimer !== null) clearTimeout(fallbackTimer);
      if (onLoadHandler) window.removeEventListener("load", onLoadHandler);
      if (finishTl) finishTl.kill();
      document.body.classList.remove("ml-loading");
      ctx.revert();
    };
  }, []);

  const renderStrips = () =>
    Array.from({ length: SLICES }, (_, i) => {
      const from = (i * 100) / SLICES;
      const to = 100 - ((i + 1) * 100) / SLICES;
      return (
        <div
          key={i}
          className="ml-strip"
          style={{ clipPath: `inset(${from}% 0 ${to}% 0)` }}
        >
          {BRAND}
        </div>
      );
    });

  return (
    <div
      id="monster-loader"
      ref={loaderRef}
      role="status"
      aria-label="Loading"
    >
      <div className="ml-slats">
        <div className="ml-slat" />
        <div className="ml-slat" />
        <div className="ml-slat" />
        <div className="ml-slat" />
        <div className="ml-slat" />
      </div>

      <div className="ml-half ml-half-top">
        <div className="ml-scene">
          <div className="ml-word">
            {renderStrips()}
            <div className="ml-water ml-water-back" aria-hidden="true">
              {BRAND}
            </div>
            <div className="ml-water ml-water-front" aria-hidden="true">
              {BRAND}
            </div>
          </div>
          <div
            className="ml-count"
            ref={(el) => {
              countRefs.current[0] = el;
            }}
          >
            0
          </div>
        </div>
      </div>

      <div className="ml-half ml-half-bottom">
        <div className="ml-scene">
          <div className="ml-word">
            {renderStrips()}
            <div className="ml-water ml-water-back" aria-hidden="true">
              {BRAND}
            </div>
            <div className="ml-water ml-water-front" aria-hidden="true">
              {BRAND}
            </div>
          </div>
          <div
            className="ml-count"
            ref={(el) => {
              countRefs.current[1] = el;
            }}
          >
            0
          </div>
        </div>
      </div>

      <div className="ml-seam" ref={seamRef} />
      <div className="ml-ring" ref={ringRef} />

      {Array.from({ length: SHARD_COUNT }, (_, i) => (
        <div
          key={i}
          className="ml-shard"
          ref={(el) => {
            shardRefs.current[i] = el;
          }}
        />
      ))}
    </div>
  );
}
