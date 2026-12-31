/* One quiet moment in every place (a click starts it, the first visit plays it), and two tall banners beside the logo. */
import { THREE, TRUE, L, S, TAU, clamp, lerp, smooth, rng, patch, markCentre, CLOCK } from './kit.js';
import { MARKS } from './marks.js';
import { WORLDS, LAPS, AR, caps } from './content.js';
import { mark, sheet, font } from './brand.js';
import { GROUND, instanced } from './arch.js';

export const SHOW = { k: 0, s: 0, full: false, tall: false, h: { value: 800 } };
/* How far piece h (0..1) of a crowd has got: pieces leave one after the other. */
export const turn = (h, wait = .55) => { const q = clamp((SHOW.k - h * wait) / (1 - wait)); return q * q * (3 - 2 * q); };
// back, up, pitch: where the camera steps to see it. dim: how far the lights go down. dur in seconds.
export const SPEC = {
  group: { cloth: '#1d1a24', ink: '#e2c48c', dur: 14.5, full: 46, back: 14, up: 1.5, pitch: .2, dim: .5 },
  flow: { cloth: '#1c2a32', ink: '#dfe8ec', dur: 13, back: 8.5, up: .8, pitch: .03, dim: .45, tall: [1, .8, .02] },
  capital: { cloth: '#0a3a2b', ink: '#e4cd92', dur: 14, back: 8, up: 1.4, pitch: -.01, dim: .25 },
  ventures: { cloth: '#3c261e', ink: '#ecdccb', dur: 14, back: 11, up: 2.6, pitch: .04, dim: 0 },
  conversions: { cloth: '#6d141d', ink: '#f6dcd4', dur: 15, back: 8, up: 12.5, pitch: -.8, dim: .9, tall: [-13, 16, -.84] },
  knowledge: { cloth: '#083c3a', ink: '#ece5d0', dur: 14, back: 10, up: 2, pitch: .12, dim: .2 },
  systems: { cloth: '#141f78', ink: '#e6e9ff', dur: 14.5, back: 8, up: 2, pitch: .08, dim: .8 },
  identity: { cloth: '#7a5012', ink: '#fbf0d6', dur: 14, back: 5, up: 1.6, pitch: .06, dim: 0 },
  potential: { cloth: '#40307a', ink: '#f6ebe4', dur: 14, back: 9, up: 1.95, pitch: 0, dim: 0 },
};
const BRIGHT = { group: '#ffcf8c', flow: '#cfe0ea', capital: '#8fd8b4', ventures: '#f0b48c', conversions: '#f08a86', knowledge: '#86d2c8', systems: '#93a4ff', identity: '#f5c968', potential: '#bda6f0', text: '#ffe9c8' };

/* Evenly spread points inside whatever is drawn. Returns [x, y] pairs, centred, one unit wide. */
function sample(w, h, n, paint, seed = 5) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); paint(x); const d = x.getImageData(0, 0, w, h).data, r = rng(seed);
  let ink = 0; for (let i = 3; i < d.length; i += 4) ink += d[i] > 110; const step = Math.sqrt(ink / n) * .985, pts = [];
  for (let j = step / 2, o = 0; j < h; j += step, o++) for (let i = step / 2 * (1 + o % 2); i < w; i += step) if (d[((j | 0) * w + (i | 0)) * 4 + 3] > 110) pts.push([i / w - .5, (h / 2 - j) / w]);
  for (let i = pts.length - 1; i > 0; i--) { const k = Math.floor(r() * (i + 1)); [pts[i], pts[k]] = [pts[k], pts[i]]; }
  return Array.from({ length: n }, (_, i) => pts[i % pts.length]);
}
export const samplePart = (id, n) => { const { box } = MARKS[id], h = Math.round(700 * box[3] / box[2]); return sample(700, h, n, x => mark(x, id, 350, h / 2, 698, '#fff', TRUE)); };
const sampleText = (lines, n) => sample(1400, 420, n, x => { x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = AR ? 'rtl' : 'ltr'; x.font = `600 124px ${font()}`; lines.forEach((l, i) => x.fillText(caps(l), 700, 115 + i * 190, 1380)); });

/* A swarm of lights that can take any shape. */
function swarm(n, { size, blend = THREE.AdditiveBlending, wild = 2, soft = 1, power = 3 }) {
  const g = new THREE.BufferGeometry(), a = new THREE.BufferAttribute(new Float32Array(n * 3), 3), b = new THREE.BufferAttribute(new Float32Array(n * 3), 3), r = rng(n), h = new Float32Array(n).map(() => r()); g.setAttribute('position', a); g.setAttribute('b', b); g.setAttribute('h', new THREE.BufferAttribute(h, 1));
  const u = { m: { value: 0 }, on: { value: 0 }, size: { value: size }, H: SHOW.h, clock: CLOCK, col: { value: new THREE.Color('#fff') }, wild: { value: wild }, power: { value: power } };
  const p = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: blend,
    vertexShader: `attribute vec3 b; attribute float h; uniform float m, size, H, clock, wild; varying float vH; void main(){ vH = h; float q = clamp(m * 1.7 - h * .7, 0., 1.); q = q * q * (3. - 2. * q); vec3 p = mix(position, b, q); float arc = sin(q * 3.1416); p += vec3(cos(h * 44. + q * 5.), sin(h * 71. + q * 5.), sin(h * 23.)) * arc * wild; p += sin(vec3(h * 50., h * 91., h * 37.) + clock * 1.6) * .035; vec4 v = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * v; gl_PointSize = max(1.6, size * H * .5 * projectionMatrix[1][1] / -v.z); }`,
    fragmentShader: `uniform vec3 col; uniform float on, clock, power; varying float vH; void main(){ float d = length(gl_PointCoord - .5) * 2.; float k = ${soft ? 'exp(-d * d * 5.) * smoothstep(1., .7, d)' : 'smoothstep(1., .25, d) * .9'}; if (k < .02) discard; vec3 c = ${soft ? 'mix(col, vec3(1.), .35 * smoothstep(.4, 0., d)) * power * (.8 + .2 * sin(clock * 5. + vH * 90.))' : 'col * (.5 + vH * .75)'}; gl_FragColor = vec4(c, k * on); }` }));
  p.frustumCulled = false; p.visible = false; p.renderOrder = 4;
  // The heart of every light also leaves its distance behind, so gather() in post.js carries it with the camera and not with the sky.
  if (soft) { const q = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: u, colorWrite: false, transparent: true, vertexShader: p.material.vertexShader, fragmentShader: 'uniform float on; varying float vH; void main(){ if (length(gl_PointCoord - .5) > .34 || on < .05) discard; gl_FragColor = vec4(0.); }' })); q.frustumCulled = false; q.renderOrder = 9; p.add(q); }
  return { p, u, a, b, h, n, fill(at, f) { for (let i = 0; i < n; i++) { const q = f(i, h[i]); at.setXYZ(i, q[0], q[1], q[2]); } at.needsUpdate = true; } };
}

/* Gold rain for the finale. */
function fireworks(bursts, each) {
  const n = bursts.length * each, o = new Float32Array(n * 3), v = new Float32Array(n * 3), c = new Float32Array(n * 3), t = new Float32Array(n), r = rng(91), col = new THREE.Color();
  bursts.forEach(([x, y, z, at, tint], b) => { for (let i = 0; i < each; i++) { const k = b * each + i, th = r() * TAU, w = r() * 2 - 1, q = Math.sqrt(1 - w * w), R = 4.6 * (.82 + r() * .2); o.set([x, y, z], k * 3); v.set([Math.cos(th) * q * R, w * R, Math.sin(th) * q * R], k * 3); col.set(tint).toArray(c, k * 3); t[k] = at + r() * .05; } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(o, 3)); g.setAttribute('v', new THREE.BufferAttribute(v, 3)); g.setAttribute('c', new THREE.BufferAttribute(c, 3)); g.setAttribute('t0', new THREE.BufferAttribute(t, 1));
  const u = { s: { value: -9 }, H: SHOW.h }, p = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'attribute vec3 v, c; attribute float t0; uniform float s, H; varying vec3 vC; void main(){ float t = s - t0; vec3 p = position + v * (1. - exp(-2.4 * max(t, 0.))) - vec3(0., .55 * t * t, 0.); float life = step(0., t) * smoothstep(2.6, .7, t); vC = mix(vec3(1.), c, smoothstep(0., .35, t)) * life * 7. * (.6 + .4 * sin(t * 40. + v.x * 30.)); vec4 q = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * q; gl_PointSize = life > 0. ? max(1.8, .24 * H * .5 * projectionMatrix[1][1] / -q.z) : 0.; }',
    fragmentShader: 'varying vec3 vC; void main(){ float d = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(vC * exp(-d * d * 4.), 1.); }' })); p.frustumCulled = false; p.renderOrder = 4; p.visible = false; return { p, u };
}

const V = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), W = new THREE.Vector3(), M = new THREE.Matrix4(), col = new THREE.Color();
const SHOWS = {
  /* Two thousand drones lift off the square and draw in the night sky, mirrored in the water. */
  group(scene) {
    const N = 3800, d = swarm(N, { size: .19, wild: 1, power: 1.7 }), Z = -66, X = -5, Y = 12.6, r = rng(3), start = Array.from({ length: N }, () => [X + (r() - .5) * 34, GROUND + .05, -62 - r() * 9]); scene.add(d.p);
    const shape = (pts, w) => pts.map(p => [X + (SHOW.tall ? 1.7 : 0) + p[0] * w, Y + p[1] * w, Z]), line = LAPS[0].small.split(/(?<=[,،])\s*/), ids = WORLDS.map(w => w.id).slice(1);
    const lib = {}, make = id => lib[id + SHOW.tall] ??= id === 'text' ? shape(sampleText(line, N), SHOW.tall ? 19 : 31) : shape(samplePart(id, N), SHOW.tall ? 17 : 23); make('group'); document.fonts?.ready.then(() => make('text'));
    const F = [[-16, 14, -72], [7, 15, -74], [-5, 18, -78], [-20, 10, -70], [12, 11, -70], [-11, 17, -76], [2, 13, -72], [-5, 16, -74], [-15, 16, -72], [8, 17, -76], [-22, 15, -76], [14, 16, -78]], fire = fireworks(F.map((f, i) => [...f, i * .55, '#ffc36a']), 150); scene.add(fire.p);
    let list = [], at = -2;
    return () => { const { k, s } = SHOW, on = k > 0; d.p.visible = on; if (!on) { at = -2; fire.p.visible = false; return; }
      if (at === -2) { list = SHOW.full ? [...ids, 'group', 'text'] : ['group', 'text']; at = -1; d.fill(d.a, i => start[i]); d.fill(d.b, i => start[i]); }
      const each = SHOW.full ? 4 : 5, want = Math.min(list.length - 1, Math.floor((s - .3) / each));
      if (want > at) { at = want; const to = make(list[at]); if (at) d.a.array.set(d.b.array), d.a.needsUpdate = true; d.fill(d.b, i => to[i]); d.u.wild.value = at ? 1.1 : 2; }
      d.u.m.value = clamp((s - .3 - at * each) / (at ? 2.4 : 3.2)); d.u.on.value = smooth(0, .15, k); d.u.col.value.lerp(col.set(BRIGHT[list[Math.max(0, at)]] ), .05);
      const f = s - .3 - (list.length - 1) * each - .9; fire.p.visible = SHOW.full && f > 0; fire.u.s.value = f * .8; };
  },
  /* The traffic of the whole city, as one long exposure: strands of light that draw the mark. */
  flow(scene) {
    const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { clock: CLOCK, k: { value: 0 } }, vertexShader: 'attribute float lane; varying vec2 u; varying float n; void main(){ u = uv; n = lane; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 u; varying float n; uniform float clock, k; void main(){ float h = fract(sin(n * 12.98) * 437.5), run = pow(.5 + .5 * sin((u.x * (2. + floor(h * 3.)) - clock * (.05 + h * .05) + h) * 6.283), 5.), head = k * 1.25 - h * .2; vec3 c = mix(vec3(1., .74, .46), vec3(.72, .86, 1.), step(.45, h)); gl_FragColor = vec4(c * (.3 + run * 2.6) * smoothstep(head, head - .12, u.x), 1.); }' });
    const strands = Array.from({ length: 11 }, (_, l) => { const o = (l - 5) * .11, w = .16 * Math.sin(l * 2.3), c = new THREE.CatmullRomCurve3(Array.from({ length: 90 }, (_, i) => { const t = i / 90 * TAU, v = eight(t, o + w * Math.sin(t * 2 + l), new THREE.Vector3()); v.z += .22 * Math.sin(t * 3 + l * 1.7); return v; }), true), g = new THREE.TubeGeometry(c, 300, .016 + .008 * (l % 3), 5, true); g.setAttribute('lane', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(l + 1), 1)); const m = new THREE.Mesh(g, mat); m.renderOrder = 3; m.visible = false; m.frustumCulled = false; scene.add(m); return m; });
    return () => { mat.uniforms.k.value = SHOW.k; strands.forEach(m => { m.visible = SHOW.k > 0; }); };
  },
  /* Gold in orbit: five fine rings lift off the marble and turn slowly around the mark, like an armillary sphere. */
  capital(scene) {
    const mat = new THREE.MeshStandardMaterial({ color: '#ffd994', metalness: 1, roughness: .18, envMapIntensity: 2.4, emissive: '#c98a3a', emissiveIntensity: .55 });
    const rings = [[9.1, .05], [9.7, .028], [10.3, .07], [10.9, .028], [11.5, .045]].map(([R, w], i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(R, w, 14, 220).rotateX(Math.PI / 2), mat); m.visible = false; m.castShadow = true; m.userData = { h: i / 5, a: .16 + i * .1, p: i * 1.1 }; scene.add(m); return m; });
    return () => { const { k, s } = SHOW; rings.forEach(m => { const { h, a, p } = m.userData, q = turn(h, .45); m.visible = k > 0; m.position.set(-5, lerp(GROUND - .1, .1, q), -58.6); m.rotation.set(q * a * Math.cos(p + s * .16), 0, q * a * Math.sin(p + s * .16)); m.scale.setScalar(lerp(.86, 1, q)); }); };
  },
  /* The hall goes dark and everybody carries a light. Seen from above, they are the mark. */
  conversions(scene) {
    const n = 620, d = swarm(n, { size: .62, wild: 0, power: 2.6 }); d.u.col.value.set('#ffb070'); scene.add(d.p); STUNT.at = samplePart('conversions', n); STUNT.light = (i, x, y, z) => d.a.setXYZ(i, x, y, z);
    return () => { const { k } = SHOW; d.p.visible = k > 0; if (!k) return; d.a.needsUpdate = true; d.u.on.value = smooth(.1, .5, k); d.u.size.value = SHOW.tall ? .36 : .62; };
  },
  /* The city goes dark, then comes back floor by floor, between two rows of standing light. */
  systems(scene) {
    const n = 22, mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 } }, vertexShader: 'varying vec2 u; varying float c; void main(){ u = uv; c = float(gl_InstanceID / 2) / 11.; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 u; varying float c; uniform float k; void main(){ float e = 1. - abs(u.x - .5) * 2., on = smoothstep(c * .5, c * .5 + .5, k); gl_FragColor = vec4(vec3(.42, .55, 1.) * (pow(e, 18.) * 1.5 + e * e * .07) * pow(1. - u.y, 1.6) * on, 1.); }' });
    const m = instanced(new THREE.PlaneGeometry(.9, 30).translate(0, 15, 0), mat, n, false); for (let i = 0; i < n; i++) m.setMatrixAt(i, M.makeTranslation((i % 2 ? 1 : -1) * 10.2 - 3.8, GROUND, -66 + (i >> 1) * 2.6)); m.visible = false; m.renderOrder = 4; scene.add(m);
    return () => { m.visible = SHOW.k > 0; mat.uniforms.k.value = smooth(.3, 1, SHOW.k); };
  },
  /* The mark falls to sand, and the sand becomes a fingerprint. */
  identity(scene, w) {
    const n = 90000, d = swarm(n, { size: .05, blend: THREE.NormalBlending, wild: 1.6, soft: 0 }), { box, hole } = MARKS.identity, pts = samplePart('identity', n), r = rng(8); d.u.col.value.set('#6b4a20'); scene.add(d.p); const k = box[2] * S, cx = (box[0] + box[2] / 2 - hole[0]) * S, cy = -(box[1] + box[3] / 2 - hole[1]) * S;
    d.fill(d.a, i => [cx + pts[i][0] * k, cy + pts[i][1] * k, -L + 2.75 + r() * .15]);
    // Ridges of a real print: loops above a core, arches below.
    const X = markCentre('identity') - 1.1, ridge = (x, y) => { const q = y < -.6 ? y * .55 - .27 : y, e = Math.hypot(x * (1.16 + .06 * y), q) + .16 * Math.sin(x * 1.1 + y * .8) + .05 * Math.sin(y * 3); return Math.sin(e * 8 + Math.atan2(y, x) * .5); };
    d.fill(d.b, () => { for (;;) { const x = (r() * 2 - 1) * 4.7, y = (r() * 2 - 1) * 6; if ((x / 4.7) ** 2 + (Math.abs(y) / 6) ** 2.4 < 1 && ridge(x, y) > .3) return [X + x, y + 1.7, -L + 5 + r() * .25]; } });
    const metal = []; w.logo.traverse(o => { if (o.material?.userData.gone) metal.push(o); });
    return () => { const { k } = SHOW; d.p.visible = k > 0; d.u.m.value = k; d.u.on.value = smooth(0, .12, k); metal.forEach(o => { o.material.userData.gone.value = smooth(0, .5, k) * 1.02; o.castShadow = k < .4; }); };
  },
};
export const STUNT = { k: { value: 0 }, at: [], light: null };
/* The path of the mark in the air: an infinity sign, wider than the logo. o = lane. */
export function eight(t, o, v) { const c = Math.cos(t), s = Math.sin(t), q = 1 + s * s, a = 10 + o; return v.set(-5 + a * c / q, .9 + a * 1.18 * s * c / q, -54.2 + 1.5 * Math.sin(t)); }

/* ── Two tall banners that unroll beside the logo as you arrive. ── */
function banners(id) {
  const { cloth, ink } = SPEC[id], BW = 2.3, BH = 9, words = AR ? ['كل شيء يتطور', 'كل شيء يتصل'] : ['Everything connects', 'Everything evolves'], x0 = markCentre(id) - 1.1, out = [], masts = [];
  words.forEach((word, i) => {
    const map = sheet(384, 1504, x => { x.fillStyle = cloth; x.fillRect(0, 0, 384, 1504); const g = x.createLinearGradient(0, 0, 384, 0); [0, .22, .48, .74, 1].forEach((s, j) => g.addColorStop(s, j % 2 ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.12)')); x.fillStyle = g; x.fillRect(0, 0, 384, 1504); x.strokeStyle = ink; x.globalAlpha = .35; x.lineWidth = 2; x.strokeRect(26, 26, 332, 1452); x.globalAlpha = 1; mark(x, id, 192, 590, 200, ink); x.fillStyle = ink; x.save(); x.translate(192, 1410); x.rotate(-Math.PI / 2); x.font = `400 66px ${font()}`; x.textBaseline = 'middle'; x.direction = 'ltr'; x.textAlign = 'left'; x.fillText(caps(word), 0, 4, 700); x.restore(); });
    const u = { open: { value: 0 }, clock: CLOCK }, m = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH, 8, 90).translate(0, -BH / 2, 0), patch(new THREE.MeshStandardMaterial({ map, side: THREE.DoubleSide, roughness: .85, emissive: '#fff', emissiveMap: map, emissiveIntensity: .1 }), { uniforms: u, head: 'uniform float open, clock;', vertex: `{ float d = (1. - uv.y) * ${BH.toFixed(1)}, l = open * ${BH.toFixed(1)}, R = .12 + .24 * (1. - open); if (d > l) { float a = (d - l) / R; transformed.y = -l - R * sin(a); transformed.z += R * (1. - cos(a)); } else transformed.z += (sin(d * .9 - clock * 1.5 + ${i}.7) * .12 + sin(position.x * 2.4 + clock * 1.1) * .07) * d / l; }` }));
    m.position.set(x0 + (i ? 1 : -1) * 10.9, 5.55, -L - .6); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.visible = false; m.userData.open = u.open; out.push(m);
    // The frame it hangs from: two masts and a crossbar.
    const f = instanced(new THREE.CylinderGeometry(.04, .04, 1, 12).translate(0, .5, 0), new THREE.MeshStandardMaterial({ color: '#8a8074', metalness: .9, roughness: .35 }), 3), X = m.position.x, z = m.position.z, H = 5.6 - GROUND;
    [-1, 1].forEach((s, j) => f.setMatrixAt(j, M.compose(V.set(X + s * 1.26, GROUND, z), Q.identity(), W.set(1, H, 1)))); f.setMatrixAt(2, M.compose(V.set(X - 1.35, 5.55, z), Q.setFromEuler(E.set(0, 0, -Math.PI / 2)), W.set(1, 2.7, 1))); masts.push(f);
  }); return [out, masts];
}

/* Hang all of it in a finished world. Returns the function that moves it. a = how far inside the visitor is. */
export function dress(id, w) {
  const [big, masts] = banners(id), show = SHOWS[id]?.(w.scene, w), S = w.scene, sun = S.userData.sun, amb = S.children.find(o => o.isAmbientLight), gain = w.dome?.material.uniforms.gain, was = [sun.intensity, amb.intensity, S.environmentIntensity, gain?.value], { dim } = SPEC[id]; S.add(...big, ...masts); let low = false;
  return a => { const { k } = SHOW;
    big.forEach((m, i) => { const o = smooth(.6 + i * .06, 1, a); m.visible = o > 0; m.userData.open.value = o; });
    if (dim && (k > 0 || low)) { const q = 1 - dim * smooth(0, .8, k); low = k > 0; sun.intensity = was[0] * q; amb.intensity = was[1] * q; S.environmentIntensity = was[2] * q; if (gain) gain.value = was[3] * (.25 + .75 * q); }
    show?.(); };
}
