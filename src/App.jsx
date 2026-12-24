import { useEffect, useRef, useState } from 'react';
import { MonsterVolcanoEngine } from './engine/MonsterVolcanoEngine';
import { MonsterClawLogoSVG, SocialIconSVG } from './components/Icons';
import { ShopModal } from './components/ShopModal';

const NAV_ITEMS = ['HOME', 'UNLEASHED', 'PRODUCT', 'PROMOTION', 'WHERE TO BUY'];
const SOCIALS = ['facebook', 'instagram', 'linkedin', 'tiktok'];

export default function App() {
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const toastTimer = useRef(null);

  const [activeNav, setActiveNav] = useState('HOME');
  const [webglFailed, setWebglFailed] = useState(false);
  const [toast, setToast] = useState('');
  const [shopOpen, setShopOpen] = useState(false);

  function showToast(msg) {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 2600);
  }

  useEffect(() => {
    if (!canvasRef.current) {
      setWebglFailed(true);
      return undefined;
    }

    try {
      engineRef.current = new MonsterVolcanoEngine(canvasRef.current);
    } catch (err) {
      console.error('WebGL initialization failed:', err);
      setWebglFailed(true);
    }

    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
      if (engineRef.current) {
        engineRef.current.dispose();
        engineRef.current = null;
      }
    };
  }, []);

  function handleCanvasClick(e) {
    if (engineRef.current) {
      engineRef.current.triggerSurge(e.clientX, e.clientY);
    }
  }

  function handleNavClick(item) {
    setActiveNav(item);
    if (item === 'UNLEASHED') {
      if (engineRef.current) {
        engineRef.current.triggerSurge(window.innerWidth * 0.5, window.innerHeight * 0.5);
      }
      showToast('VOLCANIC SURGE UNLEASHED');
    } else {
      showToast(`MONSTER ENERGY — ${item}`);
    }
  }

  function handleShopOpen() {
    if (engineRef.current) {
      engineRef.current.triggerSurge(window.innerWidth * 0.5, window.innerHeight * 0.5);
    }
    setShopOpen(true);
  }

  function handleAddToCart() {
    setShopOpen(false);
    showToast('ADDED TO TACTICAL LOADOUT CART');
  }

  return (
    <div className="relative w-full h-full overflow-hidden">
      {/* Full-Screen 3D WebGL Canvas or CSS Fallback */}
      {webglFailed ? (
        <div className="webgl-fallback" />
      ) : (
        <canvas id="webgl-canvas" ref={canvasRef} onClick={handleCanvasClick} />
      )}

      {/* Clean Reference UI Overlay (Bottom-Right COMPLETELY EMPTY) */}
      <div className="relative z-10 w-full h-full flex flex-col justify-between p-4 sm:p-6 md:p-8 pointer-events-none">
        {/* TOP NAVIGATION BAR */}
        <header className="w-full flex items-center justify-between gap-3 pointer-events-auto">
          {/* Top-Left: Monster Energy 3-Claw SVG + Wordmark */}
          <div
            className="flex items-center gap-2.5 cursor-pointer"
            onClick={() => handleNavClick('HOME')}
          >
            <MonsterClawLogoSVG />
            <div className="flex flex-col leading-none">
              <span className="font-display text-lg sm:text-xl tracking-wider text-white drop-shadow">
                MONSTER
              </span>
              <span className="font-nav text-[10px] sm:text-[11px] tracking-[0.38em] text-lime-300/90 font-bold mt-0.5">
                ENERGY
              </span>
            </div>
          </div>

          {/* Top-Center: Translucent Frosted Glass Capsule Navbar */}
          <nav className="hidden lg:flex items-center gap-7 px-8 py-3 rounded-full nav-capsule">
            {NAV_ITEMS.map((item) => {
              const isActive = activeNav === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => handleNavClick(item)}
                  className={`nav-link font-nav text-xs font-bold tracking-[0.16em] uppercase ${
                    isActive ? 'text-white nav-link-active' : 'text-white/80'
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </nav>

          {/* Top-Right: Acid-Lime-Yellow SHOP NOW Pill Button */}
          <button
            type="button"
            onClick={handleShopOpen}
            className="shop-btn flex items-center gap-2.5 pl-4 pr-1.5 py-1.5 rounded-full text-black font-nav font-bold text-xs tracking-widest uppercase cursor-pointer"
          >
            <span>SHOP NOW</span>
            <span className="w-7 h-7 rounded-full bg-white flex items-center justify-center shadow-sm">
              <svg
                width={13}
                height={13}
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
        </header>

        {/* MIDDLE ROW: Left Social Stack & Upper-Right Tactical Copy */}
        <div className="w-full flex items-start justify-between my-auto pt-4 sm:pt-0">
          <aside className="flex flex-col gap-3 pointer-events-auto">
            {SOCIALS.map((name) => (
              <button
                key={name}
                type="button"
                aria-label={name}
                onClick={() => showToast(`MONSTER ENERGY ON ${name.toUpperCase()}`)}
                className="social-btn w-10 h-10 rounded-full flex items-center justify-center text-white/90 cursor-pointer"
              >
                <SocialIconSVG name={name} />
              </button>
            ))}
          </aside>

          <div className="max-w-[220px] sm:max-w-[295px] md:max-w-[335px] text-right pr-1 sm:pr-2">
            <p className="font-grit text-[11px] sm:text-xs md:text-sm leading-relaxed text-white/95 tracking-wide drop-shadow-[0_2px_12px_rgba(0,0,0,0.92)]">
              TEAR INTO A CAN OF THE MEANEST ENERGY DRINK ON THE PLANET, MONSTER ENERGY X CALL OF
              DUTY BLACK OPS 7
            </p>
          </div>
        </div>

        {/* BOTTOM ROW: Bottom-Left Campaign Headline ONLY (Bottom-Right COMPLETELY CLEAR) */}
        <footer className="w-full flex items-end justify-between pb-1 sm:pb-2">
          <div className="flex flex-col items-start max-w-xl">
            <span className="font-grit text-xs sm:text-sm md:text-base tracking-widest glow-lime mb-1">
              CALL OF DUTY BLACK OPS 7
            </span>
            <h1 className="font-display text-4xl sm:text-6xl md:text-7xl leading-[0.92] text-white uppercase headline-shadow">
              AWAKEN THE MONSTER
            </h1>
            <div className="flex flex-wrap items-baseline gap-2.5 sm:gap-3.5 mt-1">
              <span className="font-display text-3xl sm:text-5xl md:text-6xl leading-none text-white uppercase headline-shadow">
                WITHIN
              </span>
              <span className="font-grit text-3xl sm:text-5xl md:text-6xl leading-none glow-lime uppercase">
                CAFFEINE
              </span>
            </div>
          </div>
        </footer>
      </div>

      {/* Interactive Shop Now Preview Modal */}
      {shopOpen && <ShopModal onClose={() => setShopOpen(false)} onAddToCart={handleAddToCart} />}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-30 px-5 py-2.5 rounded-full toast-pill font-nav text-xs font-bold tracking-widest text-lime-300 uppercase pointer-events-none">
          {toast}
        </div>
      )}
    </div>
  );
}
