import * as THREE from "three";
import { ImprovedNoise } from "three/examples/jsm/math/ImprovedNoise.js";

const noise = new ImprovedNoise();

function seededRandom(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Generates seamless Black-Ice / cracked glacial-teal textures matching the
 * deep navy-teal pockets, bright aqua-cyan clouds, and crisp white crack veins.
 */
function createBlackIceTextures() {
  const size = 512;
  const rand = seededRandom(4271);

  // 1) Color canvas (Black Ice palette)
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext("2d");

  // 2) Roughness canvas (glossy ice pockets, slightly frosted crack veins)
  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext("2d");

  // 3) Bump canvas (recessed fractures catching clearcoat specular)
  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext("2d");

  // Vertical glacial base gradient: frost-aqua top -> teal mid -> deep arctic navy bottom
  const baseGrad = cCtx.createLinearGradient(0, 0, 0, size);
  baseGrad.addColorStop(0.0, "#7decf4");
  baseGrad.addColorStop(0.16, "#3cc5d4");
  baseGrad.addColorStop(0.48, "#16809c");
  baseGrad.addColorStop(0.8, "#0a4c66");
  baseGrad.addColorStop(1.0, "#052a3b");
  cCtx.fillStyle = baseGrad;
  cCtx.fillRect(0, 0, size, size);

  // Base smooth glossy roughness & neutral bump height
  rCtx.fillStyle = "#262626"; // ~0.15 roughness
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = "#888888";
  bCtx.fillRect(0, 0, size, size);

  // Helper to paint horizontally-seamless radial cloud blotches
  const drawBlob = (ctx, x, y, r, inner, outer) => {
    for (const ox of [-size, 0, size]) {
      const gx = x + ox;
      if (gx + r < 0 || gx - r > size) continue;
      const g = ctx.createRadialGradient(gx, y, r * 0.08, gx, y, r);
      g.addColorStop(0, inner);
      g.addColorStop(1, outer);
      ctx.fillStyle = g;
      ctx.fillRect(gx - r, y - r, r * 2, r * 2);
    }
  };

  // Deep dark navy-teal internal pockets (gives high-contrast Black Ice depth)
  for (let i = 0; i < 65; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 34 + rand() * 88;
    const alpha = 0.25 + rand() * 0.35;
    drawBlob(
      cCtx,
      x,
      y,
      r,
      `rgba(3, 35, 52, ${alpha.toFixed(2)})`,
      "rgba(3, 35, 52, 0)",
    );
    drawBlob(rCtx, x, y, r * 0.8, "rgba(18, 18, 18, 0.35)", "rgba(18, 18, 18, 0)");
  }

  // Luminous turquoise / cyan internal ice clouds
  for (let i = 0; i < 85; i++) {
    const x = rand() * size;
    const y = rand() * size * 0.92;
    const r = 22 + rand() * 76;
    const bright = rand() > 0.45;
    const col = bright
      ? `rgba(110, 238, 248, ${(0.18 + rand() * 0.26).toFixed(2)})`
      : `rgba(26, 174, 198, ${(0.22 + rand() * 0.28).toFixed(2)})`;
    const zero = bright ? "rgba(110, 238, 248, 0)" : "rgba(26, 174, 198, 0)";
    drawBlob(cCtx, x, y, r, col, zero);
    drawBlob(
      rCtx,
      x,
      y,
      r * 0.65,
      "rgba(96, 96, 96, 0.25)",
      "rgba(96, 96, 96, 0)",
    );
  }

  // Subtle frost wash hugging the top edge under the snow cap
  const topFrost = cCtx.createLinearGradient(0, 0, 0, size * 0.28);
  topFrost.addColorStop(0.0, "rgba(218, 252, 255, 0.68)");
  topFrost.addColorStop(0.45, "rgba(130, 238, 248, 0.25)");
  topFrost.addColorStop(1.0, "rgba(130, 238, 248, 0)");
  cCtx.fillStyle = topFrost;
  cCtx.fillRect(0, 0, size, size * 0.28);

  // Seamless jagged branching ice fracture veins
  const strokeSeamlessPath = (ctx, pts, style, width) => {
    ctx.strokeStyle = style;
    ctx.lineWidth = width;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const ox of [-size, 0, size]) {
      ctx.beginPath();
      ctx.moveTo(pts[0][0] + ox, pts[0][1]);
      for (let k = 1; k < pts.length; k++) {
        ctx.lineTo(pts[k][0] + ox, pts[k][1]);
      }
      ctx.stroke();
    }
  };

  const makeCrack = (startX, startY, angle, length, steps) => {
    const pts = [[startX, startY]];
    let x = startX;
    let y = startY;
    let a = angle;
    const stepLen = length / steps;
    for (let i = 0; i < steps; i++) {
      a += (rand() - 0.5) * 0.9;
      x += Math.cos(a) * stepLen;
      y += Math.sin(a) * stepLen;
      pts.push([x, y]);
    }
    return pts;
  };

  // Major glowing white-ice fracture veins + dark shadow lip
  for (let i = 0; i < 34; i++) {
    const sx = rand() * size;
    const sy = rand() * size;
    const angle = rand() * Math.PI * 2;
    const len = 70 + rand() * 190;
    const steps = 6 + Math.floor(rand() * 8);
    const pts = makeCrack(sx, sy, angle, len, steps);

    // Subtle dark edge under crack
    const darkPts = pts.map(([px, py]) => [px + 1.5, py + 2.0]);
    strokeSeamlessPath(cCtx, darkPts, "rgba(4, 30, 44, 0.42)", 2.8);
    // Soft aqua scatter halo
    strokeSeamlessPath(cCtx, pts, "rgba(110, 240, 250, 0.34)", 6.5);
    // Crisp white inner fracture core
    strokeSeamlessPath(cCtx, pts, "rgba(232, 253, 255, 0.85)", 1.6 + rand() * 1.1);

    // Frosted roughness & recessed bump groove along cracks
    strokeSeamlessPath(rCtx, pts, "rgba(155, 155, 155, 0.72)", 3.5);
    strokeSeamlessPath(bCtx, pts, "rgba(28, 28, 28, 0.85)", 2.4);

    // Secondary hairline fork
    if (rand() > 0.35 && pts.length > 3) {
      const mid = pts[Math.floor(pts.length * (0.35 + rand() * 0.35))];
      const subPts = makeCrack(
        mid[0],
        mid[1],
        angle + (rand() > 0.5 ? 0.75 : -0.75),
        len * 0.45,
        4,
      );
      strokeSeamlessPath(cCtx, subPts, "rgba(140, 245, 255, 0.25)", 3.6);
      strokeSeamlessPath(cCtx, subPts, "rgba(225, 252, 255, 0.65)", 1.0);
      strokeSeamlessPath(rCtx, subPts, "rgba(130, 130, 130, 0.55)", 2.0);
      strokeSeamlessPath(bCtx, subPts, "rgba(45, 45, 45, 0.65)", 1.4);
    }
  }

  // Fine bright frost micro-specks
  for (let i = 0; i < 420; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.6 + rand() * 1.8;
    cCtx.fillStyle = `rgba(225, 253, 255, ${(0.18 + rand() * 0.48).toFixed(2)})`;
    cCtx.beginPath();
    cCtx.arc(x, y, r, 0, Math.PI * 2);
    cCtx.fill();
  }

  const configureTex = (canvas, isColor) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.anisotropy = 4;
    if (isColor) tex.encoding = THREE.sRGBEncoding;
    tex.needsUpdate = true;
    return tex;
  };

  return {
    map: configureTex(colorCanvas, true),
    roughnessMap: configureTex(roughCanvas, false),
    bumpMap: configureTex(bumpCanvas, false),
  };
}

// Carves vertical ice ridges. Only x/z move, so the top stays flat for the can.
function carve(geo, yOffset, height, seed, addRidgeTint = false) {
  const p = geo.attributes.position;
  const colors = addRidgeTint ? new Float32Array(p.count * 3) : null;
  const shadowTint = new THREE.Color(0x88b4c4).convertSRGBToLinear();
  const ridgeTint = new THREE.Color(0xffffff).convertSRGBToLinear();
  const tmpColor = new THREE.Color();

  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const z = p.getZ(i);
    const y = p.getY(i) + yOffset;
    const a = Math.atan2(z, x);
    const c = Math.cos(a);
    const s = Math.sin(a);
    const big = noise.noise(c * 2 + seed, y * 0.8, s * 2);
    const ridge = 1 - Math.abs(noise.noise(c * 5, y * 0.5 + seed, s * 5));
    const fine = noise.noise(c * 12, y * 4, s * 12 + seed);
    const flare = 1 + (1 - y / height) * 0.25; // wider at the bottom
    const k = flare * (1 + big * 0.35 + (ridge - 0.7) * 0.3 + fine * 0.07);
    p.setX(i, x * k);
    p.setZ(i, z * k);

    if (colors) {
      // Brighten raised vertical ridges while darkening deep grooves subtly
      const t = Math.max(0, Math.min(1, 0.35 + ridge * 0.65));
      tmpColor.copy(shadowTint).lerp(ridgeTint, t);
      colors[i * 3] = tmpColor.r;
      colors[i * 3 + 1] = tmpColor.g;
      colors[i * 3 + 2] = tmpColor.b;
    }
  }
  if (colors) {
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  }
  geo.computeVertexNormals();
  return geo;
}

function createPedestal(height, seed, iceMat, snowMat) {
  const group = new THREE.Group();

  const body = new THREE.CylinderGeometry(0.75, 0.9, height, 64, 32);
  const ice = new THREE.Mesh(
    carve(body, height / 2, height, seed, true),
    iceMat,
  );
  ice.position.y = height / 2;
  ice.receiveShadow = true;

  const cap = new THREE.CylinderGeometry(0.77, 0.75, 0.1, 64, 1);
  const snow = new THREE.Mesh(carve(cap, height, height, seed, false), snowMat);
  snow.position.y = height;
  snow.receiveShadow = true;

  // Deep glacier extension below y=0 (hidden below screen on desktop, keeps
  // pedestals grounded to the bottom edge on narrow portrait phones/tablets).
  const rootH = 6.0;
  const rootGeo = new THREE.CylinderGeometry(0.9 * 1.22, 0.9 * 1.48, rootH, 32, 2);
  const rootColors = new Float32Array(rootGeo.attributes.position.count * 3);
  const rootTopCol = new THREE.Color(0x052a3b).convertSRGBToLinear();
  const rootBotCol = new THREE.Color(0x031a26).convertSRGBToLinear();
  const tmpC = new THREE.Color();
  for (let i = 0; i < rootGeo.attributes.position.count; i++) {
    const py = rootGeo.attributes.position.getY(i);
    const t = Math.max(0, Math.min(1, (py + rootH / 2) / rootH));
    tmpC.copy(rootBotCol).lerp(rootTopCol, t);
    rootColors[i * 3] = tmpC.r;
    rootColors[i * 3 + 1] = tmpC.g;
    rootColors[i * 3 + 2] = tmpC.b;
  }
  rootGeo.setAttribute("color", new THREE.BufferAttribute(rootColors, 3));
  const root = new THREE.Mesh(rootGeo, iceMat);
  root.position.y = -rootH / 2 + 0.08;

  group.add(ice, root, snow);
  group.userData.topY = height + 0.05; // put the can's base here
  return group;
}

/**
 * Builds the 3 carved Black-Ice / cracked glacial-teal pedestals with flat snow caps.
 * Uses seamless procedural textures (color + roughness + bump + emissive map) so the
 * deep navy-teal pockets, bright aqua clouds, and glowing white fracture veins match
 * the reference finish crisply in Three.js r128.
 */
export function createIcePedestals({
  leftHeight = 2.35,
  middleHeight = 2.85,
  rightHeight = 2.35,
} = {}) {
  const { map, roughnessMap, bumpMap } = createBlackIceTextures();

  const iceMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    vertexColors: true,
    map,
    roughnessMap,
    bumpMap,
    bumpScale: 0.045,
    emissive: 0x3ad6e6,
    emissiveMap: map,
    emissiveIntensity: 0.36,
    roughness: 0.85, // modulated down to ~0.13 in glossy pockets via roughnessMap
    metalness: 0.12,
    ior: 1.31,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    flatShading: true,
  });

  const snowMat = new THREE.MeshStandardMaterial({
    color: 0xe6fbff,
    emissive: 0x45cbe0,
    emissiveIntensity: 0.1,
    roughness: 0.85,
    flatShading: true,
  });

  const left = createPedestal(leftHeight, 3, iceMat, snowMat);
  const middle = createPedestal(middleHeight, 11, iceMat, snowMat);
  const right = createPedestal(rightHeight, 27, iceMat, snowMat);
  left.position.x = -2.6;
  right.position.x = 2.6;
  return [left, middle, right];
}
