/* Everything photographed or scanned: skies, surfaces, trees, street furniture, and the walkers. */
import { THREE, rng, patch, FEEL, FEEL_GLSL } from './kit.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
const URL = import.meta.env.BASE_URL + 'real/', pending = new Set(), cache = {};
const wait = p => { pending.add(p); p.catch(e => console.warn('asset', e)).finally(() => pending.delete(p)); return p; };
/* A weak connection drops a file now and then: ask again, a little later each time, before giving up. */
const again = (ask, left = 5, pause = 500) => ask().catch(e => left ? new Promise(r => setTimeout(r, pause)).then(() => again(ask, left - 1, pause * 1.8)) : Promise.reject(e));
/* Resolves when all that was asked for so far has arrived. */
export const arrived = () => Promise.allSettled([...pending]);

function picture(name, srgb = false, mips = true) {
  return cache[name] ??= (() => {
    const t = new THREE.Texture(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 8;
    if (!mips) { t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.wrapT = THREE.ClampToEdgeWrapping; }
    t.userData.ready = wait(again(() => new Promise((ok, no) => { const i = new Image(); i.decoding = 'async'; i.onload = () => { t.image = i; t.needsUpdate = true; ok(t); }; i.onerror = () => no(new Error(name)); i.src = URL + name + '.webp'; })));
    return t;
  })();
}

/* A photographed sky. ahead = which part of the panorama is straight in front (0..1, left to right). */
export function realSky(name, { ahead = .5, gain = 1, tint = '#fff', sat = 1, low = null, haze = 0 } = {}) {
  const map = picture('sky-' + name, false, false), u = { map: { value: map }, ahead: { value: ahead }, gain: { value: gain }, tint: { value: new THREE.Color(tint) }, sat: { value: sat }, low: { value: new THREE.Color(low || '#000') }, useLow: { value: low ? 1 : 0 }, flip: { value: 1 } };
  const m = new THREE.Mesh(new THREE.SphereGeometry(100, 32, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthTest: false, depthWrite: false, uniforms: u,
    vertexShader: 'varying vec3 v; void main(){ v = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 v; uniform sampler2D map; uniform vec3 tint, low; uniform float ahead, gain, sat, useLow, flip; float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5); }
      void main(){ vec3 n = normalize(v); n.y *= flip; vec2 q = vec2(fract(ahead + atan(n.x, -n.z) * .1591549), .5 + asin(clamp(n.y, -1., 1.)) * .3183099); vec2 j = (vec2(h(gl_FragCoord.xy), h(gl_FragCoord.yx + 7.)) - .5) * vec2(.0022, .0044); vec3 c = (texture2D(map, q + j).rgb + texture2D(map, q - j).rgb + texture2D(map, q + j.yx * vec2(.5, -2.)).rgb + texture2D(map, q - j.yx * vec2(.5, -2.)).rgb) * .25; c = c * c * 16.;
        c = mix(vec3(dot(c, vec3(.2126, .7152, .0722))), c, sat) * tint * gain; if (useLow > .5) c = mix(c, low, smoothstep(.0, -.12, n.y)); c *= 1. + (h(gl_FragCoord.xy) - .5) * .03; gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }` }));
  m.renderOrder = -10; m.frustumCulled = false; m.userData.photo = true;
  m.onBeforeRender = (r, s, cam) => { m.matrixWorld.setPosition(cam.position); m.modelViewMatrix.multiplyMatrices(cam.matrixWorldInverse, m.matrixWorld); };
  // The haze in the distance is the colour of this very sky at the horizon.
  m.userData.horizon = map.userData.ready.then(() => { const c = document.createElement('canvas'); c.width = 64; c.height = 32; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(map.image, 0, 0, 64, 32); const o = new THREE.Color(0, 0, 0); let n = 0; for (let i = -7; i <= 7; i++) for (let j = 13; j < 16; j++) { const d = x.getImageData(((Math.round(ahead * 64) + i) % 64 + 64) % 64, j, 1, 1).data; o.r += (d[0] / 255) ** 2 * 16; o.g += (d[1] / 255) ** 2 * 16; o.b += (d[2] / 255) ** 2 * 16; n++; } o.multiplyScalar(1 / n); const l = o.r * .2126 + o.g * .7152 + o.b * .0722; o.setRGB(l + (o.r - l) * sat, l + (o.g - l) * sat, l + (o.b - l) * sat).multiply(u.tint.value).multiplyScalar(gain); return o; });
  return m;
}

/* The mirrored view of the current place; main.js draws it, floors and water read it. */
export const MIRROR = { t: { value: null }, k: { value: 0 }, s: { value: new THREE.Vector2(1, 1) } };
const BUMP = `vec3 bumped(vec3 N, vec3 P, vec2 uv, vec3 m){ vec3 a = dFdx(P), b = dFdy(P); vec2 s = dFdx(uv), t = dFdy(uv); vec3 c = cross(b, N), d = cross(N, a); vec3 T = c * s.x + d * t.x, B = c * s.y + d * t.y; float k = max(dot(T, T), dot(B, B)); return normalize(N + (T * m.x + B * m.y) * (k == 0. ? 0. : inversesqrt(k))); }`;
/* A photographed surface laid out by size, not by UVs. size = world units one picture covers. */
export function surface(tex, { size = .7, tint = '#fff', rough = 1, metal = 0, bump = 1, object = false, wet = 0, env = 1, mirror = 0, extra = {} } = {}) {
  const u = { sC: { value: picture(tex + '-c', true) }, sN: { value: picture(tex + '-n') }, sSize: { value: 1 / size }, sRough: { value: rough }, sBump: { value: bump }, sWet: { value: wet }, mirT: MIRROR.t, mirK: MIRROR.k, mirS: MIRROR.s, mirA: { value: mirror }, ...extra.uniforms };
  const m = patch(new THREE.MeshStandardMaterial({ color: tint, metalness: metal, roughness: 1, envMapIntensity: env }), { uniforms: u,
    head: `varying vec3 sP, sO; uniform sampler2D sC, sN; uniform float sSize, sRough, sBump, sWet;`, fhead: `${BUMP} uniform sampler2D mirT; uniform float mirK, mirA; uniform vec2 mirS; ${extra.head || ''}`,
    vertex: `{ mat4 k = mat4(1.); vec3 sc = vec3(1.);
      #ifdef USE_INSTANCING
        k = instanceMatrix; sc = vec3(length(k[0].xyz), length(k[1].xyz), length(k[2].xyz));
      #endif
      ${object ? 'sP = position * sc + k[3].xyz * .37; sO = normal;' : 'sP = (modelMatrix * k * vec4(transformed, 1.)).xyz; sO = mat3(modelMatrix) * mat3(k) * (normal / (sc * sc));'} }`,
    color: `vec3 sA = abs(sO); vec2 sU = (sA.y > max(sA.x, sA.z) ? sP.xz : sA.x > sA.z ? sP.zy : sP.xy) * sSize; vec3 sT = texture2D(sC, sU).rgb; vec3 sM = texture2D(sN, sU).xyz;
      { float far = texture2D(sC, sU * .137 + .31).g; sT *= .72 + .56 * smoothstep(.15, .75, far); } diffuseColor.rgb *= sT; float puddle = 0.;
      if (sWet > 0.) { puddle = smoothstep(.52, .3, texture2D(sC, sU * .061 + .17).g) * sWet; diffuseColor.rgb *= 1. - puddle * .55; } ${extra.color || ''}`,
    rough: 'roughnessFactor = mix(clamp(sM.z * sRough, .04, 1.), .05, puddle);',
    normal: 'normal = bumped(normal, -vViewPosition, sU, (sM * 2. - 1.) * sBump * (1. - puddle));' + (extra.normal || ''),
    // Polished or wet floors show what stands on them, from the mirrored view drawn just before.
    emissive: `if (mirA > 0. && sA.y > .5) { vec3 mv = normalize(vViewPosition); float fr = .04 + .96 * pow(1. - max(0., dot(mv, normalize(vNormal))), 4.); float gl = max(puddle, 1. - smoothstep(.12, .75, roughnessFactor)); vec2 o = (sM.xy - .5) * vec2(.05, .09) * (1. - puddle * .8); vec2 q = gl_FragCoord.xy / mirS + o; vec3 r = texture2D(mirT, q).rgb * .4 + (texture2D(mirT, q + vec2(.004, .0)).rgb + texture2D(mirT, q - vec2(.004, .0)).rgb + texture2D(mirT, q + vec2(0., .012)).rgb + texture2D(mirT, q - vec2(0., .012)).rgb) * .15; float w = clamp(fr * gl * mirA, 0., .9) * mirK; diffuseColor.rgb *= 1. - w; totalEmissiveRadiance += r * w; }` });
  m.userData.map = u.sC.value; m.userData.mirror = u.mirA; return m;
}

const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), W = new THREE.Vector3();
const spot = (() => { let t; return () => { if (t) return t; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(0,0,0,.75)'); g.addColorStop(.5, 'rgba(0,0,0,.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return t = new THREE.CanvasTexture(c); }; })();
/* Soft contact shadows for things that do not cast one. */
export function blobs(list, strength = .8) { const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: spot(), transparent: true, depthWrite: false, opacity: strength, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), list.length); m.frustumCulled = false; m.renderOrder = 1; list.forEach(([x, y, z, s], i) => m.setMatrixAt(i, M.makeScale(s, 1, s).setPosition(x, y, z))); return m; }

/* Scanned trees, photographed from eight sides; relit here by the sun of the place they stand in. spots: [x, z, y, scale] */
const TREE = { island_tree_02: 2.146, tree_small_02: 2.324 };
export function grove(scene, name, spots, { y0, size = .42, tint = '#fff', seed = 5 }) {
  const r = rng(seed), g = new THREE.InstancedBufferGeometry(), p = new THREE.PlaneGeometry(2, 2).translate(0, 1, 0), R = TREE[name]; g.index = p.index; g.setAttribute('position', p.attributes.position); g.setAttribute('uv', p.attributes.uv); g.instanceCount = spots.length;
  const at = new Float32Array(spots.length * 4), ex = new Float32Array(spots.length * 2), sun = scene.userData.sun, k = sun.position.clone().sub(sun.target.position).normalize();
  const under = spots.map(([x, z, y = y0, s = 1], i) => { const q = size * s * (.85 + r() * .35); at.set([x, y - .01, z, q * R], i * 4); ex.set([r(), .75 + r() * .5], i * 2); return [x, y + .012, z, q * R * 1.9]; }); g.setAttribute('at', new THREE.InstancedBufferAttribute(at, 4)); g.setAttribute('ex', new THREE.InstancedBufferAttribute(ex, 2));
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { c: { value: picture(name + '-c', true) }, n: { value: picture(name + '-n') }, sun: { value: k }, sunC: { value: sun.color.clone().multiplyScalar(sun.intensity) }, amb: { value: scene.userData.ambient }, fogC: { value: scene.fog.color }, fogR: { value: new THREE.Vector2(scene.fog.near, scene.fog.far) }, tint: { value: new THREE.Color(tint) } },
    vertexShader: `attribute vec4 at; attribute vec2 ex; varying vec2 q; varying vec3 X; varying float dist, tone, up; void main(){ vec3 e = cameraPosition - at.xyz; vec2 f = normalize(e.xz); vec3 x = vec3(f.y, 0., -f.x); X = vec3(f.x, f.y, 0.); vec3 p = at.xyz + (x * position.x + vec3(0., position.y, 0.)) * at.w; float a = fract(atan(f.x, f.y) * .1591549 + ex.x); float i = mod(floor(a * 8. + .5), 8.);
      q = (vec2(mod(i, 4.), 1. - floor(i / 4.)) + clamp(uv, .004, .996)) * vec2(.25, .5); tone = ex.y; up = uv.y; vec4 v = viewMatrix * modelMatrix * vec4(p, 1.); dist = -v.z; gl_Position = projectionMatrix * v; }`,
    fragmentShader: `uniform sampler2D c, n; uniform vec3 sun, sunC, amb, fogC, tint; uniform vec2 fogR; varying vec2 q; varying vec3 X; varying float dist, tone, up;
      void main(){ vec4 t = texture2D(c, q, -.6); if (t.a < .38) discard; vec3 a = t.rgb / max(t.a, .4), m = texture2D(n, q).xyz * 2. - 1.; vec3 F = vec3(X.x, 0., X.y), R = vec3(X.y, 0., -X.x); vec3 N = normalize(R * m.x + vec3(0., 1., 0.) * m.y + F * max(m.z, .05));
        float d = max(0., dot(N, sun)) * .75 + .25 * pow(max(0., dot(-F, sun)), 2.) + .12; vec3 l = sunC * d * .3183 + amb * (.35 + .65 * (N.y * .5 + .5)) * mix(.45, 1., smoothstep(.25, .8, up)); vec3 o = a * tint * tone * l; o = mix(o, fogC, smoothstep(fogR.x, fogR.y, dist)); gl_FragColor = vec4(o, 1.);
        #include <colorspace_fragment>
      }` })); m.frustumCulled = false; const o = new THREE.Group(); o.add(blobs(under, .55), m); scene.add(o); return o;
}

/* Scanned objects, instanced. list: [x, y, z, ry, scale]; they arrive when they arrive. */
const gltf = new GLTFLoader(), files = {};
export function props(scene, name, list, { scale = 1 / 6, glow = null, tint = null, shadow = .8 } = {}) {
  const o = new THREE.Group(); scene.add(o); if (shadow) o.add(blobs(list.map(([x, y, z, , s = 1]) => [x, y + .012, z, s * shadow]), .7));
  wait(files[name] ??= again(() => gltf.loadAsync(URL + name + '.glb'))).then(f => { f.scene.updateMatrixWorld(true); f.scene.traverse(n => { if (!n.isMesh) return; const mat = n.material.clone(); mat.envMapIntensity = 1; if (glow && /bulb|glass/.test(mat.name)) { mat.emissive = new THREE.Color(glow); mat.emissiveIntensity = /bulb/.test(mat.name) ? 14 : 1.4; mat.emissiveMap = null; mat.transparent = false; } if (tint) mat.color.multiply(new THREE.Color(tint));
    const m = new THREE.InstancedMesh(n.geometry, mat, list.length); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; list.forEach(([x, y, z, ry = 0, s = 1], i) => m.setMatrixAt(i, M.compose(V.set(x, y, z), Q.setFromEuler(E.set(0, ry, 0)), W.setScalar(s * scale)).multiply(n.matrixWorld))); o.add(m); }); scene.userData.sun.shadow.needsUpdate = true; });
  return o;
}

/* Walkers: one smooth body whose legs and arms swing in the vertex shader. */
export function people(n, coats, seed = 1, size = .34) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0, 0, 0, 0], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
  const ph = new THREE.InstancedBufferAttribute(new Float32Array(n), 1); ph.setUsage(THREE.DynamicDrawUsage); g.setAttribute('ph', ph);
  const mat = patch(new THREE.MeshStandardMaterial({ roughness: .85 }), { head: 'varying vec3 vB; varying float vK;', vertex: `{ vB = position; vK = fract(sin(float(gl_InstanceID) * 12.9898) * 43758.5); float build = .9 + .22 * fract(vK * 31.); transformed.x *= build; transformed.z *= mix(1., build, .6); if (vK > .5) { transformed.xz *= 1. + .16 * smoothstep(1.05, .7, position.y) * step(.62, position.y) * step(abs(position.x), .19); transformed.xz *= 1. - .07 * smoothstep(1.2, 1.4, position.y) * step(position.y, 1.5); } float side = position.x > 0. ? 1. : -1., s = sin(ph) * side;
      float leg = smoothstep(.96, .8, position.y) * step(abs(position.x), .19), arm = smoothstep(1.42, 1.3, position.y) * smoothstep(.175, .21, abs(position.x)) * step(.75, position.y);
      float a = s * .5 * leg - s * .42 * arm; float y0 = leg > 0. ? .93 : 1.38; vec2 q = vec2(transformed.y - y0, transformed.z); q = mat2(cos(a), sin(a), -sin(a), cos(a)) * q; float knee = leg * smoothstep(.55, .3, position.y) * max(0., cos(ph) * side) * .22; transformed.y = q.x + y0 + knee * .35; transformed.z = q.y - knee; }`.replace('ph)', 'ph)'),
    color: `{ vec3 coat = diffuseColor.rgb, trouser = mix(vec3(.012, .014, .02), vec3(.05, .055, .075), vK), skin = mix(vec3(.12, .06, .035), vec3(.52, .32, .22), fract(vK * 7.)), hair = mix(vec3(.008), vec3(.09, .05, .02), fract(vK * 13.)); float hem = mix(.86, .62, step(.55, fract(vK * 5.))); float fold = .84 + .16 * sin(vB.y * 46. + sin(vB.x * 40.) * 2. + vK * 40.) * smoothstep(.2, .0, abs(fract(vB.y * 2.1) - .5));
      vec3 c = vB.y < hem ? trouser : coat; if (vB.y < .1) c = vec3(.01); if (vB.y > 1.5) c = skin; if (vB.y > 1.7 || (vB.y > 1.58 && vB.z < -.01)) c = hair; if (abs(vB.x) > .2 && vB.y < .87 && vB.y > .72) c = skin; if (vK < .6 && vB.z > .06 && vB.y > 1.12 && vB.y < 1.5 && abs(vB.x) < (vB.y - 1.1) * .16) c = mix(vec3(.75), vec3(.25, .3, .4), fract(vK * 23.)); if (vK > .5 && vB.y > 1.42 && vB.y < 1.66 && vB.z < .0 && abs(vB.x) < .09) c = hair; if (vK > .35 && vB.x < -.11 && vB.x > -.2 && vB.y > .9 && vB.y < 1.2 && vB.z < -.03) c = vec3(.05, .03, .02); c *= fold; diffuseColor.rgb = c * (.8 + .2 * smoothstep(0., 1.2, vB.y)); }` });
  mat.onBeforeCompile = (f => s => { f(s); s.vertexShader = 'attribute float ph;\n' + s.vertexShader; })(mat.onBeforeCompile);
  const m = new THREE.InstancedMesh(g, mat, n), r = rng(seed), c = new THREE.Color(); m.frustumCulled = false; m.castShadow = m.receiveShadow = true;
  for (let i = 0; i < n; i++) m.setColorAt(i, c.set(coats[Math.floor(r() * coats.length)]));
  const kind = n > 150 ? 'person' : 'person-near'; wait(files[kind] ??= fetch(URL + kind + '.json').then(q => q.json())).then(d => { g.setAttribute('position', new THREE.Float32BufferAttribute(d.p, 3)); g.setIndex(d.i); g.computeVertexNormals(); });
  m.userData.put = (i, x, y, z, ry, phase = 0) => { m.setMatrixAt(i, M.compose(V.set(x, y, z), Q.setFromEuler(E.set(0, ry, 0)), W.setScalar(size * .58 * (.95 + (i % 7) * .018)))); ph.setX(i, phase); ph.needsUpdate = true; };
  return m;
}

/* Water: the mirrored view, broken by small waves, darker where you look straight down. */
export function pool(w, d, { deep = '#050a14', wave = 1 } = {}) {
  const time = { value: 0 }, m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: { ...FEEL, time, t: MIRROR.t, k: MIRROR.k, s: MIRROR.s, deep: { value: new THREE.Color(deep) }, wave: { value: wave } },
    vertexShader: 'varying vec3 p; void main(){ vec4 q = modelMatrix * vec4(position, 1.); p = q.xyz; gl_Position = projectionMatrix * viewMatrix * q; }',
    fragmentShader: `${FEEL_GLSL} varying vec3 p; uniform float time, k, wave; uniform vec2 s; uniform vec3 deep; uniform sampler2D t;
      float h(vec2 a){ return fract(sin(dot(a, vec2(41.3, 289.1))) * 9871.7); } float ns(vec2 a){ vec2 i = floor(a), f = fract(a); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); }
      float hgt(vec2 a){ return ns(a * vec2(1.1, 2.6) + time * vec2(.12, .3)) + .5 * ns(a * vec2(2.7, 5.9) - time * vec2(.25, .35)) + .22 * ns(a * vec2(7., 13.) + time * .6) + tK * 3.4 * sin(distance(a, tP.xz) * 5. - time * 7.) * exp(-distance(a, tP.xz) * .5); }
      void main(){ vec3 e = p - cameraPosition; float d = length(e); e /= d; vec2 a = p.xz; float z = hgt(a); vec2 g = vec2(hgt(a + vec2(.05, 0.)) - z, hgt(a + vec2(0., .05)) - z) / .05; float fade = 1. / (1. + d * .05); vec3 n = normalize(vec3(-g.x * .035 * wave, 1., -g.y * .035 * wave));
        float f = .02 + .98 * pow(1. - max(0., dot(-e, n)), 5.); vec2 q = gl_FragCoord.xy / s + vec2(g.x * .012, g.y * .03) * wave * fade; vec3 r = texture2D(t, q).rgb * .5 + texture2D(t, q + vec2(0., .006)).rgb * .25 + texture2D(t, q - vec2(0., .006)).rgb * .25;
        gl_FragColor = vec4(mix(deep, r * k, clamp(f * 1.15 + .1, 0., .96)), 1.);
        #include <colorspace_fragment>
      }` })); m.userData.time = time; m.userData.water = true; return m;
}
