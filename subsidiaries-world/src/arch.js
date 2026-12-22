/* Building kit: façades, ground, people, trees, lamps, roads. */
import { THREE, rng, patch } from './kit.js';
import { people, surface } from './real.js';
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), W = new THREE.Vector3();
export const GROUND = -3.66;
const HASH = 'float h2(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }';

/* Boxes (or drums) whose walls are real façades: bays, floors, glass, and rooms with the light left on. */
export function facade({ wall = '#888', glass = '#223', lit = '#ffcf8a', ratio = .35, power = 2.2, cell = [.42, .46], round = false, rough = .7, metal = 0, rise = null, tex = 'concrete_layers_02' }) {
  const map = surface(tex).userData.map, u = { eqK: { value: 0 }, eqT: { value: 0 }, glass: { value: new THREE.Color(glass) }, litC: { value: new THREE.Color(lit) }, ratio: { value: ratio }, power: { value: power }, cell: { value: new THREE.Vector2(...cell) }, wallT: { value: map } };
  return patch(new THREE.MeshStandardMaterial({ color: wall, roughness: rough, metalness: metal }), { uniforms: { ...u, ...(rise || {}) },
    head: `varying vec3 vP, vO, vW; varying float vS; ${HASH} uniform vec3 glass, litC; uniform float ratio, power, eqK, eqT; uniform vec2 cell; uniform sampler2D wallT; float gWin, gLit; vec3 gRoom;`,
    vertex: `{ vec3 sc = vec3(1.); vec3 at = vec3(0.); mat4 k = mat4(1.);
      #ifdef USE_INSTANCING
        k = instanceMatrix; sc = vec3(length(k[0].xyz), length(k[1].xyz), length(k[2].xyz)); at = k[3].xyz;
      #endif
      vS = h2(floor(at.xz * 7.) + floor(sc.xz * 9.)); vO = normal; vP = position * sc; vec3 e = cameraPosition - (modelMatrix * k * vec4(position, 1.)).xyz; mat3 rot = mat3(k[0].xyz / sc.x, k[1].xyz / sc.y, k[2].xyz / sc.z); vW = -(e * rot); ${round ? 'vP.x = atan(position.z, position.x) * sc.x;' : ''} }`,
    color: `{ float sideX = step(.5, abs(vO.x)), hor = ${round ? 'vP.x' : 'mix(vP.x, vP.z, sideX)'}; vec2 c = cell * (.8 + vS * .6), g = vec2(hor, vP.y) / c, id = floor(g), f = fract(g), aa = fwidth(g) + 1e-4;
      vec2 mg = vS < .34 ? vec2(.05, .16) : vS < .67 ? vec2(.2, .1) : vec2(.1, .13); vec2 b = smoothstep(mg - aa, mg + aa, f) * (1. - smoothstep(1. - mg - aa, 1. - mg + aa, f)); float far = smoothstep(.35, .9, max(aa.x, aa.y));
      float up = 1. - step(.5, abs(vO.y)); gWin = mix(b.x * b.y, (1. - 2. * mg.x) * (1. - 2. * mg.y), far) * up * smoothstep(.05, .12, vP.y);
      float k = h2(id + vS * 57.), on = step(1. - ratio, k * .5 + .5 * h2(vec2(id.y, vS * 31. + floor(id.x / 5.)))); vec3 warm = mix(litC, vec3(1., .93, .84), h2(id + 21.) * .55);
      // Look into the room: find where the line of sight meets its walls, floor, ceiling or back.
      vec3 d = ${round ? 'vec3(0., vW.y / c.y, 1.)' : 'vec3(mix(vW.x, vW.z, sideX) / c.x, vW.y / c.y, abs(mix(vW.z, vW.x, sideX)) / (c.x * (1.6 + k)))'}; d += vec3(1e-4); vec2 tw = (step(vec2(0.), d.xy) - f) / d.xy; float t = min(1. / d.z, min(tw.x, tw.y)); vec3 p = vec3(f, 0.) + d * t;
      float roof = step(.985, p.y), base = step(p.y, .015), backw = step(.985, p.z); float shade = mix(.42, .62, backw) * (.55 + .45 * p.y); shade = mix(shade, .5 + 3.2 * step(abs(p.x - .5), .16) * step(abs(fract(p.z * 2.) - .5), .3), roof); shade = mix(shade, .22, base);
      float things = backw * step(p.y, .18 + .5 * h2(vec2(floor(p.x * 6.), k * 91.))) * step(.35, h2(vec2(floor(p.x * 6.) + 3., k * 13.))); shade *= 1. - .75 * things; shade *= 1. - .35 * p.z;
      float blind = step(.72, h2(id + 5.)) * step(1. - .75 * h2(id + 8.), f.y); vec3 room = mix(warm * shade, warm * .55 * (.8 + .2 * step(.5, fract(f.y * 22.))), blind);
      gRoom = mix(room, warm * .5, far); gLit = mix(on * (.35 + .75 * h2(id.yx + 9.)), ratio * .7, far) * gWin;
      vec2 wu = (abs(vO.y) > .5 ? vP.xz : vec2(hor, vP.y)) * .8 + vS * 9.; vec3 wt = texture2D(wallT, wu).rgb; diffuseColor.rgb *= wt * 1.7 * (.82 + .3 * texture2D(wallT, wu * .13).g);
      float reveal = 1. - .55 * (1. - smoothstep(0., .1, (1. - mg.y) - f.y)) * b.x * b.y * (1. - far); diffuseColor.rgb = mix(diffuseColor.rgb, glass * mix(.35 + shade * .5, 1., far) * reveal, gWin); gRoom *= reveal;
      float slab = (1. - smoothstep(0., aa.y + .02, abs(f.y - mg.y * .5) - .02)) * (1. - far) * up; diffuseColor.rgb *= 1. - .25 * slab; diffuseColor.rgb *= mix(.45, 1., smoothstep(0., 1.6, vP.y)); }`,
    rough: 'roughnessFactor = mix(roughnessFactor, .04, gWin); metalnessFactor = mix(metalnessFactor, .35, gWin);',
    normal: '{ float w = (h2(floor(vP.xy * 2.1) + floor(vP.zz * 2.1)) - .5); normal = normalize(normal + vec3(w, w * .6, 0.) * .02 * gWin); }',
    emissive: '{ float up = (eqT * 1.7 - vS * .7) * 15., on = smoothstep(up, up - .5, vP.y), edge = exp(-abs(vP.y - up) * 1.6); totalEmissiveRadiance += gRoom * gLit * power * mix(1., on * 1.5, eqK) + vec3(.45, .6, 1.) * gWin * edge * eqK * step(.02, eqT) * step(eqT, .97) * 1.6; }' });
}
export const box = () => new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0);
export const drum = () => new THREE.CylinderGeometry(1, 1, 1, 36).translate(0, .5, 0);
export function instanced(geo, mat, n, shadow = true) { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.castShadow = m.receiveShadow = shadow; return m; }
/* list: {x,y,z,w,h,d,ry,c} */
export function blocks(list, mat, geo = box()) {
  const m = instanced(geo, mat, list.length), c = new THREE.Color();
  list.forEach((b, i) => { m.setMatrixAt(i, M.compose(V.set(b.x, b.y ?? GROUND, b.z), Q.setFromEuler(E.set(0, b.ry || 0, 0)), W.set(b.w, b.h, b.d ?? b.w))); if (b.c) m.setColorAt(i, c.set(b.c)); });
  return m;
}

/* A skyline: rows of towers left, right and behind, with setbacks and roof plant. */
export function skyline(seed, { n = 90, near = 11, wide = 40, z0 = 4, z1 = -110, h = [5, 22], back = -72, colors }) {
  const r = rng(seed), out = [];
  for (let i = 0; i < n; i++) {
    const side = r() < .5 ? -1 : 1, z = z0 + (z1 - z0) * r(), behind = z < back, x = behind ? (r() - .5) * 2 * (wide + 20) : side * (near + r() ** 1.4 * wide), w = 2.4 + r() * 3.6, d = 2.4 + r() * 3.6, k = r();
    const tall = h[0] + (h[1] - h[0]) * k * k * (behind ? 1 : .55 + Math.min(1, Math.abs(x) / 26) * .6), c = colors[Math.floor(r() * colors.length)];
    if (out.some(o => Math.abs(o.x - x) < (o.w + w) / 2 + .5 && Math.abs(o.z - z) < (o.d + d) / 2 + .5)) continue;
    out.push({ x, z, w, d, h: tall, c });
    if (r() < .6) out.push({ x, z, w: w * .7, d: d * .7, h: tall * (1.12 + r() * .25), c });
    out.push({ x: x + w * .15, z, w: w * .22, d: d * .3, h: tall + .5, c });
  }
  return out;
}

export function ground(color, { tex = null, tile = .7, wet = 0, bump = 1, extra = {}, rough = .55, metal = .1, slab = 1.6, line = .35, size = [260, 220], hole = null, y = GROUND } = {}) {
  const [w, d] = size, sh = new THREE.Shape([[-w / 2, 1], [w / 2, 1], [w / 2, d], [-w / 2, d]].map(p => new THREE.Vector2(...p)));
  if (hole) sh.holes.push(new THREE.Path(hole.map(p => new THREE.Vector2(p[0], -p[1]))));
  const g = new THREE.ShapeGeometry(sh); g.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(g, tex ? surface(tex, { size: tile, tint: color, rough, metal, wet, bump, extra }) : patch(new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal }), { uniforms: { slab: { value: slab }, line: { value: line } },
    head: `varying vec3 vG; uniform float slab, line; ${HASH}`, vertex: 'vG = (modelMatrix * vec4(position, 1.)).xyz;',
    color: `{ vec2 g = vG.xz / slab; g.x += step(.5, fract(floor(g.y) * .5)) * .5; vec2 f = abs(fract(g) - .5), a = fwidth(g) * 1.2 + .001; float e = max(smoothstep(.49 - a.x, .5, f.x), smoothstep(.49 - a.y, .5, f.y)) * (1. - smoothstep(.2, .7, max(a.x, a.y)));
      diffuseColor.rgb *= (.88 + .2 * h2(floor(g))) * (1. - e * line); }`, rough: '{ roughnessFactor *= .75 + .5 * h2(floor(vG.xz / slab * vec2(1., 1.)) + 4.); }' }));
  m.position.y = y; m.receiveShadow = true; return m;
}

/* People: about 1.75 m at a scale where the gate of the O is a 25 m arch. */
export const crowd = people;
/* Strollers who pace up and down a square. area = [x0, x1, z0, z1] */
export function strollers(n, colors, area, seed) {
  const m = crowd(n, colors, seed), r = rng(seed + 5), p = Array.from({ length: n }, () => ({ x: area[0] + r() * (area[1] - area[0]), z: area[2] + r() * (area[3] - area[2]), a: r() * 6.28, v: .1 + r() * .16, l: 3 + r() * 6, o: r() * 9 }));
  m.userData.walk = t => { p.forEach((q, i) => { const k = t * q.v + q.o, s = Math.abs(k / q.l % 2 - 1) * q.l, back = (k / q.l % 2) > 1; m.userData.put(i, q.x + Math.sin(q.a) * s, GROUND, q.z + Math.cos(q.a) * s, q.a + (back ? 0 : Math.PI), t * 6 + q.o * 3); }); m.instanceMatrix.needsUpdate = true; };
  m.userData.walk(0); return m;
}

export function trees(spots, leaf, trunk = '#3b2c22', seed = 3) {
  const r = rng(seed), blob = (x, y, z, s) => { const g = new THREE.IcosahedronGeometry(s, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + .16 * Math.sin(p.getX(i) * 9 + y * 5) * Math.sin(p.getY(i) * 8 + x * 9) + .1 * Math.sin(p.getZ(i) * 13); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * .85, p.getZ(i) * k); } g.translate(x, y, z); return g; };
  const crown = toCreasedNormals(mergeGeometries([blob(0, 1.25, 0, .55), blob(.38, 1.0, .1, .4), blob(-.36, 1.05, -.14, .42), blob(.05, .95, .38, .38), blob(-.05, 1.6, -.1, .36)]), .9);
  const g = new THREE.Group(), a = instanced(crown, new THREE.MeshStandardMaterial({ roughness: .95 }), spots.length), b = instanced(new THREE.CylinderGeometry(.045, .08, 1, 6).translate(0, .5, 0), new THREE.MeshStandardMaterial({ color: trunk, roughness: 1 }), spots.length), c = new THREE.Color();
  spots.forEach(([x, z, y = GROUND], i) => { const s = .85 + r() * .7; M.compose(V.set(x, y, z), Q.setFromEuler(E.set(0, r() * 6, 0)), W.set(s, s * (.95 + r() * .3), s)); a.setMatrixAt(i, M); b.setMatrixAt(i, M); a.setColorAt(i, c.set(leaf[Math.floor(r() * leaf.length)])); });
  g.add(a, b); return g;
}
export function lamps(spots, color = '#ffd59a', power = 9, h = 1.5) {
  const g = new THREE.Group(), p = instanced(new THREE.CylinderGeometry(.022, .034, h, 6).translate(0, h / 2, 0), new THREE.MeshStandardMaterial({ color: '#15161c', roughness: .5, metalness: .6 }), spots.length), l = instanced(new THREE.SphereGeometry(.085, 10, 8).translate(0, h + .06, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power) }), spots.length, false);
  spots.forEach(([x, z, y = GROUND], i) => { M.makeTranslation(x, y, z); p.setMatrixAt(i, M); l.setMatrixAt(i, M); }); g.add(p, l); return g;
}

/* An elevated road: a deck with parapets swept along a curve, and piers down to the ground. */
export function road(curve, width, mat, n = 160) {
  const w = width / 2, prof = [[-w, .2], [-w + .07, .2], [-w + .07, 0], [w - .07, 0], [w - .07, .2], [w, .2], [w, -.1], [w * .45, -.32], [-w * .45, -.32], [-w, -.1]], pos = [], idx = [], P = new THREE.Vector3(), T = new THREE.Vector3(), R = new THREE.Vector3(), U = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i <= n; i++) { curve.getPointAt(i / n, P); curve.getTangentAt(i / n, T); R.crossVectors(T, U).normalize(); const up = new THREE.Vector3().crossVectors(R, T); for (const [a, b] of prof) pos.push(P.x + R.x * a + up.x * b, P.y + up.y * b, P.z + R.z * a + up.z * b); }
  const k = prof.length; for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = i * k + j, b = i * k + (j + 1) % k; idx.push(a, b, a + k, b, b + k, a + k); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); const m = new THREE.Mesh(toCreasedNormals(g, .3), mat); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; mat.side = THREE.DoubleSide; return m;
}
/* Flat strips laid on a road: asphalt, edge lines, dashes. side = offset from the middle, dash = every n-th piece only. */
export function ribbon(curves, side, width, lift, mat, { n = 160, dash = 0 } = {}) {
  const pos = [], idx = [], P = new THREE.Vector3(), T = new THREE.Vector3(), R = new THREE.Vector3(), U = new THREE.Vector3(0, 1, 0), up = new THREE.Vector3();
  curves.forEach(({ c, k = 1 }) => { const o = pos.length / 3; for (let i = 0; i <= n; i++) { c.getPointAt(i / n, P); c.getTangentAt(i / n, T); R.crossVectors(T, U).normalize(); up.crossVectors(R, T); for (const e of [-.5, .5]) { const a = side * k + e * width * (width > .2 ? k : 1); pos.push(P.x + R.x * a + up.x * lift, P.y + up.y * lift, P.z + R.z * a + up.z * lift); } if (i < n && !(dash && i % dash)) { const q = o + i * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); mat.side = THREE.DoubleSide; m.receiveShadow = true; m.frustumCulled = false; return m;
}
/* Half-round arch with a square section, standing on its two feet. */
export function arch(R, thick, depth, legs = 0) {
  const s = new THREE.Shape(); s.moveTo(-R - thick, -legs); s.lineTo(-R - thick, 0); s.absarc(0, 0, R + thick, Math.PI, 0, true); s.lineTo(R + thick, -legs); s.lineTo(R, -legs); s.lineTo(R, 0); s.absarc(0, 0, R, 0, Math.PI, false); s.lineTo(-R, -legs);
  return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 1, curveSegments: 40 }).translate(0, 0, -depth / 2);
}
export function stairs(steps = 14, rise = .26, run = .34, width = 2.2) {
  const p = [[0, 0]]; for (let i = 0; i < steps; i++) p.push([i * run, (i + 1) * rise], [(i + 1) * run, (i + 1) * rise]);
  p.push([steps * run, (steps - 1.6) * rise], [run * 1.3, 0]);
  return new THREE.ExtrudeGeometry(new THREE.Shape(p.map(q => new THREE.Vector2(...q))), { depth: width, bevelEnabled: false }).translate(-steps * run / 2, -steps * rise / 2, -width / 2);
}
export { mergeGeometries, toCreasedNormals };
