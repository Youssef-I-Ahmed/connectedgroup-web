// Converts a Figma Sites file (.site export) into positioned HTML + CSS.
// Usage: node tools/convert-fig.mjs design/connected-group.site
// Outputs (generated, never edit by hand; put fixes in app/fixes.css):
//   app/generated.css            node styles (.n-<id>), all units calc(N*var(--u))
//   lib/generated/pages.json     { slug: { height, html } } per page (EN source text)
//   i18n/strings.en.json         every visible string (keys for i18n/ar.json)
//   public/figma/<hash>.<ext>    images
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import os from "node:os";
import kiwi from "kiwi-schema";
import * as pako from "pako";
import * as fzstd from "fzstd";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const src = process.argv[2] || "design/connected-group.site";

// Figma route -> site route
const ROUTES = {
  "/": "home",
  "/about": "about",
  "/careers": "careers",
  "/careers-2": "news",
  "/careers-3": "subsidiaries",
  "/connect": "connect",
};
// Link targets by link text (Figma hyperlink payload is not in the export)
const LINKS = {
  home: "/",
  about: "/about",
  subsidiaries: "/subsidiaries",
  careers: "/careers",
  news: "/news",
  connect: "/connect",
};

// ---------- unzip + decode ----------
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "figsite-"));
execFileSync("unzip", ["-o", "-q", path.resolve(src), "-d", tmp]);
const buf = fs.readFileSync(path.join(tmp, "canvas.fig"));
let off = 12;
const chunks = [];
while (off < buf.length) {
  const len = buf.readUInt32LE(off);
  off += 4;
  chunks.push(buf.subarray(off, off + len));
  off += len;
}
const inflate = (c) => {
  if (c[0] === 0x28 && c[1] === 0xb5) return fzstd.decompress(c);
  try {
    return pako.inflateRaw(c);
  } catch {
    return pako.inflate(c);
  }
};
const schema = kiwi.compileSchema(kiwi.decodeBinarySchema(inflate(chunks[0])));
const doc = schema.decodeMessage(inflate(chunks[1]));
const blobs = doc.blobs.map((b) => Buffer.from(b.bytes));

// ---------- tree ----------
const gid = (g) => `${g.sessionID}-${g.localID}`;
const byId = {};
for (const n of doc.nodeChanges) {
  n._id = gid(n.guid);
  n._ch = [];
  byId[n._id] = n;
}
for (const n of doc.nodeChanges) {
  if (!n.parentIndex) continue;
  const p = byId[gid(n.parentIndex.guid)];
  if (p) p._ch.push(n);
}
for (const n of doc.nodeChanges)
  n._ch.sort((a, b) => (a.parentIndex.position < b.parentIndex.position ? -1 : 1));

// ---------- helpers ----------
const r2 = (v) => Math.round(v * 100) / 100;
const U = (v) => (Math.abs(v) < 0.005 ? "0" : `calc(${r2(v)}*var(--u))`);
const rgba = (c, o = 1) => {
  const a = r2((c.a ?? 1) * o);
  const to = (x) => Math.round(x * 255);
  return a >= 1 ? `rgb(${to(c.r)},${to(c.g)},${to(c.b)})` : `rgba(${to(c.r)},${to(c.g)},${to(c.b)},${a})`;
};
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const escAttr = (s) => esc(s).replace(/"/g, "&quot;");
const visiblePaints = (ps) => (ps || []).filter((p) => p.visible !== false && (p.opacity ?? 1) > 0);

function pathFromBlob(i) {
  const b = blobs[i];
  let o = 0;
  const f = () => {
    const v = b.readFloatLE(o);
    o += 4;
    return r2(v);
  };
  let d = "";
  while (o < b.length) {
    const c = b[o++];
    if (c === 0) d += "Z";
    else if (c === 1) d += `M${f()} ${f()}`;
    else if (c === 2) d += `L${f()} ${f()}`;
    else if (c === 3) d += `Q${f()} ${f()} ${f()} ${f()}`;
    else if (c === 4) d += `C${f()} ${f()} ${f()} ${f()} ${f()} ${f()}`;
    else break;
  }
  return d;
}

function invert(t) {
  const det = t.m00 * t.m11 - t.m01 * t.m10;
  return {
    m00: t.m11 / det,
    m01: -t.m01 / det,
    m10: -t.m10 / det,
    m11: t.m00 / det,
    m02: (t.m01 * t.m12 - t.m11 * t.m02) / det,
    m12: (t.m10 * t.m02 - t.m00 * t.m12) / det,
  };
}
const apply = (t, x, y) => [t.m00 * x + t.m01 * y + t.m02, t.m10 * x + t.m11 * y + t.m12];

// images
const imgOut = path.join(ROOT, "public/figma");
fs.mkdirSync(imgOut, { recursive: true });
const images = {};
function imageUrl(hashB64) {
  const hex = Buffer.from(hashB64 instanceof Uint8Array ? hashB64 : Buffer.from(hashB64, "base64")).toString("hex");
  if (images[hex]) return images[hex];
  const file = path.join(tmp, "images", hex);
  if (!fs.existsSync(file)) return null;
  const head = fs.readFileSync(file).subarray(0, 4);
  const ext = head[0] === 0x89 ? "png" : head[0] === 0xff ? "jpg" : "bin";
  fs.copyFileSync(file, path.join(imgOut, `${hex}.${ext}`));
  return (images[hex] = `/figma/${hex}.${ext}`);
}

function fontWeight(style = "") {
  const s = style.toLowerCase().replace(/\s/g, "");
  if (s.includes("thin")) return 100;
  if (s.includes("extralight")) return 200;
  if (s.includes("light")) return 300;
  if (s.includes("medium")) return 500;
  if (s.includes("semibold")) return 600;
  if (s.includes("extrabold")) return 800;
  if (s.includes("black")) return 900;
  if (s.includes("bold")) return 700;
  return 400;
}
const FONT_VARS = {
  Inter: "var(--f-inter)",
  Alexandria: "var(--f-alexandria)",
  Roboto: "var(--f-roboto)",
  "Inria Sans": "var(--f-inria)",
  Poppins: "var(--f-poppins)",
};
const fontFamily = (fam) => `${FONT_VARS[fam] || `'${fam}'`}, sans-serif`;

// ---------- css collection ----------
const css = [];
const strings = new Set();
const rule = (sel, decls) => {
  const body = Object.entries(decls)
    .filter(([, v]) => v !== undefined && v !== null && v !== "")
    .map(([k, v]) => `${k}:${v}`)
    .join(";");
  if (body) css.push(`${sel}{${body}}`);
};

// "art" = a subtree with no text (logos, vector illustrations). Its insides keep physical
// left positions so RTL mirrors the art block as a whole without scrambling its pieces.
function hasText(n) {
  if (n.visible === false) return false;
  if (n.type === "TEXT") return true;
  return n._ch.some(hasText);
}
function inArt(n) {
  const p = n.parentIndex && byId[gid(n.parentIndex.guid)];
  return !!p && p.type !== "RESPONSIVE_SET" && !hasText(p);
}

function boxStyle(n, isRoot) {
  const s = {};
  const t = n.transform;
  if (!isRoot) {
    s.position = "absolute";
    s[inArt(n) ? "left" : "inset-inline-start"] = U(t.m02);
    s.top = U(t.m12);
    if (Math.abs(t.m01) > 1e-4 || Math.abs(t.m00 - 1) > 1e-4) {
      s.transform = `matrix(${r2(t.m00 * 1e4) / 1e4},${r2(t.m10 * 1e4) / 1e4},${r2(t.m01 * 1e4) / 1e4},${r2(t.m11 * 1e4) / 1e4},0,0)`;
      s["transform-origin"] = "0 0";
    }
  } else {
    s.position = "relative";
  }
  s.width = U(n.size.x);
  s.height = U(n.size.y);
  if (n.opacity !== undefined && n.opacity < 1) s.opacity = r2(n.opacity);
  if (n.blendMode && !["PASS_THROUGH", "NORMAL"].includes(n.blendMode))
    s["mix-blend-mode"] = n.blendMode.toLowerCase().replace(/_/g, "-");
  return s;
}

function radius(n) {
  const tl = n.rectangleTopLeftCornerRadius ?? n.cornerRadius ?? 0;
  const tr = n.rectangleTopRightCornerRadius ?? n.cornerRadius ?? 0;
  const br = n.rectangleBottomRightCornerRadius ?? n.cornerRadius ?? 0;
  const bl = n.rectangleBottomLeftCornerRadius ?? n.cornerRadius ?? 0;
  if (!tl && !tr && !br && !bl) return undefined;
  if (n.type === "ELLIPSE") return "50%";
  return [tl, tr, br, bl].map(U).join(" ");
}

function cssGradient(p, w, h) {
  const t = p.transform;
  // t maps node-normalized -> gradient space; gradient runs along x of gradient space
  let gx = t.m00 / w,
    gy = t.m01 / h;
  const len = Math.hypot(gx, gy) || 1;
  const dx = gx / len,
    dy = gy / len;
  const ang = (Math.atan2(dx, -dy) * 180) / Math.PI;
  const L = Math.abs(w * dx) + Math.abs(h * dy);
  const tAt = (x, y) => t.m00 * (x / w) + t.m01 * (y / h) + t.m02;
  const t0 = tAt(w / 2 - (dx * L) / 2, h / 2 - (dy * L) / 2);
  const t1 = tAt(w / 2 + (dx * L) / 2, h / 2 + (dy * L) / 2);
  const stops = p.stops
    .map((st) => `${rgba(st.color, p.opacity ?? 1)} ${r2(((st.position - t0) / (t1 - t0)) * 100)}%`)
    .join(",");
  return `linear-gradient(${r2(ang)}deg,${stops})`;
}

function backgrounds(n) {
  const ps = visiblePaints(n.fillPaints);
  if (!ps.length) return {};
  const layers = [];
  const sizes = [];
  const posns = [];
  for (const p of [...ps].reverse()) {
    if (p.type === "SOLID") {
      layers.push(`linear-gradient(${rgba(p.color, p.opacity ?? 1)},${rgba(p.color, p.opacity ?? 1)})`);
      sizes.push("100% 100%");
      posns.push("0 0");
    } else if (p.type === "GRADIENT_LINEAR") {
      layers.push(cssGradient(p, n.size.x, n.size.y));
      sizes.push("100% 100%");
      posns.push("0 0");
    } else if (p.type === "IMAGE" && p.image) {
      const url = imageUrl(p.image.hash);
      if (!url) continue;
      layers.push(`url(${url})`);
      if (p.imageScaleMode === "FIT") {
        sizes.push("contain");
        posns.push("center");
      } else if (p.imageScaleMode === "STRETCH" && p.transform) {
        const t = p.transform;
        const W = n.size.x / t.m00,
          H = n.size.y / t.m11;
        sizes.push(`${U(W)} ${U(H)}`);
        posns.push(`${U((-t.m02 / t.m00) * n.size.x)} ${U((-t.m12 / t.m11) * n.size.y)}`);
      } else {
        sizes.push("cover");
        posns.push("center");
      }
    }
  }
  if (!layers.length) return {};
  if (layers.length === 1 && ps.length === 1 && ps[0].type === "SOLID")
    return { background: rgba(ps[0].color, ps[0].opacity ?? 1) };
  return {
    "background-image": layers.join(","),
    "background-size": sizes.join(","),
    "background-position": posns.join(","),
    "background-repeat": "no-repeat",
  };
}

function strokesAndEffects(n, hasFill) {
  const s = {};
  const shadows = [];
  const filters = [];
  const sp = visiblePaints(n.strokePaints).find((p) => p.type === "SOLID");
  if (sp && n.strokeWeight) {
    const c = rgba(sp.color, sp.opacity ?? 1);
    const ind = n.borderStrokeWeightsIndependent;
    const w = n.strokeWeight;
    const inside = n.strokeAlign !== "OUTSIDE";
    if (ind) {
      const T = n.borderTopWeight || 0,
        B = n.borderBottomWeight || 0,
        L = n.borderLeftWeight || 0,
        R = n.borderRightWeight || 0;
      if (T) shadows.push(`inset 0 ${U(T)} 0 0 ${c}`);
      if (B) shadows.push(`inset 0 ${U(-B)} 0 0 ${c}`);
      if (L) shadows.push(`inset ${U(L)} 0 0 0 ${c}`);
      if (R) shadows.push(`inset ${U(-R)} 0 0 0 ${c}`);
    } else if (inside) {
      shadows.push(`inset 0 0 0 ${U(n.strokeAlign === "CENTER" ? w / 2 : w)} ${c}`);
      if (n.strokeAlign === "CENTER") shadows.push(`0 0 0 ${U(w / 2)} ${c}`);
    } else shadows.push(`0 0 0 ${U(w)} ${c}`);
  }
  for (const e of n.effects || []) {
    if (e.visible === false) continue;
    if (e.type === "DROP_SHADOW") {
      if (hasFill)
        shadows.push(`${U(e.offset.x)} ${U(e.offset.y)} ${U(e.radius)} ${U(e.spread || 0)} ${rgba(e.color)}`);
      else filters.push(`drop-shadow(${U(e.offset.x)} ${U(e.offset.y)} ${U(e.radius / 2)} ${rgba(e.color)})`);
    } else if (e.type === "INNER_SHADOW") {
      shadows.push(`inset ${U(e.offset.x)} ${U(e.offset.y)} ${U(e.radius)} ${U(e.spread || 0)} ${rgba(e.color)}`);
    } else if (e.type === "BACKGROUND_BLUR") {
      s["backdrop-filter"] = `blur(${U(e.radius / 2)})`;
      s["-webkit-backdrop-filter"] = s["backdrop-filter"];
    } else if (e.type === "LAYER_BLUR") filters.push(`blur(${U(e.radius / 2)})`);
  }
  if (shadows.length) s["box-shadow"] = shadows.join(",");
  if (filters.length) s.filter = filters.join(" ");
  return s;
}

// ---------- behaviors ----------
function behaviorAttrs(n, cls) {
  const b = n.behaviors || {};
  const attrs = [];
  if (b.hover && !b.hover.isDeleted && b.hover.state) {
    const st = b.hover.state;
    const tr = b.hover.transition || {};
    const dur = r2(tr.transitionDuration ?? 0.3);
    const tf = st.transform;
    const decl = {};
    if (tf && (Math.abs(tf.m00 - 1) > 1e-3 || Math.abs(tf.m11 - 1) > 1e-3 || tf.m02 || tf.m12)) {
      decl.scale = `${r2(tf.m00)} ${r2(tf.m11)}`;
      if (tf.m02 || tf.m12) decl.translate = `${U(tf.m02)} ${U(tf.m12)}`;
    }
    if (st.opacity !== undefined && st.opacity !== (n.opacity ?? 1)) decl.opacity = r2(st.opacity);
    rule(`.mx-hover .${cls}`, {
      transition: `scale ${dur}s cubic-bezier(.34,1.56,.64,1),translate ${dur}s ease,opacity ${dur}s ease`,
    });
    rule(`.mx-hover .${cls}:hover`, decl);
  }
  if (b.appear && !b.appear.isDeleted) {
    const a = b.appear;
    const es = a.enterState || {};
    const tr = a.enterTransition || {};
    const ef = tr.easingFunction;
    attrs.push(`data-appear="${a.trigger === "PAGE_LOAD" ? "load" : "view"}"`);
    rule(`.mx-appear .${cls}[data-appear]`, {
      "--ap-y": U(es.transform?.m12 || 0),
      "--ap-x": U(es.transform?.m02 || 0),
      "--ap-o": r2(es.opacity ?? 0),
      "--ap-d": `${r2(tr.transitionDuration ?? 0.6)}s`,
      "--ap-delay": `${r2(tr.delay ?? 0)}s`,
      "--ap-ease": ef ? `cubic-bezier(${ef.map(r2).join(",")})` : "ease-out",
    });
  }
  if (b.code && b.code.length) {
    const loopProp = (b.code[0].componentPropAssignments || []).find((a) => a.value && "boolValue" in a.value);
    const loop = loopProp ? loopProp.value.boolValue : true;
    attrs.push(`data-fx="typewriter" data-loop="${loop}" data-speed="50"`);
  }
  return attrs.join(" ");
}

// ---------- text ----------
function lineHeightPx(n, base) {
  const dt = n.derivedTextData;
  const lh = base.lineHeight;
  if (lh && lh.units === "PIXELS") return lh.value;
  if (lh && lh.units === "RAW") return lh.value * base.fontSize;
  if (lh && lh.units === "PERCENT" && lh.value !== 100) return (lh.value / 100) * base.fontSize;
  const bl = dt && dt.baselines;
  if (bl && bl.length > 1) return bl[1].lineY - bl[0].lineY;
  if (bl && bl.length) return bl[0].lineHeight;
  return base.fontSize * 1.2;
}

function textStyle(st, n) {
  const s = {};
  if (st.fontName) {
    s["font-family"] = fontFamily(st.fontName.family);
    s["font-weight"] = fontWeight(st.fontName.style);
    if (/italic/i.test(st.fontName.style)) s["font-style"] = "italic";
  }
  if (st.fontSize) s["font-size"] = U(st.fontSize);
  if (st.letterSpacing && st.letterSpacing.value)
    s["letter-spacing"] =
      st.letterSpacing.units === "PERCENT" ? `${Math.round(st.letterSpacing.value * 100) / 10000}em` : U(st.letterSpacing.value);
  const tc = { UPPER: "uppercase", LOWER: "lowercase", TITLE: "capitalize", ORIGINAL: "none" }[st.textCase];
  if (tc) s["text-transform"] = tc;
  if (st.textDecoration === "UNDERLINE") s["text-decoration"] = "underline";
  if (st.textDecoration === "STRIKETHROUGH") s["text-decoration"] = "line-through";
  const fp = visiblePaints(st.fillPaints);
  if (fp.length) {
    const p = fp[0];
    if (p.type === "SOLID") s.color = rgba(p.color, p.opacity ?? 1);
    else if (p.type === "GRADIENT_LINEAR") {
      s["background-image"] = cssGradient(p, n.size.x, n.size.y);
      s["-webkit-background-clip"] = "text";
      s["background-clip"] = "text";
      s.color = "transparent";
    }
  }
  return s;
}

function renderText(n, cls, tag, extra) {
  const chars = n.textData.characters;
  strings.add(chars.trim());
  const s = boxStyle(n);
  Object.assign(s, textStyle(n, n));
  s["line-height"] = U(lineHeightPx(n, n));
  s.margin = "0";
  const ar = n.textAutoResize;
  // keep Figma's line count: single-line texts never wrap (web fonts can be a hair wider)
  const lines = (n.derivedTextData && n.derivedTextData.baselines) || [];
  s["white-space"] = ar === "WIDTH_AND_HEIGHT" || lines.length === 1 ? "pre" : "pre-wrap";
  s["overflow-wrap"] = "break-word";
  const ha = { LEFT: "start", RIGHT: "end", CENTER: "center", JUSTIFIED: "justify" }[n.textAlignHorizontal] || "start";
  s["text-align"] = ha;
  s.display = "flex";
  s["flex-direction"] = "column";
  s["justify-content"] = { TOP: "flex-start", CENTER: "center", BOTTOM: "flex-end" }[n.textAlignVertical] || "flex-start";
  if (ar === "WIDTH_AND_HEIGHT") s.height = "auto";
  rule(`.${cls}`, s);

  // runs
  const ids = n.textData.characterStyleIDs || [];
  const table = {};
  for (const o of n.textData.styleOverrideTable || []) table[o.styleID] = o;
  const runs = [];
  const arr = [...chars];
  for (let i = 0; i < arr.length; i++) {
    const id = ids[i] || 0;
    if (runs.length && runs[runs.length - 1].id === id) runs[runs.length - 1].t += arr[i];
    else runs.push({ id, t: arr[i] });
  }
  let inner = "";
  for (const r of runs) {
    const o = table[r.id];
    if (!r.id || !o) {
      inner += esc(r.t);
      continue;
    }
    const rs = textStyle(o, n);
    if (o.lineHeight) rs["line-height"] = U(lineHeightPx(n, { ...n, ...o }));
    const rc = `${cls}-s${r.id}`;
    rule(`.${rc}`, rs);
    inner += `<span class="${rc}">${esc(r.t)}</span>`;
  }
  return `<${tag} class="${cls}"${extra} data-i18n="${escAttr(chars.trim())}"><span class="tx">${inner}</span></${tag}>`;
}

// ---------- vectors ----------
let gradN = 0;
function renderVector(n, cls, tag, extra) {
  const s = boxStyle(n);
  Object.assign(s, strokesAndEffects({ ...n, strokePaints: [], strokeWeight: 0 }, false));
  s.overflow = "visible";
  // zero-size lines: give the box 1 unit so the scaled SVG doesn't collapse
  const W = Math.max(r2(n.size.x), 1),
    H = Math.max(r2(n.size.y), 1);
  s.width = U(W);
  s.height = U(H);
  rule(`.${cls}`, s);
  let defs = "";
  let body = "";
  const paintAttr = (p) => {
    if (p.type === "SOLID") return `fill="${rgba(p.color, p.opacity ?? 1)}"`;
    if (p.type === "GRADIENT_LINEAR") {
      const id = `g${++gradN}`;
      const inv = invert(p.transform);
      const [x1, y1] = apply(inv, 0, 0.5);
      const [x2, y2] = apply(inv, 1, 0.5);
      defs += `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${r2(x1 * W)}" y1="${r2(y1 * H)}" x2="${r2(x2 * W)}" y2="${r2(y2 * H)}">${p.stops
        .map(
          (st) =>
            `<stop offset="${r2(st.position)}" stop-color="${rgba({ ...st.color, a: 1 })}" stop-opacity="${r2((st.color.a ?? 1) * (p.opacity ?? 1))}"/>`,
        )
        .join("")}</linearGradient>`;
      return `fill="url(#${id})"`;
    }
    return null;
  };
  const ovr = {};
  for (const o of (n.vectorData && n.vectorData.styleOverrideTable) || []) ovr[o.styleID] = o;
  for (const g of n.fillGeometry || []) {
    const gp = g.styleID && ovr[g.styleID] && ovr[g.styleID].fillPaints ? ovr[g.styleID].fillPaints : n.fillPaints;
    for (const p of visiblePaints(gp)) {
      const a = paintAttr(p);
      if (!a) continue;
      body += `<path d="${pathFromBlob(g.commandsBlob)}" ${a}${g.windingRule === "ODD" ? ' fill-rule="evenodd"' : ""}/>`;
    }
  }
  for (const g of n.strokeGeometry || []) {
    for (const p of visiblePaints(n.strokePaints)) {
      const a = paintAttr(p);
      if (!a) continue;
      body += `<path d="${pathFromBlob(g.commandsBlob)}" ${a}/>`;
    }
  }
  // gradient ids must be unique per document; prefix with class
  const svg = `<svg width="100%" height="100%" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" overflow="visible" aria-hidden="true">${defs ? `<defs>${defs}</defs>` : ""}${body}</svg>`;
  return `<${tag} class="${cls}"${extra}>${svg}</${tag}>`;
}

// ---------- nodes ----------
const VECTORISH = new Set(["VECTOR", "LINE", "STAR", "REGULAR_POLYGON", "BOOLEAN_OPERATION"]);
function linkFor(n) {
  if (!n.hyperlink && !(n.prototypeInteractions && n.type === "FRAME" && false)) return null;
  let txt = n.textData ? n.textData.characters : "";
  if (!txt) {
    const t = (function find(x) {
      if (x.textData) return x;
      for (const c of x._ch) {
        const r = find(c);
        if (r) return r;
      }
    })(n);
    txt = t ? t.textData.characters : n.name;
  }
  const key = txt.trim().toLowerCase().replace(/\s+/g, " ");
  if (LINKS[key]) return LINKS[key];
  if (key.startsWith("contact")) return LINKS.connect;
  return null;
}

function renderNode(n, isRoot = false) {
  if (n.visible === false) return "";
  const cls = `n-${n._id}`;
  const href = linkFor(n);
  // buttons that only wrap a linked text become the link themselves
  let tag = "div";
  let extra = "";
  const ba = behaviorAttrs(n, cls);
  if (ba) extra += " " + ba;
  if (href) {
    tag = "a";
    extra += ` href="${href}" data-link`;
  }
  if (n.type === "TEXT") return renderText(n, cls, tag, extra);
  if (VECTORISH.has(n.type)) return renderVector(n, cls, tag, extra);

  const s = boxStyle(n, isRoot);
  const bg = backgrounds(n);
  Object.assign(s, bg);
  Object.assign(s, strokesAndEffects(n, Object.keys(bg).length > 0));
  const br = radius(n);
  if (br) s["border-radius"] = br;
  const clips = n.type === "FRAME" && n.frameMaskDisabled === false;
  if (clips || isRoot) s.overflow = "hidden";
  rule(`.${cls}`, s);
  const kids = n._ch.map((c) => renderNode(c)).join("");
  return `<${tag} class="${cls}"${extra}>${kids}</${tag}>`;
}

// ---------- pages ----------
const pages = {};
for (const set of doc.nodeChanges.filter((n) => n.type === "RESPONSIVE_SET")) {
  const slug = ROUTES[set.name];
  if (!slug) continue;
  const desktop = set._ch.find((c) => c.type === "FRAME" && c.visible !== false);
  css.push(`/* ${set.name} -> ${slug} */`);
  pages[slug] = { height: r2(desktop.size.y), width: r2(desktop.size.x), html: renderNode(desktop, true) };
}

// standalone fragments reused by the mobile view (art, logo, icons)
const PARTS = {
  logo: "3-22",
  homeArt: "22-7242",
  social1: "11-11403",
  social2: "11-11405",
  iconPhone: "3-1498",
  iconMail: "3-1503",
  iconPin: "3-1494",
};
const parts = {};
for (const [k, id] of Object.entries(PARTS)) {
  const n = byId[id];
  parts[k] = {
    width: r2(n.size.x),
    height: r2(n.size.y),
    html: renderNode(n).replace(/ data-appear="[^"]*"/g, "").replace(/ href="[^"]*" data-link/g, ""),
  };
}
pages._parts = parts;

fs.mkdirSync(path.join(ROOT, "lib/generated"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "lib/generated/pages.json"), JSON.stringify(pages, null, 0));
fs.writeFileSync(
  path.join(ROOT, "app/generated.css"),
  "/* GENERATED by tools/convert-fig.mjs from design/connected-group.site. Do not edit; use app/fixes.css. */\n" +
    css.join("\n") +
    "\n",
);
fs.writeFileSync(path.join(ROOT, "i18n/strings.en.json"), JSON.stringify([...strings].sort(), null, 2));
console.log(`pages: ${Object.keys(pages).join(", ")} | rules: ${css.length} | images: ${Object.keys(images).length} | strings: ${strings.size}`);
