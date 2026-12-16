// L1 3D logo hand-off (home, desktop). The hero video ends on the gold logo over beige; at that
// last frame a real 3D logo (public/models/gold-monogram.glb, Three.js/WebGL) fades in on top in the
// same place and pose, the video's logo is covered with flat beige, and as the About section comes
// in the model turns once and travels to the left half of About, where it replaces the static art.
// Everything is derived from scroll position, so scrolling back reverses it. Flag off / reduced
// motion / mobile = video + static art as before. Needs heroVideo + homeAboutDesktop.
import { setup, reduced, isDesktop } from "./gsap.js";
import { HERO_PIN_ID } from "./hero-video.js";
import { motionConfig } from "../motion-config";
import { createLogoModel, REF } from "./logo-model.js";

// Video frame 181: logo bounding box as fractions of the 1600x900 frame (measured).
const VIDEO_BOX = [0.2275, 0.2667, 0.7538, 0.8111];
// Portrait phones (mobile view): lands on the About art image (lib/fx/m-hero.js gives the video rect).
const M_ABOUT_BOX = [0.07, 0.06, 0.93, 0.94];
// Landing box inside .mx-ha (fractions of the section; AR mirrors x).
const ABOUT_BOX = [-0.08, 0.1, 0.58, 0.92]; // bigger, bleeds off the outer edge (L1/L2: [0.035, 0.17, 0.575, 0.83])
// Poses (deg, Euler ZYX). V = matched to the video's last frame, A = resting pose in About.
const POSE_V = [-16, 6.5, 2.75]; // silhouette-fitted to video frame 181 (IoU .89; was [-16, 10, -6] = .75; L1 ortho: [-16, 14, -6])
const POSE_A = [-14, 28, -9]; // more turned so the depth shows (L1/L2: [-14, 22, -9])
// On the way to About: "sway" = swings ~40deg and back (never shows the flat back face),
// "full" = one full turn (L1).
const TURN = "full";
// T3 phones + tablets (flag logo3dTouchTurn "tilt", Yousef 15 Dec): no full turn, the logo leaves the picture turning
// TILT_DEG one way and lands tilted inward. "full" = the full turn as on desktop.
const TILT_DEG = -40; // negative = the near (O) side swings away, so it ends ~12deg the other way: face-on, leaning in. +55 ended edge-on (showed the flat side)
const FADE = [0.955, 0.995]; // hero pin progress where the 3D logo fades in over the video
const COLOR = "#cfb488"; // v1 (GLB): champagne gold
// HQ (flag logo3dHQ): model built in code (rounded bevels, deep grooves), soft studio light, perspective.
const HQ_COLOR = "#d6bb8c"; // warmer gold, closer to the video's last frame (L2: #d6c09a)
const HQ_ROUGH = 0.33;

// Soft photo-studio environment: white-to-warm-grey dome plus big softboxes, so flat faces get
// gradients and edges get soft highlights (RoomEnvironment made the gold look flat).
function studio(THREE) {
  const e = new THREE.Scene();
  const geo = new THREE.SphereGeometry(50, 64, 32);
  const p = geo.attributes.position, col = [];
  const top = new THREE.Color(0xffffff), hor = new THREE.Color(0xd2c4ac), bot = new THREE.Color(0x7a6650);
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
  box(30, 18, [-18, 22, 20], 3.2); // key, top-left front
  box(6, 40, [34, 4, 6], 2.0); // strip, right
  box(40, 10, [0, -6, 34], 1.6); // low front fill
  box(14, 30, [-34, 0, -18], 1.2); // back-left kicker
  return e;
}

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a, b, t) => a + (b - a) * t;

export default function mount(root) {
  // desktop: Figma hero + .mx-ha; portrait phones: the mobile hero (needs lib/fx/m-hero.js mounted first) + About art
  const mob = !isDesktop();
  const main = mob ? root.querySelector(".view-mobile.mp-home") : root.querySelector(".view-desktop .cg-page.cg-home");
  const hero = main && main.querySelector(mob ? ".m-hero" : ".n-3-840");
  const about = main && main.querySelector(mob ? ".m-about2--home" : ".mx-ha");
  const art = mob && about && about.querySelector(".m-about2-art");
  if (!main || !hero || !about || reduced()) return () => {};
  if (mob && (!art || !hero.__mxFrameRect)) return () => {};
  const { gsap, ScrollTrigger } = setup();
  const pin = mob ? null : ScrollTrigger.getById(HERO_PIN_ID);
  if (!mob && !pin) return () => {};
  let alive = true;
  let cleanup = () => {};

  const canvas = document.createElement("canvas");
  canvas.className = mob ? "mx-l3 mx-l3--m" : "mx-l3";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);
  root.classList.add("mx-l3-on");

  (async () => {
    const THREE = await import("three");
    if (!alive) return;

    const hq = !!motionConfig.logo3dHQ;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = hq ? 1 : 0.92;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    if (hq) {
      scene.environment = pmrem.fromScene(studio(THREE), 0.035).texture;
    } else {
      const { RoomEnvironment } = await import("three/examples/jsm/environments/RoomEnvironment.js");
      scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environmentRotation = new THREE.Euler(0, THREE.MathUtils.degToRad(-35), 0);
      const key = new THREE.DirectionalLight(0xfff3e0, 1.6);
      key.position.set(-900, 1400, 1800);
      scene.add(key);
    }

    // Perspective camera like the artwork's; the projected bbox is then mapped exactly onto a screen
    // rect by an affine change of the projection (no iterative fit, no drift).
    const camera = new THREE.PerspectiveCamera(REF.fov, 1, 1, 100000);
    camera.position.set(0, 0, REF.dist);
    camera.updateMatrixWorld();

    let model;
    if (hq) {
      const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(HQ_COLOR), metalness: 1, roughness: HQ_ROUGH });
      model = createLogoModel(THREE, mat);
    } else {
      const { GLTFLoader } = await import("three/examples/jsm/loaders/GLTFLoader.js");
      const gltf = await new GLTFLoader().loadAsync("/models/gold-monogram.glb");
      if (!alive) return;
      model = gltf.scene;
      model.traverse((o) => {
        if (o.isMesh) {
          o.material = o.material.clone();
          o.material.color = new THREE.Color(COLOR);
          o.material.roughness = 0.3;
        }
      });
    }
    const box = new THREE.Box3().setFromObject(model);
    model.position.sub(box.getCenter(new THREE.Vector3()));
    const spin = new THREE.Group();
    spin.add(model);
    const pivot = new THREE.Group();
    pivot.add(spin);
    scene.add(pivot);

    // Sample of vertices (model space) for a cheap projected bounding box.
    const pts = [];
    model.updateMatrixWorld(true);
    model.traverse((o) => {
      if (!o.isMesh) return;
      const p = o.geometry.attributes.position;
      const step = Math.max(1, Math.floor(p.count / 600));
      for (let i = 0; i < p.count; i += step) pts.push(new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld));
    });
    const d2r = THREE.MathUtils.degToRad;
    const qV = new THREE.Quaternion().setFromEuler(new THREE.Euler(d2r(POSE_V[0]), d2r(POSE_V[1]), d2r(POSE_V[2]), "ZYX"));
    const qA = new THREE.Quaternion().setFromEuler(new THREE.Euler(d2r(POSE_A[0]), d2r(POSE_A[1]), d2r(POSE_A[2]), "ZYX"));
    const q = new THREE.Quaternion();
    const v = new THREE.Vector3();
    const tmpM = new THREE.Matrix4();

    let W = 0, H = 0, pixelRatio = 0;
    const resize = () => {
      const width = window.innerWidth;
      const height = motionConfig.stableVh ? canvas.clientHeight || window.innerHeight : window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      if (width === W && height === H && dpr === pixelRatio) return;
      W = width;
      H = height;
      pixelRatio = dpr;
      renderer.setPixelRatio(pixelRatio);
      renderer.setSize(W, H, false);
      camera.aspect = W / H;
      last = "";
      vFixed = null;
    };
    // Projected bbox of the model in NDC with the plain camera.
    const pbox = () => {
      camera.updateProjectionMatrix();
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
    const place = (rect, fixedBox) => {
      const b = fixedBox || pbox();
      if (fixedBox) camera.updateProjectionMatrix(); // fresh projection before folding the fit in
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
    const tilt = motionConfig.logo3dTouchTurn === "tilt" && window.matchMedia("(hover: none) and (pointer: coarse)").matches;
    const tiltRad = d2r(TILT_DEG) * (rtl ? -1 : 1);
    const videoRect = () => {
      if (mob) {
        const [x, y, w, h] = hero.__mxFrameRect();
        return [x + VIDEO_BOX[0] * w, y + VIDEO_BOX[1] * h, x + VIDEO_BOX[2] * w, y + VIDEO_BOX[3] * h];
      }
      // The hero canvas draws the 16:9 frame with "cover" into the hero box.
      const r = hero.getBoundingClientRect();
      const s = Math.max(r.width / 1600, r.height / 900);
      const fw = 1600 * s, fh = 900 * s, ox = r.left + (r.width - fw) / 2, oy = r.top + (r.height - fh) / 2;
      return [ox + VIDEO_BOX[0] * fw, oy + VIDEO_BOX[1] * fh, ox + VIDEO_BOX[2] * fw, oy + VIDEO_BOX[3] * fh];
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
    let vFixed = null; // video rect captured when the hero pin ends (the hero then scrolls away)
    const tick = () => {
      const run = mob && hero.parentElement;
      const pinEnd = mob ? run.offsetHeight - hero.offsetHeight : pin.end - pin.start;
      const p = clamp01((window.scrollY - (pin?.start ?? 0)) / Math.max(1, pinEnd));
      const fade = clamp01((p - FADE[0]) / (FADE[1] - FADE[0]));
      const ha = about.getBoundingClientRect();
      if (fade <= 0 || ha.bottom < 0) {
        canvas.style.opacity = "0";
        canvas.style.transform = "";
        root.classList.remove("mx-l3-took");
        root.style.setProperty("--l3-fade", fade > 0 ? "1" : "0");
        return;
      }
      root.classList.toggle("mx-l3-took", fade >= 1);
      root.style.setProperty("--l3-fade", fade.toFixed(3));
      if (p < 1) vFixed = null;
      const vr = p < 1 ? videoRect() : vFixed || (vFixed = videoRect());
      // travel: 0 when the pin ends (About just below the hero), 1 when About reaches the top
      const startTop = hero.getBoundingClientRect().height;
      const t = p < 1 ? 0 : clamp01(1 - ha.top / startTop);
      const e = ease(t);
      // Once the logo has landed (About at or past the top) the picture no longer changes, only its position:
      // render it once for About at top 0 and slide the canvas with a transform, instead of a WebGL render +
      // clip-path repaint every scroll frame (that was the lag as the cream Vision section comes in, Yousef 15 Dec).
      const dy = t >= 1 && ha.top < 0 ? ha.top : 0;
      const hv = dy ? { left: ha.left, right: ha.right, width: ha.width, height: ha.height, top: 0, bottom: ha.height } : ha;
      const ar = aboutRect(hv);
      const em = ease(clamp01(t * 1.4)); // move out of the text's way before the turn finishes
      const rect = vr.map((a, i) => lerp(a, ar[i], em));
      q.slerpQuaternions(qV, qA, e);
      spin.quaternion.copy(q);
      // phones: size the logo from its pose before the spin, so it keeps one size while it turns. Fitting the
      // spinning outline made it blow up (and get cut off at the screen edge) when it was edge-on (Yousef 15 Dec).
      let box0 = null;
      if (mob || tilt) {
        const b0 = pbox(), u = b0.slice();
        for (let a = 1; a < 8; a++) { // outline over a whole turn (or the tilt range), so the near side never runs off the screen
          spin.quaternion.copy(q); spin.rotateY(tilt ? (a / 7) * tiltRad : (a * Math.PI) / 4);
          const bb = pbox();
          u[0] = Math.min(u[0], bb[0]); u[1] = Math.min(u[1], bb[1]); u[2] = Math.max(u[2], bb[2]); u[3] = Math.max(u[3], bb[3]);
        }
        spin.quaternion.copy(q);
        const w = tilt ? e : Math.sin(e * Math.PI); // at rest (start / end) the logo keeps its own size, mid-turn the whole-turn outline
        box0 = b0.map((n, i) => n + (u[i] - n) * w);
      }
      const ang = tilt ? e * tiltRad : TURN === "full" ? e * Math.PI * 2 : Math.sin(e * Math.PI) * 0.7;
      spin.rotateY(tilt ? ang : ang * (rtl ? -1 : 1));
      const clipB = Math.max(0, H - hv.bottom);
      const key = `${fade.toFixed(3)}|${rect.map((n) => n.toFixed(1)).join(",")}|${e.toFixed(4)}|${clipB.toFixed(0)}`;
      canvas.style.opacity = String(fade);
      canvas.style.transform = dy ? `translate3d(0,${dy.toFixed(1)}px,0)` : "";
      const cp = clipB > 0 ? `inset(0 0 ${clipB.toFixed(0)}px 0)` : "";
      if (canvas.style.clipPath !== cp) canvas.style.clipPath = cp;
      if (key === last) return;
      last = key;
      if (place(rect, box0)) renderer.render(scene, camera);
    };

    resize();
    window.addEventListener("resize", resize);
    gsap.ticker.add(tick);
    root.classList.add("mx-l3-ready");
    cleanup = () => {
      gsap.ticker.remove(tick);
      window.removeEventListener("resize", resize);
      renderer.dispose();
      pmrem.dispose();
    };
  })();

  return () => {
    alive = false;
    cleanup();
    canvas.remove();
    root.classList.remove("mx-l3-on", "mx-l3-ready", "mx-l3-took");
    root.style.removeProperty("--l3-fade");
  };
}
