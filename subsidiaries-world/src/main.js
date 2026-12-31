import { THREE, L, DEPTH, clamp, lerp, smooth, view, walk, TOUCH, CLOCK } from './kit.js';
import { post } from './post.js';
import { MARKS } from './marks.js';
import { AR, WORLDS, LAPS, VISIT, ABOUT } from './content.js';
import { SHOW, SPEC, dress } from './wow.js';
import { BUILD } from './worlds/index.js';
import { MIRROR, arrived } from './real.js';
import { GROUND } from './arch.js';

const $ = s => document.querySelector(s), N = WORLDS.length, mod = (a, n) => ((a % n) + n) % n;
const calm = import.meta.env.DEV && location.search.includes('calm') ? { matches: true } : matchMedia('(prefers-reduced-motion: reduce)'), hands = matchMedia('(hover: none)');

/* ── Words ── */
$('#story').innerHTML = WORLDS.map((w, i) => {
  const h = i ? 'h2' : 'h1', big = i ? w.name : LAPS[0].big, small = i ? w.line : LAPS[0].small;
  return `<section class="chapter" id="w-${w.id}" aria-label="${w.name}"><${h}>${big}</${h}><p>${small.replace('&', '&amp;')}</p><a href="${w.href}">${i ? VISIT : ABOUT}</a></section>`;
}).join('');
const chapters = [...document.querySelectorAll('.chapter')], EMBED = new URLSearchParams(location.search).has('embed'); if (EMBED) document.documentElement.classList.add('embed');
/* ?embed&drive: a page of the same site holds this one still and its own scroll says which place to stand in. */
// ?light: less work for the same picture. ?quiet: a finger moves on, but nothing answers it. ?every: seconds between two of the places' own small moves on a touch screen.
const query = new URLSearchParams(location.search), LIGHT = query.has('light'), IPHONE = query.has('iphone'), QUIET = query.has('quiet') && hands.matches, EVERY = +query.get('every') || 8, DRIVE = query.has('drive') && parent !== window && parent.location.origin === location.origin, tellHost = m => parent.postMessage({ connectedLoop: m }, location.origin);
if (DRIVE) { const [h, , a] = chapters[0].children; document.documentElement.classList.add('drive'); h.textContent = LAPS[0].big = AR ? 'الشركات التابعة' : 'Subsidiaries'; a.href = (AR ? '/ar' : '') + '/about'; document.querySelectorAll('.chapter a').forEach((e, i) => { e.target = '_top'; if (i) e.hidden = true; }); }
{ const m = MARKS.group, s = $('#brand-mark'); s.setAttribute('viewBox', '112 86 139 73'); s.innerHTML = m.parts.map(p => `<path d="${p.d}" transform="translate(${p.m[4]} ${p.m[5]})" opacity="${p.o}"/>`).join(''); }

/* ── The map is the infinity sign itself ── */
const map = $('#map'); let mapPath, run, mapLen;
{ let d = ''; for (let i = 0; i <= 120; i++) { const t = i / 120 * Math.PI * 2, q = 1 + Math.sin(t) ** 2; d += (i ? 'L' : 'M') + (96 * Math.cos(t) / q).toFixed(2) + ' ' + (96 * Math.sin(t) * Math.cos(t) / q).toFixed(2); }
  map.innerHTML = `<path d="${d}"/><path class="run" d="${d}"/>`; [mapPath, run] = map.children; mapLen = mapPath.getTotalLength();
  run.style.strokeDasharray = `14 ${mapLen - 14}`;
  WORLDS.forEach((w, i) => { const p = mapPath.getPointAtLength(mapLen * i / N); map.insertAdjacentHTML('beforeend', `<a href="#${w.id}" aria-label="${w.name}"><title>${w.name}</title><circle class="hit" cx="${p.x}" cy="${p.y}" r="13"/><circle class="dot" cx="${p.x}" cy="${p.y}" r="2.4"/></a>`); }); }

/* ── Stage ── */
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: $('#stage'), antialias: false, stencil: false, powerPreference: 'high-performance' }); }
catch { document.documentElement.classList.add('plain'); if (DRIVE) tellHost({ fail: true }); throw new Error('WebGL is not available: showing the plain page.'); }
renderer.autoClear = false; 
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const gl = renderer.getContext(), stencil = renderer.state.buffers.stencil;
const pm = new THREE.PMREMGenerator(renderer), ready = true;
/* Glass and metal in each place reflect that place's own sky, sun included. */
function reflections(w) {
  const s = new THREE.Scene(), dome = w.scene.children.find(o => o.renderOrder === -10), sun = w.scene.userData.sun;
  s.add(dome); const d = sun.position.clone().sub(sun.target.position).normalize().multiplyScalar(30), disc = new THREE.Mesh(new THREE.SphereGeometry(5, 16, 12), new THREE.MeshBasicMaterial({ color: sun.color.clone().multiplyScalar(dome.userData.photo ? 5 : 14) })); disc.position.copy(d); s.add(disc);
  w.scene.environment?.dispose(); w.scene.environment = pm.fromScene(s, .02, .1, 200).texture; w.scene.add(dome);
}
/* Then, once its photographs are in, the place itself is caught from in front of its logo: metal and glass mirror real neighbours, shade gets the colour of the ground. */
function capture(w) {
  const s = w.scene, mats = new Set(), hidden = []; s.traverse(o => { const m = o.material; if (m?.userData?.wash) { mats.add(m); hidden.push(o); } });
  const was = [MIRROR.k.value, TOUCH.k.value, renderer.getRenderTarget(), renderer.autoClear], eye = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: false }), cube = new THREE.CubeCamera(.3, 260, eye);
  MIRROR.k.value = TOUCH.k.value = 0; renderer.autoClear = true; w.update(1, 0, -(L - D)); hidden.forEach(o => { o.visible = false; }); cube.position.set(-3.8, -.4, -48); cube.update(renderer, s); hidden.forEach(o => { o.visible = true; });
  const env = pm.fromCubemap(eye.texture).texture; eye.dispose(); s.environment?.dispose(); s.environment = env; mats.forEach(m => { m.envMap = env; m.envMapIntensity = (w.shine || 1.15); m.needsUpdate = true; });
  [MIRROR.k.value, TOUCH.k.value] = was; renderer.setRenderTarget(was[2]); renderer.autoClear = was[3]; s.userData.sun.shadow.needsUpdate = true;
}
const cam = new THREE.PerspectiveCamera(45, 1, .05, 260), cam2 = cam.clone();
const doorScene = new THREE.Scene(), door = new THREE.Mesh(new THREE.CircleGeometry(2.36, 72), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp }));
door.position.z = -L; doorScene.add(door);
// Behind the door distance starts again, and only there: the rest keeps its depth, which gather() in post.js needs.
const farScene = new THREE.Scene(), farDoor = new THREE.Mesh(door.geometry, new THREE.ShaderMaterial({ colorWrite: false, depthFunc: THREE.AlwaysDepth, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.EqualStencilFunc, vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position.z = gl_Position.w; }', fragmentShader: 'void main(){ gl_FragColor = vec4(0.); }' }));
farDoor.position.z = -L; farScene.add(farDoor);

const mirror = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType }); MIRROR.t.value = mirror.texture;
const film = post(renderer), paint = t => { renderer.setRenderTarget(film.main); draw(t); film.finish(speed, back, jit.x, jit.y); };
// The tiny step aside of every frame (see gather in post.js), and the way back from this frame's view to the one before.
const HOPS = Array.from({ length: 16 }, (_, n) => [2, 3].map(b => { let f = 1, r = 0; for (let i = n + 1; i > 0; i = Math.floor(i / b)) { f /= b; r += f * (i % b); } return r - .5; })), jit = { n: 0, x: 0, y: 0 }, back = new THREE.Matrix4(), seenFrom = new THREE.Matrix4(), seenNow = new THREE.Matrix4();
const aside = i => {
  seenNow.copy(cam.matrixWorld); seenNow.elements[14] -= i * L; seenNow.invert().premultiply(cam.projectionMatrix); back.copy(seenNow).invert().premultiply(seenFrom); seenFrom.copy(seenNow);
  [jit.x, jit.y] = HOPS[jit.n = (jit.n + 1) % HOPS.length]; for (const c of [cam, cam2]) { c.projectionMatrix.elements[8] -= 2 * jit.x / film.main.width; c.projectionMatrix.elements[9] -= 2 * jit.y / film.main.height; }
};

// The picture on screen is always as fine as the screen (sharp). The scene behind it is drawn with fewer pixels (finest) and gathered over several frames;
// tick() lowers only that second number, where the picture would really stutter (under 30 frames a second), and tries again later.
// ?iphone: a picture of 2 points for each of the screen's, a smaller scene behind it, and any step down only while the camera rests (30 a second is what Low Power Mode gives, and no reason for one).
const TOP = IPHONE ? 2 : 3; let cap = TOP, chances = 3; // only a machine that still stutters with the smallest scene gets a coarser picture
const sharp = () => Math.min(Math.max(devicePixelRatio, 1.5), cap, Math.sqrt(5.2e6 / (innerWidth * innerHeight)));
const finest = () => Math.min(sharp(), IPHONE ? 1.6 : Math.max(2, sharp() * .72), Math.sqrt((LIGHT ? 2e6 : 2.6e6) / (innerWidth * innerHeight)));
const kept = { a: -1, beat: -9, at: new THREE.Vector3(), q: new THREE.Quaternion() }; let idle = false; // the camera of the last mirrored picture
let canvas0 = '', D = 16, fov = 45, dpr = finest(), tall = false;
const worlds = new Array(N);
// ?fast: the camera reaches the next place in about one second instead of two. ?lazy: only the place ahead is made ready, the others while the visitor stands still (see prepare() below).
const PACE = query.has('fast') ? 4.8 : 2.4, LAZY = query.has('lazy'); let opened = false;
function world(i) {
  if (!worlds[i]) { const w = worlds[i] = BUILD[WORLDS[i].id](-(L - D), walk(WORLDS[i].id, -(L - D), tall)); reflections(w); w.dome = w.scene.children.find(o => o.renderOrder === -10); w.dome.userData.horizon?.then(c => { w.scene.fog.color.copy(c); reflections(w); }, () => {}); if (!LAZY || !opened) { w.caught = true; Promise.allSettled([w.dome.userData.horizon, arrived()]).then(() => capture(w)); } opened = true; w.dress = dress(WORLDS[i].id, w); }
  return worlds[i];
}
function resize() {
  const w = innerWidth, h = innerHeight, asp = w / h; tall = asp < 1;
  fov = tall ? 56 : 45; const half = Math.tan(fov * Math.PI / 360);
  D = clamp(17 / (2 * half * asp), 17, 42);
  const fine = sharp(); if (canvas0 !== `${w} ${h} ${fine}`) { canvas0 = `${w} ${h} ${fine}`; renderer.setPixelRatio(fine); renderer.setSize(w, h, false); } cam.aspect = cam2.aspect = asp;
  SHOW.h.value = h * dpr; SHOW.tall = tall;
  film.size(Math.round(w * dpr), Math.round(h * dpr), renderer.domElement.width, renderer.domElement.height); kept.a = -1; mirror.setSize(Math.round(w * dpr / 2), Math.round(h * dpr / 2)); MIRROR.s.value.set(Math.round(w * dpr), Math.round(h * dpr));
}
addEventListener('resize', () => { if (import.meta.env.DEV && window.__loop?.frozen) return; resize(); if (document.documentElement.classList.contains('ready')) paint(performance.now() / 1000); }); resize();

/* ── Travel: u is an endless number, whole values are the stops ── */
let u = DRIVE ? +query.get('drive') || 0 : Math.max(0, WORLDS.findIndex(w => '#' + w.id === location.hash)), aim = u, vel = 0, dir = 1, lastInput = 0, stalled = false, prevDelta = 0;
const atStop = () => Math.abs(u - Math.round(u)) < .07 && Math.abs(aim - Math.round(aim)) < .001;
function push(d, fresh) {
  if (DRIVE) return;
  const now = performance.now(), gap = now - lastInput, mag = Math.abs(d);
  // The tail of a trackpad swipe must not carry on past the stop it already reached.
  const tail = !fresh && gap < 160 && mag <= prevDelta * 1.25; prevDelta = mag; lastInput = now;
  if (!d || (stalled && tail)) return; stalled = false;
  if (leaving(d)) return; dir = Math.sign(d); document.documentElement.classList.add('moved');
  const from = Math.abs(u - Math.round(u)) < .07 ? Math.round(u) : u;
  const lo = Math.ceil(from - 1 - 1e-6), hi = Math.floor(from + 1 + 1e-6);
  aim = clamp(aim + clamp(d, -.22, .22), lo, hi);
  if (aim === lo || aim === hi) stalled = true;
}
/* Inside another page (?embed) the walk has a first and a last place, and beyond them the scroll belongs to that page. */
const leaving = d => { if (!EMBED || !atStop() || !(d > 0 ? Math.round(u) >= N - 1 : Math.round(u) <= 0)) return false; if (parent !== window) parent.postMessage({ connectedLoop: 'leave', dir: Math.sign(d) }, '*'); return true; };
let paused = false, one = false;
if (DRIVE) {
  const box = () => frameElement.getBoundingClientRect(), relay = (type, e, more) => { const b = box(); frameElement.dispatchEvent(new parent[type](e.type, { bubbles: true, cancelable: true, clientX: e.clientX + b.left, clientY: e.clientY + b.top, ...more })); };
  addEventListener('message', ({ data, origin }) => { if (origin !== location.origin || !data?.toLoop) return; const { place, run, sites, foot } = data.toLoop; if (data.toLoop.one !== undefined) one = data.toLoop.one;
    if (foot !== undefined) document.documentElement.style.setProperty('--foot', foot + 'px');
    if (place !== undefined && place !== aim) { dir = Math.sign(place - u) || 1; aim = place; document.documentElement.classList.add('moved'); }
    if (run !== undefined) paused = !run;
    if (sites) chapters.slice(1).forEach((c, i) => { const a = c.lastElementChild; a.hidden = !sites[i]; if (sites[i]) { a.href = sites[i]; a.target = '_blank'; a.rel = 'noopener'; } }); });
  // The page's smooth scroll and its own cursor keep working while the pointer is over the places.
  addEventListener('wheel', e => { if (!parent.lenis || e.ctrlKey) return; e.preventDefault(); relay('WheelEvent', e, { deltaX: e.deltaX, deltaY: e.deltaY, deltaMode: e.deltaMode, shiftKey: e.shiftKey }); }, { passive: false });
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') relay('PointerEvent', e, { pointerType: 'mouse' }); });
  // One swipe, one place: the finger never scrolls the page from here, so a hard swipe cannot run on past the next place.
  let from = null;
  addEventListener('touchstart', e => { from = one && e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null; }, { passive: true });
  addEventListener('touchmove', e => {
    if (!one || e.touches.length > 1) return; const d = from ? from.y - e.touches[0].clientY : 0;
    if (from && d < 0 && aim <= 0) return;                    // pulling the page down to refresh it
    if (e.cancelable) e.preventDefault();
    if (from && Math.abs(d) > 24 && Math.abs(d) > Math.abs(from.x - e.touches[0].clientX)) { from = null; tellHost({ step: Math.sign(d) }); }
  }, { passive: false });
  document.documentElement.addEventListener('pointerleave', () => parent.document.dispatchEvent(new parent.PointerEvent('pointerleave')));
  document.documentElement.classList.toggle('host-cursor', parent.document.documentElement.classList.contains('mx-cursor-on'));
  tellHost({ hello: true });
}
else addEventListener('wheel', e => { if (leaving(e.deltaY)) return; e.preventDefault(); const px = e.deltaY * (e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? 400 : 1); push(px * .0021, e.wheelDeltaY && e.wheelDeltaY % 120 === 0 && Math.abs(px) > 30); }, { passive: false });
const go = i => { if (DRIVE) return tellHost({ go: i }); const k = Math.round(aim); aim = k + (mod(i - k + N / 2, N) - N / 2 | 0); dir = Math.sign(aim - u) || 1; lastInput = 0; document.documentElement.classList.add('moved'); };
const step = d => { if (DRIVE) return tellHost({ step: d }); if (leaving(d)) return; aim = d > 0 ? Math.floor(aim + 1.001) : Math.ceil(aim - 1.001); aim = clamp(aim, Math.round(u) - 2, Math.round(u) + 2); dir = d; document.documentElement.classList.add('moved'); };
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (DRIVE && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); tellHost({ key: e.key === 'ArrowDown' ? 1 : -1, repeat: e.repeat }); return; } // the page counts the presses
  if (['ArrowDown', 'ArrowRight', 'PageDown'].includes(e.key) || (e.key === ' ' && e.target === document.body)) { e.preventDefault(); if (!e.repeat) step(1); }
  if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); if (!e.repeat) step(-1); }
});
document.addEventListener('click', e => { const a = e.target.closest?.('a[href^="#"]'); if (!a) return; e.preventDefault(); go(WORLDS.findIndex(w => '#' + w.id === a.getAttribute('href'))); });
addEventListener('hashchange', () => { const i = WORLDS.findIndex(w => '#' + w.id === location.hash); if (i >= 0 && i !== mod(Math.round(aim), N)) go(i); });
const point = new THREE.Vector2(), far = new THREE.Vector3(); let woke = -1e9, wake = 0;
const ring = $('#ring'); let ringS = 1, ringTo = 1, rx = 0, ry = 0;
const follow = () => { ringS = lerp(ringS, ringTo, .22); ring.style.transform = `translate3d(${rx}px, ${ry}px, 0) scale(${ringS.toFixed(3)})`; };
addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; rx = e.clientX; ry = e.clientY; ringTo = e.target.closest?.('a') ? 1.7 : 1; ring.classList.add('on'); follow(); });
addEventListener('pointerdown', () => { ringTo = .75; }); addEventListener('pointerup', () => { ringTo = 1; }); document.documentElement.addEventListener('pointerleave', () => ring.classList.remove('on'));
let touch = null; const canvas = renderer.domElement, mouse = { x: 0, y: 0 }, look = { x: 0, y: 0 };
canvas.addEventListener('pointerdown', e => { touch = { y: e.clientY, moved: 0 }; canvas.setPointerCapture(e.pointerId); });
addEventListener('pointermove', e => {
  if (e.pointerType === 'mouse') { mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = e.clientY / innerHeight * 2 - 1; }
  if (!calm.matches && (!QUIET || e.pointerType === 'mouse')) { point.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); woke = performance.now(); }
  if (touch && (e.pointerType !== 'mouse' || e.buttons)) { const d = touch.y - e.clientY; touch.y = e.clientY; touch.moved += Math.abs(d); if (touch.moved > 6) push(d / innerHeight * 1.5, true); }
});
canvas.addEventListener('pointerup', () => { if (touch && touch.moved < 6 && !QUIET) step(1); touch = null; lastInput = 0; });
canvas.addEventListener('pointercancel', () => { touch = null; lastInput = 0; });

/* ── Moments: they play by themselves, rest a little, and play again for as long as the visitor stays ── */
let show = null, still = 0; const seen = new Set();
function start(t = performance.now() / 1000) {
  if (calm.matches || show || !atStop()) return; const k = Math.round(u), i = mod(k, N), spec = SPEC[WORLDS[i].id]; seen.add(i);
  // After all nine places the Group plays its long finale, once.
  const full = i === 0 && (DRIVE ? k >= N : seen.size === N); if (full) seen.clear(); show = { k, i, t, full, dur: full ? spec.full : spec.dur };
}
/* Sets SHOW for this frame. A show folds itself away as soon as the visitor moves on. */
function stage(t, a) {
  SHOW.k = 0; if (!show) return; const s = t - show.t, here = 1 - smooth(.03, .24, Math.abs(u - show.k)); if (s > show.dur || s < 0 || here <= 0) { show = null; return; }
  if (a !== show.i) return; SHOW.s = s; SHOW.full = show.full; SHOW.k = clamp(Math.min(s / 4.2, (show.dur - s) / 3.4)) * here;
}

/* ── Frame ── */
let shown = -1, lap = 0, langAt = -1;
function words() {
  const k = Math.round(u), i = mod(k, N), near = 1 - smooth(.07, .2, Math.abs(u - k));
  chapters.forEach((c, j) => { const o = j === i ? near : 0; if (c._o === o) return; c._o = o; c.style.opacity = o; c.style.visibility = o > .02 ? 'visible' : 'hidden'; c.style.transform = `translateY(${(u - k) * -140}px)`; });
  const n = mod(Math.floor(k / N), LAPS.length);
  if (i === 0 && n !== lap) { lap = n; chapters[0].children[0].textContent = LAPS[n].big; chapters[0].children[1].textContent = LAPS[n].small; }
  // Header and map take the ink of the world the camera is standing in.
  const now = mod(Math.floor(u + (L - D) / L), N);
  if (now !== shown) { shown = now; document.documentElement.style.setProperty('--ink', WORLDS[now].ink); document.documentElement.style.setProperty('--scrim', WORLDS[now].scrim); }
  if (now !== langAt) { langAt = now; const a = $('.lang'); a.href = a.pathname + '#' + WORLDS[i].id; }
  if (!DRIVE && atStop() && location.hash.slice(1) !== WORLDS[i].id && (location.hash || i)) history.replaceState(null, '', '#' + WORLDS[i].id);
  run.style.strokeDashoffset = 7 - mod(u, N) / N * mapLen;
}
let speed = 0, beat = 0; const far4 = new THREE.Matrix4();
function draw(t) {
  beat++;
  const s = u * L + (L - D), i = Math.floor((s + .4) / L), z = -(s - i * L); // distance travelled inside world i
  const a = mod(i, N), b = mod(i + 1, N), A = world(a), prog = clamp(-z / (L - D));
  stage(t, a); const o = view(WORLDS[a].id, tall), stand = smooth(.35, 1, prog) * (1 - smooth(L - D + .5, L - 3.5, -z));
  cam.position.set(o.x * stand + look.x * (.35 + stand), o.y * stand - look.y * (.3 + stand * .7), z);
  // Near a door the view centres itself, so the crossing is always clean.
  const pass = smooth(0, 5, -z) * (1 - smooth(L - 6, L - 1, -z)); cam.position.x *= pass; cam.position.y *= pass;
  cam.rotation.set(-look.y * .05 * pass, -look.x * .07 * pass, -look.x * .015 * pass + speed * .02);
  if (SHOW.k > 0) { const q = SPEC[WORLDS[a].id], e = smooth(0, 1, SHOW.k), [back, up, pitch] = tall && q.tall || [q.back * (tall ? .45 : 1), q.up, q.pitch]; cam.position.z = Math.min(-1.5, z + back * e); cam.position.y += up * e; cam.rotation.x += pitch * e; }
  cam.fov = fov + Math.min(16, Math.abs(speed) * 11); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  // On a phone the lens is shifted, not the camera lowered: the logo sits high and people stay people-sized.
  const shift = tall ? -.24 * stand * pass : 0; cam.projectionMatrix.elements[9] += shift;
  // What the visitor points at: every place answers in its own way, and calms down by itself.
  wake = lerp(wake, performance.now() - woke < 2600 ? 1 : 0, .07); TOUCH.k.value = wake * smooth(0, .1, prog); CLOCK.value = t;
  TOUCH.o.value.copy(cam.position); TOUCH.d.value.set(point.x, point.y, .5).applyMatrix4(far4.copy(cam.projectionMatrix).invert()).applyMatrix4(cam.matrixWorld).sub(cam.position).normalize();
  { const d = TOUCH.d.value, s = d.y < -.02 ? Math.min((GROUND - cam.position.y) / d.y, 60) : 60; far.copy(d).multiplyScalar(s).add(cam.position); far.y = GROUND; wake < .03 ? TOUCH.p.value.copy(far) : TOUCH.p.value.lerp(far, .16); }
  cam2.projectionMatrix.copy(cam.projectionMatrix); aside(i);
  A.update(prog, t, z); A.dress(prog); A.scene.userData.sun.shadow.needsUpdate ||= !!A.live && beat % 3 === 0;
  // Places with water or polished floors are first drawn upside down, at half size.
  MIRROR.k.value = A.mirror ? smooth(0, .12, prog) : 0;
  // ?light: while the camera stands, the water keeps its picture for a second frame.
  const hold = LIGHT && !idle && A.mirror && kept.a === a && kept.beat === beat - 1 && kept.at.distanceToSquared(cam.position) < 1e-5 && 1 - Math.abs(kept.q.dot(cam.quaternion)) < 1e-8;
  if (A.mirror && !hold) {
    kept.a = a; kept.beat = beat; kept.at.copy(cam.position); kept.q.copy(cam.quaternion);
    const S = A.scene, sun = S.userData.sun, fl = A.dome.material.uniforms.flip, wet = A.mirror; S.scale.y = -1; S.position.y = GROUND * 2; if (fl) fl.value = -1; const need = sun.shadow.needsUpdate, k = MIRROR.k.value; sun.shadow.needsUpdate = false; sun.shadow.intensity = 0; MIRROR.k.value = 0; MIRROR.t.value = null; for (const o of wet) o.visible = false;
    const to = renderer.getRenderTarget(); renderer.setRenderTarget(mirror); renderer.clear(); renderer.render(S, cam); renderer.setRenderTarget(to);
    S.scale.y = 1; S.position.y = 0; if (fl) fl.value = 1; sun.shadow.needsUpdate = need; sun.shadow.intensity = 1; MIRROR.t.value = mirror.texture; MIRROR.k.value = k; for (const o of wet) o.visible = true;
  }
  stencil.setMask(255); renderer.clear(true, true, true);
  renderer.render(A.scene, cam);
  const B = world(b); TOUCH.k.value = SHOW.k = 0;
  cam2.position.copy(cam.position); cam2.position.z += L; cam2.quaternion.copy(cam.quaternion); cam2.updateMatrixWorld();
  B.update(0, t, z + L); B.dress(0); if (z < -L + 14) B.scene.userData.sun.shadow.needsUpdate ||= !!B.live && beat % 6 === 1;
  renderer.render(doorScene, cam);
  renderer.render(farScene, cam);
  stencil.setTest(true); stencil.setFunc(gl.EQUAL, 1, 255); stencil.setOp(gl.KEEP, gl.KEEP, gl.KEEP); stencil.setMask(0); stencil.setLocked(true);
  renderer.render(B.scene, cam2);
  stencil.setLocked(false); stencil.setTest(false); stencil.setMask(255);
}
/* ?lazy: a place is made ready in one go (built, shaders, photographs, its reflections) and only while the camera rests, so nothing heavy happens during a move.
   The place after next comes first, because it shows through the next door; the far ones wait until the visitor has stood still a little longer. */
let rest = 0, busy = false;
const warm = w => { const was = renderer.getRenderTarget(); renderer.setRenderTarget(film.main); const p = renderer.compileAsync(w.scene, cam2); renderer.setRenderTarget(was); return p; };
async function prepare() {
  const k = Math.round(u), d = [0, 1, 2, -1, 3, -2, 4, -3, -4].find(q => !worlds[mod(k + q, N)]?.caught), near = d >= 0 && d < 3; if (!near) settled = true;
  if (d === undefined || rest < (near ? .25 : .9) || (!near && show)) return;
  busy = true;
  try {
    const w = world(mod(k + d, N)); if (d !== 0 && d !== 1) { w.update(0, 0, 0); w.dress(0); } await warm(w);
    await Promise.allSettled([w.dome.userData.horizon, arrived()]); while (rest < .15) await new Promise(requestAnimationFrame);
    w.caught = true; capture(w); await warm(w);
  } finally { busy = false; }
}
let prev = 0, slow = 0, times = [], settled = false, raised = -1e9, lowered = -1e9, ceiling = 9;
function tick(now) {
  requestAnimationFrame(tick); if (Math.abs(ringS - ringTo) > .002) follow();
  if (import.meta.env.DEV && window.__loop.frozen) return;
  const raw = (now - prev) / 1000; if (raw < 1 / 75) return;
  // ?light: nothing moves but water and walkers, nobody points at anything: every second frame is enough.
  idle = LIGHT && settled && !show && !touch && u === aim && atStop() && Math.abs(speed) < 1e-3 && (hands.matches || now - woke > 2600);
  if (idle && raw < 1 / 32) return;
  prev = now; if (paused) return;
  const dt = Math.min(raw, .4);
  // Whatever starts finishes: a pause in the scroll sends the camera on to the next stop.
  if (!touch && now - lastInput > 130 && aim !== Math.round(aim)) aim = dir > 0 ? Math.ceil(aim - .03) : Math.floor(aim + .03);
  if (calm.matches) { aim = Math.round(aim); if (u !== aim) { u = aim; vel = 0; canvas.animate([{ opacity: 0 }, { opacity: 1 }], 350); } }
  else { const w = PACE, n = Math.ceil(dt / .008), h = dt / n; for (let q = 0; q < n; q++) { vel += (w * w * (aim - u) - 2 * w * vel) * h; u += vel * h; } if (Math.abs(aim - u) < 1e-4 && Math.abs(vel) < 1e-3) { u = aim; vel = 0; } }
  speed = lerp(speed, calm.matches ? 0 : vel * 2.4 / PACE, 1 - Math.exp(-dt * 8));
  const e = 1 - Math.exp(-dt * 4); look.x = lerp(look.x, calm.matches ? 0 : mouse.x, e); look.y = lerp(look.y, calm.matches ? 0 : mouse.y, e);
  // Without a mouse the places show what they can do by themselves, every ?every seconds.
  if (hands.matches && !calm.matches && !touch && atStop()) { const p = now / 1000 % EVERY / Math.min(3, EVERY * .6); if (p < 1) { point.set(-.6 + p * 1.2, -.42 + Math.sin(p * 9) * .12); woke = now - 1200; } }
  rest = Math.abs(aim - u) < .01 ? rest + dt : 0; still = atStop() && !show && !document.hidden ? still + dt : 0; if (still > 2.2) start(now / 1000);
  paint(calm.matches ? 0 : now / 1000); words(); if (LAZY && !busy) prepare();
  // Weak machines get fewer pixels instead of fewer frames.
  if ((settled || IPHONE) && raw < .25 && !(idle && raw < 1 / 27) && !document.hidden) { times.push(raw); if (times.length === 60) { const f = times.sort((a, b) => a - b)[36], best = finest(), least = best * .7; times.length = 0;
    const set = v => { dpr = v; resize(); paint(now / 1000); };
    if (IPHONE && !atStop()) return;
    if (f > (IPHONE ? 1 / 27 : 1 / 31) && dpr > least + .01) { if (now - raised < 8000) ceiling = dpr * .99; set(Math.max(least, dpr * .88)); lowered = now; }
    else if (f > (IPHONE ? 1 / 25 : 1 / 28) && cap > 1.5 && now - lowered > 3000) { cap = Math.max(1.5, sharp() * .85); set(Math.min(dpr, finest())); lowered = now; }
    else if (f < 1 / 45 && cap < TOP && chances && atStop() && now - lowered > 9000) { chances--; cap = TOP; set(Math.min(dpr, finest())); raised = lowered = now; }
    else if (f < 1 / 40 && atStop() && dpr < Math.min(best, ceiling) - .01 && now - lowered > 6000) { set(Math.min(best, ceiling, dpr / .88)); raised = now; } } }
}
world(mod(Math.round(u), N));
// Open as soon as the first place has its photographs, and never wait longer than four seconds.
Promise.race([arrived(), new Promise(r => setTimeout(r, 4000))]).then(() => requestAnimationFrame(now => {
  prev = now; paint(now / 1000); words(); document.documentElement.classList.add('ready'); performance.mark('loop-open'); if (DRIVE) tellHost({ open: true });
  requestAnimationFrame(tick);
  if (LAZY) return;
  // The rest of the worlds are built quietly, nearest first.
  const at = mod(Math.round(u), N), rest = WORLDS.map((_, k) => (at + k) % N).filter(k => !worlds[k]); rest.sort((x, y) => Math.min(mod(x - at, N), mod(at - x, N)) - Math.min(mod(y - at, N), mod(at - y, N)));
  (async () => { for (const k of rest) { await new Promise(r => (window.requestIdleCallback || setTimeout)(r, { timeout: 400 })); const w = world(k); w.update(0, 0, 0); w.dress(0); await renderer.compileAsync(w.scene, cam2); } performance.mark('loop-all'); settled = true; })();
}));
if (import.meta.env.DEV) window.__loop = { worlds, cam, seen, play(v, s, full = false) { u = aim = v; vel = speed = 0; show = null; seen.add(mod(v, N)); if (full) for (let i = 0; i < N; i++) seen.add(i); else if (seen.size === N) seen.delete(mod(v + 1, N)); for (let q = 0; q <= s + .001; q += .12) { if (!q) start(100); paint(100 + q); } words(); }, get wake() { return wake; }, frozen: false, poke(x, y, t = 5) { point.set(x, y); for (let i = 0; i < 60; i++) { woke = performance.now(); paint(t + i * .03); } }, shot(v, t = 5) { u = aim = v; vel = speed = 0; paint(t); words(); }, set(v) { u = aim = v; vel = 0; }, get u() { return u; }, get aim() { return aim; }, get dpr() { return dpr; }, info: () => renderer.info.render, tune(v, on = false) { dpr = v; settled = on; resize(); }, film, renderer };
