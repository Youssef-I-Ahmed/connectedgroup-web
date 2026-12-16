// The visible front and return edges are traced from the transparent reference.
// Coordinates are registered to the hero's 960 × 540 frame. Depth is inferred.
const DISTANCE = 4.6;
const FRONT = 0.36;
const REAR = -0.37;
const CENTER = [471.02, 291];
const CREST = [380.6, 159.4];
const JOINT = [392, 236.2];
const REAR_CREST = [372, 177];
const REAR_JOINT = [381, 259];

export const REF = {
  dist: DISTANCE,
  fov: (2 * Math.atan(1 / DISTANCE) * 180) / Math.PI,
  pose: [-18, 9, 2],
};

const RIBBON_FRONT_INNER = [CREST,
  [421, 199, 463, 236, 503, 268],
  [546, 304, 583, 327, 619, 325.4],
  [657, 325, 685, 299, 685.1, 267.8],
  [685, 236, 664, 209, 635.4, 194.2],
  [615, 184, 594, 180.3, 576, 182.8],
  [547, 185.4, 524.5, 207.4, 517.5, 240.7],
];
const RIBBON_FRONT_OUTER = [JOINT,
  [424, 263, 451, 293, 481, 319.4],
  [525, 354, 565, 373.4, 603.4, 371.5],
  [670, 370, 726, 329, 724.4, 271.8],
  [724, 231.7, 700, 197.4, 672, 176.7],
  [646.6, 156.8, 607.7, 143.6, 574, 144.1],
  [526, 143.8, 495.6, 167.7, 481.1, 207.9],
];
const RIBBON_REAR_INNER = [REAR_CREST,
  [397, 205, 442, 244, 483, 280],
  [523, 308, 555, 343, 587, 354],
  [609, 361, 624.5, 342.2, 616.7, 324.9],
  [611.8, 308.5, 602.9, 298, 588.8, 287.8],
  [575.4, 278.3, 560.7, 271.8, 545.9, 268.9],
  [530, 265.8, 514.7, 265.8, 502.5, 268.2],
];
const RIBBON_REAR_OUTER = [REAR_JOINT,
  [403, 317, 443, 361.5, 475, 382.5],
  [506, 401.9, 541, 413.6, 573, 410.4],
  [617, 409.8, 666, 370.2, 688, 341.8],
  [697, 319, 699, 267.8, 657.5, 225.2],
  [629.6, 192.9, 580, 165.7, 549.2, 169],
  [514, 168, 476, 195, 457.1, 227.1],
];
const LEG_FRONT_LEFT = [CREST, [378, 180, 363, 212, 351.8, 235.2], [331.5, 274.4, 285.5, 359.2, 256.8, 411.2]];
const LEG_FRONT_RIGHT = [CREST, JOINT, [389.2, 283, 390.6, 366.4, 392.3, 413.8]];
const LEG_REAR_LEFT = [REAR_CREST, [356, 193, 332.6, 232.5, 317, 254.5], [274.4, 320.3, 233.6, 396.1, 218.4, 437.8]];
const LEG_REAR_RIGHT = [REAR_CREST, REAR_JOINT, [390.2, 320.4, 394.1, 399.3, 391, 417.8]];
const GROOVES = [
  [[299.3, 414.5], [392, 248], 4.5],
  [[332, 415.3], [391.8, 290.7], 4.1],
  [[357.1, 416], [391.8, 339], 3.6],
  [[378.1, 416.3], [392.4, 375.7], 3],
];

function rail(THREE, [start, ...segments]) {
  let origin = new THREE.Vector2(...start);
  const curves = segments.map((segment) => {
    const target = new THREE.Vector2(...segment.slice(-2));
    const curve = segment.length === 2
      ? new THREE.LineCurve(origin, target)
      : new THREE.CubicBezierCurve(origin, new THREE.Vector2(...segment.slice(0, 2)), new THREE.Vector2(...segment.slice(2, 4)), target);
    origin = target;
    return curve;
  });
  return (u) => {
    const progress = u * curves.length;
    const i = Math.min(curves.length - 1, Math.floor(progress));
    return curves[i].getPoint(progress - i);
  };
}

function patch(THREE, at, rows, columns, reverse) {
  const points = [];
  const indices = [];
  for (let i = 0; i <= rows; i++) {
    for (let j = 0; j <= columns; j++) {
      const { x, y, z } = at(i / rows, j / columns);
      points.push(x, y, z);
      if (i === rows || j === columns) continue;
      const a = i * (columns + 1) + j;
      const b = a + 1, c = a + columns + 1, d = c + 1;
      if (reverse) indices.push(a, c, b, b, c, d);
      else indices.push(a, b, c, b, d, c);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export function createLogoModel(THREE, material) {
  const inverse = new THREE.Quaternion()
    .setFromEuler(new THREE.Euler(...REF.pose.map(THREE.MathUtils.degToRad), "ZYX"))
    .invert();
  const eye = new THREE.Vector3(0, 0, DISTANCE).applyQuaternion(inverse);
  const onPlane = ({ x, y }, z) => {
    const ray = new THREE.Vector3((x - CENTER[0]) / 270, (CENTER[1] - y) / 270, -DISTANCE).applyQuaternion(inverse);
    return ray.multiplyScalar((z - eye.z) / ray.z).add(eye);
  };
  const grooves = GROOVES.map(([a, b, width]) => {
    const foot = new THREE.Vector2(...a), tip = new THREE.Vector2(...b);
    const axis = foot.clone().sub(tip).normalize();
    return { normal: new THREE.Vector2(-axis.y, axis.x), tip, axis, width };
  });
  const legRelief = (point) => {
    let recess = 0;
    for (const groove of grooves) {
      const x = point.x - groove.tip.x, y = point.y - groove.tip.y;
      const along = x * groove.axis.x + y * groove.axis.y;
      const across = Math.abs(x * groove.normal.x + y * groove.normal.y);
      const taper = THREE.MathUtils.smoothstep(along, 0, 27);
      recess = Math.max(recess, taper * (1 - THREE.MathUtils.smoothstep(across, 0.4, groove.width)));
    }
    return 0.023 * recess;
  };

  const group = new THREE.Group();
  const loft = (name, frontRails, rearRails, rows, across, relief) => {
    const [nearA, nearB] = frontRails.map((points) => rail(THREE, points));
    const [farA, farB] = rearRails.map((points) => rail(THREE, points));
    const front = (u, v) => {
      const a = nearA(u), b = nearB(u);
      const width = a.distanceTo(b);
      const point = a.lerp(b, v);
      const edge = Math.min(width * v, width * (1 - v), 180 * u, 130 * (1 - u));
      const crown = 0.013 * Math.sin(Math.PI * v);
      const bevel = 0.015 * (1 - THREE.MathUtils.smoothstep(edge, 0, 4));
      return onPlane(point, FRONT + crown - bevel - relief(point));
    };
    const rear = (u, v) => onPlane(farA(u).lerp(farB(u), v), REAR + 0.09 * u);
    const mid = front(0.5, 0.5);
    const du = front(0.51, 0.5).sub(mid);
    const dv = front(0.5, 0.51).sub(mid);
    const reverse = dv.cross(du).z < 0;
    const part = new THREE.Group();
    part.name = name;
    const add = (geometry, region) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.name = region;
      part.add(mesh);
    };
    add(patch(THREE, front, rows, across, reverse), "Polished face");
    add(patch(THREE, rear, rows, 8, !reverse), "Rear face");
    for (const [coordinates, count, label] of [
      [(v) => [0, v], across, "Join"],
      [(u) => [u, 1], rows, "Outer return"],
      [(v) => [1, 1 - v], across, "End return"],
      [(u) => [1 - u, 0], rows, "Inner return"],
    ]) {
      const wall = (t, v) => {
        const uv = coordinates(v);
        return front(...uv).lerp(rear(...uv), t);
      };
      add(patch(THREE, wall, 3, count, !reverse), label);
    }
    group.add(part);
  };
  loft("Gold ribbon and open ring", [RIBBON_FRONT_INNER, RIBBON_FRONT_OUTER], [RIBBON_REAR_INNER, RIBBON_REAR_OUTER], 126, 28, () => 0);
  loft("Tapered foot with four recessed channels", [LEG_FRONT_LEFT, LEG_FRONT_RIGHT], [LEG_REAR_LEFT, LEG_REAR_RIGHT], 102, 116, legRelief);
  return group;
}
