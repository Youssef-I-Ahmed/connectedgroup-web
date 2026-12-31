// A lit metal model takes over the video, then turns to a three-quarter view as About comes in.
// The frame-matched model is reserved for cases where the live metal render cannot initialize.
import { setup, reduced, isDesktop } from "./gsap.js";
import { HERO_FRAME_COUNT, HERO_LOGO_BOX as VIDEO_BOX, HERO_PIN_ID } from "./hero-video.js";
import { motionConfig } from "../motion-config";
import { iphoneLight } from "./iphone.js";
import { createLogoModel, REF } from "./logo-model.js";

// Portrait phones (mobile view): lands on the About art image.
const M_ABOUT_BOX = [0.07, 0.06, 0.93, 0.94];
// Landing box inside .mx-ha (fractions of the section; AR mirrors x).
const ABOUT_BOX = [0.02, 0.1, 0.58, 0.92];
const FADE = [0.955, 0.995]; // hero pin progress where the 3D logo fades in over the video
const FINAL_FRAME = 1 - 0.5 / (HERO_FRAME_COUNT - 1);
const FRAME_MODEL = "/models/gold-monogram-frame181.glb";
const FRAME_BACKDROP = "/models/gold-monogram-frame181-backdrop.webp";
const FRAME_CAMERA_DISTANCE = 3.6;
const FRAME_CAMERA_FOV = (2 * Math.atan(1 / FRAME_CAMERA_DISTANCE) * 180) / Math.PI;
const COLOR = "#cfb488"; // v1 (GLB): champagne gold
// HQ (flag logo3dHQ): model built in code (rounded bevels, deep grooves), soft studio light, perspective.
const HQ_COLOR = "#e2c99d";
const HQ_ROUGH = 0.31;
const TURN = 28 * Math.PI / 180;

// Soft photo-studio environment: white-to-warm-grey dome plus big softboxes, so flat faces get
// gradients and edges get soft highlights (RoomEnvironment made the gold look flat).
function studio(THREE) {
  const e = new THREE.Scene();
  const geo = new THREE.SphereGeometry(50, 64, 32);
  const p = geo.attributes.position, col = [];
  const top = new THREE.Color(0xffffff), hor = new THREE.Color(0xbbab93), bot = new THREE.Color(0x75634b);
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) / 50;
    const c = y > 0 ? hor.clone().lerp(top, Math.pow(y, 0.7)) : hor.clone().lerp(bot, Math.pow(-y, 0.6));
    col.push(c.r, c.g, c.b);
  }
  geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  e.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const box = (w, h, pos, k) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffffff).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
    e.add(m);
  };
  box(32, 21, [-21, 22, 22], 3.4); // broad key across the gold face
  box(7, 39, [32, 10, 3], 2.4); // long reflection inside the ring
  box(8, 33, [27, -8, -20], 2.1);
  box(31, 12, [4, -9, 33], 2.0);
  box(15, 31, [-34, 2, -18], 1.5);
  return e;
}

// the page has loaded and is idle, or the visitor is already well into the video
const quiet = () => new Promise((go) => {
  const idle = () => (window.requestIdleCallback || ((f) => setTimeout(f, 600)))(done, { timeout: 2500 });
  const far = () => { if (window.scrollY > window.innerHeight * 0.4) done(); };
  const done = () => { window.removeEventListener("load", idle); window.removeEventListener("scroll", far); go(); };
  window.addEventListener("scroll", far, { passive: true });
  if (document.readyState === "complete") idle(); else window.addEventListener("load", idle);
});

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a, b, t) => a + (b - a) * t;

function disposeModel(model) {
  const geometries = new Set();
  const materials = new Set();
  const textures = new Set();
  model.traverse((node) => {
    if (!node.isMesh) return;
    geometries.add(node.geometry);
    materials.add(node.material);
    if (node.material.map) textures.add(node.material.map);
  });
  for (const geometry of geometries) geometry.dispose();
  for (const material of materials) material.dispose();
  for (const texture of textures) {
    texture.dispose();
    texture.image?.close?.();
  }
}

async function loadBackdrop() {
  const backdrop = new Image();
  backdrop.src = FRAME_BACKDROP;
  await backdrop.decode();
  return backdrop;
}

async function loadFrameModel() {
  const { GLTFLoader } = await import("three/examples/jsm/loaders/GLTFLoader.js");
  const { scene } = await new GLTFLoader().loadAsync(FRAME_MODEL);
  scene.traverse((node) => {
    if (node.isMesh && node.material.isMeshBasicMaterial) node.material.toneMapped = false;
  });
  return scene;
}

function keepVisible(rect, width, height, progress) {
  const inset = Math.min(18, height * 0.06);
  const [x0, y0, x1, y1] = rect;
  const scale = Math.min(1, (width - 2 * inset) / (x1 - x0), (height - 2 * inset) / (y1 - y0));
  const halfW = (x1 - x0) * scale / 2, halfH = (y1 - y0) * scale / 2;
  const x = Math.min(width - inset - halfW, Math.max(inset + halfW, (x0 + x1) / 2));
  const y = Math.min(height - inset - halfH, Math.max(inset + halfH, (y0 + y1) / 2));
  const visible = [x - halfW, y - halfH, x + halfW, y + halfH];
  return rect.map((value, i) => lerp(value, visible[i], progress));
}

export default function mount(root) {
  // desktop: Figma hero + .mx-ha; portrait phones: the mobile hero (needs lib/fx/m-hero.js mounted first) + About art
  const mob = !isDesktop();
  const main = mob ? root.querySelector(".view-mobile.mp-home") : root.querySelector(".view-desktop .cg-page.cg-home");
  const hero = main && main.querySelector(mob ? ".m-hero" : ".n-3-840");
  const about = main && main.querySelector(mob ? ".m-about2--home" : ".mx-ha");
  const art = mob && about && about.querySelector(".m-about2-art");
  if (!main || !hero?.__mxFrameRect || !about || (mob && !art) || reduced()) return () => {};
  const { gsap, ScrollTrigger } = setup();
  const pin = mob ? null : ScrollTrigger.getById(HERO_PIN_ID);
  if (!mob && !pin) return () => {};
  let alive = true;
  let cleanup = () => {};

  const canvas = document.createElement("canvas");
  canvas.className = mob ? "mx-l3 mx-l3--m" : "mx-l3";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);
  (async () => {
    // L2 heroLight: the model takes over only at the end of the video, so it is built once the page is open and has a quiet moment
    if (motionConfig.heroLight) await quiet();
    if (!alive) return;
    const THREE = await import("three");
    if (!alive) return;

    const hq = !!motionConfig.logo3dHQ;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = hq ? 1 : 0.92;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    const scene = new THREE.Scene();
    let pmrem, model;
    const disposeRenderer = () => {
      if (model) disposeModel(model);
      scene.environment?.dispose();
      pmrem?.dispose();
      renderer.dispose();
    };
    cleanup = disposeRenderer;

    const restored = motionConfig.heroFrames === "restored";
    // F2 heroPortrait: the hero says where the logo sits in its own last frame (9:16 or 16:9)
    const videoBox = hero.__mxLogoBox || VIDEO_BOX;
    const frameAspect = hero.__mxFrameAspect || 16 / 9;
    const portraitTake = frameAspect < 1;
    const backdropLoad = restored && hero.__mxSetLogoBackdrop ? loadBackdrop().catch(() => null) : null;
    const spin = new THREE.Group();
    scene.add(spin);
    const pitch = REF.pose.map(THREE.MathUtils.degToRad);
    const pose = new THREE.Quaternion().setFromEuler(new THREE.Euler(...pitch, "ZYX"));
    const turnAxis = new THREE.Vector3(0, 1, 0);
    const turn = new THREE.Quaternion();
    const setAngle = (angle) => spin.quaternion.copy(pose).multiply(turn.setFromAxisAngle(turnAxis, angle));
    const camera = new THREE.PerspectiveCamera(REF.fov, 1, 0.1, 50);
    camera.position.set(0, 0, REF.dist);
    camera.updateMatrixWorld();
    let matched = false;

    if (hq) {
      try {
        pmrem = new THREE.PMREMGenerator(renderer);
        const environment = studio(THREE);
        try {
          scene.environment = pmrem.fromScene(environment, 0.035).texture;
        } finally {
          disposeModel(environment);
        }
        const mat = new THREE.MeshPhysicalMaterial({
          color: HQ_COLOR, metalness: 0.98, roughness: HQ_ROUGH, clearcoat: 0.10, clearcoatRoughness: 0.3,
        });
        model = createLogoModel(THREE, mat);
        spin.add(model);
        setAngle(0);
        renderer.debug.onShaderError = () => { throw new Error("The live gold material could not render."); };
        renderer.render(scene, camera);
      } catch (error) {
        if (!restored || renderer.getContext().isContextLost()) throw error;
        renderer.setRenderTarget(null);
        renderer.resetState();
        if (model) {
          model.removeFromParent();
          disposeModel(model);
          model = null;
        }
        const fallback = await loadFrameModel();
        if (!alive) {
          disposeModel(fallback);
          return;
        }
        matched = true;
        model = fallback;
        spin.add(model);
        spin.quaternion.identity();
        camera.fov = FRAME_CAMERA_FOV;
        camera.position.z = FRAME_CAMERA_DISTANCE;
        camera.updateMatrixWorld();
      } finally {
        renderer.debug.onShaderError = null;
      }
    } else {
      pmrem = new THREE.PMREMGenerator(renderer);
      const { RoomEnvironment } = await import("three/examples/jsm/environments/RoomEnvironment.js");
      const { GLTFLoader } = await import("three/examples/jsm/loaders/GLTFLoader.js");
      if (!alive) return;
      const gltf = await new GLTFLoader().loadAsync("/models/gold-monogram.glb");
      if (!alive) {
        disposeModel(gltf.scene);
        return;
      }
      const environment = new RoomEnvironment();
      scene.environment = pmrem.fromScene(environment, 0.04).texture;
      environment.dispose();
      scene.environmentRotation = new THREE.Euler(0, THREE.MathUtils.degToRad(-35), 0);
      const key = new THREE.DirectionalLight(0xfff3e0, 1.6);
      key.position.set(-900, 1400, 1800);
      scene.add(key);
      model = gltf.scene;
      model.traverse((node) => {
        if (!node.isMesh) return;
        node.material.color.set(COLOR);
        node.material.roughness = 0.3;
      });
      const box = new THREE.Box3().setFromObject(model);
      model.position.sub(box.getCenter(new THREE.Vector3()));
      camera.position.z *= Math.max(box.max.x - box.min.x, box.max.y - box.min.y) / 1.95;
      camera.far = camera.position.z * 8;
      camera.updateMatrixWorld();
      spin.add(model);
    }

    const backdrop = await backdropLoad;
    if (!alive) return;
    const pts = [];
    if (!matched) {
      spin.quaternion.identity();
      spin.updateMatrixWorld(true);
      model.traverse((o) => {
        if (!o.isMesh) return;
        const p = o.geometry.attributes.position;
        const step = Math.max(1, Math.floor(p.count / 600));
        for (let i = 0; i < p.count; i += step) pts.push(new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld));
      });
    }
    const v = new THREE.Vector3();
    const tmpM = new THREE.Matrix4();

    let W = 0, H = 0, pixelRatio = 0, restBounds, turnBounds, frameBounds;
    const resize = () => {
      const width = window.innerWidth;
      const height = motionConfig.stableVh ? canvas.clientHeight || window.innerHeight : window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, mob ? (motionConfig.mSharp3d && !iphoneLight() ? 3 : 2) : 1.5); // L4 mSharp3d
      if (width === W && height === H && dpr === pixelRatio) return;
      W = width;
      H = height;
      pixelRatio = dpr;
      renderer.setPixelRatio(pixelRatio);
      renderer.setSize(W, H, false);
      camera.aspect = W / H;
      camera.updateProjectionMatrix();
      const x = (videoBox[2] - videoBox[0]) * frameAspect / camera.aspect;
      const y = videoBox[3] - videoBox[1];
      frameBounds = [-x, -y, x, y];
      restBounds = matched ? frameBounds : pbox(0);
      turnBounds = restBounds.slice();
      if (!matched) {
        for (let i = -6; i <= 6; i++) {
          const box = pbox(i * TURN / 6);
          for (let j = 0; j < box.length; j++) {
            turnBounds[j] = j < 2 ? Math.min(turnBounds[j], box[j]) : Math.max(turnBounds[j], box[j]);
          }
        }
        setAngle(0);
      }
      last = "";
    };
    // Projected bbox of the model in NDC with the plain camera.
    const pbox = (angle) => {
      setAngle(angle);
      spin.updateMatrixWorld(true);
      tmpM.copy(spin.matrixWorld);
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const p of pts) {
        v.copy(p).applyMatrix4(tmpM).project(camera);
        if (v.x < x0) x0 = v.x; if (v.x > x1) x1 = v.x; if (v.y < y0) y0 = v.y; if (v.y > y1) y1 = v.y;
      }
      return [x0, y0, x1, y1];
    };
    // Fit the model (contain, centered) into the screen rect [left, top, right, bottom] (CSS px):
    // scale + shift in NDC, folded into the projection matrix.
    const place = (rect, b) => {
      camera.updateProjectionMatrix(); // fresh projection before folding the fit in
      const T = [(rect[0] / W) * 2 - 1, 1 - (rect[3] / H) * 2, (rect[2] / W) * 2 - 1, 1 - (rect[1] / H) * 2];
      const kx = (T[2] - T[0]) / (b[2] - b[0]), ky = (T[3] - T[1]) / (b[3] - b[1]);
      // equal px scale on both axes: NDC units are W/2 px in x and H/2 px in y
      const k = Math.min(kx, ky); // same NDC factor keeps the camera's aspect
      if (!Number.isFinite(k) || k <= 0) return false;
      const bx = (T[0] + T[2]) / 2 - k * (b[0] + b[2]) / 2, by = (T[1] + T[3]) / 2 - k * (b[1] + b[3]) / 2;
      const e = camera.projectionMatrix.elements;
      for (let j = 0; j < 4; j++) {
        e[j * 4] = k * e[j * 4] + bx * e[j * 4 + 3];
        e[j * 4 + 1] = k * e[j * 4 + 1] + by * e[j * 4 + 3];
      }
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
      return true;
    };

    const rtl = document.documentElement.dir === "rtl";
    const videoRect = (pinOffset) => {
      const VIDEO_BOX = videoBox;
      const [x, y, w, h] = hero.__mxFrameRect();
      const top = y + pinOffset;
      return [x + VIDEO_BOX[0] * w, top + VIDEO_BOX[1] * h, x + VIDEO_BOX[2] * w, top + VIDEO_BOX[3] * h];
    };
    const aboutRect = (r) => {
      if (mob) {
        const a = art.getBoundingClientRect();
        const bx = rtl ? [1 - M_ABOUT_BOX[2], M_ABOUT_BOX[1], 1 - M_ABOUT_BOX[0], M_ABOUT_BOX[3]] : M_ABOUT_BOX;
        return [a.left + bx[0] * a.width, a.top + bx[1] * a.height, a.left + bx[2] * a.width, a.top + bx[3] * a.height];
      }
      const bx = rtl ? [1 - ABOUT_BOX[2], ABOUT_BOX[1], 1 - ABOUT_BOX[0], ABOUT_BOX[3]] : ABOUT_BOX;
      return [r.left + bx[0] * r.width, r.top + bx[1] * r.height, r.left + bx[2] * r.width, r.top + bx[3] * r.height];
    };

    let last = "";
    const tick = () => {
      const run = mob && hero.parentElement;
      const pinEnd = mob ? run.offsetHeight - hero.offsetHeight : pin.end - pin.start;
      const p = clamp01((window.scrollY - (pin?.start ?? 0)) / Math.max(1, pinEnd));
      const fade = backdrop ? Number(p >= FINAL_FRAME) : clamp01((p - FADE[0]) / (FADE[1] - FADE[0]));
      const ha = about.getBoundingClientRect();
      if (backdrop) hero.__mxSetLogoBackdrop(fade && ha.bottom >= 0 ? backdrop : null);
      if (fade <= 0 || ha.bottom < 0) {
        canvas.style.opacity = "0";
        canvas.style.transform = "";
        root.classList.remove("mx-l3-took");
        root.style.setProperty("--l3-fade", !backdrop && fade > 0 ? "1" : "0");
        return;
      }
      root.classList.toggle("mx-l3-took", fade >= 1);
      root.style.setProperty("--l3-fade", backdrop ? "0" : fade.toFixed(3));
      // Base the turn on scroll distance after the pin. Time-based intro effects and
      // subpixel transforms must not change the angle while scroll stays put.
      const passedPin = Math.max(0, window.scrollY - (pin?.end ?? pinEnd));
      const t = clamp01(passedPin / Math.max(1, hero.offsetHeight));
      root.style.setProperty("--l3-seam", ease(clamp01(t * 8)).toFixed(3));
      // Once the logo has landed (About at or past the top) the picture no longer changes, only its position:
      // render it once for About at top 0 and slide the canvas with a transform, instead of a WebGL render +
      // clip-path repaint every scroll frame (that was the lag as the cream Vision section comes in, Yousef 15 Dec).
      const dy = t >= 1 && ha.top < 0 ? ha.top : 0;
      const hv = dy ? { left: ha.left, right: ha.right, width: ha.width, height: ha.height, top: 0, bottom: ha.height } : ha;
      const ar = aboutRect(hv);
      const travel = ease(clamp01(t * 1.4));
      // Reconstruct the frame at the end of the pin, even after a fast swipe or resize.
      let rect = travel === 1 ? ar : videoRect(passedPin).map((a, i) => lerp(a, ar[i], travel));
      const motion = ease(clamp01(Math.min(t, 1 - t) * 9));
      if (motion) rect = keepVisible(rect, W, H, motion);
      const angle = matched ? 0 : (rtl ? -1 : 1) * TURN * Math.sin(Math.PI * ease(t));
      // frameBounds is calibrated to the 16:9 take's last frame; on the vertical take (F2 heroPortrait)
      // the model starts from its own outline fitted inside the video's logo box, not oversized.
      const startBounds = hq && !portraitTake ? frameBounds : restBounds;
      const bounds = restBounds.map((end, i) => lerp(lerp(startBounds[i], end, travel), turnBounds[i], motion));
      const clipB = Math.max(0, H - hv.bottom);
      const key = `${rect.map((n) => n.toFixed(1)).join(",")}|${angle.toFixed(4)}|${clipB.toFixed(0)}`;
      canvas.style.opacity = String(fade);
      canvas.style.transform = dy ? `translate3d(0,${dy.toFixed(1)}px,0)` : "";
      const cp = clipB > 0 ? `inset(0 0 ${clipB.toFixed(0)}px 0)` : "";
      if (canvas.style.clipPath !== cp) canvas.style.clipPath = cp;
      if (key === last) return;
      last = key;
      if (!matched) setAngle(angle);
      if (place(rect, bounds)) renderer.render(scene, camera);
    };

    const onContextLost = (event) => {
      event.preventDefault();
      gsap.ticker.remove(tick);
      if (backdrop) hero.__mxSetLogoBackdrop(null);
      root.classList.remove("mx-l3-on", "mx-l3-ready", "mx-l3-took");
      root.style.removeProperty("--l3-fade");
      root.style.removeProperty("--l3-seam");
      canvas.style.opacity = "0";
    };
    const onContextRestored = () => {
      last = "";
      root.classList.add("mx-l3-on", "mx-l3-ready");
      gsap.ticker.add(tick);
    };
    resize();
    window.addEventListener("resize", resize);
    canvas.addEventListener("webglcontextlost", onContextLost);
    canvas.addEventListener("webglcontextrestored", onContextRestored);
    gsap.ticker.add(tick);
    root.classList.add("mx-l3-on", "mx-l3-ready");
    cleanup = () => {
      gsap.ticker.remove(tick);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);
      if (backdrop) hero.__mxSetLogoBackdrop(null);
      disposeRenderer();
    };
  })().catch(() => {
    if (!alive) return;
    cleanup();
    cleanup = () => {};
    canvas.remove();
    root.classList.remove("mx-l3-on", "mx-l3-ready", "mx-l3-took");
    root.style.removeProperty("--l3-fade");
    root.style.removeProperty("--l3-seam");
  });

  return () => {
    alive = false;
    cleanup();
    canvas.remove();
    root.classList.remove("mx-l3-on", "mx-l3-ready", "mx-l3-took");
    root.style.removeProperty("--l3-fade");
    root.style.removeProperty("--l3-seam");
  };
}
