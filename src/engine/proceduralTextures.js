import * as THREE from 'three';

/**
 * 1024x1024 Monster Energy Can PBR maps: albedo, roughness, metalness, emissive.
 */
export function createCanTextures() {
  const w = 1024;
  const h = 1024;

  const diffC = document.createElement('canvas');
  diffC.width = w;
  diffC.height = h;
  const dCtx = diffC.getContext('2d');

  const emiC = document.createElement('canvas');
  emiC.width = w;
  emiC.height = h;
  const eCtx = emiC.getContext('2d');

  const roughC = document.createElement('canvas');
  roughC.width = w;
  roughC.height = h;
  const rCtx = roughC.getContext('2d');

  const metalC = document.createElement('canvas');
  metalC.width = w;
  metalC.height = h;
  const mCtx = metalC.getContext('2d');

  // Deep matte-satin black aluminum base
  const bgGrad = dCtx.createLinearGradient(0, 0, w, 0);
  bgGrad.addColorStop(0.0, '#070907');
  bgGrad.addColorStop(0.25, '#111510');
  bgGrad.addColorStop(0.5, '#090c08');
  bgGrad.addColorStop(0.75, '#131811');
  bgGrad.addColorStop(1.0, '#070907');
  dCtx.fillStyle = bgGrad;
  dCtx.fillRect(0, 0, w, h);

  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, w, h);

  // Satin roughness base (~0.42) and metallic base (~0.62)
  rCtx.fillStyle = '#6b6b6b';
  rCtx.fillRect(0, 0, w, h);

  mCtx.fillStyle = '#9e9e9e';
  mCtx.fillRect(0, 0, w, h);

  // Brushed aluminum micro-grain & subtle condensation sheen streaks
  for (let i = 0; i < 900; i++) {
    const lx = Math.random() * w;
    const alpha = 0.015 + Math.random() * 0.035;
    dCtx.fillStyle = `rgba(255,255,255,${alpha.toFixed(3)})`;
    dCtx.fillRect(lx, 0, 1.5, h);
  }

  // Top collar silver/green band & TAURINE markings
  dCtx.fillStyle = 'rgba(130, 240, 25, 0.22)';
  dCtx.fillRect(0, 56, w, 10);
  dCtx.fillStyle = 'rgba(225, 240, 215, 0.65)';
  dCtx.font = '700 22px Rajdhani, sans-serif';
  dCtx.textAlign = 'center';
  dCtx.fillText(
    'T A U R I N E   •   C A F F E I N E   •   G I N S E N G   •   L - C A R N I T I N E',
    w * 0.5,
    104
  );

  // Iconic jagged 3-claw Monster M emblem
  function drawClaw(ctx, cx, cy, scale, mode) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    if (mode === 'emissive') {
      const eg = ctx.createLinearGradient(0, -210, 0, 240);
      eg.addColorStop(0.0, '#baff29');
      eg.addColorStop(0.45, '#7cff00');
      eg.addColorStop(1.0, '#2bb800');
      ctx.fillStyle = eg;
      ctx.shadowColor = '#7cff00';
      ctx.shadowBlur = 26;
    } else if (mode === 'rough') {
      // Glossy foil claw (low roughness)
      ctx.fillStyle = '#242424';
    } else if (mode === 'metal') {
      // High metallic foil claw
      ctx.fillStyle = '#f0f0f0';
    } else {
      const dg = ctx.createLinearGradient(0, -210, 0, 240);
      dg.addColorStop(0.0, '#d8ff52');
      dg.addColorStop(0.35, '#7cff00');
      dg.addColorStop(0.78, '#38e500');
      dg.addColorStop(1.0, '#167500');
      ctx.fillStyle = dg;
    }

    // Left claw
    ctx.beginPath();
    ctx.moveTo(-124, -182);
    ctx.lineTo(-82, -194);
    ctx.lineTo(-56, -162);
    ctx.lineTo(-68, -44);
    ctx.lineTo(-56, 74);
    ctx.lineTo(-78, 192);
    ctx.lineTo(-96, 238);
    ctx.lineTo(-106, 168);
    ctx.lineTo(-96, 44);
    ctx.lineTo(-108, -94);
    ctx.lineTo(-136, -148);
    ctx.closePath();
    ctx.fill();

    // Center claw (tallest)
    ctx.beginPath();
    ctx.moveTo(-32, -194);
    ctx.lineTo(28, -206);
    ctx.lineTo(44, -166);
    ctx.lineTo(28, -36);
    ctx.lineTo(40, 92);
    ctx.lineTo(14, 226);
    ctx.lineTo(-4, 272);
    ctx.lineTo(-16, 190);
    ctx.lineTo(-6, 56);
    ctx.lineTo(-20, -108);
    ctx.lineTo(-48, -158);
    ctx.closePath();
    ctx.fill();

    // Right claw
    ctx.beginPath();
    ctx.moveTo(72, -178);
    ctx.lineTo(124, -186);
    ctx.lineTo(136, -142);
    ctx.lineTo(108, -88);
    ctx.lineTo(116, 40);
    ctx.lineTo(88, 182);
    ctx.lineTo(70, 226);
    ctx.lineTo(62, 154);
    ctx.lineTo(76, 32);
    ctx.lineTo(68, -102);
    ctx.lineTo(48, -150);
    ctx.closePath();
    ctx.fill();

    // Jagged claw scratch flecks
    ctx.fillRect(-116, -206, 28, 10);
    ctx.fillRect(-12, -218, 36, 10);
    ctx.fillRect(84, -198, 30, 10);
    ctx.restore();
  }

  drawClaw(dCtx, w * 0.5, h * 0.43, 1.06, 'diff');
  drawClaw(eCtx, w * 0.5, h * 0.43, 1.06, 'emissive');
  drawClaw(rCtx, w * 0.5, h * 0.43, 1.06, 'rough');
  drawClaw(mCtx, w * 0.5, h * 0.43, 1.06, 'metal');

  // Wordmark below claw
  dCtx.fillStyle = '#f0faea';
  dCtx.font = '900 66px Anton, sans-serif';
  dCtx.textAlign = 'center';
  dCtx.fillText('MONSTER', w * 0.5, h * 0.77);

  dCtx.fillStyle = '#8cff1a';
  dCtx.font = '700 26px Rajdhani, sans-serif';
  dCtx.fillText('E   N   E   R   G   Y', w * 0.5, h * 0.825);

  eCtx.fillStyle = '#3ad600';
  eCtx.font = '700 26px Rajdhani, sans-serif';
  eCtx.textAlign = 'center';
  eCtx.fillText('E   N   E   R   G   Y', w * 0.5, h * 0.825);

  // Subtle vertical side typography
  dCtx.save();
  dCtx.translate(w * 0.16, h * 0.5);
  dCtx.rotate(-Math.PI * 0.5);
  dCtx.fillStyle = 'rgba(180, 210, 165, 0.28)';
  dCtx.font = '700 24px Rajdhani, sans-serif';
  dCtx.fillText('UNLEASH THE BEAST  •  500 ML  •  BLACK OPS 7', 0, 0);
  dCtx.restore();

  const map = new THREE.CanvasTexture(diffC);
  map.encoding = THREE.sRGBEncoding;
  map.anisotropy = 4;

  const emissiveMap = new THREE.CanvasTexture(emiC);
  emissiveMap.encoding = THREE.sRGBEncoding;

  const roughnessMap = new THREE.CanvasTexture(roughC);
  const metalnessMap = new THREE.CanvasTexture(metalC);

  return { map, emissiveMap, roughnessMap, metalnessMap };
}

/**
 * 2 distinct 256x256 painterly curly smoke puff textures for 3D parallax sprites.
 */
export function createSmokePuffTextures() {
  function buildPuff(variant) {
    const size = 256;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, size, size);

    const lobes =
      variant === 0
        ? [
            { x: 124, y: 176, r: 62, a: 0.25 },
            { x: 96, y: 138, r: 56, a: 0.28 },
            { x: 148, y: 118, r: 54, a: 0.27 },
            { x: 114, y: 82, r: 48, a: 0.25 },
            { x: 144, y: 54, r: 36, a: 0.2 },
            { x: 84, y: 108, r: 40, a: 0.21 },
          ]
        : [
            { x: 132, y: 180, r: 58, a: 0.25 },
            { x: 156, y: 138, r: 58, a: 0.28 },
            { x: 104, y: 120, r: 52, a: 0.26 },
            { x: 138, y: 84, r: 46, a: 0.24 },
            { x: 102, y: 54, r: 36, a: 0.19 },
            { x: 170, y: 100, r: 38, a: 0.2 },
          ];

    for (let i = 0; i < lobes.length; i++) {
      const l = lobes[i];
      const g = ctx.createRadialGradient(l.x, l.y, l.r * 0.08, l.x, l.y, l.r);
      g.addColorStop(0.0, `rgba(255, 255, 255, ${l.a})`);
      g.addColorStop(0.45, `rgba(245, 245, 235, ${l.a * 0.56})`);
      g.addColorStop(0.82, `rgba(180, 180, 170, ${l.a * 0.14})`);
      g.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(l.x, l.y, l.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Curling wispy highlights
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 16; k++) {
      const t = k / 16;
      const wx = 128 + Math.sin(t * Math.PI * 2.5 + variant * 1.9) * (22 + (1.0 - t) * 24);
      const wy = 204 - t * 154;
      const wr = 14 + Math.sin(t * Math.PI) * 20;
      const wg = ctx.createRadialGradient(wx, wy, 2, wx, wy, wr);
      wg.addColorStop(0.0, 'rgba(255, 255, 255, 0.16)');
      wg.addColorStop(0.55, 'rgba(235, 235, 225, 0.05)');
      wg.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.arc(wx, wy, wr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  return [buildPuff(0), buildPuff(1)];
}
