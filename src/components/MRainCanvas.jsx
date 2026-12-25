import { useEffect, useRef } from "react";

// Exact Monster 3-claw M paths reused from CanShowcase logo
const M_PATHS = [
  "M7 10L16 8L21 15L18 38L20 60L15 79L12 63L14 38L11 18L5 14L7 10Z",
  "M25 6L36 4L40 13L36 40L39 66L32 83L28 65L31 38L27 16L22 11L25 6Z",
  "M45 9L56 8L59 16L52 24L54 46L48 76L44 60L47 38L45 18L41 13L45 9Z",
];

/**
 * Pre-renders the 3 Monster M claw sprites (white, black, green) once onto small
 * offscreen canvases so the rain loop uses fast drawImage() calls instead of
 * re-stroking vector paths every frame.
 */
function buildMSprites() {
  const w = 64;
  const h = 84;
  const configs = [
    {
      fill: "#ffffff",
      stroke: "rgba(10, 20, 8, 0.28)",
      lineWidth: 1.5,
      shadowColor: "rgba(0, 0, 0, 0.22)",
      shadowBlur: 4,
    },
    {
      fill: "#070b06",
      stroke: "rgba(166, 255, 26, 0.32)",
      lineWidth: 1.3,
      shadowColor: "rgba(0, 0, 0, 0.25)",
      shadowBlur: 3,
    },
    {
      fill: "#0fa800",
      stroke: "#88ff1a",
      lineWidth: 1.4,
      shadowColor: "rgba(16, 90, 0, 0.32)",
      shadowBlur: 4,
    },
  ];

  return configs.map((cfg) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d");
    ctx.shadowColor = cfg.shadowColor;
    ctx.shadowBlur = cfg.shadowBlur;
    ctx.lineJoin = "round";

    for (const d of M_PATHS) {
      const path = new Path2D(d);
      ctx.fillStyle = cfg.fill;
      ctx.fill(path);
      ctx.strokeStyle = cfg.stroke;
      ctx.lineWidth = cfg.lineWidth;
      ctx.stroke(path);
    }
    return c;
  });
}

function createDrop(w, h, startAnywhere = true) {
  const depth = 0.35 + Math.random() * 0.65; // smaller = distant, larger = foreground
  const size = 20 + depth * 36;
  return {
    x: Math.random() * Math.max(w, 1),
    y: startAnywhere ? Math.random() * (h + size * 2) - size : -size - Math.random() * h * 0.35,
    baseVx: (Math.random() - 0.5) * 14,
    vy: 58 + depth * 125 + Math.random() * 35,
    vx: 0,
    pushY: 0,
    size,
    depth,
    rot: (Math.random() - 0.5) * 0.65,
    rotVel: (Math.random() - 0.5) * 0.7,
    swayAmp: 10 + Math.random() * 20,
    swayFreq: 0.6 + Math.random() * 1.1,
    swayPhase: Math.random() * Math.PI * 2,
    spriteIdx: Math.floor(Math.random() * 3), // 0: white, 1: black, 2: green
    baseAlpha: 0.34 + depth * 0.48,
    hoverBoost: 0,
  };
}

export default function MRainCanvas({ observeRef }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const reducedMotion =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const sprites = buildMSprites();
    const pointer = {
      x: -9999,
      y: -9999,
      vx: 0,
      vy: 0,
      active: false,
      lastX: -9999,
      lastY: -9999,
    };

    let w = 1;
    let h = 1;
    let drops = [];
    let rafId = null;
    let isVisible = true;
    let disposed = false;
    let lastTs = performance.now();

    const syncDropCount = () => {
      const target = w < 640 ? 24 : w < 1024 ? 36 : 48;
      if (drops.length === 0) {
        drops = Array.from({ length: target }, () => createDrop(w, h, true));
      } else if (drops.length < target) {
        while (drops.length < target) drops.push(createDrop(w, h, true));
      } else if (drops.length > target) {
        drops.length = target;
      }
    };

    const resize = () => {
      const parent = canvas.parentElement;
      w = Math.max((parent && parent.clientWidth) || window.innerWidth, 1);
      h = Math.max((parent && parent.clientHeight) || window.innerHeight, 1);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      syncDropCount();
    };
    resize();

    const updatePointer = (clientX, clientY) => {
      const rect = canvas.getBoundingClientRect();
      const nx = clientX - rect.left;
      const ny = clientY - rect.top;
      if (pointer.active && pointer.lastX > -9000) {
        pointer.vx = Math.max(-900, Math.min(900, (nx - pointer.lastX) * 18));
        pointer.vy = Math.max(-900, Math.min(900, (ny - pointer.lastY) * 18));
      }
      pointer.x = nx;
      pointer.y = ny;
      pointer.lastX = nx;
      pointer.lastY = ny;
      pointer.active = true;
    };

    const onMouseMove = (e) => updatePointer(e.clientX, e.clientY);
    const onTouchMove = (e) => {
      if (e.touches && e.touches.length) {
        updatePointer(e.touches[0].clientX, e.touches[0].clientY);
      }
    };
    const onLeave = () => {
      pointer.active = false;
      pointer.lastX = -9999;
      pointer.lastY = -9999;
      pointer.vx = 0;
      pointer.vy = 0;
    };

    const renderFrame = (ts) => {
      if (disposed || !isVisible) {
        rafId = null;
        return;
      }
      rafId = requestAnimationFrame(renderFrame);

      const dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;
      const tSec = ts * 0.001;

      // Skip drawing when GSAP autoAlpha has hidden the rain outside the landing scene
      if (canvas.style.visibility === "hidden" || canvas.style.opacity === "0") {
        return;
      }

      ctx.clearRect(0, 0, w, h);

      const radius = w < 640 ? 115 : 175;
      const radiusSq = radius * radius;
      const drag = Math.exp(-3.4 * dt);

      // Decay pointer velocity so gusts settle naturally
      pointer.vx *= Math.exp(-8 * dt);
      pointer.vy *= Math.exp(-8 * dt);

      for (let i = 0; i < drops.length; i++) {
        const d = drops[i];

        if (!reducedMotion) {
          d.y += (d.vy + d.pushY) * dt;
          d.x += (d.baseVx + d.vx + Math.sin(tSec * d.swayFreq + d.swayPhase) * d.swayAmp) * dt;
          d.rot += d.rotVel * dt;
        }

        // Mouse hover repulsion + swirl wake
        if (pointer.active) {
          const dx = d.x - pointer.x;
          const dy = d.y - pointer.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < radiusSq) {
            const dist = Math.sqrt(distSq) || 0.001;
            const falloff = 1 - dist / radius;
            const force = falloff * falloff * (540 + d.depth * 320);
            const nx = dx / dist;
            const ny = dy / dist;

            // Push away from cursor + carry slightly along mouse swipe direction
            d.vx += (nx * force + pointer.vx * falloff * 0.55) * dt;
            d.pushY += (ny * force + pointer.vy * falloff * 0.55) * dt;
            d.rotVel += (nx * ny >= 0 ? 1 : -1) * falloff * 4.5 * dt;
            d.hoverBoost = Math.min(1, d.hoverBoost + falloff * 7 * dt);
          }
        }

        // Smooth damping back to calm infinite rainfall
        d.vx *= drag;
        d.pushY *= drag;
        d.rotVel *= Math.exp(-1.5 * dt);
        d.hoverBoost *= Math.exp(-3.0 * dt);

        // Gentle baseline spin bounds
        if (d.rotVel > 3.2) d.rotVel = 3.2;
        if (d.rotVel < -3.2) d.rotVel = -3.2;

        // Infinite wrap around screen edges
        const pad = d.size * 1.4;
        if (d.y > h + pad) {
          const next = createDrop(w, h, false);
          Object.assign(d, next);
        } else if (d.x < -pad) {
          d.x = w + pad;
        } else if (d.x > w + pad) {
          d.x = -pad;
        }

        const scale = 1 + d.hoverBoost * 0.42;
        const drawW = d.size * scale;
        const drawH = drawW * (84 / 64);

        ctx.save();
        ctx.translate(d.x, d.y);
        ctx.rotate(d.rot);
        ctx.globalAlpha = Math.min(1, d.baseAlpha + d.hoverBoost * 0.36);
        ctx.drawImage(sprites[d.spriteIdx], -drawW * 0.5, -drawH * 0.5, drawW, drawH);
        ctx.restore();
      }
    };

    const startLoop = () => {
      if (rafId !== null || disposed || !isVisible) return;
      lastTs = performance.now();
      rafId = requestAnimationFrame(renderFrame);
    };

    const stopLoop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    let observer = null;
    const targetEl = (observeRef && observeRef.current) || canvas.parentElement;
    if (targetEl && "IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        ([entry]) => {
          isVisible = entry.isIntersecting;
          if (isVisible) startLoop();
          else stopLoop();
        },
        { threshold: 0 },
      );
      observer.observe(targetEl);
    }

    startLoop();

    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("mouseleave", onLeave);
    window.addEventListener("touchend", onLeave);

    return () => {
      disposed = true;
      stopLoop();
      if (observer) observer.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("touchend", onLeave);
    };
  }, [observeRef]);

  return <canvas ref={canvasRef} className="cs-m-rain" aria-hidden="true" />;
}
