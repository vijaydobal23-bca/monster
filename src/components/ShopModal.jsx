export function ShopModal({ onClose, onAddToCart }) {
  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-4"
      onClick={onClose}
    >
      <div
        className="shop-modal w-full max-w-md rounded-2xl p-6 text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <span className="font-grit text-sm glow-lime">LIMITED EDITION DROP</span>
          <button
            type="button"
            onClick={onClose}
            className="text-white/70 hover:text-lime-300 text-lg font-bold px-2 cursor-pointer"
          >
            ✕
          </button>
        </div>

        <h2 className="font-display text-3xl uppercase tracking-wide mb-2">
          MONSTER ENERGY x BLACK OPS 7
        </h2>

        <p className="text-sm text-white/80 mb-5 leading-relaxed">
          12-Pack 500 mL Original Green with exclusive Black Ops 7 Double XP &amp; Operator
          Blueprint code under every pull-tab.
        </p>

        <div className="flex items-center justify-between">
          <span className="font-display text-2xl text-lime-300">$24.99</span>
          <button
            type="button"
            onClick={onAddToCart}
            className="shop-btn px-6 py-2.5 rounded-full text-black font-nav font-bold text-xs tracking-widest uppercase cursor-pointer"
          >
            ADD TO CART
          </button>
        </div>
      </div>
    </div>
  );
}
