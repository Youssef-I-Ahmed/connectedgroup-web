// L1 3D logo hand-off (home, desktop). The hero video ends on the gold logo over beige; at that
// last frame a real 3D logo (public/models/gold-monogram.glb, Three.js/WebGL) fades in on top in the
// same place and pose, the video's logo is covered with flat beige, and as the About section comes
// in the model turns once and travels to the left half of About, where it replaces the static art.
// Everything is derived from scroll position, so scrolling back reverses it. Flag off / reduced
// motion / mobile = video + static art as before. Needs heroVideo + homeAboutDesktop.
import { setup, reduced } from "./gsap.js";
import { PIN_VH } from "./hero-video.js";

// Video frame 181: logo bounding box as fractions of the 1600x900 frame (measured).
const VIDEO_BOX = [0.2275, 0.2667, 0.7538, 0.8111];
// Landing box inside .mx-ha (fractions of the section; AR mirrors x).
const ABOUT_BOX = [0.035, 0.17, 0.575, 0.83];
// Poses (deg, Euler ZYX). V = matched to the video's last frame, A = resting pose in About.
const POSE_V = [-16, 14, -6];
const POSE_A = [-14, 22, -9];
const FADE = [0.955, 0.995]; // hero pin progress where the 3D logo fades in over the video
const COLOR = "#cfb488"; // champagne gold, matched to the video's logo

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a, b, t) => a + (b - a) * t;

export default function mount(root) {
  const main = root.querySelector(".view-desktop .cg-page.cg-home");
  const hero = main && main.querySelector(".n-3-840");
  const about = main && main.querySelector(".mx-ha");
  if (!main || !hero || !about || reduced()) return () => {};
  if (!window.matchMedia("(min-width: 768px)").matches) return () => {};
  const { gsap } = setup();
  let alive = true;
  let cleanup = () => {};

  const canvas = document.createElement("canvas");
  canvas.className = "mx-l3";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);
  root.classList.add("mx-l3-on");

  (async () => {
    const THREE = await import("three");
    const { GLTFLoader } = await import("three/examples/jsm/loaders/GLTFLoader.js");
    const { RoomEnvironment } = await import("three/examples/jsm/environments/RoomEnvironment.js");
    if (!alive) return;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.92;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentRotation = new THREE.Euler(0, THREE.MathUtils.degToRad(-35), 0);
    const key = new THREE.DirectionalLight(0xfff3e0, 1.6);
    key.position.set(-900, 1400, 1800);
    scene.add(key);

    // Orthographic camera in CSS pixels: placing the model on a screen rect is exact (no perspective drift).
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -100000, 100000);
    camera.position.set(0, 0, 10000);

    const gltf = await new GLTFLoader().loadAsync("/models/gold-monogram.glb");
    if (!alive) return;
    const model = gltf.scene;
    model.traverse((o) => {
      if (o.isMesh) {
        o.material = o.material.clone();
        o.material.color = new THREE.Color(COLOR);
        o.material.roughness = 0.3;
      }
    });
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

    let W = 0, H = 0;
    const resize = () => {
      W = window.innerWidth; H = window.innerHeight;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(W, H, false);
      camera.left = -W / 2; camera.right = W / 2; camera.top = H / 2; camera.bottom = -H / 2;
      camera.updateProjectionMatrix();
      last = "";
    };
    // Model bbox in screen px (camera space == CSS px around the viewport center).
    const pbox = () => {
      pivot.updateMatrixWorld(true);
      tmpM.copy(spin.matrixWorld);
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const p of pts) {
        v.copy(p).applyMatrix4(tmpM);
        if (v.x < x0) x0 = v.x; if (v.x > x1) x1 = v.x; if (v.y < y0) y0 = v.y; if (v.y > y1) y1 = v.y;
      }
      return [x0, y0, x1, y1];
    };
    // Fit the model (contain, centered) into the screen rect [left, top, right, bottom].
    const place = (rect) => {
      pivot.scale.setScalar(1);
      pivot.position.set(0, 0, 0);
      const b = pbox();
      const s = Math.min((rect[2] - rect[0]) / (b[2] - b[0]), (rect[3] - rect[1]) / (b[3] - b[1]));
      if (!Number.isFinite(s) || s <= 0) return false;
      pivot.scale.setScalar(s);
      const cx = ((b[0] + b[2]) / 2) * s, cy = ((b[1] + b[3]) / 2) * s;
      pivot.position.set((rect[0] + rect[2]) / 2 - W / 2 - cx, H / 2 - (rect[1] + rect[3]) / 2 - cy, 0);
      return true;
    };

    const rtl = document.documentElement.dir === "rtl";
    const videoRect = () => {
      // The hero canvas draws the 16:9 frame with "cover" into the hero box.
      const r = hero.getBoundingClientRect();
      const s = Math.max(r.width / 1600, r.height / 900);
      const fw = 1600 * s, fh = 900 * s, ox = r.left + (r.width - fw) / 2, oy = r.top + (r.height - fh) / 2;
      return [ox + VIDEO_BOX[0] * fw, oy + VIDEO_BOX[1] * fh, ox + VIDEO_BOX[2] * fw, oy + VIDEO_BOX[3] * fh];
    };
    const aboutRect = (r) => {
      const bx = rtl ? [1 - ABOUT_BOX[2], ABOUT_BOX[1], 1 - ABOUT_BOX[0], ABOUT_BOX[3]] : ABOUT_BOX;
      return [r.left + bx[0] * r.width, r.top + bx[1] * r.height, r.left + bx[2] * r.width, r.top + bx[3] * r.height];
    };

    let last = "";
    let vFixed = null; // video rect captured when the hero pin ends (the hero then scrolls away)
    const tick = () => {
      const pinEnd = window.innerHeight * PIN_VH;
      const p = clamp01(window.scrollY / pinEnd);
      const fade = clamp01((p - FADE[0]) / (FADE[1] - FADE[0]));
      const ha = about.getBoundingClientRect();
      if (fade <= 0 || ha.bottom < 0) {
        canvas.style.opacity = "0";
        root.classList.remove("mx-l3-took");
        return;
      }
      root.classList.toggle("mx-l3-took", fade >= 1);
      if (p < 1) vFixed = null;
      const vr = p < 1 ? videoRect() : vFixed || (vFixed = videoRect());
      // travel: 0 when the pin ends (About just below the hero), 1 when About reaches the top
      const startTop = hero.getBoundingClientRect().height;
      const t = p < 1 ? 0 : clamp01(1 - ha.top / startTop);
      const e = ease(t);
      const ar = aboutRect(ha);
      const rect = vr.map((a, i) => lerp(a, ar[i], e));
      q.slerpQuaternions(qV, qA, e);
      spin.quaternion.copy(q);
      spin.rotateY(e * Math.PI * 2 * (rtl ? -1 : 1)); // one full turn on the way
      const clipB = Math.max(0, H - ha.bottom);
      const key = `${fade.toFixed(3)}|${rect.map((n) => n.toFixed(1)).join(",")}|${e.toFixed(4)}|${clipB.toFixed(0)}`;
      canvas.style.opacity = String(fade);
      canvas.style.clipPath = clipB > 0 ? `inset(0 0 ${clipB}px 0)` : "";
      if (key === last) return;
      last = key;
      if (place(rect)) renderer.render(scene, camera);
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
  };
}
