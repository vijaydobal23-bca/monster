import { useEffect, useRef } from "react";
import gsap from "gsap";
import { RevealLine, RevealWords } from "./RevealText";

export function ShopModal({ onClose, onAddToCart }) {
  const modalRef = useRef(null);

  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calm || !modalRef.current) return undefined;

    const ctx = gsap.context(() => {
      gsap.from(".shop-modal", {
        scale: 0.94,
        y: 18,
        opacity: 0,
        duration: 0.35,
        ease: "power3.out",
      });
      gsap.from(".modal-reveal", {
        yPercent: 120,
        opacity: 0,
        duration: 0.55,
        stagger: 0.03,
        ease: "power4.out",
        delay: 0.08,
      });
    }, modalRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={modalRef}
      data-lenis-prevent
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-4"
      onClick={onClose}
    >
      <div
        className="shop-modal w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-2xl p-5 sm:p-6 text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <span className="font-grit text-sm glow-lime">
            <RevealWords
              text="LIMITED EDITION DROP"
              innerClassName="modal-reveal"
            />
          </span>
          <button
            type="button"
            onClick={onClose}
            className="text-white/70 hover:text-lime-300 text-lg font-bold px-2 cursor-pointer"
          >
            ✕
          </button>
        </div>

        <h2 className="font-display text-3xl uppercase tracking-wide mb-2">
          <RevealWords
            text="MONSTER ENERGY x BLACK OPS 7"
            innerClassName="modal-reveal"
            maskClassName="reveal-mask-display"
          />
        </h2>

        <p className="text-sm text-white/80 mb-5 leading-relaxed">
          <RevealWords
            text="12-Pack 500 mL Original Green with exclusive Black Ops 7 Double XP & Operator Blueprint code under every pull-tab."
            innerClassName="modal-reveal"
          />
        </p>

        <div className="flex items-center justify-between">
          <span className="font-display text-2xl text-lime-300">
            <RevealLine innerClassName="modal-reveal">$24.99</RevealLine>
          </span>
          <button
            type="button"
            onClick={onAddToCart}
            className="shop-btn px-6 py-2.5 rounded-full text-black font-nav font-bold text-xs tracking-widest uppercase cursor-pointer"
          >
            <RevealLine innerClassName="modal-reveal">ADD TO CART</RevealLine>
          </button>
        </div>
      </div>
    </div>
  );
}
