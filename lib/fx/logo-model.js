// Procedural gold monogram (port of the generator that produced public/models/gold-monogram.glb,
// from gold-logo-3d/index.html). Building it in code lets us shape what a GLB can't be tuned for:
// big rounded bevels and deep, soft grooves on the A, like the logo at the end of the hero video.
// Units: reference-image px at the front plane. Returns a THREE.Group (unrotated, uncentered).
const FIT = { ax: 331.35, ay: 111.85, f1x: 29.55, f1y: 701.93, f2y: 681.05, xj: 352.01, phi: 43.56, w: 150.44, cx: 812.13, cy: 368.02, wl: 108.32, D: 526.89 };
const OX = 560, OY = 420;
// Reference camera fitted to the logo artwork the video was made from (perspective, not ortho).
export const REF = { dist: 1208.85, fov: 2 * Math.atan(875 / 2 / 1208.85) * (180 / Math.PI), pose: [-16.18, 8.36, 1.47] };

export function createLogoModel(THREE, material, opts = {}) {
  const P = { ...FIT, ...opts };
  const bevel = opts.bevel ?? 22; // GLB: 12 (thin chamfer) -> rounded edge like the video
  const segs = opts.bevelSegments ?? 8;
  const grooveDepth = opts.grooveDepth ?? 140; // GLB: 40
  const grooveHalf = opts.grooveHalf ?? 7; // same as GLB
  const slatBevel = opts.slatBevel ?? 14; // GLB: 6 (that thin bevel read as an outlined "frame"); now rounded ridges
  const stepBack = opts.stepBack ?? 0; // GLB: 6
  const railW = opts.railWidth ?? 26;
  const useRail = opts.rail ?? false; // GLB: true (a bottom rail framed the grooves like a panel)

  const V2 = THREE.Vector2;
  const v = (x, y) => new V2(x - OX, -(y - OY));
  const rad = THREE.MathUtils.degToRad;
  const d = new V2(Math.cos(rad(P.phi)), Math.sin(rad(P.phi)));
  const n = new V2(-d.y, d.x);
  const add = (a, b, s = 1) => new V2(a.x + b.x * s, a.y + b.y * s);
  const lerp2 = (a, b, t) => new V2(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t);

  const A = new V2(P.ax, P.ay), C = new V2(P.cx, P.cy);
  const c0 = add(A, n, P.w / 2);
  const T = add(c0, d, C.clone().sub(c0).dot(d));
  const rc = C.distanceTo(T);
  const tht = Math.atan2(T.y - C.y, T.x - C.x);
  const L = add(A, n, P.w);
  const J = add(L, d, (P.xj - L.x) / d.x);
  const F1 = new V2(P.f1x, P.f1y), F2 = new V2(P.xj, P.f2y);

  const side = (p) => p.clone().sub(A).dot(n);
  const R_out = rc + P.w / 2;
  const widthAt = (a) => { let u = Math.min(1, Math.max(0, (tht - a) / rad(70))); u = u * u * (3 - 2 * u); return P.w + (P.wl - P.w) * u; };
  const pt = (a, r) => new V2(C.x + r * Math.cos(a), C.y + r * Math.sin(a));
  const N = 160, gap = 3;
  const inner = [], outer = [];
  for (let i = 0; i <= N * 2; i++) {
    const a = tht - (i / N) * Math.PI;
    const pi = pt(a, R_out - widthAt(a)), po = pt(a, R_out);
    if (i > N / 2 && (side(pi) > -gap || side(po) > -gap)) break;
    inner.push(pi); outer.push(po);
  }
  const ribbonPts = [A, ...inner, ...outer.reverse(), J];
  const legPts = [A, F1, F2, J];

  const toShape = (pts) => {
    const s = new THREE.Shape();
    const q = pts.map((p) => v(p.x, p.y));
    if (THREE.ShapeUtils.isClockWise(q)) q.reverse();
    s.setFromPoints(q);
    return s;
  };
  const extrude = (pts, depth, bv, sg = segs) => {
    const g = new THREE.ExtrudeGeometry(toShape(pts), {
      depth: Math.max(1, depth - 2 * bv), bevelEnabled: true, bevelThickness: bv, bevelSize: bv,
      bevelOffset: -bv, bevelSegments: sg, curveSegments: 1, steps: 1,
    });
    g.translate(0, 0, -depth + bv);
    g.computeVertexNormals();
    return g;
  };

  const grooveTs = [[0.36, 0.2], [0.55, 0.42], [0.69, 0.6], [0.81, 0.76], [0.91, 0.89]];
  const lines = grooveTs.map(([tb, te]) => [lerp2(F1, F2, tb), lerp2(J, F2, te)]);
  const clipHalf = (poly, a, b, off, keepLeft) => {
    const dir = b.clone().sub(a).normalize(), nn = new V2(-dir.y, dir.x);
    const f = (p) => (p.clone().sub(a).dot(nn) - off) * (keepLeft ? 1 : -1);
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i], q = poly[(i + 1) % poly.length], fp = f(p), fq = f(q);
      if (fp >= 0) out.push(p);
      if ((fp >= 0) !== (fq >= 0)) out.push(lerp2(p, q, fp / (fp - fq)));
    }
    return out;
  };
  const slats = [];
  for (let i = 0; i <= lines.length; i++) {
    let poly = legPts.slice();
    if (i > 0) { const [a, b] = lines[i - 1]; poly = clipHalf(poly, a, b, grooveHalf, true); }
    if (i < lines.length) { const [a, b] = lines[i]; poly = clipHalf(poly, a, b, -grooveHalf, false); }
    if (i > 0 && useRail) poly = clipHalf(poly, F1, F2, -(railW + 2 * grooveHalf), false);
    if (poly.length >= 3) slats.push(poly);
  }
  if (useRail) {
    let rail = clipHalf(legPts.slice(), F1, F2, -railW, true);
    rail = clipHalf(rail, lines[0][0], lines[0][1], -2, true);
    if (rail.length >= 3) slats.push(rail);
  }

  const logo = new THREE.Group();
  const legBase = new THREE.Mesh(extrude(legPts, P.D - grooveDepth, 6, 4), material);
  legBase.position.z = -grooveDepth;
  logo.add(legBase);
  slats.forEach((poly, i) => {
    const isRail = useRail && i === slats.length - 1, k = i === 0 || isRail ? 0 : i;
    const m = new THREE.Mesh(extrude(poly, P.D * 0.5, i === 0 ? bevel : slatBevel), material);
    m.position.z = -k * stepBack;
    logo.add(m);
  });
  logo.add(new THREE.Mesh(extrude(ribbonPts, P.D, bevel), material));
  return logo;
}
