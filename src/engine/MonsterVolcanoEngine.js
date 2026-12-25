import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader";
import gsap from "gsap";
import { heightAt } from "./volcanoShape";

export class MonsterVolcanoEngine {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.onCanReady = options.onCanReady || null;
    this.disposed = false;
    this.rafId = null;
    this.clock = new THREE.Clock();

    this.mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    this.surge = { value: 0.0, shake: 0.0 };
    this.shock = {
      center: new THREE.Vector2(0.5, 0.5),
      time: 2.0,
      strength: 0.0,
    };

    const w = Math.max(canvas.clientWidth || window.innerWidth, 1);
    const h = Math.max(canvas.clientHeight || window.innerHeight, 1);

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.setSize(w, h, false);
    this.renderer.outputEncoding = THREE.sRGBEncoding;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.14;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color("#040603");
    this.scene.fog = new THREE.FogExp2("#060904", 0.036);

    this.camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 100);
    this.baseCameraZ = this._computeCameraZ(w / h);
    this.camera.position.set(0.0, 2.75, this.baseCameraZ);

    this.smokeTime = 0.0;
    this.canSpinAngle = Math.PI;
    this.canPivot = null;
    this.paused = false;
    this.reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    this._setupEnvironment();
    this._setupLights();
    this._buildBackdropSmokeShader();
    this._buildUserVolcano();
    this._buildMonsterCan();
    this._bindEvents();
    this.autoBoomId = null;
    this._startAutoBoom();
    this._animate();
  }

  _setupEnvironment() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 128;
    const ctx = c.getContext("2d");

    ctx.fillStyle = "#090c08";
    ctx.fillRect(0, 0, c.width, c.height);

    const lobes = [
      {
        x: 64,
        y: 58,
        r: 58,
        c0: "rgba(130,255,30,0.85)",
        c1: "rgba(30,90,0,0)",
      },
      {
        x: 192,
        y: 58,
        r: 58,
        c0: "rgba(255,140,20,0.85)",
        c1: "rgba(90,20,0,0)",
      },
      {
        x: 128,
        y: 26,
        r: 64,
        c0: "rgba(255,240,150,0.85)",
        c1: "rgba(80,60,0,0)",
      },
      {
        x: 128,
        y: 68,
        r: 42,
        c0: "rgba(235,255,220,0.55)",
        c1: "rgba(0,0,0,0)",
      },
      { x: 24, y: 70, r: 44, c0: "rgba(180,255,80,0.6)", c1: "rgba(0,0,0,0)" },
      { x: 232, y: 70, r: 44, c0: "rgba(255,180,60,0.6)", c1: "rgba(0,0,0,0)" },
    ];
    for (const l of lobes) {
      const g = ctx.createRadialGradient(l.x, l.y, 2, l.x, l.y, l.r);
      g.addColorStop(0, l.c0);
      g.addColorStop(1, l.c1);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, c.width, c.height);
    }

    const envTex = new THREE.CanvasTexture(c);
    envTex.mapping = THREE.EquirectangularReflectionMapping;
    envTex.encoding = THREE.sRGBEncoding;

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    pmrem.compileEquirectangularShader();
    this.envRT = pmrem.fromEquirectangular(envTex);
    this.scene.environment = this.envRT.texture;
    envTex.dispose();
    pmrem.dispose();
  }

  _setupLights() {
    this.scene.add(new THREE.AmbientLight("#1a2214", 0.8));

    // Blazing golden-yellow backlight behind the volcano & can
    this.backLight = new THREE.PointLight("#ffe047", 7.2, 26, 1.45);
    this.backLight.position.set(0.0, 4.0, -2.5);
    this.scene.add(this.backLight);

    // Toxic-green rim light from left
    this.leftRimLight = new THREE.DirectionalLight("#7cff1a", 3.4);
    this.leftRimLight.position.set(-6.0, 5.2, 2.2);
    this.scene.add(this.leftRimLight);

    // Fiery orange rim light from right
    this.rightRimLight = new THREE.DirectionalLight("#ff7b14", 3.0);
    this.rightRimLight.position.set(6.0, 4.9, 2.0);
    this.scene.add(this.rightRimLight);

    // Crisp front-top specular key light for aluminum lid & condensation droplets
    this.keyLight = new THREE.DirectionalLight("#f4ffe6", 1.65);
    this.keyLight.position.set(1.2, 7.2, 6.8);
    this.scene.add(this.keyLight);

    // Subtle front fill light so the matte black can body & green claw pop sharply
    this.frontFillLight = new THREE.PointLight("#d8ff99", 1.45, 12.0, 1.5);
    this.frontFillLight.position.set(0.0, 3.25, 4.2);
    this.scene.add(this.frontFillLight);

    // Flickering molten crater uplights illuminating the submerged can base
    this.craterOrangeLight = new THREE.PointLight("#ff6a00", 5.4, 9.5, 1.7);
    this.craterOrangeLight.position.set(0.25, 2.35, 0.35);
    this.scene.add(this.craterOrangeLight);

    this.craterGreenLight = new THREE.PointLight("#8cff1a", 4.4, 8.5, 1.7);
    this.craterGreenLight.position.set(-0.25, 2.45, 0.45);
    this.scene.add(this.craterGreenLight);
  }

  /**
   * FULL-SCREEN PROCEDURAL SMOKE BACKDROP SHADER
   * Rendered into a capped half-resolution offscreen target and bilinear-upscaled behind
   * the razor-sharp 3D volcano & Monster can (8x-16x faster with identical look).
   */
  _buildBackdropSmokeShader() {
    const vShader = /* glsl */ `
      void main() {
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `;

    const fShader = /* glsl */ `
      precision mediump float;
      uniform vec2 res;
      uniform float t;
      uniform vec2 uMouse;
      uniform float uSurge;
      uniform vec2 uShockCenter;
      uniform float uShockTime;
      uniform float uShockStrength;

      float hash(vec2 p){
        p = fract(p*vec2(123.34,456.21));
        p += dot(p,p+45.32);
        return fract(p.x*p.y);
      }
      float noise(vec2 p){
        vec2 i = floor(p), f = fract(p);
        f = f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                   mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
      }
      float fbm(vec2 p){
        float v=0., a=.5;
        for(int i=0;i<4;i++){ v+=a*noise(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.5; }
        return v;
      }
      float fbm3(vec2 p){
        float v=0., a=.5;
        for(int i=0;i<3;i++){ v+=a*noise(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=.5; }
        return v;
      }

      // one curling stream: origin, direction, width, spread, seed
      float stream(vec2 p, vec2 o, vec2 d, float w, float spread, float seed){
        d = normalize(d);
        vec2 r = p-o;
        float a = dot(r,d);
        if(a < -0.05 || a > 1.15) return 0.0;
        float b = dot(r,vec2(-d.y,d.x));
        float wid = w + spread*max(a,0.);
        float maxBound = wid*1.9 + 0.23*(a+.15);
        if(abs(b) > maxBound) return 0.0;
        b += (fbm3(vec2(a*3.-t*.5, seed))-.5)*.45*(a+.15);   // big bends
        if(abs(b) > wid*1.9) return 0.0;
        vec2 q = vec2(b*7., a*3.5-t*.9) + seed;
        vec2 k = vec2(fbm3(q), fbm3(q+vec2(5.2,1.3)));       // curls
        float e = 1.-abs(b + (k.x-.5)*wid*1.6)/wid;
        e = clamp(e,0.,1.) * smoothstep(-.05,.1,a) * smoothstep(1.15,.35,a);
        if(e <= 0.001) return 0.0;
        float n = fbm(q + 2.8*k + vec2(0.,-t*.35));
        return clamp(e*2.2*smoothstep(.28,.72,n), 0., 1.);
      }

      vec3 ramp(float d, vec3 a, vec3 b, vec3 c){
        return d<.5 ? mix(a,b,d*2.) : mix(b,c,d*2.-1.);
      }
      // paint a stream over what is behind it, lit from the core
      void paint(inout vec3 col, vec2 p, vec2 o, vec2 d, float w, float sp, float seed,
                 vec3 a, vec3 b, vec3 c){
        float dn = stream(p,o,d,w,sp,seed);
        if(dn <= 0.005) return;
        vec2 toLight = normalize(vec2(0.,-.05)-p)*.03;
        float lit = clamp((dn - stream(p+toLight,o,d,w,sp,seed))*1.8, 0., 1.);
        vec3 s = ramp(dn,a,b,c) + c*lit*.55;
        col = mix(col, s, smoothstep(0.,.75,dn)*.93);
      }

      void main(){
        float sc = min(res.y, res.x*1.1);
        vec2 p = (gl_FragCoord.xy - res*.5)/sc;

        // Subtle interactive parallax & click shockwave ripple
        vec2 uv = gl_FragCoord.xy / max(res, vec2(1.0));
        vec2 sDelta = uv - uShockCenter;
        sDelta.x *= res.x / max(res.y, 1.0);
        float sDist = length(sDelta);
        float wBand = exp(-pow((sDist - uShockTime * 1.15) * 8.0, 2.0)) * uShockStrength;
        vec2 sDir = sDist > 0.001 ? normalize(sDelta) : vec2(0.0);
        p += sDir * wBand * 0.08;
        p -= uMouse * 0.03;

        vec2 m = vec2(0.,-.2);

        // murky painted backdrop
        vec2 q = p*2.3;
        float c1 = fbm(q+2.*fbm(q+vec2(0.,-t*.08)));
        vec3 col = mix(vec3(.012,.022,.006), vec3(.11,.13,.02), smoothstep(.3,.75,c1));
        col = mix(col, vec3(.24,.1,.01), smoothstep(-.1,.6,p.x)*smoothstep(.4,.75,c1)*.7);

        vec3 gd=vec3(.02,.12,.01), gm=vec3(.16,.55,.03), glite=vec3(.72,1.,.35);
        vec3 od=vec3(.2,.04,0.),   om=vec3(.9,.36,.01),  ol=vec3(1.,.82,.25);

        // wide low clouds
        paint(col,p,m,vec2(-1.,.32),.07,.34,11., gd,gm*.8,glite*.7);
        paint(col,p,m,vec2( 1.,.25),.07,.34,23., od,om*.85,ol*.85);
        // tall columns
        paint(col,p,m,vec2( .42,1.),.05,.3,37., od,om,ol);
        paint(col,p,m,vec2(-.38,1.),.05,.3,51., gd,gm,glite);
        // thin bright tongues
        paint(col,p,m,vec2(-.08,1.),.035,.14,67., gm,glite,vec3(.94,1.,.7));
        paint(col,p,m,vec2( .17,1.),.03,.13,83., om,ol,vec3(1.,.96,.7));

        // explosion of light fanning up from the mouth
        vec2 r0 = p-m;
        float len = length(r0);
        float ang = atan(r0.x, r0.y);
        float rays = fbm(vec2(ang*7. + fbm(p*4.)*1.5, len*3.-t*.7));
        float fan = smoothstep(1.7,.2,abs(ang)) * exp(-2.2*len) * smoothstep(.3,.8,rays);
        col += mix(vec3(.5,1.,.15), vec3(1.,.75,.15), smoothstep(-.5,.4,ang)) * fan*1.3;
        col += vec3(1.,.86,.35) * exp(-9.*length((p-vec2(.07,.14))*vec2(1.4,1.))) * .6;

        // hair-thin wisps curling through the plume
        vec2 wq = vec2(ang*3.5, len*3.-t*.6);
        vec2 wk = vec2(fbm(wq*1.3), fbm(wq*1.3+7.));
        float fil = pow(1.-abs(2.*fbm(wq+2.2*wk)-1.), 9.);
        float area = smoothstep(1.4,.3,abs(ang)) * smoothstep(.05,.2,len) * smoothstep(.85,.3,len);
        col += mix(vec3(.65,1.,.45), vec3(1.,.82,.4), smoothstep(-.4,.4,ang)) * fil*area*.6;

        // pale steam rolling around the base
        vec2 bq = vec2(p.x*6. - sign(p.x)*t*.35, p.y*9.-t*.2);
        float steam = smoothstep(.42,.75, fbm(bq+2.*fbm(bq*1.4)));
        steam *= exp(-pow((p.y-m.y+.07)*9.,2.)) * smoothstep(.65,.08,abs(p.x));
        col = mix(col, vec3(.78,.72,.45), steam*.65);

        // dark debris thrown outward
        for(int i=0;i<2;i++){
          float fi=float(i);
          vec2 g = vec2(ang*(9.+fi*5.), len*(11.+fi*6.)-t*(1.4+fi));
          vec2 id=floor(g), f=fract(g)-.5;
          float rn=hash(id+fi*17.+3.);
          float rock = smoothstep(.2,.08,length(f*vec2(1.,1.3))+noise(g*5.)*.12)*step(.91,rn);
          col = mix(col, vec3(.05,.03,0.), rock*smoothstep(1.3,.4,abs(ang))*smoothstep(.65,.15,len)*smoothstep(.04,.1,len));
        }

        // core light
        float r = length((p-m)*vec2(1.,1.5));
        col += vec3(1.,.7,.15)*exp(-8.*r)*(.9 + uSurge*.4);
        col += vec3(.5,.45,.05)*exp(-3.*length(p-vec2(0.,.02)))*(.35 + uSurge*.2);

        // embers
        for(int i=0;i<3;i++){
          float fi=float(i);
          vec2 g = p*(14.+fi*9.) + vec2(sin(t*.7+p.y*7.+fi)*.5, -t*(1.2+fi*.6));
          vec2 id=floor(g), f=fract(g)-.5;
          float h=hash(id+fi*31.);
          vec2 off=vec2(hash(id+7.),hash(id+13.))-.5;
          float s=smoothstep(.1,0.,length((f-off*.7)*vec2(1.3,.8)))*step(.9,h);
          col += vec3(1.,.55,.1)*s*exp(-2.5*length(p-m))*2.;
        }

        col += vec3(.46,1.,.09) * wBand * .5 + vec3(1.,.98,.8) * wBand * .25;
        col = pow(max(col, vec3(0.0)), vec3(1.12));    // contrast
        col *= 1.-.55*dot(p,p);                        // vignette
        col += (hash(gl_FragCoord.xy)-.5)*.045;        // painted grain
        gl_FragColor = vec4(col,1.);
      }
    `;

    const cssW = Math.max(this.canvas.clientWidth || window.innerWidth, 1);
    const cssH = Math.max(this.canvas.clientHeight || window.innerHeight, 1);
    const smokeSize = this._getSmokeTargetSize(cssW, cssH);

    this.smokeRT = new THREE.WebGLRenderTarget(smokeSize.w, smokeSize.h, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      depthBuffer: false,
      stencilBuffer: false,
    });

    this.backdropUniforms = {
      res: { value: new THREE.Vector2(smokeSize.w, smokeSize.h) },
      t: { value: this.reducedMotion ? 8.0 : 0.0 },
      uMouse: { value: new THREE.Vector2(0.0, 0.0) },
      uSurge: { value: 0.0 },
      uShockCenter: { value: new THREE.Vector2(0.5, 0.5) },
      uShockTime: { value: 2.0 },
      uShockStrength: { value: 0.0 },
    };

    const smokeGeo = new THREE.PlaneGeometry(2, 2);
    const smokeMat = new THREE.ShaderMaterial({
      vertexShader: vShader,
      fragmentShader: fShader,
      depthWrite: false,
      depthTest: false,
      uniforms: this.backdropUniforms,
    });

    this.smokeScene = new THREE.Scene();
    this.smokeCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.smokeQuad = new THREE.Mesh(smokeGeo, smokeMat);
    this.smokeQuad.frustumCulled = false;
    this.smokeScene.add(this.smokeQuad);

    // Lightweight full-screen blit quad rendered behind the sharp 3D volcano & can
    const blitMat = new THREE.ShaderMaterial({
      uniforms: { tSmoke: { value: this.smokeRT.texture } },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.9999, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        precision mediump float;
        uniform sampler2D tSmoke;
        varying vec2 vUv;
        void main() {
          gl_FragColor = texture2D(tSmoke, vUv);
        }
      `,
      depthWrite: false,
      depthTest: false,
    });

    const mesh = new THREE.Mesh(smokeGeo, blitMat);
    mesh.frustumCulled = false;
    mesh.renderOrder = -1000;
    this.smokeBlitMesh = mesh;
    this.scene.add(mesh);
  }

  _computeCameraZ(aspect) {
    // Keep desktop/landscape identical at 10.6; pull back smoothly on portrait screens
    if (aspect >= 1.25) return 10.6;
    return Math.min(16.2, 10.6 + (1.25 - aspect) * 6.8);
  }

  _getSmokeTargetSize(cssW, cssH) {
    const scale = Math.min(
      0.42,
      640 / Math.max(cssW, 1),
      360 / Math.max(cssH, 1),
    );
    return {
      w: Math.max(Math.round(cssW * scale), 160),
      h: Math.max(Math.round(cssH * scale), 90),
    };
  }

  /**
   * Procedural PlaneGeometry(18, 11, 144, 96) displaced with heightAt(x, z)
   * + GLSL rock & 5 flowing lava rivers shader (zero sparks).
   */
  _buildUserVolcano() {
    const segX = 144;
    const segZ = 96;

    const geo = new THREE.PlaneGeometry(18, 11, segX, segZ);
    geo.rotateX(-Math.PI / 2);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      p.setY(i, heightAt(p.getX(i), p.getZ(i)));
    }
    geo.computeVertexNormals();

    this.volcanoUniforms = {
      uTime: { value: 0.0 },
      uSurge: { value: 0.0 },
    };

    const rockMat = new THREE.ShaderMaterial({
      uniforms: this.volcanoUniforms,
      vertexShader: /* glsl */ `
        varying vec3 vP;
        varying vec3 vN;
        varying vec3 vW;
        void main() {
          vP = position;
          vN = normal;
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vW = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        precision highp float;
        uniform float uTime;
        uniform float uSurge;
        varying vec3 vP;
        varying vec3 vN;
        varying vec3 vW;

        float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float noise(vec2 p) {
          vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
            mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
            f.y
          );
        }
        float fbm(vec2 p) {
          float s = 0.0, a = 0.5;
          for (int i = 0; i < 4; i++) { s += a * noise(p); p = p * 2.03 + 5.7; a *= 0.5; }
          return s;
        }
        float river(float ang, float r, float start, float w, float len) {
          if (r > len || r < 0.45) return 0.0;
          float path = start + (fbm(vec2(r * 1.7, start * 9.0)) - 0.5) * 1.1;
          float d = abs(atan(sin(ang - path), cos(ang - path))) * r;
          float width = w * (0.6 + r * 0.35) * (0.5 + noise(vec2(r * 5.0, start)));
          if (d > width) return 0.0;
          return (1.0 - smoothstep(width * 0.25, width, d)) * (1.0 - smoothstep(len * 0.65, len, r));
        }

        void main() {
          vec2 q = vP.xz * 3.5 + vP.y * 2.0;
          float a = fbm(q);
          vec3 N = normalize(vN + vec3(fbm(q + vec2(0.08, 0.0)) - a, 0.0, fbm(q + vec2(0.0, 0.08)) - a) * -4.0);
          vec3 V = normalize(cameraPosition - vW);
          float r = length(vP.xz);
          float ang = atan(vP.z, vP.x);

          // kaala patthar + peeche se peeli, side se hari aur orange roshni
          vec3 col = vec3(0.022, 0.024, 0.012) * (0.5 + a * 1.3);
          col += vec3(0.20, 0.34, 0.03) * pow(max(dot(N, normalize(vec3(-0.9, 0.4, 0.25))), 0.0), 2.0) * 0.5;
          col += vec3(0.45, 0.22, 0.02) * pow(max(dot(N, normalize(vec3(0.9, 0.35, 0.2))), 0.0), 2.0) * 0.4;
          float rim = pow(1.0 - max(dot(normalize(vN), V), 0.0), 3.0);
          col += vec3(0.75, 0.55, 0.04) * rim * smoothstep(0.3, 3.0, vP.y) * (0.8 + uSurge * 0.45);

          // lava
          float L = river(ang, r, 1.72, 0.14, 4.6);
          L = max(L, river(ang, r, 0.80, 0.10, 3.4));
          L = max(L, river(ang, r, 2.55, 0.11, 3.8));
          L = max(L, river(ang, r, -0.20, 0.09, 2.6));
          L = max(L, river(ang, r, 3.50, 0.08, 2.2));
          L *= step(0.45, r);

          float flow = fbm(vec2(ang * 9.0, r * 4.0 - uTime * 0.9));
          float hot = smoothstep(0.32, 0.72, flow);
          vec3 lava = mix(vec3(0.55, 0.04, 0.0), vec3(1.0, 0.42, 0.0), hot);
          lava = mix(lava, vec3(1.0, 0.93, 0.35), smoothstep(0.6, 0.9, flow) + (1.0 - smoothstep(0.5, 1.3, r)) * 0.6);
          lava *= (1.0 + uSurge * 0.55);
          col = mix(col, lava, smoothstep(0.05, 0.55, L));
          col += vec3(0.6, 0.18, 0.0) * L * (1.0 - L) * (0.8 + uSurge * 0.4);

          // crater ke andar aur kinare par garmi
          float crater = 1.0 - smoothstep(0.35, 0.68, r);
          col = mix(col, mix(vec3(1.0, 0.35, 0.0), vec3(1.0, 0.95, 0.45), hot) * (1.0 + uSurge * 0.55), crater);
          col += vec3(0.7, 0.28, 0.0) * exp(-abs(r - 0.65) * 3.5) * (0.45 + uSurge * 0.35);

          // neeche andhera
          col *= 0.35 + 0.65 * smoothstep(-0.1, 1.2, vP.y + L);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });

    this.volcanoMesh = new THREE.Mesh(geo, rockMat);
    this.volcanoMesh.scale.set(1.35, 0.95, 1.35);
    this.volcanoMesh.position.set(0.0, -0.55, 0.0);
    this.scene.add(this.volcanoMesh);
  }

  /**
   * 3D MONSTER ENERGY CAN (public/monster.glb), embedded inside the volcano caldera.
   * Auto-centered and scaled to match the crater opening.
   */
  _buildMonsterCan() {
    this.canGroup = new THREE.Group();
    this.canGroup.position.set(-0.06, 3.2, 0.0);
    this.canGroup.rotation.set(0.05, 0.0, 0.22);
    this.canGroup.scale.setScalar(1.06);
    this.scene.add(this.canGroup);

    this.canMaterials = [];

    const loader = new GLTFLoader();
    loader.load(
      `${import.meta.env.BASE_URL}monster.glb`,
      (gltf) => {
        if (this.disposed) return;

        const model = gltf.scene;
        const maxAniso = this.renderer.capabilities.getMaxAnisotropy();

        model.traverse((child) => {
          if (!child.isMesh) return;
          const mats = Array.isArray(child.material)
            ? child.material
            : [child.material];
          for (const mat of mats) {
            if (!mat) continue;
            if (mat.map) mat.map.anisotropy = Math.min(maxAniso, 4);
            if (mat.normalMap) mat.normalMap.anisotropy = Math.min(maxAniso, 4);
            if (mat.metalnessMap)
              mat.metalnessMap.anisotropy = Math.min(maxAniso, 4);
            if (mat.roughnessMap)
              mat.roughnessMap.anisotropy = Math.min(maxAniso, 4);
            if ("envMapIntensity" in mat) mat.envMapIntensity = 1.25;
            if ("emissiveIntensity" in mat && mat.emissiveMap) {
              this.canMaterials.push(mat);
            }
            mat.needsUpdate = true;
          }
        });

        // Normalize GLB scale & center inside canGroup
        const box = new THREE.Box3().setFromObject(model);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);

        const targetHeight = 3.52;
        const scale = targetHeight / Math.max(size.y, 0.0001);
        model.scale.multiplyScalar(scale);
        model.position.set(
          -center.x * scale,
          -center.y * scale,
          -center.z * scale,
        );

        const pivot = new THREE.Group();
        pivot.rotation.y = this.canSpinAngle;
        pivot.add(model);
        this.canPivot = pivot;
        this.canGroup.add(pivot);
        if (this.onCanReady) this.onCanReady();
      },
      undefined,
      (err) => {
        console.error("Failed to load monster.glb:", err);
        if (this.onCanReady) this.onCanReady();
      },
    );
  }

  _startAutoBoom() {
    this._stopAutoBoom();
    if (this.disposed || this.paused || this.reducedMotion) return;
    this.autoBoomId = window.setInterval(() => {
      if (this.disposed || this.paused || document.hidden) return;
      this.triggerSurge();
    }, 5000);
  }

  _stopAutoBoom() {
    if (this.autoBoomId !== null) {
      clearInterval(this.autoBoomId);
      this.autoBoomId = null;
    }
  }

  setPaused(paused) {
    if (this.paused === paused) return;
    this.paused = paused;
    if (paused) {
      this._stopAutoBoom();
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    } else if (!this.disposed) {
      this.clock.getDelta();
      this._startAutoBoom();
      this._animate();
    }
  }

  triggerSurge(clientX, clientY) {
    // Reset the 5s auto-boom timer on every boom so manual clicks don't double-fire
    this._startAutoBoom();

    const rect = this.canvas.getBoundingClientRect();
    const nx =
      typeof clientX === "number"
        ? (clientX - rect.left) / Math.max(rect.width || window.innerWidth, 1)
        : 0.5;
    const ny =
      typeof clientY === "number"
        ? 1.0 -
          (clientY - rect.top) / Math.max(rect.height || window.innerHeight, 1)
        : 0.5;

    this.shock.center.set(nx, ny);
    this.shock.time = 0.0;
    this.shock.strength = 1.0;

    gsap.killTweensOf(this.surge);
    gsap.killTweensOf(this.shock);

    gsap.fromTo(
      this.surge,
      { value: 0.0, shake: 0.16 },
      {
        value: 1.0,
        shake: 0.0,
        duration: 0.28,
        ease: "power2.out",
        onComplete: () => {
          gsap.to(this.surge, {
            value: 0.0,
            duration: 1.5,
            ease: "power2.inOut",
          });
        },
      },
    );

    gsap.to(this.shock, {
      time: 1.9,
      strength: 0.0,
      duration: 1.35,
      ease: "power2.out",
    });
  }

  _bindEvents() {
    this._onPointerMove = (e) => {
      const cx =
        e.touches && e.touches.length ? e.touches[0].clientX : e.clientX;
      const cy =
        e.touches && e.touches.length ? e.touches[0].clientY : e.clientY;
      this.mouse.tx = (cx / Math.max(window.innerWidth, 1)) * 2.0 - 1.0;
      this.mouse.ty = -((cy / Math.max(window.innerHeight, 1)) * 2.0 - 1.0);
    };

    this._onResize = () => {
      if (this.disposed) return;
      const w = Math.max(this.canvas.clientWidth || window.innerWidth, 1);
      const h = Math.max(this.canvas.clientHeight || window.innerHeight, 1);
      const aspect = w / h;
      this.camera.aspect = aspect;
      this.baseCameraZ = this._computeCameraZ(aspect);
      this.camera.position.z = this.baseCameraZ;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h, false);
      const smokeSize = this._getSmokeTargetSize(w, h);
      this.smokeRT.setSize(smokeSize.w, smokeSize.h);
      this.backdropUniforms.res.value.set(smokeSize.w, smokeSize.h);
    };

    this._onContextLost = (e) => {
      e.preventDefault();
      if (this.rafId) cancelAnimationFrame(this.rafId);
    };

    window.addEventListener("mousemove", this._onPointerMove, {
      passive: true,
    });
    window.addEventListener("touchmove", this._onPointerMove, {
      passive: true,
    });
    window.addEventListener("resize", this._onResize);
    this.canvas.addEventListener(
      "webglcontextlost",
      this._onContextLost,
      false,
    );
  }

  _animate() {
    if (this.disposed || this.paused) {
      this.rafId = null;
      return;
    }
    this.rafId = requestAnimationFrame(() => this._animate());

    const dt = Math.min(this.clock.getDelta(), 0.05);
    const t = this.clock.elapsedTime;
    const s = this.surge.value;
    if (!this.reducedMotion) {
      this.smokeTime = (this.smokeTime + dt * (1.0 + s * 0.9)) % 600.0;
    }

    this.mouse.x += (this.mouse.tx - this.mouse.x) * 0.055;
    this.mouse.y += (this.mouse.ty - this.mouse.y) * 0.055;

    const flicker =
      0.94 + Math.sin(t * 7.8) * 0.035 + Math.cos(t * 13.4) * 0.025 + s * 0.26;

    // Smooth camera parallax + subtle drift + volcanic surge micro-shake
    const shakeX = (Math.random() - 0.5) * this.surge.shake;
    const shakeY = (Math.random() - 0.5) * this.surge.shake;
    this.camera.position.x =
      this.mouse.x * 0.62 + Math.sin(t * 0.34) * 0.15 + shakeX;
    this.camera.position.y =
      2.75 + this.mouse.y * 0.34 + Math.cos(t * 0.27) * 0.08 + shakeY;
    this.camera.lookAt(0.0, 2.75, 0.0);

    // Dynamic lights
    this.backLight.intensity =
      (6.8 + Math.sin(t * 5.2) * 0.7 + s * 4.8) * flicker;
    this.craterOrangeLight.intensity =
      (5.2 + Math.sin(t * 6.5) * 0.8 + s * 4.5) * flicker;
    this.craterGreenLight.intensity =
      (4.4 + Math.cos(t * 7.2) * 0.7 + s * 4.0) * flicker;

    // Update volcano & smoke backdrop uniforms
    this.volcanoUniforms.uTime.value = t;
    this.volcanoUniforms.uSurge.value = s;

    this.backdropUniforms.t.value = this.reducedMotion ? 8.0 : this.smokeTime;
    this.backdropUniforms.uMouse.value.set(this.mouse.x, this.mouse.y);
    this.backdropUniforms.uSurge.value = s;
    this.backdropUniforms.uShockCenter.value.copy(this.shock.center);
    this.backdropUniforms.uShockTime.value = this.shock.time;
    this.backdropUniforms.uShockStrength.value = this.shock.strength;

    // Monster Energy Can continuous spin around its tilted axis + subtle volcanic breathing
    this.canSpinAngle =
      (this.canSpinAngle + dt * (0.65 + s * 1.4)) % (Math.PI * 2);
    if (this.canPivot) {
      this.canPivot.rotation.y = this.canSpinAngle;
    }
    this.canGroup.position.y = 3.2 + Math.sin(t * 1.3) * 0.055 + s * 0.14;
    this.canGroup.rotation.y = this.mouse.x * 0.1;
    this.canGroup.rotation.x =
      0.05 + Math.cos(t * 0.45) * 0.02 - this.mouse.y * 0.05;
    this.canGroup.scale.setScalar(1.06 + Math.sin(t * 1.8) * 0.01 + s * 0.028);
    if (this.canMaterials) {
      const eInt = 1.3 + Math.sin(t * 4.0) * 0.15 + s * 0.75;
      for (const mat of this.canMaterials) {
        mat.emissiveIntensity = eInt;
      }
    }

    // Render smoke shader at half-res into offscreen RT, then render crisp main scene
    this.renderer.setRenderTarget(this.smokeRT);
    this.renderer.render(this.smokeScene, this.smokeCamera);
    this.renderer.setRenderTarget(null);
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.disposed = true;
    this._stopAutoBoom();
    if (this.rafId) cancelAnimationFrame(this.rafId);
    gsap.killTweensOf(this.surge);
    gsap.killTweensOf(this.shock);
    window.removeEventListener("mousemove", this._onPointerMove);
    window.removeEventListener("touchmove", this._onPointerMove);
    window.removeEventListener("resize", this._onResize);
    this.canvas.removeEventListener("webglcontextlost", this._onContextLost);
    if (this.smokeQuad) {
      this.smokeQuad.geometry.dispose();
      this.smokeQuad.material.dispose();
    }
    if (this.smokeBlitMesh) {
      this.smokeBlitMesh.material.dispose();
    }
    if (this.smokeRT) {
      this.smokeRT.dispose();
      this.smokeRT = null;
    }
    if (this.envRT) {
      this.envRT.dispose();
      this.envRT = null;
    }
    if (this.renderer) this.renderer.dispose();
  }
}
