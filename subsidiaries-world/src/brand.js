/* Each company's own mark in its place: flags along the way, metal set into the paving, signs over the road. */
import { THREE, patch, CLOCK, TRUE, FADE } from './kit.js';
import { MARKS } from './marks.js';
import { WORLDS, AR, caps } from './content.js';
import { GROUND, instanced } from './arch.js';
const M = new THREE.Matrix4();
export const font = () => getComputedStyle(document.body).fontFamily;
/* Drawn in its own units, stored twice as fine, so words stay clean when the camera is close. */
export function sheet(w, h, draw) { const K = 2;
  const c = document.createElement('canvas'); c.width = w * K; c.height = h * K; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const go = () => { const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); x.save(); x.scale(K, K); draw(x); x.restore(); t.needsUpdate = true; }; go(); document.fonts?.ready.then(go); return t;
}
/* The light that runs out of the A in the group's own file (its gradient, letter for letter). */
const RAY = [42.52 * .72, 71.57 * .35, 42.52 * -.59, 71.57 * .43, 42.52 * .82, 71.57 * .3], STOPS = [[0, 1], [.15, .98], [.3, .91], [.44, .8], [.59, .64], [.74, .43], [.89, .18], [.98, 0]];
/* whole = every part at full strength, for whoever only needs the shape. */
export function mark(x, id, cx, cy, width, ink, whole = false) {
  const { box, parts } = MARKS[id], k = width / box[2]; x.save(); x.translate(cx - box[2] * k / 2, cy - box[3] * k / 2); x.scale(k, k); x.translate(-box[0], -box[1]); x.fillStyle = ink;
  parts.forEach((p, i) => { x.save(); x.globalAlpha = whole ? 1 : TRUE && FADE[id] ? FADE[id][i] : p.o; x.translate(p.m[4], p.m[5]); const d = new Path2D(p.d);
    if (TRUE && !whole && id === 'group' && !i) { const g = x.createLinearGradient(0, 0, 1, 0), q = new Path2D(), [r, G, b] = new THREE.Color(ink).convertLinearToSRGB().toArray().map(v => Math.round(v * 255)); STOPS.forEach(([s, a]) => g.addColorStop(s, `rgba(${r},${G},${b},${a})`)); q.addPath(d, new DOMMatrix(RAY).inverse()); x.fillStyle = g; x.transform(...RAY); x.fill(q); }
    else x.fill(d);
    x.restore(); }); x.restore();
}
/* Cloth flags on slim masts. spots: [x, z]; scale 1 = a twelve metre mast. hang = height when there is no mast. */
export function flags(scene, id, name, spots, { cloth, ink, scale = 1, hang = null, glow = .04 }) {
  const word = (WORLDS.find(w => w.id === id)?.name || name).replace('Connected ', ''), map = sheet(256, 704, x => { const g = x.createLinearGradient(0, 0, 256, 0); x.fillStyle = cloth; x.fillRect(0, 0, 256, 704); [0, .2, .45, .7, 1].forEach((s, i) => g.addColorStop(s, i % 2 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.09)')); x.fillStyle = g; x.fillRect(0, 0, 256, 704); mark(x, id, 128, 150, 190, ink); x.fillStyle = ink; x.save(); x.translate(128, 660); x.rotate(-Math.PI / 2); x.font = `700 62px ${font()}`; x.textBaseline = 'middle'; x.fillText(caps(word), 0, 4, 390); x.restore(); });
  const m = patch(new THREE.MeshStandardMaterial({ map, side: THREE.DoubleSide, roughness: .88, emissive: '#fff', emissiveMap: map, emissiveIntensity: glow }), { uniforms: { clock: CLOCK }, head: 'uniform float clock;', vertex: '{ float s = instanceMatrix[3].x + instanceMatrix[3].z, d = 1. - uv.y; transformed.z += (sin(position.y * 3.1 + clock * 1.7 + s) * .05 + sin(position.x * 7. - clock * 2.3 + s) * .022) * d; transformed.x += sin(clock * 1.1 + s) * .03 * d; }' });
  const flag = instanced(new THREE.PlaneGeometry(.6, 1.65, 6, 14).translate(.36, 0, 0), m, spots.length), y = hang ?? GROUND + 1.5 * scale; spots.forEach(([x, z], i) => flag.setMatrixAt(i, M.makeScale(scale, scale, scale).setPosition(x, y, z))); scene.add(flag);
  if (hang === null) { const pole = instanced(new THREE.CylinderGeometry(.016, .026, 2.5, 10).translate(0, 1.25, 0), new THREE.MeshStandardMaterial({ color: '#8d9094', metalness: .9, roughness: .35 }), spots.length); spots.forEach(([x, z], i) => pole.setMatrixAt(i, M.makeScale(scale, scale, scale).setPosition(x, GROUND, z))); scene.add(pole); }
  return flag;
}
/* The mark in metal, flush with the floor. */
export function inlay(scene, id, color, spots, glow = 0) {
  const { box } = MARKS[id], r = box[3] / box[2], map = sheet(1024, Math.round(1024 * r), x => mark(x, id, 512, 512 * r, 1000, '#fff'));
  const m = new THREE.MeshStandardMaterial({ color, alphaMap: map, map, transparent: true, metalness: .9, roughness: .32, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, emissive: color, emissiveMap: map, emissiveIntensity: glow });
  for (const [x, z, w] of spots) { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, w * r).rotateX(-Math.PI / 2), m); q.position.set(x, GROUND + .008, z); q.receiveShadow = true; q.renderOrder = 1; scene.add(q); }
}
/* Words no wider than max: long ones get smaller, never squeezed. */
const fit = (x, weight, size, word, at, y, max) => { x.font = `${weight} ${size}px ${font()}`; const w = x.measureText(word).width; if (w > max) x.font = `${weight} ${size * max / w}px ${font()}`; x.fillText(word, at, y); };
/* A lit sign over the motorway. */
export function gantry(scene, id, name, line, spots, { back, ink, floor }) {
  const w = WORLDS.find(q => q.id === id); name = w.name; line = w.line;
  const map = sheet(1024, 256, x => { x.fillStyle = back; x.fillRect(0, 0, 1024, 256); mark(x, id, AR ? 874 : 150, 128, 210, ink); x.fillStyle = ink; x.textBaseline = 'middle'; x.direction = AR ? 'rtl' : 'ltr'; x.textAlign = 'start'; const at = AR ? 724 : 300; fit(x, 800, 78, caps(name), at, 100, 690); fit(x, 500, 38, caps(line), at, 172, 690); });
  const steel = new THREE.MeshStandardMaterial({ color: '#7c858a', metalness: .8, roughness: .45 }), face = new THREE.MeshStandardMaterial({ map, roughness: .5, emissive: '#fff', emissiveMap: map, emissiveIntensity: .5 });
  const add = (g, m, x, y, z) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; scene.add(o); };
  for (const [x, y, z, half] of spots) { for (const s of [-1, 1]) add(new THREE.CylinderGeometry(.12, .16, y - floor + .6, 14), steel, x + s * half, (y + .6 + floor) / 2, z); for (const h of [.55, -.1]) add(new THREE.BoxGeometry(half * 2, .09, .09), steel, x, y + h, z - .1); for (let i = -8; i <= 8; i++) { const o = new THREE.BoxGeometry(.05, .74, .05).rotateZ(i % 2 ? .75 : -.75); add(o, steel, x + i / 8.5 * half, y + .22, z - .1); } add(new THREE.BoxGeometry(5.2, 1.3, .1), [steel, steel, steel, steel, face, steel], x, y + .1, z + .06); }
}
