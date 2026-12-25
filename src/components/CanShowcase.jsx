import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const TARGET_CAN_HEIGHT = 3.42;

const CAN_MODELS = [
  {
    id: "hero",
    file: "monster.glb",
    rotY: Math.PI, // front Monster claw facing camera
    castShadow: true, // low-poly (1.6k verts) — safe for real-time shadows
  },
  {
    id: "mango",
    file: "monster_energy_drink_mango_flavor.glb",
    rotY: 0,
    castShadow: false, // high-poly (89k verts) — uses soft contact shadow on stand
  },
  {
    id: "white",
    file: "white_monster_3d_scan.glb",
    rotY: 0,
    castShadow: false, // high-poly (31k verts) — uses soft contact shadow on stand
  },
];

function enhanceMaterialTextures(mat, maxAniso) {
  if (!mat) return;
  const aniso = Math.min(maxAniso || 1, 4);
  const mapKeys = [
    "map",
    "normalMap",
    "metalnessMap",
    "roughnessMap",
    "emissiveMap",
  ];
  for (const key of mapKeys) {
    if (mat[key]) mat[key].anisotropy = aniso;
  }
  if ("envMapIntensity" in mat) mat.envMapIntensity = 1.2;
  mat.needsUpdate = true;
}

function disposeMaterial(mat) {
  if (!mat) return;
  const mapKeys = [
    "map",
    "normalMap",
    "metalnessMap",
    "roughnessMap",
    "emissiveMap",
    "aoMap",
  ];
  for (const key of mapKeys) {
    if (mat[key] && typeof mat[key].dispose === "function") {
      mat[key].dispose();
    }
  }
  if (typeof mat.dispose === "function") mat.dispose();
}

function loadCanModel(loader, spec, maxAniso, targetGroup, isDisposed) {
  loader.load(
    `${import.meta.env.BASE_URL}${spec.file}`,
    (gltf) => {
      if (isDisposed()) {
        gltf.scene.traverse((o) => {
          if (o.geometry) o.geometry.dispose();
          if (o.material) {
            const mats = Array.isArray(o.material) ? o.material : [o.material];
            mats.forEach(disposeMaterial);
          }
        });
        return;
      }

      const model = gltf.scene;
      model.traverse((child) => {
        if (!child.isMesh) return;
        child.castShadow = !!spec.castShadow;
        child.receiveShadow = true;
        const mats = Array.isArray(child.material)
          ? child.material
          : [child.material];
        mats.forEach((mat) => enhanceMaterialTextures(mat, maxAniso));
      });

      model.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(model);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);

      const scale = TARGET_CAN_HEIGHT / Math.max(size.y, 0.0001);
      model.scale.multiplyScalar(scale);
      model.position.set(
        -center.x * scale,
        -center.y * scale,
        -center.z * scale,
      );

      const pivot = new THREE.Group();
      pivot.rotation.y = spec.rotY;
      pivot.add(model);
      targetGroup.add(pivot);
    },
    undefined,
    (err) => {
      console.error(`Failed to load ${spec.file}:`, err);
    },
  );
}

function createContactShadowTexture() {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(128, 128, 16, 128, 128, 118);
  g.addColorStop(0.0, "rgba(18, 22, 16, 0.38)");
  g.addColorStop(0.5, "rgba(18, 22, 16, 0.18)");
  g.addColorStop(0.82, "rgba(18, 22, 16, 0.04)");
  g.addColorStop(1.0, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding;
  return tex;
}

function buildStudioPodiums() {
  const group = new THREE.Group();
  const floorY = -3.45; // extends cleanly past bottom viewport edge

  // Sleek matte obsidian/charcoal architectural blocks (high contrast on acid-lime)
  const plasterMat = new THREE.MeshStandardMaterial({
    color: "#1a2018",
    roughness: 0.78,
    metalness: 0.14,
  });
  const stepMat = new THREE.MeshStandardMaterial({
    color: "#242d21",
    roughness: 0.74,
    metalness: 0.18,
  });
  const shadowTex = createContactShadowTexture();
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
  });

  const addShadow = (x, y, z, r) => {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), shadowMat);
    s.rotation.x = -Math.PI / 2;
    s.position.set(x, y + 0.008, z);
    group.add(s);
  };

  const addBlock = (x, z, w, d, top, shadowR) => {
    const h = top - floorY;
    const block = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), plasterMat);
    block.position.set(x, floorY + h / 2, z);
    block.castShadow = true;
    block.receiveShadow = true;
    group.add(block);
    if (shadowR) addShadow(x, top, z, shadowR);
  };

  // Compact staggered matte architectural block stands
  addBlock(-2.45, -0.3, 1.75, 1.35, -1.1, 0.72); // Left block (White Monster)
  addBlock(0.0, -0.85, 1.7, 1.35, -0.6, 0.72); // Center back tall block (Original Green hero)
  addBlock(2.45, 0.15, 1.8, 1.4, -1.1, 0.76); // Right front block (Mango Loco)

  // Compact front-center 2-tier stepped circular plinth
  const stepBottomTop = -2.25;
  const stepBottomH = stepBottomTop - floorY;
  const stepTopH = 0.18;
  const stepBottom = new THREE.Mesh(
    new THREE.CylinderGeometry(1.22, 1.24, stepBottomH, 64),
    stepMat
  );
  stepBottom.position.set(-0.12, floorY + stepBottomH / 2, 0.72);
  stepBottom.castShadow = true;
  stepBottom.receiveShadow = true;
  group.add(stepBottom);

  const stepTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.82, 0.84, stepTopH, 64),
    plasterMat
  );
  stepTop.position.set(-0.12, stepBottomTop + stepTopH / 2, 0.72);
  stepTop.castShadow = true;
  stepTop.receiveShadow = true;
  group.add(stepTop);

  return group;
}

const dots = (variant) =>
  Array.from({ length: 26 }, (_, i) => {
    let background = "#a6ff1a";
    if (variant === "lime-wipe") {
      background = i % 3 === 0 ? "#ff8008" : "#080e05";
    } else if (variant === "obsidian") {
      background = i % 4 === 0 ? "#ff9d1a" : "#a6ff1a";
    }
    return (
      <i
        key={variant + i}
        className="cs-dot"
        style={{
          background,
          left: `${(i * 37) % 97}%`,
          top: `${i % 2 ? 4 + ((i * 7) % 22) : 70 + ((i * 11) % 28)}%`,
        }}
      />
    );
  });

export default function CanShowcase({ onShopOpen }) {
  const root = useRef(null);
  const mount = useRef(null);

  useEffect(() => {
    const el = mount.current;
    const rootEl = root.current;
    if (!el || !rootEl) return undefined;

    let disposed = false;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    el.appendChild(renderer.domElement);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) o.material.dispose();
    });

    // Soft studio lighting so matte plaster blocks show crisp dimensional shading
    const sun = new THREE.DirectionalLight("#fffaf4", 1.35);
    sun.position.set(4, 7, 6);
    sun.castShadow = true;
    sun.shadow.mapSize.set(512, 512);
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 22;
    sun.shadow.camera.left = -6;
    sun.shadow.camera.right = 6;
    sun.shadow.camera.top = 5;
    sun.shadow.camera.bottom = -5;
    sun.shadow.bias = -0.0005;
    scene.add(sun);

    const fill = new THREE.DirectionalLight("#e6f2dc", 0.9);
    fill.position.set(-5, 3, 4);
    scene.add(fill);

    const rim = new THREE.DirectionalLight("#c9ff66", 0.75);
    rim.position.set(0, 4, -5);
    scene.add(rim);

    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.z = 10;
    const world = new THREE.Group();
    scene.add(world);

    // Load hero monster.glb immediately (cached from hero); defer heavy GLBs (19MB+)
    // until user nears the showcase so initial page load stays fast.
    const loader = new GLTFLoader();
    const cans = CAN_MODELS.map((spec) => {
      const outer = new THREE.Group();
      const inner = new THREE.Group();
      outer.add(inner);
      world.add(outer);
      if (spec.id === "hero") {
        loadCanModel(loader, spec, maxAniso, inner, () => disposed);
      }
      return outer;
    });
    const [hero, second, third] = cans;

    let heavyLoaded = false;
    const ensureHeavyModels = () => {
      if (heavyLoaded || disposed) return;
      heavyLoaded = true;
      loadCanModel(loader, CAN_MODELS[1], maxAniso, second.children[0], () => disposed);
      loadCanModel(loader, CAN_MODELS[2], maxAniso, third.children[0], () => disposed);
    };

    // Clean matte architectural plaster block stands + stepped round disc (from reference)
    const podiums = buildStudioPodiums();
    podiums.position.y = -6;
    world.add(podiums);

    const resize = () => {
      const w = el.clientWidth;
      const h = Math.max(el.clientHeight, 1);
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      world.scale.setScalar(Math.min(1, camera.aspect / 1.5));
    };
    resize();
    window.addEventListener("resize", resize);

    let isLooping = false;
    const renderLoop = (ms) => {
      if (!calm) {
        cans.forEach((c, i) => {
          c.children[0].position.y = Math.sin(ms / 700 + i) * 0.08;
          c.children[0].rotation.y = Math.sin(ms / 1100 + i) * 0.2;
        });
      }
      renderer.render(scene, camera);
    };
    const setLoopActive = (active) => {
      if (active === isLooping || disposed) return;
      isLooping = active;
      renderer.setAnimationLoop(active ? renderLoop : null);
    };
    setLoopActive(true);

    const ctx = gsap.context(() => {
      // times are seconds, scrubbed smoothly with scroll across 700vh
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: rootEl,
          start: "top top",
          end: "bottom bottom",
          scrub: 1,
        },
      });
      const keys = (target, start, frames) => {
        gsap.set(target, start);
        let prev = 0;
        frames.forEach(([t, props, from = prev, ease = "sine.inOut"]) => {
          tl.to(target, { ...props, duration: t - from, ease }, from);
          prev = t;
        });
      };

      // Hero: Original Green Monster (monster.glb)
      keys(hero.position, { x: -0.45, y: 0.3, z: 1 }, [
        [1.5, { x: -1.9, y: 0.6, z: 0 }, 0.75],
        [2.25, { x: -2.6, y: 0 }],
        [3, { x: -2.4, y: 0.1 }],
        [3.4, { x: -1.6, y: 0 }],
        [3.8, { x: 0, y: 0.8, z: -0.85 }],
        [4.4, { x: 0, y: 0.85, z: -0.85 }],
        [5.4, {}],
        [5.8, { x: -1.4, y: -6, z: 0 }],
        [6.05, { y: 1.1 }, 5.8],
        [6.6, { x: -0.45, y: 0.3, z: 1 }],
      ]);
      keys(hero.rotation, { y: 0, z: 0.25 }, [
        [2, { y: Math.PI * 2, z: -0.35 }, 0.75],
        [3.2, { z: -0.1 }],
        [3.8, { y: Math.PI * 4, z: 0.2 }],
        [4.4, { z: 0 }],
        [7, { y: Math.PI * 6, z: 0.25 }, 5.8],
      ]);
      keys(hero.scale, { x: 1.05, y: 1.05, z: 1.05 }, [
        [2, { x: 1, y: 1, z: 1 }, 1],
        [3.5, { x: 0.85, y: 0.85, z: 0.85 }, 3],
        [6.6, { x: 1.05, y: 1.05, z: 1.05 }, 6],
      ]);

      // Second: Mango Loco (monster_energy_drink_mango_flavor.glb)
      keys(second.position, { x: 0.75, y: -1.05, z: 0 }, [
        [1.4, { x: 1.4, y: 6 }, 0.75],
        [3.6, { x: 2.45, y: -7, z: 0.15 }, 3.55],
        [4.4, { y: 0.47, z: 0.15 }, 3.7],
        [5.4, {}],
        [5.8, { x: 0.75, y: -7, z: 0 }],
        [6.7, { y: -1.05 }, 6.1],
      ]);
      keys(second.rotation, { z: -0.35, y: 0 }, [
        [4.4, { z: 0, y: Math.PI * 2 }, 3.6],
        [6.7, { z: -0.35 }, 6],
      ]);
      gsap.set(second.scale, { x: 0.92, y: 0.92, z: 0.92 });

      // Third: White Monster Ultra (white_monster_3d_scan.glb)
      keys(third.position, { x: -2.45, y: -7, z: -0.3 }, [
        [4.3, { y: 0.35 }, 3.5, "power2.out"],
        [5.8, { y: -7 }, 5.4],
      ]);
      gsap.set(third.scale, { x: 0.85, y: 0.85, z: 0.85 });

      keys(podiums.position, { y: -7 }, [
        [4.4, { y: 0 }, 3.7, "power2.out"],
        [5.8, { y: -7 }, 5.4],
      ]);

      keys(".cs-intro", { y: "0cqh" }, [[1.5, { y: "-110cqh" }, 0.75]]);
      keys(".cs-ui", { y: "0cqh", autoAlpha: 1 }, [
        [1.5, { y: "-100cqh" }, 0.75],
        [1.6, { autoAlpha: 0 }],
        [1.7, { y: "0cqh" }],
        [6.5, { autoAlpha: 1 }, 6.2],
      ]);
      keys(".cs-wipe-lime", { yPercent: 105 }, [[1.5, { yPercent: 0 }, 0.75]]);
      keys(".cs-headline", { y: "100cqh" }, [
        [1.5, { y: "6cqh" }, 0.9],
        [2.1, { y: "-20cqh" }],
        [3, { y: "-36cqh" }],
        [3.4, { y: "-90cqh" }],
      ]);
      keys(".cs-photo", { y: "90cqh" }, [
        [1.9, { y: "0cqh" }, 1.2],
        [3, { y: "-4cqh" }],
        [3.8, { y: "-110cqh" }],
      ]);
      keys(".cs-marquee", { x: "30cqw", y: "110cqh" }, [
        [3.5, { x: "0cqw", y: "42cqh" }, 2.9],
        [3.75, { x: "-30cqw", y: "8cqh" }],
        [4.1, { x: "-55cqw", y: "-40cqh" }],
      ]);
      keys(".cs-wipe-obsidian", { yPercent: 105 }, [
        [5.8, { yPercent: 0 }, 5.4],
      ]);
      keys(".cs-outro", { x: "100cqw" }, [
        [6.6, { x: "0cqw" }, 5.85, "power2.out"],
      ]);
      tl.to({}, { duration: Math.max(7.3 - tl.duration(), 0.01) });
    }, rootEl);

    // Pause render loop completely when off-screen & preload heavy GLBs as user approaches
    let viewObserver = null;
    let preloadObserver = null;
    if ("IntersectionObserver" in window) {
      viewObserver = new IntersectionObserver(
        ([entry]) => {
          setLoopActive(entry.isIntersecting);
          if (entry.isIntersecting) ensureHeavyModels();
        },
        { threshold: 0 },
      );
      viewObserver.observe(rootEl);

      preloadObserver = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            ensureHeavyModels();
            preloadObserver.disconnect();
          }
        },
        { rootMargin: "1000px 0px" },
      );
      preloadObserver.observe(rootEl);
    } else {
      ensureHeavyModels();
    }

    return () => {
      disposed = true;
      if (viewObserver) viewObserver.disconnect();
      if (preloadObserver) preloadObserver.disconnect();
      ctx.revert();
      window.removeEventListener("resize", resize);
      setLoopActive(false);
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          mats.forEach(disposeMaterial);
        }
      });
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div ref={root} className="can-showcase">
      <div className="cs-stage">
        <h2 className="cs-big cs-intro">UNLEASHED</h2>
        {dots("obsidian")}
        <div className="cs-wipe cs-wipe-lime">{dots("lime-wipe")}</div>
        <div className="cs-photo" aria-hidden="true">
          <svg className="cs-m-logo" viewBox="0 0 64 84" fill="none">
            <path
              d="M7 10L16 8L21 15L18 38L20 60L15 79L12 63L14 38L11 18L5 14L7 10Z"
              fill="#ffffff"
            />
            <path
              d="M25 6L36 4L40 13L36 40L39 66L32 83L28 65L31 38L27 16L22 11L25 6Z"
              fill="#ffffff"
            />
            <path
              d="M45 9L56 8L59 16L52 24L54 46L48 76L44 60L47 38L45 18L41 13L45 9Z"
              fill="#ffffff"
            />
          </svg>
        </div>
        <div className="cs-big cs-marquee">STAY CHARGED</div>
        <div className="cs-wipe cs-wipe-obsidian">{dots("obsidian")}</div>
        <div className="cs-big cs-outro">UNLEASHED</div>
        <div ref={mount} className="cs-gl" />
        <h3 className="cs-headline">
          RELENTLESS
          <br />
          ENERGY WITH
          <br />
          ZERO LIMITS
        </h3>
        <div className="cs-ui">
          <p className="cs-copy">
            Big flavour for long nights. No reason not to try it.
          </p>
          <button
            type="button"
            className="cs-cta shop-btn"
            onClick={onShopOpen}
          >
            TRY IT NOW
          </button>
        </div>
      </div>
    </div>
  );
}
