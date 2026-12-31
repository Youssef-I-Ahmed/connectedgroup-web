import * as THREE from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { MARKS } from './marks.js';

export { THREE };
export const L = 60;              // length of a world, entrance to door
export const TAU = Math.PI * 2;
export const S = 0.1;             // logo units to world units
export const DEPTH = 2.6;         // thickness of a logo
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const out = x => 1 - (1 - clamp(x)) ** 3;
export function rng(seed) { return () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

const loader = new SVGLoader();
export const markCentre = id => { const m = MARKS[id]; return (m.box[0] + m.box[2] / 2 - m.hole[0]) * S; };

/* Where the visitor points: a ray from the eye, the spot it meets on the ground, and how awake it is. main.js moves it. */
export const TOUCH = { o: { value: new THREE.Vector3() }, d: { value: new THREE.Vector3(0, 0, -1) }, p: { value: new THREE.Vector3(0, -99, 0) }, k: { value: 0 } };
export const CLOCK = { value: 0 };
export const FEEL = { tO: TOUCH.o, tD: TOUCH.d, tP: TOUCH.p, tK: TOUCH.k };
export const FEEL_GLSL = 'uniform vec3 tO, tD, tP; uniform float tK; float reach(vec3 p){ vec3 a = p - tO; return length(a - tD * max(0., dot(a, tD))); }';
/* How far a point is from that ray. */
export const reach = (x, y, z) => { const o = TOUCH.o.value, d = TOUCH.d.value, a = x - o.x, b = y - o.y, c = z - o.z, t = Math.max(0, a * d.x + b * d.y + c * d.z); return Math.hypot(a - d.x * t, b - d.y * t, c - d.z * t); };

/* The logo as a building: big satin sheets on its face, glazed floors with rooms along its sides, one line of light at the edge. */
const NIGHT = { group: 1, flow: .3, capital: 1, ventures: .3, conversions: .65, knowledge: .3, systems: 1.1, identity: .15, potential: .6 };
const clad = (m, night) => patch(m, { uniforms: { gone: m.userData.gone = { value: 0 }, wash: m.userData.wash = { value: new THREE.Color(0, 0, 0) }, night: { value: night } },
  head: 'uniform vec3 wash; uniform float night, gone; varying float vCy, vRun; varying vec3 vC;', fhead: `float ch(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 9871.7); } float cn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(ch(i), ch(i + vec2(1., 0.)), f.x), mix(ch(i + vec2(0., 1.)), ch(i + 1.), f.x), f.y); } float cTone, cSeam, cGlass; vec3 cLight;`,
  vertex: 'vC = position; vRun = run; vCy = (modelMatrix * vec4(position, 1.)).y;',
  color: `if (gone > 0. && cn(vC.xy * 1.1) * .75 + ch(floor(vC.xy * 14.)) * .25 < gone) discard; { vec3 w = abs(normalize(cross(dFdx(vC), dFdy(vC)))); float face = step(.55, w.z); cGlass = 0.; cLight = vec3(0.);
    vec2 g = face > .5 ? vC.xy / vec2(1.26, .63) : vec2(vRun / 1.26, vC.z / .65), a = fwidth(g), f = abs(fract(g) - .5), id = floor(g);
    float far = smoothstep(.12, .45, max(a.x, a.y)), e = max(smoothstep(.4945 - a.x, .4985, f.x), smoothstep(.489 - a.y, .497, f.y)) * (1. - far);
    float streak = cn(vec2(vC.x * 7., vCy * .35)) * .6 + cn(vec2(vC.x * 19., vCy * .8)) * .4, smudge = cn(vC.xy * 1.3 + vC.z);
    cTone = ch(id + 7.); cSeam = e; diffuseColor.rgb *= (.965 + .05 * ch(id)) * (.9 + .14 * streak) * (1. - .62 * e);
    if (face < .5) {
      vec2 c = vec2(vRun / .21, (vC.z - .2) / .55), k = floor(c), q = fract(c), b = fwidth(c); float inside = step(0., c.y) * step(c.y, 4.);
      vec2 m = smoothstep(vec2(.06, .05) - b, vec2(.06, .05) + b, q) * (1. - smoothstep(vec2(.94, .95) - b, vec2(.94, .95) + b, q)); float blurry = smoothstep(.3, .9, max(b.x, b.y)); cGlass = inside * mix(m.x * m.y, .8, blurry);
      float bay = floor(vRun / 1.05), on = step(.38, ch(vec2(bay, k.y))) * (.45 + .55 * ch(k + 3.)), room = .5 + .5 * smoothstep(.0, 1., q.y) - .45 * step(.55, ch(k + 9.)) * step(q.y, .45);
      vec3 warm = mix(vec3(1., .5, .19), vec3(1., .74, .46), ch(vec2(bay, 4.))); cLight = warm * mix(on * room, .42, blurry) * cGlass * night * 1.35;
      diffuseColor.rgb = mix(diffuseColor.rgb * mix(1., .55, inside), vec3(.018, .024, .03), cGlass);
      cLight += vec3(1., .8, .55) * smoothstep(.035, .012, abs(vC.z - 2.5)) * night * 2.4;
    } cSeam = max(cSeam, 0.); cTone = mix(cTone, smudge, .55); }`,
  rough: 'roughnessFactor = mix(clamp(roughnessFactor + (cTone - .5) * .2 + cSeam * .3, .08, 1.), .045, cGlass); metalnessFactor = mix(metalnessFactor, 0., cGlass);',
  normal: '{ vec2 w = vec2(ch(floor(vC.xy / vec2(1.26, .63))), cTone) - .5; vec2 oil = vec2(cn(vC.xy * 2.1), cn(vC.yx * 2.1 + 9.)) - .5; normal = normalize(normal + vec3((w * .012 + oil * .03) * (1. - cGlass), 0.) + vec3((vec2(ch(vec2(floor(vRun / .21), 2.)), ch(vec2(floor(vRun / .21), 5.))) - .5) * .02 * cGlass, 0.)); }',
  emissive: 'totalEmissiveRadiance += cLight + wash * diffuseColor.rgb * (1. - cGlass) * exp(-max(0., vCy + 3.66) * .62) * (.35 + .65 * pow(abs(cos(vC.x * 1.35)), 3.));' });

/* Drops doubled points: they make the bevel fold over itself and fill the hole. */
function clean(shape, gap = .12) {
  const tidy = pts => { const o = []; for (const p of pts) if (!o.length || p.distanceTo(o.at(-1)) > gap) o.push(p); while (o.length > 3 && o[0].distanceTo(o.at(-1)) < gap) o.pop(); return o; };
  const s = new THREE.Shape(tidy(shape.getPoints(10))); s.holes = shape.holes.map(h => new THREE.Path(tidy(h.getPoints(10)))); return s;
}

/* The way the camera walks inside a world: straight in, then aside so the whole logo is in view. */
export const view = (id, tall) => ({ x: markCentre(id) - (tall ? 0 : 1.1), y: tall ? -.9 : -1.95 });
export const walk = (id, stop, tall) => { const o = view(id, tall); return z => { const k = smooth(.35, 1, clamp(z / stop)); return { x: o.x * k, y: o.y * k }; }; };

/* Distance travelled around the outline, so windows on the sides follow every curve evenly. */
function along(g, shapes) {
  const lines = shapes.flatMap(s => { const e = s.extractPoints(10); return [e.shape, ...e.holes]; }).map(q => { const pts = [...q, q[0]]; let l = 0; return pts.map((p, i) => ({ x: p.x, y: p.y, l: i ? l += Math.hypot(p.x - pts[i - 1].x, p.y - pts[i - 1].y) : 0 })); });
  const P = g.attributes.position, out = new Float32Array(P.count), seen = new Map();
  const at = (x, y) => { const k = x.toFixed(2) + ',' + y.toFixed(2); let v = seen.get(k); if (v) return v; let best = 1e9; lines.forEach((q, n) => { for (let i = 1; i < q.length; i++) { const a = q[i - 1], b = q[i], dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy || 1, t = clamp(((x - a.x) * dx + (y - a.y) * dy) / d2), d = (x - a.x - dx * t) ** 2 + (y - a.y - dy * t) ** 2; if (d < best) { best = d; v = [a.l + (b.l - a.l) * t, q[q.length - 1].l, n]; } } }); seen.set(k, v); return v; };
  for (let i = 0; i < P.count; i += 3) { const v = [0, 1, 2].map(j => at(P.getX(i + j), P.getY(i + j))), top = Math.max(...v.map(q => q[0])); v.forEach((q, j) => { out[i + j] = (q[0] < top - q[1] / 2 ? q[0] + q[1] : q[0]) * S + q[2] * 37; }); }
  return new THREE.BufferAttribute(out, 1);
}

/* ?true: the second colour of each logo as in the company's own file (card-*.svg): there it is the first colour let through, so here it is the
   first colour on its way to white by the same amount. Potential's strokes start whole beside the ring and fade away round the turn. */
export const TRUE = new URLSearchParams(location.search).has('true');
const LET = { flow: [1, .4, .66], capital: [.45, 1], conversions: [1, .45], potential: [.48, .33, .65, .22, .82, .15, .96, .99, 1, 1, .99, 1] };
export const FADE = { potential: LET.potential };

/* The real logo, extruded. Origin = centre of its O, at the back face, which is where the door hangs. */
export function logo(id, materials) {
  // A little of its own colour in the dark, so the brand colour survives every light.
  const shades = TRUE && LET[id]?.map(a => { if (a === 1) return materials[0]; const m = materials[1].clone(); m.color.set('#fff').convertLinearToSRGB().lerp(materials[0].color.clone().convertLinearToSRGB(), a).convertSRGBToLinear(); return m; });
  for (const m of new Set(shades ? [...materials, ...shades] : materials)) { m.emissive.copy(m.color); m.emissiveIntensity = .02; clad(m, NIGHT[id]); }
  const { hole, parts } = MARKS[id], group = new THREE.Group(), loose = [];
  for (const p of parts) {
    const { paths } = loader.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${p.d}"/></svg>`);
    const shapes = paths.flatMap(q => q.toShapes()).map(q => clean(q, TRUE && id === 'ventures' ? .2 : .12)); // the puzzle's crowded points closed two of its gaps
    let g = new THREE.ExtrudeGeometry(shapes, { depth: DEPTH / S, bevelEnabled: true, bevelThickness: .9, bevelSize: .35, bevelOffset: -.35, bevelSegments: 3, curveSegments: 10 });
    g = toCreasedNormals(g, .5); g.setAttribute('run', along(g, shapes));
    const m = p.m;
    g.translate(m[4] - hole[0], m[5] - hole[1], 0);
    g.scale(S, S, S);
    g.rotateX(Math.PI); g.translate(0, 0, DEPTH);
    g.computeBoundingBox();
    const c = g.boundingBox.getCenter(new THREE.Vector3());
    g.translate(-c.x, -c.y, 0);
    const solid = p === parts.reduce((a, b) => (b.d.length > a.d.length ? b : a));
    const mesh = new THREE.Mesh(g, shades ? shades[parts.indexOf(p)] : solid ? materials[0] : (p.o < 1 ? materials[1] : materials[0]));
    mesh.position.set(c.x, c.y, 0);
    mesh.userData.home = mesh.position.clone(); mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
    if (!solid) loose.push(mesh);
  }
  group.position.z = -L;
  return { group, loose };
}

/* Pieces of the left half fly home as the visitor comes near. a = 0 at the entrance, 1 at the stop. */
export function assemble(loose, a, far = 9) {
  loose.forEach((m, i) => {
    const h = m.userData.home, k = 1 - out((a - .42 - .16 * i / loose.length) / .4);
    const ang = Math.atan2(h.y, h.x + 7.2) + k * 1.1;
    m.position.set(h.x + Math.cos(ang) * far * k, h.y + Math.sin(ang) * far * k, h.z + k * 9);
    m.rotation.set(k * 1.6, k * 2.2, k * 1.2);
  });
}

export const metal = (color, o = {}) => new THREE.MeshStandardMaterial({ color, metalness: .85, roughness: .28, ...o });
export const satin = (color, o = {}) => new THREE.MeshStandardMaterial({ color, metalness: .05, roughness: .45, ...o });

/* Adds uniforms and code to a standard material, keeping its lighting and shadows. */
export function patch(mat, { uniforms = {}, head = '', fhead = '', vertex = '', color = '', rough = '', normal = '', emissive = '' }) {
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = (vertex.includes('vRun = run') ? 'attribute float run;\n' : '') + head + '\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + vertex);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + head + '\n' + fhead)
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + color)
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n' + rough)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + normal)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + emissive);
  };
  mat.customProgramCacheKey = () => head + fhead + vertex + color + rough + normal + emissive;
  return mat;
}

/* Sky that travels with the camera: three tones plus a glow straight ahead. */
export function sky(top, mid, low, glow, size = .5, stars = 0) {
  const c = x => new THREE.Color(x);
  const m = new THREE.Mesh(new THREE.SphereGeometry(100, 32, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthTest: false, depthWrite: false,
    uniforms: { a: { value: c(top) }, b: { value: c(mid) }, d: { value: c(low) }, g: { value: c(glow) }, size: { value: size }, stars: { value: stars }, dir: { value: new THREE.Vector3(0, 0, -1) } },
    vertexShader: 'varying vec3 v; void main(){ v = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 v; uniform vec3 a, b, d, g, dir; uniform float size, stars;
      float h(vec3 p){ return fract(sin(dot(p, vec3(12.9, 78.2, 37.7))) * 43758.5); }
      void main(){ vec3 n = normalize(v);
        vec3 c = n.y > 0. ? mix(b, a, pow(smoothstep(0., .62, n.y), .8)) : mix(b, d, smoothstep(0., .5, -n.y));
        float q = max(0., 1. - distance(n, normalize(dir)) / size); c = mix(c, g, q * q * .95);
        if (stars > 0.) { vec3 k = floor(n * 130.); vec3 f = fract(n * 130.) - .5; c += step(.9965, h(k)) * smoothstep(.32, .0, length(f)) * smoothstep(.08, .5, n.y) * stars * h(k + 3.); }
        c += (h(vec3(gl_FragCoord.xy, 1.)) - .5) / 160.;
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }` }));
  m.renderOrder = -10; m.frustumCulled = false;
  m.onBeforeRender = (r, s, cam) => { m.matrixWorld.setPosition(cam.position); m.modelViewMatrix.multiplyMatrices(cam.matrixWorldInverse, m.matrixWorld); };
  return m;
}

export function base({ fog, near = 30, far = 105, env = 1, key = '#fff', keyI = 2.4, dir = [6, 9, 8], amb = '#fff', ambI = .5 }) {
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(fog, near, far);
  scene.environmentIntensity = env;
  const k = new THREE.DirectionalLight(key, keyI); k.position.set(...dir).multiplyScalar(6).add(new THREE.Vector3(0, 0, -36)); k.target.position.set(0, 0, -36);
  k.castShadow = true; k.shadow.mapSize.set(1536, 1536); k.shadow.bias = -.0006; k.shadow.normalBias = .05; k.shadow.radius = 3;
  Object.assign(k.shadow.camera, { left: -44, right: 44, top: 44, bottom: -44, near: 1, far: 190 }); k.shadow.autoUpdate = false; k.shadow.needsUpdate = true;
  scene.userData.sun = k; scene.userData.ambient = new THREE.Color(amb).multiplyScalar(ambI); scene.add(k, k.target, new THREE.AmbientLight(amb, ambI));
  return scene;
}

export function dust(n, color, size, seed = 1, spread = 16, opacity = .8) {
  const r = rng(seed), p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { const a = r() * 6.283, q = 3 + r() * spread; p.set([Math.cos(a) * q, Math.sin(a) * q, -2 - r() * (L + 20)], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d');
  const gr = x.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#fff0'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32);
  return new THREE.Points(g, new THREE.PointsMaterial({ color, size, map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, opacity }));
}
