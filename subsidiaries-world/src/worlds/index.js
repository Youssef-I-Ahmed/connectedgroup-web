import { THREE, L, clamp, lerp, smooth, out, rng, logo, assemble, metal, satin, patch, sky, base, dust, TOUCH, CLOCK, FEEL, FEEL_GLSL, reach } from '../kit.js';
import { flags, inlay, gantry } from '../brand.js';
import { GROUND, facade, box, drum, instanced, blocks, skyline, ground, crowd, strollers, trees, lamps, road, ribbon, arch, stairs, mergeGeometries, toCreasedNormals } from '../arch.js';
import { SHOW, STUNT, turn } from '../wow.js';
import { realSky, surface, grove, props, pool } from '../real.js';
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), W = new THREE.Vector3();
const TAU = Math.PI * 2, range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const put = (m, i, x, y, z, rx, ry, rz, sx, sy = sx, sz = sx) => m.setMatrixAt(i, M.compose(V.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), W.set(sx, sy, sz)));
const sides = (a, b, z0, step, n) => range(n, i => [i % 2 ? b : a, z0 - (i >> 1) * step]);
const by = (x, z, w) => TOUCH.k.value * Math.exp(-((x - TOUCH.p.value.x) ** 2 + (z - TOUCH.p.value.z) ** 2) / (w * w));
const COATS = ['#20242c', '#3a3f4a', '#6d5a48', '#8a8d93', '#b8a58a', '#5a2a2a', '#26394f'];

/* ── Group. The square at dusk. Trick: the pool holds a second building that is really there. ── */
function group(stop) {
  const scene = base({ fog: '#6a6478', near: 45, far: 260, key: '#ffc58a', keyI: 2.2, dir: [-8, 3.2, 5], amb: '#6f7fae', ambI: .3, env: 1 });
  scene.add(realSky('belfast_sunset_puresky', { ahead: .84, gain: .34, sat: 1.2 }));
  const l = logo('group', [metal('#c2a06a', { roughness: .34, metalness: 1 }), metal('#d3bd98', { roughness: .38, metalness: 1 })]); scene.add(l.group); l.group.traverse(m => m.material?.userData.wash?.value.set('#ffc488').multiplyScalar(1.1));
  flags(scene, 'group', 'Connected Group', sides(-14.9, 7.1, -7.5, 10, 10), { cloth: '#1d1a24', ink: '#e2c48c', scale: 1.05, glow: .12 });
  const x0 = -13.5, x1 = 6, z0 = -56.3, z1 = -30, w = x1 - x0, d = z1 - z0, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
  const floor = ground(new THREE.Color(1.55, 1.45, 1.42), { tex: 'pavement_02', tile: 1.5, rough: .9, hole: [[x0, z0], [x1, z0], [x1, z1], [x0, z1]] }), water = pool(w, d); water.position.set(mx, GROUND - .07, mz); floor.material.userData.mirror.value = .8; scene.add(floor, water);
  const granite = surface('marble_01', { size: 1.4, tint: '#3a3838', rough: .8 }), led = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffbe78').multiplyScalar(5) });
  const slab = (x, y, z, a, b, c, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(a, b, c), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = m !== led; scene.add(o); return o; };
  for (const [x, z, a, c] of [[x0, mz, .18, d], [x1, mz, .18, d], [mx, z1, w, .18], [mx, z0, w, .18]]) { slab(x, GROUND - .02, z, a, .16, c, granite); const s = a > 1 ? 0 : x < mx ? .1 : -.1, q = a > 1 ? (z < mz ? .1 : -.1) : 0; slab(x + s, GROUND + .02, z + q, a > 1 ? a : .012, .012, c > 1 ? c : .012, led); }
  // Planted beds
  const leaf = patch(new THREE.MeshStandardMaterial({ color: '#26331b', roughness: .95 }), { head: 'varying vec3 vL;', fhead: 'float hl(vec3 p){ return fract(sin(dot(p, vec3(12.9, 78.2, 37.7))) * 43758.5); }', vertex: 'vL = (modelMatrix * vec4(position, 1.)).xyz;', color: '{ float a = hl(floor(vL * 34.)), b = hl(floor(vL * 15.) + 3.); diffuseColor.rgb *= .25 + a * .9 + b * .7; }', normal: 'normal = normalize(normal + (vec3(hl(floor(vL * 34.)), hl(floor(vL * 34.) + 5.), hl(floor(vL * 34.) + 9.)) - .5) * 1.5);' });
  const beds = [[-17.6, -20, .7, 14], [-17.6, -40, .7, 14], [9.6, -20, .7, 14], [9.6, -40, .7, 14], [-17, -58.5, 4.2, .9], [9.4, -58.8, 3.6, .9]]; for (const [x, z, a, c] of beds) { slab(x, GROUND + .05, z, a + .14, .14, c + .14, granite); slab(x, GROUND + .2, z, a, .2, c, leaf); }
  scene.add(blocks(skyline(7, { n: 170, near: 24, wide: 60, z1: -170, h: [4, 15], back: -84, colors: ['#8a8580', '#b0a498', '#6f6c70', '#c4b8a8'] }), facade({ wall: '#fff', glass: '#0b1018', lit: '#ffb25e', ratio: .3, power: 1.1, cell: [.36, .5] })));
  const r = rng(77), rows = range(30, i => [(i % 2 ? 9.6 : -17.6), -8 - (i >> 1) * 3.7, GROUND + .1, 1 + r() * .35]), wood = range(90, i => [(r() - .5) * 90 - 4, -66 - r() * 14, GROUND, .9 + r() * .7]);
  grove(scene, 'tree_small_02', rows, { y0: GROUND, size: .5 }); grove(scene, 'tree_small_02', wood.filter((_, i) => i % 2), { y0: GROUND, size: .52, seed: 8 }); grove(scene, 'island_tree_02', wood.filter((_, i) => !(i % 2)), { y0: GROUND, size: .52, seed: 9 });
  props(scene, 'street_lamp_01', range(22, i => [i % 2 ? 7.6 : -15.4, GROUND, -5 - (i >> 1) * 5, i % 2 ? Math.PI : 0, 1.5]), { glow: '#ffbf7a' }); props(scene, 'modular_street_seating', range(12, i => [i % 2 ? 8.6 : -16.5, GROUND, -9 - (i >> 1) * 7.6, i % 2 ? -Math.PI / 2 : Math.PI / 2, 1.1]), {}); props(scene, 'potted_plant_04', range(10, i => [i % 2 ? 7 : -14.6, GROUND, -12 - (i >> 1) * 9, i, 1.6]), {});
  const folk = [strollers(44, COATS, [6.6, 9, -58, -6], 3), strollers(30, COATS, [-17, -14.4, -58, -6], 6), strollers(34, COATS, [-13, 6, -28, -5], 4), strollers(16, COATS, [-12, 5, -59, -57.4], 9)]; scene.add(...folk);
  return { scene, live: true, mirror: [water, floor], update(a, t) { water.userData.time.value = t; folk.forEach(f => f.userData.walk(t)); l.loose.forEach(m => { m.position.y = m.userData.home.y - (1 - out((a - .3) / .5)) * 9; }); } };
}

/* A small car: body, dark glass, wheels, in one coloured mesh. */
function carShape() {
  const paint = (g, v) => { g = g.index ? g.toNonIndexed() : g; const n = g.attributes.position.count; g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(v), 3)); g.deleteAttribute('uv'); return g; };
  const side = (pts, w, b) => new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(q => new THREE.Vector2(...q))), { depth: w, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 1 }).translate(0, 0, -w / 2).rotateY(-Math.PI / 2);
  const wheel = (x, z) => new THREE.CylinderGeometry(.036, .036, .03, 10).rotateZ(Math.PI / 2).translate(x, .036, z);
  return mergeGeometries([paint(side([[-.21, .045], [.21, .045], [.215, .085], [.1, .108], [-.18, .112], [-.215, .095]], .13, .012), 1), paint(side([[-.17, .112], [.085, .11], [.015, .165], [-.11, .168]], .105, .008), .03), paint(side([[-.1, .17], [.005, .168], [.0, .176], [-.095, .178]], .09, .006), 1), ...[[-.075, .13], [.075, .13], [-.075, -.13], [.075, -.13]].map(q => paint(wheel(...q), .02))]);
}

/* ── Flow. The interchange. Trick: every road you see pours into the mark. ── */
function flow(stop, walk) {
  const scene = base({ fog: '#4b5663', near: 24, far: 150, key: '#ffcfa0', keyI: 2, dir: [8, 3.4, 5], amb: '#8fa6c4', ambI: .34, env: 1.2 });
  scene.add(realSky('belfast_sunset_puresky', { ahead: .84, gain: .34, sat: .7, tint: '#dfeaff' }));
  const l = logo('flow', [metal('#505a60', { roughness: .34, metalness: .6 }), metal('#98a4aa', { roughness: .36, metalness: .5 })]); scene.add(l.group, ground(new THREE.Color(1.5, 1.56, 1.6), { tex: 'asphalt_02', tile: 3, rough: 1.2, y: -9 }));
  scene.add(blocks(skyline(17, { n: 170, near: 15, wide: 42, h: [9, 30], colors: ['#8c989f', '#a9b3b7', '#6f7b82', '#c2c8c9'] }).map(b => ({ ...b, y: -9 })), facade({ wall: '#fff', glass: '#141d26', lit: '#ffd09a', ratio: .34, power: 1.1, cell: [.5, .5] })));
  const r = rng(12), decks = [], deckM = surface('concrete_layers_02', { size: 1.6, tint: '#c9ced0' }), aim = walk(stop);
  for (let i = 0; i < 13; i++) {
    const th = i / 13 * TAU + .4, R = 6.6 + (i % 3) * 2.3, turn = i % 2 ? 1.3 : -1.1, pts = [];
    for (let k = 0; k <= 6; k++) { const s = k / 6, z = 8 - s * (L + 9), q = th + s * turn, at = walk(Math.max(z, stop)); let x = Math.cos(q) * R * 1.35, y = Math.sin(q) * R * .72; x += at.x; y += at.y; if (z > stop - 4 && Math.abs(x - at.x) < 7.2 && Math.abs(y - at.y) < 4.2) x = at.x + Math.sign(x - at.x || 1) * 7.6; if (z <= stop + 6) { const f = clamp((stop + 6 - z) / (L + stop + 7)), g = Math.PI * (.62 + .62 * i / 12); if (i % 3 === 0) { x = lerp(at.x - 13 - i % 4, -7.3 + Math.cos(g) * 2.9, f ** .8); y = lerp(clamp(y, 0, 5), Math.sin(g) * 2.9, f); } else { x = at.x + (i % 3 === 1 ? -1 : 1) * (15 + i + f * 14); y = clamp(y, -5, 5); } } pts.push(new THREE.Vector3(x, y, z)); }
    const c = new THREE.CatmullRomCurve3(pts); c.arcLengthDivisions = 300;
    // No road may cross the visitor's own path: one that does is lowered until it clears.
    for (let go = 0; go < 14; go++) { let bad = null; for (let k = 0; k <= 200 && !bad; k++) { const p = c.getPoint(k / 200), at = walk(p.z); if (p.z > stop - 5 && p.z < 3 && Math.abs(p.x - at.x) < 3.2 && Math.abs(p.y - at.y) < 1.9) bad = p; } if (!bad) break; pts.forEach(q => { if (Math.abs(q.z - bad.z) < 14) q.y -= .7; }); } const w = 1.15 + r() * .4; scene.add(road(c, w, deckM)); decks.push(c); c.k = w;
  }
  gantry(scene, 'flow', 'Connected Flow', 'Business Automation & Integration', [-15, -30].map(z => { const at = walk(z); return [at.x, at.y + 3.7, z, 5.6]; }), { back: '#23343d', ink: '#eef5f7', floor: -9 });
  const strips = decks.map(c => ({ c, k: c.k })), white = () => new THREE.MeshStandardMaterial({ color: '#d5d8d6', roughness: .7 }),
    // The edge lines carry the work: light runs along them into the mark, and gathers where you point.
    live = () => patch(white(), { uniforms: { ...FEEL, clock: CLOCK }, head: 'varying vec3 vF; uniform float clock;', fhead: FEEL_GLSL, vertex: 'vF = (modelMatrix * vec4(position, 1.)).xyz;', emissive: '{ float p = fract(vF.z * .055 + clock * .32); totalEmissiveRadiance += vec3(.62, .86, 1.) * (smoothstep(.86, .99, p) * 4.5 + tK * 16. * exp(-reach(vF) * .55)); }' });
  scene.add(ribbon(strips, 0, .86, .012, surface('clean_asphalt', { size: 1.4, tint: '#b9bcbf', rough: .9 })), ribbon(strips, .4, .04, .017, live()), ribbon(strips, -.4, .04, .017, live()), ribbon(strips, 0, .02, .017, white(), { n: 320, dash: 3 }));
  // Streams of light pour down the lanes wherever the visitor points.
  const rush = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...FEEL, clock: CLOCK }, vertexShader: 'varying vec3 w; varying float s; void main(){ w = (modelMatrix * vec4(position, 1.)).xyz; s = float(gl_VertexID % 2); gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }',
    fragmentShader: `${FEEL_GLSL} varying vec3 w; varying float s; uniform float clock; void main(){ float r = reach(w), lane = floor(s * 6.), h = fract(sin(lane * 12.98) * 437.5), run = pow(fract(w.z * .16 + w.x * .05 + clock * (.9 + h * .7) + h), 5.), thin = smoothstep(.5, .12, abs(fract(s * 6.) - .5)); gl_FragColor = vec4(mix(vec3(.45, .75, 1.), vec3(1., .82, .6), step(.5, s)) * (run * thin * 3.2 + .1) * tK * exp(-r * r * .035), 1.); }` });
  const light = ribbon(strips, 0, .8, .03, rush); light.renderOrder = 2; light.receiveShadow = false; scene.add(light);
  const piers = []; decks.forEach(c => { for (let s = .1; s < .8; s += .11) { const p = c.getPointAt(s); if (p.y > -7.5 && (p.z < stop - 2 || Math.abs(p.x - walk(p.z).x) > 6.4)) piers.push({ x: p.x, z: p.z, y: -9, w: .3, d: .5, h: p.y + 8.7 }); } }); scene.add(blocks(piers, surface('concrete_layers_02', { size: 1.6, tint: '#c3c8ca' })));
  const n = 420, cars = instanced(carShape(), new THREE.MeshStandardMaterial({ roughness: .2, metalness: .35, vertexColors: true }), n, false), glow = instanced(new THREE.BoxGeometry(.125, .016, .02).translate(0, .082, .222), new THREE.MeshBasicMaterial(), n, false), cl = range(n, () => ({ c: Math.floor(r() * 13), s: r(), v: .012 + r() * .012, lane: r() < .5 ? -1 : 1 })), col = new THREE.Color(), P = new THREE.Vector3(), T = new THREE.Vector3();
  cl.forEach((c, i) => { cars.setColorAt(i, col.set(['#20272b', '#f4f5f5', '#7a868c', '#b9372d', '#d8dcdd'][i % 5])); glow.setColorAt(i, c.lane > 0 ? col.setRGB(5, .35, .2) : col.setRGB(6, 5.4, 4.4)); }); scene.add(cars, glow);
  let was = 0;
  return { scene, live: true, update(a, t) { const dt = clamp(t - was, 0, .1); was = t;
    cl.forEach((c, i) => { c.x = (c.x || 0) + dt * (c.push || 0); const s = (c.lane > 0 ? c.s + t * c.v + c.x : c.s + 10 - (t * c.v + c.x) % 1) % 1; decks[c.c].getPoint(s, P); decks[c.c].getTangent(s, T); c.push = lerp(c.push || 0, TOUCH.k.value > .02 ? .09 * TOUCH.k.value * Math.exp(-(reach(P.x, P.y, P.z) ** 2) / 14) : 0, .1); const ry = Math.atan2(T.x, T.z); E.set(-Math.asin(T.y), ry, 0, 'YXZ'); M.compose(V.set(P.x + Math.cos(ry) * c.lane * .32, P.y + .02, P.z - Math.sin(ry) * c.lane * .32), Q.setFromEuler(E), W.setScalar(s > .93 ? 0 : 1)); cars.setMatrixAt(i, M); if (c.lane > 0) M.multiply(BACK); glow.setMatrixAt(i, M); }); E.order = 'XYZ';
    cars.instanceMatrix.needsUpdate = glow.instanceMatrix.needsUpdate = true; assemble(l.loose, a, 6);
  } };
}
const BACK = new THREE.Matrix4().makeRotationY(Math.PI);

/* ── Capital. The money district. Trick: the towers are stacks of coins, and they rise as you walk in. ── */
function capital(stop) {
  const scene = base({ fog: '#0d3527', near: 30, far: 190, key: '#ffe3a8', keyI: 1.5, dir: [5, 7, 4], amb: '#8fb0a6', ambI: .22, env: 1.3 });
  scene.add(realSky('belfast_sunset_puresky', { ahead: .5, gain: .2, sat: .75, tint: '#c4dcd4' }));
  const l = logo('capital', [metal('#1f7a5a', { roughness: .3, metalness: .8 }), metal('#d9b873', { roughness: .28, metalness: 1 })]); scene.add(l.group); l.loose.forEach(m => { m.scale.z = .5; });
  const floor = ground('#6f7d77', { tex: 'marble_01', tile: 2.2, rough: .35 }); floor.material.userData.mirror.value = 1; scene.add(floor);
  const r = rng(23), towers = [], coins = [];
  for (let i = 0; i < 84; i++) { const side = i % 2 ? 1 : -1, row = i % 3, z = 2 - (i >> 1) * 2.05; const x = side * (10.5 + row * 7 + r() * 2.5) + (z < stop ? side * 4 : -2.2 * smooth(-20, stop, z)); (r() < .42 && row < 2 ? coins : towers).push({ x, z, w: r() * 1.4 + (row < 2 ? 2.4 : 4), h: 8 + r() ** 1.6 * 24 + row * 5, d: 2.6 + r() * 2 }); }
  const rise = (list, geo, mat) => { const m = instanced(geo, mat, list.length); scene.add(m); return (z) => { list.forEach((b, i) => { const k = b.z < -L - 4 ? 1 : out((z - b.z < 0 ? 40 : 44 - (z - b.z)) / 26); put(m, i, b.x, GROUND, b.z, 0, 0, 0, b.w * (b.coin ? .62 : 1), Math.max(.02, b.h * k * (1 + (b.e || 0) * (b.coin ? .9 : .5))), b.coin ? b.w * .62 : b.d); }); m.instanceMatrix.needsUpdate = true; }; };
  coins.forEach(c => { c.coin = true; });
  const up = [rise(towers, box(), facade({ wall: '#6c7a74', glass: '#0a1613', lit: '#ffc68a', ratio: .3, power: 1.1, cell: [.4, .46], metal: .4, rough: .4 })),
    rise(coins, drum(), patch(new THREE.MeshStandardMaterial({ color: '#c9a35c', roughness: .3, metalness: 1 }), { head: 'varying vec3 vP; varying vec3 vO;', vertex: '{ vP = vec3(atan(position.z, position.x) * 14., position.y * length(instanceMatrix[1].xyz), 0.); vO = normal; }',
      color: '{ float f = fract(vP.y / .62), aa = fwidth(vP.y / .62); float gap = 1. - smoothstep(0., .07 + aa, min(f, 1. - f)); float reed = .82 + .18 * sin(vP.x * 6.2831) * (1. - smoothstep(.2, .8, fwidth(vP.x))); diffuseColor.rgb *= mix(1., (1. - gap * .85) * reed, step(abs(vO.y), .5)); }',
      emissive: '{ float f = fract(vP.y / .62); float w = step(.42, f) * step(f, .58) * step(.45, fract(vP.x * .5)) * step(abs(vO.y), .5); totalEmissiveRadiance += vec3(1., .6, .2) * w * 1.3; }' }))];
  const line = instanced(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd88e').multiplyScalar(2.4) }), 34, false); range(34, i => put(line, i, i % 2 ? 6.4 : -6.4 - 1.6, GROUND + .015, -3 - (i >> 1) * 4, 0, 0, 0, .07, .02, 2.6)); scene.add(line);
  props(scene, 'street_lamp_02', range(22, i => [i % 2 ? 7.4 : -9.2, GROUND, -3 - (i >> 1) * 5.6, i % 2 ? Math.PI : 0, 1.4]), { glow: '#ffd694' }); const folk = strollers(70, ['#10201b', '#2c3b35', '#c7b48a', '#e6e2d4', '#40322a'], [-7.5, 6.5, -58, -4], 8); scene.add(folk);
  const bar = l.loose[0]; let last = 9;
  flags(scene, 'capital', 'Connected Capital', sides(-10.2, 8.4, -6, 11.2, 10), { cloth: '#0c4a36', ink: '#ecd394', glow: .14 }); inlay(scene, 'capital', '#d9b873', [[-.6, -13, 4.2], [-2.6, -30, 4.2]]);
  // Point at a tower and it grows, coin by coin.
  const grow = () => { let any = false; for (const b of [...towers, ...coins]) { const q = TOUCH.k.value > .02 ? TOUCH.k.value * Math.exp(-(reach(b.x, GROUND + 4, b.z) ** 2) / 26) : 0, e = lerp(b.e || 0, q, .08); if (Math.abs(e - (b.e || 0)) > 1e-4) any = true; b.e = e; } return any; };
  return { scene, live: true, mirror: [floor], update(a, t, z) {
    folk.userData.walk(t); bar.position.x = bar.userData.home.x - (1 - out((a - .4) / .5)) * 40 + smooth(stop - 1, stop - 10, z) * 26; // the bar is the bolt of the door
    if (grow() || Math.abs(z - last) > .002) { last = z; up.forEach(f => f(z)); }
  } };
}

/* ── Ventures. The site. Trick: the ground and the houses put themselves together under your feet. ── */
function jigsaw() {
  const edge = [[.36, 0], [.40, .035], [.37, .10], [.335, .17], [.40, .25], [.5, .265], [.60, .25], [.665, .17], [.63, .10], [.60, .035], [.64, 0]];
  const pts = [[0, 0], ...edge, [1, 0], ...edge.map(([a, b]) => [1 + b, a]), [1, 1], ...[...edge].reverse().map(([a, b]) => [a, 1 + b]), [0, 1], ...[...edge].reverse().map(([a, b]) => [b, a])];
  return new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x - .5, y - .5))), { depth: .1, bevelEnabled: true, bevelThickness: .02, bevelSize: .016, bevelOffset: -.018, bevelSegments: 1 }).translate(0, 0, -.12).rotateX(-Math.PI / 2);
}
/* Whatever flies from the street to the mark goes round the visitor's view of it, never across. */
const around = (v, q, low = -99) => { const e = smooth(0, .16, q) * smooth(-L + 1, -L + 9, v.z); if (e <= 0) return v; const x = v.x + 5, y = Math.max(v.y - .5, low), r = Math.hypot(x, y) || 1, R = 13.5; if (r < R) { const k = lerp(1, R / r, e); v.x = -5 + x * k; v.y = lerp(v.y, .5 + y * k, e); } return v; };
function ventures(stop) {
  const scene = base({ fog: '#e2d0bb', near: 30, far: 125, key: '#ffdfb4', keyI: 3.8, dir: [6, 6, 5], amb: '#b9c6dd', ambI: .35, env: 1 });
  scene.add(realSky('kloppenheim_06_puresky', { ahead: .36, gain: .8, sat: 1.05 }));
  const l = logo('ventures', [satin('#4a2f25', { roughness: .5, metalness: .35 }), satin('#a08a7d', { roughness: .5, metalness: .35 })]); scene.add(l.group, ground('#a89a8c', { tex: 'concrete_floor_02', tile: 3, y: GROUND - .5 }));
  const r = rng(33), size = 2.3, tiles = []; for (let i = -9; i < 9; i++) for (let j = 0; j < 34; j++) tiles.push({ x: (i + .5) * size, z: -1.5 - j * size, w: r(), a: r() * 5 - 2.5, b: r() * 5 - 2.5 });
  const floor = instanced(jigsaw(), surface('stone_tiles', { size: 1.1, object: true, tint: '#d8d0c6' }), tiles.length), col = new THREE.Color(); tiles.forEach((c, i) => floor.setColorAt(i, col.set(['#d9c4ae', '#c8ab90', '#e8dac8', '#b08f76', '#8b6f60'][Math.floor(r() ** 1.5 * 5)]))); scene.add(floor);
  // Houses made of stacked rooms, each room a separate box that flies in.
  const rooms = []; for (let i = 0; i < 26; i++) { const side = i % 2 ? 1 : -1, z = -6 - (i >> 1) * 6.4, x = side * (11.5 + (i % 3) * 1.4) + (z < stop ? side * 3 : 0), fl = 4 + Math.floor(r() * 6); for (let y = 0; y < fl; y++) for (let k = 0; k < 4; k++) if (r() > .14 + y * .03) rooms.push({ x: x + (k % 2 - .5) * 2.5 + (r() - .5) * .9, z: z + ((k >> 1) - .5) * 2.5 + (r() - .5) * .9, y: GROUND + y * 1.32, d: -z, w: r(), side, tone: r() }); }
  const stack = instanced(new THREE.BoxGeometry(2.4, 1.24, 2.4).translate(0, .62, 0), facade({ wall: '#fff', glass: '#3e4a56', lit: '#ffdca8', ratio: .22, power: 1.2, cell: [.62, .95], rough: .85, tex: 'red_brick' }), rooms.length); rooms.forEach((c, i) => stack.setColorAt(i, col.set(['#fff2e2', '#e8cdb2', '#ffffff', '#b08a74', '#f3dfca'][Math.floor(c.tone * 5)]))); scene.add(stack);
  const far = skyline(37, { n: 90, near: 26, wide: 44, h: [5, 15], colors: ['#d8c6b2', '#bfa891', '#e9ddcf', '#a98d79'] }); scene.add(blocks(far, facade({ wall: '#fff', glass: '#6d7680', ratio: .05, power: .8, cell: [.5, .6] })));
  grove(scene, 'tree_small_02', range(20, i => [i % 2 ? 7.8 : -14.5 + (i % 4) * .4, -8 - (i >> 1) * 5.8]), { y0: GROUND, size: .5 }); props(scene, 'modular_street_seating', range(8, i => [i % 2 ? 6.9 : -12.6, GROUND + .02, -11 - (i >> 1) * 11.6, i % 2 ? -Math.PI / 2 : Math.PI / 2, 1.1])); const folk = strollers(54, COATS, [-8, 7, -57, -5], 14); scene.add(folk); let last = 9, shown = false;
  // Every house on the street flies up and is built again as one great arch over the mark.
  const arc = rooms.map((_, i) => { const deep = i % 3, ring = Math.floor(i / 3) % 3, per = Math.ceil(rooms.length / 9), j = Math.floor(i / 9), th = (j + .5 + ring * .33) / per * Math.PI, R = 10.6 + ring * 1.32; return [-5 + Math.cos(th) * R, GROUND + Math.sin(th) * R, -L + 1.2 - deep * 1.32, th - Math.PI / 2, (1 - Math.abs(th / Math.PI * 2 - 1)) * .8 + ring * .06, Math.PI * (R - .1) / per / 2.4 * .97]; });
  flags(scene, 'ventures', 'Connected Ventures', sides(-13.4, 7.4, -8, 11.6, 8), { cloth: '#4a2f25', ink: '#f3e2d2' });
  return { scene, live: true, moving: true, update(a, t, z) {
    folk.userData.walk(t); folk.count = Math.round(54 * smooth(.35, .8, a)); assemble(l.loose, a, 7);
    // The paving under the pointer lifts, piece by piece, and clicks back.
    let any = false; for (const c of tiles) { const e = lerp(c.e || 0, by(c.x, c.z, 2.6), .12); if (Math.abs(e - (c.e || 0)) > 2e-4) any = true; c.e = e; }
    if (!any && !SHOW.k && !shown && Math.abs(z - last) < .002) return; last = z; shown = SHOW.k > 0;
    const done = 1 - smooth(.72, 1, a);
    tiles.forEach((c, i) => { const d = z - c.z, k = d < 0 ? 0 : (1 - out((25 + c.w * 9 - d) / 13)) * done; put(floor, i, c.x + c.a * k * 2, GROUND + .02 + k * (7 + c.w * 9) + (c.e || 0) * (.35 + c.w * .5), c.z - k * 5, k * c.a + (c.e || 0) * (c.w - .5) * .7, k * c.b, k * c.b + (c.e || 0) * (c.a * .12), size * (k > .995 ? 0 : 1)); }); floor.instanceMatrix.needsUpdate = true;
    rooms.forEach((c, i) => { const d = z - c.z, lift = (c.y - GROUND) * .55, k = d < 0 || c.z < -L ? 0 : (1 - out((34 - lift + c.w * 6 - d) / 13)) * done; const q = SHOW.k ? turn(arc[i][4]) : 0, g = arc[i], hop = Math.sin(q * Math.PI); V.set(lerp(c.x + c.side * k * 12, g[0], q) + hop * c.side, lerp(c.y + k * 12, g[1], q) + hop * 2.5, lerp(c.z - k * 3, g[2], q)); if (q > 0) around(V, q, 2.5); put(stack, i, V.x, V.y, V.z, k * (c.w - .5) * 3 + hop * (c.w - .5) * 1.2, k * (c.tone - .5) * 4 + hop * (c.tone - .5) * 1.6, k * (c.w - .5) * 2 + q * g[3], ...(k > .995 ? [0] : [lerp(1, g[5], q), 1 - q * .48, 1 - q * .48])); }); stack.instanceMatrix.needsUpdate = true;
  } };
}

const near0 = s => smooth(.7, .88, s);
/* ── Conversions. The great station. Trick: a thousand strangers, all leaving by the same door as you. ── */
function conversions(stop, walk) {
  const scene = base({ fog: '#4a0f16', near: 26, far: 150, key: '#ffd2b0', keyI: 3.4, dir: [5, 8, 1.5], amb: '#c9a99c', ambI: .25, env: 1 });
  scene.add(realSky('belfast_sunset_puresky', { ahead: .7, gain: .3, sat: .85, tint: '#ffeadf' }));
  const l = logo('conversions', [metal('#a01f2c', { roughness: .32, metalness: .7 }), metal('#d99a90', { roughness: .36, metalness: .7 })]); const floor = ground('#b9a39a', { tex: 'marble_01', tile: 3, rough: .4 }); floor.material.userData.mirror.value = 1.3; scene.add(l.group, floor);
  const hall = new THREE.Group(), stone = surface('sandstone_blocks_05', { size: 2.2, tint: '#e6d6c8' }), R = 14, cx = -3.4, spring = 3.2;
  const ribs = instanced(arch(R, .9, 1.1, spring - GROUND), stone, 13); range(13, i => put(ribs, i, cx, spring, 1 - i * 6, 0, 0, 0, 1)); hall.add(ribs);
  const purl = []; for (let i = 1; i < 12; i++) { const th = i / 12 * Math.PI; purl.push([Math.cos(th) * (R + .3) + cx, Math.sin(th) * (R + .3) + spring, th]); } const beams = instanced(new THREE.BoxGeometry(.22, .5, 74), metal('#4a3434', { roughness: .5 }), purl.length); purl.forEach(([x, y, th], i) => put(beams, i, x, y, -35, 0, 0, th - Math.PI / 2, 1)); hall.add(beams);
  // Side walls: two storeys of small arches with light behind them.
  const small = instanced(arch(1.75, .45, 1, 3), surface('white_sandstone_blocks_02', { size: 2, tint: '#ece0d4' }), 72), pane = instanced(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffc394').multiplyScalar(1.05) }), 72, false);
  range(72, i => { const side = i % 2 ? 1 : -1, fl = (i >> 1) % 2, z = -1 - (i >> 2) * 4.35, x = cx + side * (R + .5), y = GROUND + 3 + fl * 5.1; put(small, i, x, y, z, 0, Math.PI / 2, 0, 1); put(pane, i, x + side * .5, y - .6, z, 0, -side * Math.PI / 2, 0, 3.6, 4.9, 1); }); hall.add(pane, small);
  const cor = new THREE.Mesh(new THREE.BoxGeometry(.5, .4, 76), stone); for (const s of [-1, 1]) for (const y of [GROUND + 5.1, GROUND + 10.2]) { const c = cor.clone(); c.position.set(cx + s * (R - .1), y, -36); hall.add(c); } scene.add(hall);
  props(scene, 'street_lamp_02', range(16, i => [i % 2 ? 7.8 : -13.6, GROUND, -4 - (i >> 1) * 7, i % 2 ? Math.PI : 0, 2]), { glow: '#ffbe8c' });
  const n = 620, folk = crowd(n, ['#1b1d22', '#2b3340', '#7a1d26', '#6a5a4c', '#c9bdb0', '#3c2a28', '#a3303a'], 9), r = rng(43), p = range(n, () => ({ s: r(), x: (r() + r() - 1) * 10.5, v: .011 + r() * .008, o: r() * 9 })); scene.add(folk);
  // The crowd walks a ramp of steps that climbs into the ring.
  const ramp = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape([[0, 0], ...range(10, i => [[i * .5, (i + 1) * .165], [(i + 1) * .5, (i + 1) * .165]]).flat(), [5, 0]].map(q => new THREE.Vector2(...q))), { depth: 3.6, bevelEnabled: false }).rotateY(Math.PI / 2).translate(-1.8, GROUND, -L + 5.2 + 2.4), surface('marble_01', { size: 1.6, tint: '#e6d5cc', rough: .7 })); ramp.castShadow = ramp.receiveShadow = true; scene.add(ramp);
  const top = -L + 2.6; flags(scene, 'conversions', 'Connected Conversions', sides(-12.9, 8.9, -7.5, 7, 12), { cloth: '#8e1c28', ink: '#ffe6df', scale: 1.5 }); inlay(scene, 'conversions', '#b0323e', [[-.8, -14, 5]]);
  return { scene, live: true, mirror: [floor], update(a, t, cz) {
    const me = walk(cz).x; p.forEach((c, i) => { const s = (c.s + t * c.v) % 1, z = 1 - s * (L + .2), near = smooth(.35, .88, s), x0 = lerp(c.x + lerp(-1.5, -2.5, near), c.x * .13, near) + Math.sin(t * .3 + c.o) * .2 * (1 - near), room = 2.6 * smooth(9, 2, Math.abs(z - cz)) * (1 - near), pull = by(x0, z, 6.5) * (1 - near0(s)), x1 = lerp(x0, TOUCH.p.value.x + Math.sin(c.o * 7) * 2.2, pull * .85), x = Math.abs(x1 - me) < room ? me + Math.sign(x1 - me || 1) * room : x1, y = GROUND + clamp((top + 5 - z) / 5) * 1.65; const q = SHOW.k ? turn((i * .618) % 1, .5) : 0; if (q) { const f = SHOW.tall ? 8.8 : 17, g = [-4.4 + STUNT.at[i][0] * f, -47.2 - STUNT.at[i][1] * f * 1.1], X = lerp(x, g[0], q), Z = lerp(z, g[1], q), Y = lerp(y, GROUND, q); folk.userData.put(i, X, Y, Z, q < .98 ? Math.atan2(g[0] - x, g[1] - z) : 0, q < .98 ? t * 7 + c.o * 4 : 0); STUNT.light(i, X, Y + .62, Z + .12); return; } if (SHOW.k) STUNT.light(i, x, y + .62, z + .12); folk.userData.put(i, x, y, z, Math.PI + clamp((TOUCH.p.value.x - x0) * .3, -1, 1) * -pull, t * 7 + c.o * 4); }); folk.instanceMatrix.needsUpdate = true; assemble(l.loose, a, 5);
  } };
}

/* ── Knowledge. The library. Trick: far larger inside than the door you came through; books lean out to look at you. ── */
function knowledge(stop, walk) {
  const scene = base({ fog: '#5a5a58', near: 40, far: 210, key: '#ffd3a0', keyI: 2.7, dir: [5, 6.5, 2.5], amb: '#b8b09a', ambI: .3, env: .6 });
  scene.add(realSky('belfast_sunset_puresky', { ahead: .76, gain: .42, sat: .85, tint: '#fff0dc' }));
  const l = logo('knowledge', [satin('#0a4b49', { roughness: .32, metalness: .55 }), satin('#3f9f8b', { metalness: .4 })]); scene.add(l.group); l.loose.forEach(m => { if (m.material !== l.group.children[1].material) m.scale.z = .92; });
  const cx = -3, H = 13.2, r = rng(53), u = { time: { value: 0 }, camZ: { value: 0 }, sK: { value: 0 } }, list = [];
  const floor = ground('#f2e2cc', { tex: 'herringbone_parquet', tile: 2.4, rough: .7 }); floor.material.userData.mirror.value = 1.1; scene.add(floor);
  for (const side of [-1, 1]) for (let row = 0; row < 23; row++) { const y = GROUND + .55 + row * .7 + (row > 10 ? .7 : 0); for (let z = -1; z > -L - 6;) { const w = .075 + r() ** 2 * .15; z -= w; const bay = ((z % 6) + 6) % 6; if (bay < .62) continue; list.push({ x: cx + side * H, y, z: z + w / 2, w: w * .94, h: .4 + r() * .2, q: r() }); } }
  const mat = patch(satin('#fff', { roughness: .6 }), { uniforms: { ...u, ...FEEL }, head: FEEL_GLSL + 'uniform float time, camZ, sK; varying float bY, bZ, bQ;', vertex: `{ vec3 c = instanceMatrix[3].xyz; float q = fract(sin(c.z * 91.7 + c.y * 37.1) * 437.5), d = camZ - c.z, w = smoothstep(30., 10., d) * smoothstep(-6., 2., d);
    float pull = step(.8, q) * w * (.3 + (q - .8) * 4.) * (.8 + .2 * sin(time * .8 + c.z)); pull = max(pull, tK * 1.25 * smoothstep(4.6, .4, reach(c)) * (.55 + .45 * q)); transformed.x += -sign(c.x + 3.) * pull; bY = position.y; bZ = position.z; bQ = q;
    // One book in fourteen leaves its shelf and takes its place in slow rings above the mark, upright, as if the shelves were still there.
    float h = fract(sin(c.z * 17.3 + c.y * 71.9 + c.x) * 9137.1); if (sK > 0. && h < .07) { h /= .07; float h2 = fract(h * 37.7), lv = floor(fract(h * 91.3) * 4.), k = clamp((sK - h2 * .55) / .45, 0., 1.); k = k * k * (3. - 2. * k); vec3 sc = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
      float a = h * 6.283 + time * .05 * (mod(lv, 2.) * 2. - 1.), R = 7.6 + lv * 1.25; vec3 to = vec3(-4.9 + cos(a) * R, 4.7 + lv * 1.15, -58.5 + sin(a) * R); vec3 d = (to - c) * k; d.y += sin(k * 3.1416) * 1.2; float t1 = k * a; vec3 p = transformed * sc; p.xz = vec2(p.x * cos(t1) - p.z * sin(t1), p.x * sin(t1) + p.z * cos(t1)); transformed = (p + d) / sc; } }`, color: `{ float line = step(abs(abs(bY) - .34), .012) + step(abs(abs(bY) - .4), .006), tag = step(abs(bY - .12), .1) * step(abs(bZ), .32) * step(.4, bQ); vec3 gold = vec3(.75, .52, .2); diffuseColor.rgb *= (.72 + .28 * smoothstep(.5, .3, abs(bZ))) * (.75 + .25 * fract(bQ * 17.)); diffuseColor.rgb = mix(diffuseColor.rgb, mix(gold, vec3(.02), step(.8, bQ)), clamp(line + tag * .75 * step(.4, fract(bY * 38.)), 0., 1.) * .85); }` });
  const books = instanced(new THREE.BoxGeometry(1, 1, 1), mat, list.length), col = new THREE.Color(); list.forEach((b, i) => { put(books, i, b.x, b.y + b.h / 2, b.z, 0, 0, 0, 1, b.h, b.w); books.setColorAt(i, col.set(['#034545', '#0b6b66', '#2f7f72', '#7a3b2a', '#e8dfc8', '#c49a58', '#114a5a', '#9db9a6'][Math.floor(b.q * 8)])); }); scene.add(books);
  const wood = surface('herringbone_parquet', { size: 5, tint: '#8a6248', rough: .8, bump: .3 }), pale = surface('white_plaster_02', { size: 2.6, tint: '#e9e2d2' }), add = (g, m, x, y, z) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; scene.add(o); return o; };
  for (const s of [-1, 1]) { for (let row = 0; row < 24; row++) add(new THREE.BoxGeometry(1.2, .05, L + 6), wood, cx + s * H, GROUND + .52 + row * .7 + (row > 10 ? .7 : 0), -L / 2 - 4); add(new THREE.BoxGeometry(.2, 18, L + 6), satin('#4a2f1f'), cx + s * (H + .65), GROUND + 9, -L / 2 - 4); add(new THREE.BoxGeometry(2.6, .28, L + 6), pale, cx + s * (H - 1.4), GROUND + 8.25, -L / 2 - 4); add(new THREE.BoxGeometry(.08, .08, L + 6), wood, cx + s * (H - 2.6), GROUND + 9.25, -L / 2 - 4); add(new THREE.BoxGeometry(1.8, .7, L + 6), pale, cx + s * (H - .3), GROUND + 17.4, -L / 2 - 4); }
  const bal = instanced(new THREE.CylinderGeometry(.03, .045, .9, 6), wood, 2 * 150); range(300, i => put(bal, i, cx + (i % 2 ? 1 : -1) * (H - 2.6), GROUND + 8.8, -1 - (i >> 1) * .44, 0, 0, 0, 1)); scene.add(bal);
  const colm = instanced(mergeGeometries([new THREE.CylinderGeometry(.34, .4, 16.2, 20).translate(0, 8.4, 0), new THREE.BoxGeometry(1.15, .5, 1.15).translate(0, .25, 0), new THREE.BoxGeometry(1.15, .45, 1.15).translate(0, 16.8, 0)]), pale, 24); range(24, i => put(colm, i, cx + (i % 2 ? 1 : -1) * (H - 2.9), GROUND, .1 - (i >> 1) * 6, 0, 0, 0, 1)); scene.add(colm);
  const ribs = instanced(arch(H - 2.6, .55, .7), pale, 12); range(12, i => put(ribs, i, cx, GROUND + 17.4, .1 - i * 6, 0, 0, 0, 1)); scene.add(ribs);
  const len = [-3, 3].flatMap(x => range(9, i => ({ x: cx + 1.6 + x * 1.55, z: -6 - i * 4.2 }))).filter(d => d.z > stop + 5);
  const desk = instanced(mergeGeometries([new THREE.BoxGeometry(1.5, .07, 2.6).translate(0, .5, 0), new THREE.BoxGeometry(1.1, .5, .1).translate(0, .25, 1.1), new THREE.BoxGeometry(1.1, .5, .1).translate(0, .25, -1.1)]), wood, len.length), shade = instanced(new THREE.CylinderGeometry(.09, .17, .12, 12, 1).translate(0, .86, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffc27a').multiplyScalar(3) }), len.length, false); len.forEach((d, i) => { put(desk, i, d.x, GROUND, d.z, 0, 0, 0, 1); put(shade, i, d.x, GROUND, d.z, 0, 0, 0, 1); }); scene.add(desk, shade); props(scene, 'potted_plant_04', range(22, i => [cx + (i % 2 ? 1 : -1) * (H - 4.1), GROUND, -3 - (i >> 1) * 6, i, 2.4]));
  const folk = strollers(30, ['#0b3b3b', '#6f4a30', '#e8dfc8', '#2f4a52', '#8a3d2c'], [-9, 6, -56, -5], 24); scene.add(folk);
  const pm = patch(satin('#fffdf2', { side: THREE.DoubleSide, roughness: .8 }), { uniforms: { time: u.time }, head: 'uniform float time;', vertex: 'transformed.z += abs(position.x) * (.55 + .5 * sin(time * 5. + instanceMatrix[3].x * 3. + instanceMatrix[3].z));' });
  const birds = instanced(new THREE.PlaneGeometry(1, .7, 6, 1), pm, 70, false), bl = range(70, () => ({ th: r() * TAU, q: 3.6 + r() * 5, z: r(), s: .3 + r() * .4, h: r() })); scene.add(birds);
  flags(scene, 'knowledge', 'Connected Knowledge', range(16, i => [cx + (i % 2 ? 1 : -1) * (H - 3.4) - .6, -3 - (i >> 1) * 6]), { cloth: '#0a4b49', ink: '#f0ead6', scale: 1.9, hang: GROUND + 9.9 }); inlay(scene, 'knowledge', '#b08a4a', [[-.8, -13, 4.6], [-2.6, -29, 4.6]]);
  return { scene, live: true, mirror: [floor], update(a, t, z) { u.time.value = t; u.sK.value = SHOW.k; u.camZ.value = z; assemble(l.loose, a, 7); folk.userData.walk(t);
    bl.forEach((c, i) => { const k = (c.z + t * .012) % 1, th = c.th + t * .25, zz = -3 - k * (L + 4); put(birds, i, cx + Math.cos(th) * c.q * 1.5, 3.6 + Math.sin(th * .7) * 1.6 + c.h * 7, zz, -1.2, Math.sin(th) * .5, -th, c.s * smooth(0, .05, k) * smooth(1, .93, k)); }); birds.instanceMatrix.needsUpdate = true; } };
}

/* ── Systems. The folded city. Trick: the horizon bends up both sides and closes over your head. ── */
function systems(stop) {
  const scene = base({ fog: '#0b1470', near: 30, far: 150, key: '#c4d0ff', keyI: 1.7, dir: [-4, 8, 5], amb: '#8d9ce0', ambI: .25, env: 1.3 });
  scene.add(realSky('kloppenheim_07_puresky', { ahead: .5, gain: .22, sat: .8, tint: '#a9baf0' }));
  const l = logo('systems', [metal('#2f45d8', { roughness: .3, metalness: .75 }), metal('#a9b4e6', { roughness: .32, metalness: .8 })]); scene.add(l.group);
  const r = rng(63), R = 21, half = Math.PI * R, list = [];
  for (let x = -half + 1.6; x < half; x += 3.4) for (let z = 0; z > -96; z -= 3.6) { const street = Math.abs(x) < (z < stop + 6 && z > -L - 4 ? 15 : 7.5); if (street) continue; if (r() < .1) continue; const w = 1.7 + r() * 1.2, h = (1.6 + r() ** 2.4 * 8.2) * (.6 + .4 * Math.min(1, Math.abs(x) / 16)); list.push({ x: x + (r() - .5) * .5, z: z - 1.5, w, d: 1.7 + r() * 1.3, h }); if (r() < .5) list.push({ x, z: z - 1.5, w: w * .6, d: w * .55, h: h * 1.25 }); }
  const eqK = { value: 0 }, eqT = { value: 0 }, city = instanced(box(), facade({ wall: '#7f86a0', glass: '#0b1022', lit: '#d3dfff', ratio: .3, power: 1.3, cell: [.3, .34], rough: .55, rise: { eqK, eqT } }), list.length); scene.add(city);
  const su = { bend: { value: 0 }, time: { value: 0 }, fogC: { value: scene.fog.color }, road: { value: surface('asphalt_02').userData.map } };
  const land = new THREE.Mesh(new THREE.PlaneGeometry(2 * half, 100, 120, 1).rotateX(-Math.PI / 2).translate(0, 0, -51), new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...su, ...FEEL },
    vertexShader: `uniform float bend; varying vec3 vW; varying vec2 g; varying float dist; void main(){ g = position.xz; float k = max(.0001, bend) / ${R.toFixed(1)}, a = position.x * k; vec3 p = vec3(sin(a) / k - 3.8, ${GROUND} + (1. - cos(a)) / k, position.z); vW = p; vec4 m = modelViewMatrix * vec4(p, 1.); dist = -m.z; gl_Position = projectionMatrix * m; }`,
    fragmentShader: `${FEEL_GLSL} varying vec3 vW; varying vec2 g; varying float dist; uniform float time; uniform vec3 fogC; uniform sampler2D road; void main(){ vec2 c = vec2(3.4, 3.6), f = abs(fract((g + vec2(1.7, 0.)) / c) - .5), a = fwidth(g / c); vec2 l = smoothstep(vec2(.465) - a, vec2(.48), f);
      float run = step(.86, fract(g.y * .045 + time * .16 + floor(g.x / 3.4 + .5) * .37)) * l.x + step(.88, fract(g.x * .05 - time * .13 + floor(g.y / 3.6) * .23)) * l.y;
      vec3 as = texture2D(road, g * .6).rgb; vec3 col = as * mix(vec3(.16, .19, .42), vec3(.1, .12, .26), max(l.x, l.y)) + vec3(1.0, 1.4, 2.4) * run; { float q = distance(vW, tP), wave = exp(-abs(q - fract(time * .45) * 11.) * 2.2) * smoothstep(11., 3., q); col += vec3(.7, 1.1, 2.4) * max(l.x, l.y) * tK * (exp(-q * .55) * 2.2 + wave * 1.8); } col = mix(col, fogC, smoothstep(30., 150., dist)); gl_FragColor = vec4(col, 1.);
      #include <colorspace_fragment>
    }` })); land.frustumCulled = false; scene.add(land, dust(240, '#c9d8ff', .1, 8));
  const folk = strollers(40, ['#0b1040', '#a9b9ff', '#dfe6ff', '#26348f'], [-7, 5, -56, -6], 28); scene.add(folk); let last = -9; flags(scene, 'systems', 'Connected Systems', sides(-9.8, 3.4, -8, 9.5, 8), { cloth: '#1a2a9c', ink: '#eef1ff', glow: .22 });
  return { scene, live: true, moving: true, update(a, t) {
    su.time.value = t; assemble(l.loose, a, 7); folk.userData.walk(t); const bend = smooth(.08, .72, a); su.bend.value = bend; eqK.value = smooth(0, .4, SHOW.k); eqT.value = smooth(2.2, 8.5, SHOW.s); if (Math.abs(bend - last) < 1e-4) return; last = bend; const k = Math.max(.0001, bend) / R;
    list.forEach((b, i) => { const th = b.x * k; put(city, i, Math.sin(th) / k - 3.8, GROUND + (1 - Math.cos(th)) / k, b.z, 0, 0, th, b.w, b.h, b.d); }); city.instanceMatrix.needsUpdate = true;
  } };
}

/* Touch the ground here and it takes your fingerprint: ridges pressed into the stone around the pointer. */
const PRINT = { uniforms: { ...FEEL }, head: FEEL_GLSL + ' float pR, pA; vec2 pG;', color: '{ vec2 e = sP.xz - tP.xz; e.y *= .74; e += vec2(sin(e.y * 1.3 + 1.), sin(e.x * 1.1)) * .22; float d = length(e); pA = tK * smoothstep(3.4, 2.6, d); pR = sin(d * 21. + atan(e.x, e.y)); float g = smoothstep(-.35, .35, pR); diffuseColor.rgb *= mix(vec3(1.), mix(vec3(.38, .3, .2), vec3(1.12, 1.06, .96), g), pA); pG = e / max(d, .01) * cos(d * 21. + atan(e.x, e.y)); }', normal: 'normal = normalize(normal + (viewMatrix * vec4(-pG.x, 0., -pG.y, 0.)).xyz * .5 * pA);' };
/* ── Identity. The sand museum. Trick: ruined arches that make no sense until, from one spot, they are a fingerprint. ── */
function identity(stop, walk) {
  const scene = base({ fog: '#eecb84', near: 60, far: 260, key: '#fff0cc', keyI: 4, dir: [-6, 7, 4.5], amb: '#e9d3ac', ambI: .3, env: .8 });
  scene.add(realSky('goegap', { ahead: .3, gain: .42, sat: .95, tint: '#ffe9c4' }));
  const l = logo('identity', [satin('#b9821f', { roughness: .4, metalness: .55 }), satin('#e8d2a2', { roughness: .5, metalness: .3 })]); scene.add(l.group, ground('#eed8b0', { tex: 'white_sandstone_blocks_02', tile: 3.2, bump: .7, extra: PRINT }));
  const r = rng(73), rings = [], tones = ['#e9bd62', '#d39c35', '#f6dfae', '#c4872a'].map((c, i) => surface(i % 2 ? 'sandstone_blocks_05' : 'white_sandstone_blocks_02', { size: 2.4, tint: new THREE.Color(c).lerp(new THREE.Color('#fff'), .35), object: true }));
  const band = (R, th, d, a) => { const s = new THREE.Shape(); s.absarc(0, 0, R + th, 0, a, false); s.absarc(0, 0, R, a, 0, true); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: .04, bevelThickness: .04, bevelSegments: 1, curveSegments: Math.ceil(a * 22) }).translate(0, 0, -d / 2); };
  for (let i = 0; i < 8; i++) for (let k = 0; k < 7; k++) { const R = 6.4 + k * 1.55, z = lerp(-7, stop + 1.5, i / 7) + (r() - .5) * 2.6; let at = r() * TAU; for (let c = 0; c < 2; c++) { const a = 1.1 + r() * 1.7, m = new THREE.Mesh(band(R, .72, .9 + r() * 1.3, a), tones[(i + k + c) % 4]), w = walk(z); m.position.set(w.x, w.y * .5, z); m.userData = { at, spin: (k % 2 ? 1 : -1) * (.7 + r() * .9), z, w }; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; rings.push(m); scene.add(m); at += a + .25 + r() * .8; } }
  const back = new THREE.Group(); for (let k = 0; k < 8; k++) { let at = 0, left = TAU; const R = 8.6 + k * 1.75; while (left > .8) { const a = Math.min(left - .16, 1 + r() * 2.6), m = new THREE.Mesh(band(R, .85, 1.2, a), tones[(k + 2) % 4]); m.rotation.z = at + r() * .1 + k; m.position.z = -k * .25; m.castShadow = m.receiveShadow = true; back.add(m); at += a + .16; left -= a + .16; } } back.position.set(-3.8, 0, -L - 7); scene.add(back);
  scene.add(blocks(range(40, i => ({ x: (i % 2 ? 1 : -1) * (24 + r() * 34), z: -4 - r() * 110, w: 5 + r() * 9, d: 5 + r() * 9, h: 1 + r() * 7, ry: r(), c: ['#e3b45a', '#cf9a3c', '#edcc88'][i % 3] })), surface('sandstone_blocks_05', { size: 4, tint: '#fff' })));
  const folk = strollers(46, ['#3d2b00', '#fff6e0', '#8a5a00', '#5b3a1a', '#d8c39a'], [-10, 6, -57, -5], 34); scene.add(folk); grove(scene, 'island_tree_02', range(14, i => [i % 2 ? 13 + r() * 5 : -19 - r() * 4, -8 - i * 4.4]), { y0: GROUND, size: .55, tint: '#fff0c8' }); flags(scene, 'identity', 'Connected Identity', sides(-11.6, 5.6, -7, 10, 10), { cloth: '#b9821f', ink: '#fff4d8', scale: 1.2 }); inlay(scene, 'identity', '#a87418', [[-.8, -14, 4.4]]);
  return { scene, live: true, moving: true, logo: l.group, update(a, t, z) { folk.userData.walk(t); back.rotation.z = (1 - smooth(.5, 1, a)) * .8;
    rings.forEach(m => { const d = z - m.userData.z, k = clamp(d / 34); m.rotation.z = m.userData.at + m.userData.spin * k * k * 1.6; m.visible = d > -2.5; });
    l.loose.forEach((m, i) => { const k = 1 - out((a - .4 - i * .06) / .42), h = m.userData.home, g = k * 4, x = h.x + 7.4; m.position.set(-7.4 + x * Math.cos(g) - h.y * Math.sin(g), h.y * Math.cos(g) + x * Math.sin(g), k * 8); m.rotation.z = g; }); } };
}

/* ── Potential. The endless stairs, above the clouds. Trick: every floor is somebody else's wall. ── */
function potential(stop, walk) {
  const scene = base({ fog: '#9a7cc4', near: 40, far: 210, key: '#ffcdb0', keyI: 3, dir: [5, 5, 4.5], amb: '#b4aed0', ambI: .28, env: 1 });
  scene.add(realSky('pink_sunrise', { ahead: .58, gain: .5, sat: .85, low: '#a995b0' }));
  const l = logo('potential', [metal('#5c46a0', { roughness: .32, metalness: .75 }), metal('#ecd6cb', { roughness: .34, metalness: .7 })]); scene.add(l.group);
  const r = rng(83), stone = ['#f0ece8', '#d6cfd8', '#f2e6de'].map(c => surface('white_plaster_02', { size: 2.4, tint: new THREE.Color(c).multiplyScalar(1.7), rough: 1.1 })), add = (g, m, x, y, z) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; scene.add(o); return o; };
  add(new THREE.BoxGeometry(24, 1.2, 20), stone[0], -3.8, GROUND - .6, -L + 3); add(new THREE.BoxGeometry(21, 3, 17), stone[1], -3.8, GROUND - 2.6, -L + 3); add(new THREE.CylinderGeometry(8, 1.5, 9, 4, 1).rotateY(Math.PI / 4), stone[1], -3.8, GROUND - 8.6, -L + 3);
  // Rooms: a landing, a doorway, a flight. Each one has its own idea of down.
  const unit = mergeGeometries([stairs(14, .26, .34, 2.1), new THREE.BoxGeometry(2.4, .3, 2.9).toNonIndexed().translate(3.55, 1.67, 0), new THREE.BoxGeometry(2.4, .3, 2.9).toNonIndexed().translate(-3.55, -1.97, 0), arch(.62, .26, .5, 1.25).rotateY(Math.PI / 2).translate(4.3, 3.12, 0)]);
  const n = 74, m = instanced(unit, surface('white_plaster_02', { size: 2.4, object: true, tint: new THREE.Color(1.6, 1.6, 1.6) }), n), col = new THREE.Color(), quarter = Math.PI / 2, list = range(n, i => { const k = i / n, z = -5 - k * (L + 24), th = i * 2.399, R = (z < stop + 1 && z > -L - 6 ? 15 : z < -L ? 13 : 9.2) + r() * 9, w = walk(Math.max(z, stop)); m.setColorAt(i, col.set(['#f3efec', '#d9d0de', '#f6e6dc', '#b9a9cf'][i % 4])); return { x: Math.cos(th) * R + w.x, y: Math.sin(th) * R * .8 + 1.5, z, rx: Math.floor(r() * 4) * quarter, ry: Math.floor(r() * 4) * quarter, rz: Math.floor(r() * 4) * quarter, s: .8 + r() * .7, sp: r() < .5 ? -1 : 1, ax: i % 3 }; }); scene.add(m);
  const folk = crowd(n * 3 + 26, ['#2b1a5c', '#fff3ea', '#6a51a3', '#e88f86', '#3b2a55'], 44); scene.add(folk); const U = new THREE.Matrix4(), P = new THREE.Matrix4();
  // Clouds
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const cx = cv.getContext('2d'); for (let i = 0; i < 40; i++) { const x = 64 + (r() - .5) * 62, y = 70 + (r() - .5) * 34, q = 12 + r() * 22, g = cx.createRadialGradient(x, y, 0, x, y, q); g.addColorStop(0, 'rgba(255,255,255,.2)'); g.addColorStop(1, 'rgba(255,255,255,0)'); cx.fillStyle = g; cx.fillRect(0, 0, 128, 128); }
  const tex = new THREE.CanvasTexture(cv), clouds = range(110, i => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: ['#ffd9cf', '#e6c8ee', '#fff0e6'][i % 3], transparent: true, depthWrite: false, opacity: .75, fog: true })); s.position.set((r() - .5) * 110, -13 - r() * 7, -8 - r() * 100); s.scale.set(18 + r() * 16, 8 + r() * 6, 1); s.userData.x = s.position.x; scene.add(s); return s; });
  flags(scene, 'potential', 'Connected Potential', [[-13.4, -49.5], [5.8, -49.5], [-13.4, -54], [5.8, -54]], { cloth: '#4a3590', ink: '#fbeee6', scale: 1.15 });
  let last = 9;
  return { scene, live: true, moving: true, update(a, t, z) {
    clouds.forEach((s, i) => { s.position.x = s.userData.x + Math.sin(t * .05 + i) * 3; });
    list.forEach((b, i) => { const d = z - b.z, k = b.z < -L ? 0 : clamp((d - 6) / 30), touched = TOUCH.k.value > .5 && d > 2 && reach(b.x, b.y, b.z) < 3.4;
      // Point at a flight of stairs and it turns onto its next wall.
      if (touched && t > (b.rest || 0)) { b.goal = (b.goal || 0) + 1; b.rest = t + 1.8; } if (b.rest > t + 2) b.rest = 0; b.turn = lerp(b.turn || 0, b.goal || 0, .06);
      const g = (k * k * (3 - 2 * k)) * Math.PI * b.sp + b.turn * quarter; E.set(b.rx + (b.ax === 0 ? g : 0), b.ry + (b.ax === 1 ? g : 0), b.rz + (b.ax === 2 ? g : 0)); if (SHOW.k) { const q = turn(i / n, .5), th = i * .36 + t * .1, R = 11.4; E.set(E.x * (1 - q), E.y * (1 - q), lerp(E.z, th + quarter, q)); V.set(lerp(b.x, -5 + Math.cos(th) * R, q), lerp(b.y, Math.sin(th) * R, q), lerp(b.z, -L - 3 - i * .5, q)); around(V, q); W.setScalar(lerp(b.s, .98, q)); } else { V.set(b.x, b.y, b.z); W.setScalar(b.s); }
      U.compose(V, Q.setFromEuler(E), W); m.setMatrixAt(i, U);
      for (let j = 0; j < 3; j++) { const s = (t * .045 + i * .37 + j * .31) % 1, up = j % 2, q = up ? s : 1 - s, step = Math.min(13, Math.floor(q * 14)); P.makeTranslation((q - .5) * 4.76, -1.82 + (step + 1) * .26, (j - 1) * .55); P.multiply(M.makeRotationY(up ? quarter : -quarter)); P.multiply(M.makeScale(.2, .2, .2)); folk.setMatrixAt(i * 3 + j, P.premultiply(U)); } });
    for (let i = 0; i < 26; i++) { const g = i * 2.4 + t * .04 * (i % 2 ? 1 : -1), q = 5 + (i % 5) * .9; folk.userData.put(n * 3 + i, -3.8 + Math.cos(g) * q * 1.6, GROUND, -L + 5.6 + Math.sin(g) * q * .5 + 1, -g, t * 6 + i); }
    m.instanceMatrix.needsUpdate = folk.instanceMatrix.needsUpdate = true;
    l.loose.forEach((q, i) => { const k = out((a - .45 - i * .03) / .3), h = q.userData.home; q.scale.setScalar(Math.max(.001, k)); q.position.set(lerp(-7.2, h.x, k), h.y * k, 0); });
  } };
}

export const BUILD = { group, flow, capital, ventures, conversions, knowledge, systems, identity, potential };
