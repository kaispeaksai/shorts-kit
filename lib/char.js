// Batch06 detailed blocky characters: sculpted hair clumps with strand texture, painted eyes (iris, pupil,
// highlights, lids, lashes), 20+ expressions, lip-sync mouth, blink, breathing, clothing decals, shoes, accessories.
// Same pivots and pose() API as roblox.js avatar(), so older shot code keeps working. Original designs only.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const geoCache = new Map();
function rbox(w, h, d, r = 0.12) {
  const k = [w, h, d, r].join("|");
  if (!geoCache.has(k)) geoCache.set(k, new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.2, h / 2.2, d / 2.2)));
  return geoCache.get(k);
}
const SPH = new THREE.SphereGeometry(1, 28, 20);
const sm = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, metalness: 0.02, ...o });
function mesh(geo, m, cast = true) { const x = new THREE.Mesh(geo, m); x.castShadow = cast; x.receiveShadow = true; return x; }
export function rb(w, h, d, color, o = {}, r) { return mesh(rbox(w, h, d, r), typeof color === "string" ? sm(color, o) : color); }
function ctex(w, h, draw) { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); draw(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData = { c, g }; return t; }
const C = (hex) => new THREE.Color(hex);
const shade = (hex, k) => "#" + C(hex).multiplyScalar(k).getHexString();
const mixc = (a, b, k) => "#" + C(a).lerp(C(b), k).getHexString();
function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

// ---------------- hair ----------------
const hairTexCache = {};
function hairTex(base, tip) {
  const k = base + tip;
  if (hairTexCache[k]) return hairTexCache[k];
  return (hairTexCache[k] = ctex(256, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, shade(base, 0.75)); gr.addColorStop(0.45, base); gr.addColorStop(1, tip); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const r = rng(base.length * 97 + 13);
    for (let i = 0; i < 260; i++) { const x = r() * w; g.strokeStyle = r() > 0.5 ? shade(base, 0.6) : shade(tip, 1.25); g.globalAlpha = 0.18 + r() * 0.25; g.lineWidth = 1 + r() * 2.5; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + (r() - 0.5) * 20, h * 0.3, x + (r() - 0.5) * 20, h * 0.7, x + (r() - 0.5) * 14, h); g.stroke(); }
    g.globalAlpha = 0.35; const sh = g.createLinearGradient(0, h * 0.28, 0, h * 0.42); sh.addColorStop(0, "rgba(255,255,255,0)"); sh.addColorStop(0.5, "rgba(255,255,255,.55)"); sh.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = sh; g.fillRect(0, h * 0.28, w, h * 0.14); g.globalAlpha = 1;
  }));
}
// clump list per style: [x, y, z, sx, sy, sz, rx, ry, rz] in head space (head centre y=0.62, radius 0.62, top 1.24)
const CAP = [0, 0.98, -0.06, 0.7, 0.42, 0.7, 0, 0, 0];
const HAIR = {
  messy: [CAP, [0, 0.82, -0.32, 0.68, 0.48, 0.42, 0, 0, 0], [-0.3, 1.2, 0.12, 0.34, 0.3, 0.4, 0.4, 0, 0.45], [0.06, 1.26, 0.14, 0.36, 0.3, 0.42, 0.45, 0, -0.05], [0.36, 1.18, 0.06, 0.32, 0.28, 0.4, 0.35, 0, -0.5], [0, 1.24, -0.28, 0.46, 0.26, 0.4, -0.4, 0, 0],
    [-0.3, 1.02, 0.5, 0.26, 0.17, 0.16, 0.35, 0, 0.5], [0.02, 1.04, 0.54, 0.28, 0.17, 0.16, 0.35, 0, 0.05], [0.32, 1.02, 0.5, 0.26, 0.17, 0.16, 0.35, 0, -0.5], [-0.62, 0.82, 0.0, 0.12, 0.36, 0.5, 0, 0, 0.08], [0.62, 0.82, 0.0, 0.12, 0.36, 0.5, 0, 0, -0.08]],
  swoop: [CAP, [0, 0.8, -0.32, 0.68, 0.5, 0.42, 0, 0, 0], [0.05, 1.32, 0.26, 0.6, 0.38, 0.46, -0.35, 0, -0.1], [0.12, 1.42, 0.5, 0.42, 0.3, 0.3, -0.6, 0, -0.15], [-0.6, 0.86, 0.02, 0.12, 0.32, 0.46, 0, 0, 0.05], [0.6, 0.86, 0.02, 0.12, 0.32, 0.46, 0, 0, -0.05]],
  sidepart: [CAP, [0, 0.82, -0.32, 0.68, 0.48, 0.42, 0, 0, 0], [0.12, 1.16, 0.3, 0.6, 0.24, 0.36, 0.25, 0, -0.18], [-0.34, 1.02, 0.46, 0.34, 0.18, 0.16, 0.2, 0, 0.35], [-0.6, 0.84, 0.0, 0.12, 0.34, 0.5, 0, 0, 0.05], [0.6, 0.84, 0.0, 0.12, 0.34, 0.5, 0, 0, -0.05]],
  slick: [[0, 1.0, -0.08, 0.68, 0.36, 0.72, 0, 0, 0], [0, 0.8, -0.34, 0.66, 0.46, 0.4, 0, 0, 0], [0, 1.15, 0.28, 0.6, 0.18, 0.36, 0.35, 0, 0], [-0.6, 0.84, 0.0, 0.1, 0.3, 0.5, 0, 0, 0.05], [0.6, 0.84, 0.0, 0.1, 0.3, 0.5, 0, 0, -0.05]],
  buzz: [[0, 0.95, -0.05, 0.66, 0.36, 0.66, 0, 0, 0], [0, 0.78, -0.3, 0.65, 0.44, 0.4, 0, 0, 0]],
  curly: [CAP, ...Array.from({ length: 26 }, (_, i) => { const a = (i / 26) * Math.PI * 2 * 2.3, rr = 0.48 + (i % 3) * 0.06, y = 1.0 + Math.sin(i * 1.7) * 0.18 + (i % 2) * 0.1; const z = Math.cos(a) * rr; return [Math.sin(a) * rr, y, z > 0.3 ? 0.3 + (z - 0.3) * 0.2 : z, 0.24, 0.24, 0.24, 0, 0, 0]; }), [0, 0.8, -0.36, 0.7, 0.5, 0.42, 0, 0, 0]],
  long: [CAP, [0, 0.42, -0.4, 0.74, 0.92, 0.34, 0.08, 0, 0], [-0.6, 0.32, -0.04, 0.15, 0.72, 0.34, 0, 0, 0.06], [0.6, 0.32, -0.04, 0.15, 0.72, 0.34, 0, 0, -0.06], [-0.22, 1.04, 0.5, 0.36, 0.2, 0.18, 0.25, 0, 0.25], [0.22, 1.04, 0.5, 0.36, 0.2, 0.18, 0.25, 0, -0.25]],
  wavy: [CAP, [0, 0.36, -0.42, 0.8, 0.98, 0.36, 0.1, 0, 0], [-0.62, 0.3, -0.06, 0.18, 0.74, 0.36, 0, 0, 0.1], [0.62, 0.3, -0.06, 0.18, 0.74, 0.36, 0, 0, -0.1], [-0.6, -0.15, 0.0, 0.26, 0.4, 0.4, 0, 0, -0.2], [0.6, -0.15, 0.0, 0.26, 0.4, 0.4, 0, 0, 0.2], [0.18, 1.1, 0.42, 0.5, 0.22, 0.24, 0.3, 0, -0.35]],
  ponytail: [CAP, [0, 0.82, -0.34, 0.68, 0.48, 0.4, 0, 0, 0], [0, 1.1, -0.6, 0.2, 0.2, 0.2, 0, 0, 0], [0, 0.7, -0.78, 0.24, 0.62, 0.22, 0.35, 0, 0], [0, 0.2, -0.86, 0.18, 0.4, 0.18, 0.15, 0, 0], [-0.24, 1.06, 0.5, 0.34, 0.18, 0.16, 0.25, 0, 0.3], [0.2, 1.06, 0.5, 0.3, 0.18, 0.16, 0.25, 0, -0.3], [-0.6, 0.84, 0.02, 0.12, 0.36, 0.48, 0, 0, 0.05], [0.6, 0.84, 0.02, 0.12, 0.36, 0.48, 0, 0, -0.05]],
  bun: [CAP, [0, 0.82, -0.34, 0.68, 0.48, 0.4, 0, 0, 0], [0, 1.42, -0.22, 0.34, 0.3, 0.34, 0, 0, 0], [-0.22, 1.06, 0.5, 0.34, 0.16, 0.16, 0.2, 0, 0.3], [0.22, 1.06, 0.5, 0.34, 0.16, 0.16, 0.2, 0, -0.3], [-0.6, 0.84, 0.02, 0.12, 0.36, 0.48, 0, 0, 0.05], [0.6, 0.84, 0.02, 0.12, 0.36, 0.48, 0, 0, -0.05]],
  bob: [CAP, [0, 0.62, -0.3, 0.76, 0.66, 0.46, 0, 0, 0], [-0.64, 0.6, 0.12, 0.18, 0.62, 0.46, 0, 0, 0.04], [0.64, 0.6, 0.12, 0.18, 0.62, 0.46, 0, 0, -0.04], [0, 1.08, 0.5, 0.62, 0.2, 0.18, 0.25, 0, 0]],
  pigtails: [CAP, [0, 0.82, -0.34, 0.68, 0.48, 0.4, 0, 0, 0], [-0.78, 0.82, -0.1, 0.22, 0.22, 0.22, 0, 0, 0], [0.78, 0.82, -0.1, 0.22, 0.22, 0.22, 0, 0, 0], [-0.98, 0.42, -0.1, 0.2, 0.52, 0.2, 0, 0, -0.35], [0.98, 0.42, -0.1, 0.2, 0.52, 0.2, 0, 0, 0.35], [0, 1.08, 0.5, 0.6, 0.18, 0.17, 0.25, 0, 0]],
  braid: [CAP, [0, 0.82, -0.34, 0.68, 0.48, 0.4, 0, 0, 0], ...Array.from({ length: 7 }, (_, i) => [((i % 2) - 0.5) * 0.06, 0.5 - i * 0.34, -0.72 - i * 0.02, 0.2 - i * 0.012, 0.22, 0.2, 0, 0, (i % 2 ? 0.3 : -0.3)]), [-0.24, 1.06, 0.5, 0.36, 0.17, 0.16, 0.2, 0, 0.3], [0.24, 1.06, 0.5, 0.36, 0.17, 0.16, 0.2, 0, -0.3], [-0.6, 0.84, 0.02, 0.12, 0.36, 0.48, 0, 0, 0.05], [0.6, 0.84, 0.02, 0.12, 0.36, 0.48, 0, 0, -0.05]],
  balding: [[-0.6, 0.72, -0.08, 0.14, 0.3, 0.52, 0, 0, 0.05], [0.6, 0.72, -0.08, 0.14, 0.3, 0.52, 0, 0, -0.05], [0, 0.7, -0.48, 0.6, 0.32, 0.18, 0, 0, 0]],
  mohawk: [[0, 0.92, -0.05, 0.64, 0.3, 0.64, 0, 0, 0], ...[-0.3, 0, 0.3].map((z, i) => [0, 1.35 - i * 0.03, z + 0.05, 0.14, 0.42, 0.24, -0.3 + i * 0.3, 0, 0])],
};
function buildHair(style, color, tip) {
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: "#ffffff", map: hairTex(color, tip || shade(color, 1.35)), roughness: 0.42, metalness: 0.05 });
  (HAIR[style] || []).forEach(([x, y, z, sx, sy, sz, rx, ry, rz]) => { const c = mesh(SPH, m); c.position.set(x, y, z); c.scale.set(sx, sy, sz); c.rotation.set(rx, ry, rz); g.add(c); });
  return g;
}

// ---------------- faces ----------------
// eye: open (0 closed .. 1.3 wide), iris scale, lid tilt (+ = angry inner droop, - = sad), shape: open|happy|closed|x
// brow: [inner dy, outer dy] (negative = up), mouth type, extras
export const EXPR = {
  neutral: { open: 1, brow: [0, 0], mouth: "flat" },
  smile: { open: 0.95, brow: [-4, 0], mouth: "smile" },
  grin: { open: 0.9, brow: [-8, -4], mouth: "grin" },
  laugh: { shape: "happy", brow: [-14, -8], mouth: "laugh" },
  happy: { shape: "happy", brow: [-10, -4], mouth: "grin", blush: 1 },
  love: { open: 1.05, brow: [-12, -4], mouth: "smile", blush: 1, heart: 1 },
  sad: { open: 0.8, lid: -0.35, brow: [-22, 10], mouth: "frown" },
  cry: { open: 0.75, lid: -0.4, brow: [-26, 12], mouth: "sob", tears: 1 },
  sob: { shape: "closed", brow: [-26, 12], mouth: "sob", tears: 2 },
  shock: { open: 1.3, iris: 0.72, brow: [-30, -26], mouth: "o" },
  scared: { open: 1.25, iris: 0.66, brow: [-28, -6], mouth: "wobble", sweat: 1 },
  worried: { open: 1.0, lid: -0.2, brow: [-20, 6], mouth: "wobble" },
  angry: { open: 0.85, lid: 0.45, brow: [22, -10], mouth: "teeth" },
  rage: { open: 0.95, lid: 0.5, iris: 0.7, brow: [28, -14], mouth: "yell", vein: 1 },
  smirk: { open: 0.75, lid: 0.15, brow: [6, -14], mouth: "smirk" },
  smug: { open: 0.55, lid: 0.05, brow: [-6, -12], mouth: "smirk" },
  evil: { open: 0.7, lid: 0.5, iris: 0.7, brow: [24, -16], mouth: "evil" },
  determined: { open: 0.9, lid: 0.25, brow: [14, -4], mouth: "flat" },
  suspicious: { open: 0.5, lid: 0.1, brow: [10, 4], mouth: "side" },
  bored: { open: 0.5, lid: 0, brow: [4, 6], mouth: "flat" },
  embarrassed: { open: 0.9, lid: -0.15, brow: [-14, 6], mouth: "wobble", blush: 1.4, sweat: 1 },
  sleep: { shape: "closed", brow: [0, 2], mouth: "flat" },
  dead: { shape: "x", brow: [0, 0], mouth: "o" },
  yell: { open: 1.1, lid: 0.2, brow: [16, -10], mouth: "yell" },
  talk: { open: 1, brow: [-4, 0], mouth: "talk" },
};
const EYE_X = 92, EYE_Y = 248;
export function drawFace(g, P, S) {
  const W = 512; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, W);
  g.translate(256, 292); g.scale(1.3, 1.3); g.translate(-256, -292);
  const E = EXPR[S.expr] || EXPR.neutral;
  const ink = "#1b1210", skin = P.skin;
  g.lineCap = "round"; g.lineJoin = "round";
  // cheeks, freckles, stubble
  const blush = (E.blush || 0) + (P.blush || 0);
  if (blush) for (const s of [-1, 1]) { const x = 256 + s * 128, rg = g.createRadialGradient(x, 330, 0, x, 330, 52); rg.addColorStop(0, `rgba(255,90,110,${0.35 * Math.min(1.4, blush)})`); rg.addColorStop(1, "rgba(255,90,110,0)"); g.fillStyle = rg; g.fillRect(x - 60, 270, 120, 120); }
  if (P.freckles) { const r = rng(5); g.fillStyle = shade(skin, 0.7); for (let i = 0; i < 22; i++) { const s = i % 2 ? 1 : -1; g.beginPath(); g.arc(256 + s * (95 + r() * 60), 305 + r() * 40, 3 + r() * 2, 0, 7); g.fill(); } }
  if (P.stubble) { const r = rng(9); g.fillStyle = "rgba(30,20,20,.32)"; for (let i = 0; i < 900; i++) { const a = r() * Math.PI, rr = 150 + r() * 70; const x = 256 + Math.cos(a) * rr * 0.95, y = 300 + Math.sin(a) * rr * 0.75; if (y > 345) g.fillRect(x, y, 2.4, 2.4); } }
  if (P.bindi) { g.fillStyle = P.bindi; g.beginPath(); g.arc(256, 178, 9, 0, 7); g.fill(); }
  // eyes
  const lookX = S.lookX || 0, lookY = S.lookY || 0;
  const shape = S.blink && !E.shape ? "closed" : E.shape || "open";
  for (const s of [-1, 1]) {
    const cx = 256 + s * EYE_X, cy = EYE_Y, rx = 40 * (P.eyeW || 1), ry = 50 * (E.open ?? 1) * (P.eyeH || 1);
    if (shape === "happy") { g.strokeStyle = ink; g.lineWidth = 11; g.beginPath(); g.arc(cx, cy + 14, 32, 1.15 * Math.PI, 1.85 * Math.PI); g.stroke(); continue; }
    if (shape === "closed") { g.strokeStyle = ink; g.lineWidth = 10; g.beginPath(); g.arc(cx, cy - 18, 34, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke(); if (P.lashes) { g.lineWidth = 6; g.beginPath(); g.moveTo(cx + s * 32, cy - 2); g.lineTo(cx + s * 46, cy + 6); g.stroke(); } continue; }
    if (shape === "x") { g.strokeStyle = ink; g.lineWidth = 11; g.beginPath(); g.moveTo(cx - 24, cy - 24); g.lineTo(cx + 24, cy + 24); g.moveTo(cx + 24, cy - 24); g.lineTo(cx - 24, cy + 24); g.stroke(); continue; }
    g.save(); g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.clip();
    g.fillStyle = "#f3f0ea"; g.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
    const shd = g.createLinearGradient(0, cy - ry, 0, cy - ry * 0.3); shd.addColorStop(0, "rgba(60,40,40,.35)"); shd.addColorStop(1, "rgba(60,40,40,0)"); g.fillStyle = shd; g.fillRect(cx - rx, cy - ry, rx * 2, ry);
    const ir = 30 * (E.iris || 1) * (P.irisK || 1), ix = cx + lookX * 13 + (E.heart ? 0 : 0), iy = cy + lookY * 12 + 4;
    if (E.heart) { g.fillStyle = "#ff3b6b"; g.beginPath(); g.moveTo(ix, iy + 22); g.bezierCurveTo(ix - 40, iy - 6, ix - 18, iy - 34, ix, iy - 14); g.bezierCurveTo(ix + 18, iy - 34, ix + 40, iy - 6, ix, iy + 22); g.fill(); }
    else {
      const ec = P.eyeColor || "#5a3a22", ig = g.createRadialGradient(ix - 4, iy - 6, 2, ix, iy, ir);
      ig.addColorStop(0, mixc(ec, "#ffffff", 0.35)); ig.addColorStop(0.55, ec); ig.addColorStop(1, shade(ec, 0.45));
      g.fillStyle = ig; g.beginPath(); g.arc(ix, iy, ir, 0, 7); g.fill();
      g.strokeStyle = shade(ec, 0.3); g.lineWidth = 3; g.stroke();
      g.strokeStyle = "rgba(255,255,255,.25)"; g.lineWidth = 2; for (let k = 0; k < 12; k++) { const a = k / 12 * 6.28; g.beginPath(); g.moveTo(ix + Math.cos(a) * ir * 0.45, iy + Math.sin(a) * ir * 0.45); g.lineTo(ix + Math.cos(a) * ir * 0.85, iy + Math.sin(a) * ir * 0.85); g.stroke(); }
      g.fillStyle = "#0a0606"; g.beginPath(); g.arc(ix, iy, ir * 0.46 * (E.pupil || 1), 0, 7); g.fill();
      g.fillStyle = "#ffffff"; g.beginPath(); g.arc(ix - ir * 0.36, iy - ir * 0.38, ir * 0.27, 0, 7); g.fill();
      g.globalAlpha = 0.85; g.beginPath(); g.arc(ix + ir * 0.34, iy + ir * 0.34, ir * 0.12, 0, 7); g.fill(); g.globalAlpha = 1;
    }
    // eyelid (skin) for half-closed / angry / sad tilt
    const lid = E.lid || 0, cover = 1 - Math.min(1, (E.open ?? 1)) * 1.0;
    if (lid || cover > 0.2) {
      const inner = cy - ry + ry * (0.25 * cover + Math.max(0, lid) * 0.9), outer = cy - ry + ry * (0.25 * cover + Math.max(0, -lid) * 0.9);
      g.fillStyle = skin; g.beginPath(); g.moveTo(cx - s * rx - s * 4, s > 0 ? inner : inner); g.lineTo(cx - s * rx, inner); g.lineTo(cx + s * rx, outer); g.lineTo(cx + s * rx + s * 4, cy - ry - 10); g.lineTo(cx - s * rx - s * 4, cy - ry - 10); g.closePath(); g.fill();
      g.strokeStyle = ink; g.lineWidth = 8; g.beginPath(); g.moveTo(cx - s * rx, inner); g.lineTo(cx + s * rx, outer); g.stroke();
    }
    g.restore();
    // lid outline
    g.strokeStyle = ink; g.lineWidth = 9; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 1.08 * Math.PI, 1.92 * Math.PI); g.stroke();
    g.lineWidth = 3.5; g.globalAlpha = 0.6; g.beginPath(); g.ellipse(cx, cy, rx * 0.96, ry * 0.96, 0, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke(); g.globalAlpha = 1;
    if (P.lashes) { g.lineWidth = 6; for (let k = 0; k < 3; k++) { const a = (s > 0 ? 1.78 : 1.22) * Math.PI + s * k * 0.13; const x0 = cx + Math.cos(a) * rx, y0 = cy + Math.sin(a) * ry; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + s * (12 + k * 3), y0 - 12 + k * 2); g.stroke(); } }
  }
  // brows
  const bc = P.browColor || ink, [bi, bo] = E.brow || [0, 0], bw = P.browW || 13;
  for (const s of [-1, 1]) {
    const x0 = 256 + s * 52, x1 = 256 + s * 138, y0 = 172 + bi * (S.blink && !E.shape ? 0.5 : 1), y1 = 170 + bo;
    g.strokeStyle = bc; g.lineWidth = bw; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2, Math.min(y0, y1) - 12, x1, y1); g.stroke();
  }
  // nose
  g.strokeStyle = shade(skin, 0.68); g.lineWidth = 6; g.beginPath(); g.arc(256, 300, 16, 0.25 * Math.PI, 0.75 * Math.PI); g.stroke();
  // mustache (2D) under nose
  if (P.mustache) { g.fillStyle = P.mustache; g.beginPath(); g.moveTo(256, 326); g.bezierCurveTo(220, 312, 182, 318, 168, 346); g.bezierCurveTo(200, 338, 230, 344, 256, 340); g.bezierCurveTo(282, 344, 312, 338, 344, 346); g.bezierCurveTo(330, 318, 292, 312, 256, 326); g.fill(); }
  // mouth
  const mt = S.mouth || E.mouth, my = 372, lip = P.lip || null;
  g.strokeStyle = ink; g.fillStyle = "#3a0d12"; g.lineWidth = 9;
  const tongue = (x, y, w) => { g.fillStyle = "#e0566a"; g.beginPath(); g.ellipse(x, y, w, w * 0.55, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = "#3a0d12"; };
  const teethTop = (x0, x1, y, h) => { g.fillStyle = "#fff"; g.fillRect(x0, y, x1 - x0, h); g.fillStyle = "#3a0d12"; };
  const open = (pts, t = true) => { g.beginPath(); pts(); g.closePath(); g.save(); g.clip(); g.fillStyle = "#3a0d12"; g.fillRect(150, 300, 220, 160); if (t) { teethTop(160, 360, my - 40, 16); tongue(256, my + 34, 34); } g.restore(); g.beginPath(); pts(); g.closePath(); g.strokeStyle = lip || ink; g.lineWidth = lip ? 8 : 7; g.stroke(); };
  if (mt === "smile") { g.strokeStyle = lip || ink; g.beginPath(); g.moveTo(210, my - 6); g.quadraticCurveTo(256, my + 30, 302, my - 6); g.stroke(); }
  else if (mt === "flat") { g.strokeStyle = lip || ink; g.beginPath(); g.moveTo(224, my + 2); g.quadraticCurveTo(256, my + 8, 288, my + 2); g.stroke(); }
  else if (mt === "frown") { g.strokeStyle = lip || ink; g.beginPath(); g.moveTo(220, my + 16); g.quadraticCurveTo(256, my - 14, 292, my + 16); g.stroke(); }
  else if (mt === "smirk") { g.strokeStyle = lip || ink; g.beginPath(); g.moveTo(222, my + 6); g.quadraticCurveTo(268, my + 14, 300, my - 14); g.stroke(); }
  else if (mt === "side") { g.strokeStyle = lip || ink; g.beginPath(); g.moveTo(238, my + 8); g.lineTo(292, my + 2); g.stroke(); }
  else if (mt === "wobble") { g.strokeStyle = lip || ink; g.lineWidth = 7; g.beginPath(); g.moveTo(218, my + 8); for (let i = 1; i <= 6; i++) g.lineTo(218 + i * 13, my + 8 + (i % 2 ? -7 : 7)); g.stroke(); }
  else if (mt === "grin") open(() => { g.moveTo(200, my - 14); g.quadraticCurveTo(256, my - 4, 312, my - 14); g.quadraticCurveTo(256, my + 62, 200, my - 14); });
  else if (mt === "laugh") open(() => { g.moveTo(196, my - 22); g.quadraticCurveTo(256, my - 12, 316, my - 22); g.quadraticCurveTo(256, my + 84, 196, my - 22); });
  else if (mt === "evil") open(() => { g.moveTo(186, my - 30); g.quadraticCurveTo(256, my, 326, my - 30); g.quadraticCurveTo(256, my + 52, 186, my - 30); });
  else if (mt === "o") open(() => g.ellipse(256, my + 10, 22, 30, 0, 0, Math.PI * 2), false);
  else if (mt === "talk") open(() => g.ellipse(256, my + 6, 34, 22, 0, 0, Math.PI * 2));
  else if (mt === "talk2") open(() => g.ellipse(256, my + 4, 26, 12, 0, 0, Math.PI * 2), false);
  else if (mt === "yell") open(() => { g.moveTo(206, my - 20); g.lineTo(306, my - 20); g.quadraticCurveTo(300, my + 60, 256, my + 62); g.quadraticCurveTo(212, my + 60, 206, my - 20); });
  else if (mt === "sob") open(() => { g.moveTo(208, my + 30); g.quadraticCurveTo(256, my - 34, 304, my + 30); g.quadraticCurveTo(256, my + 46, 208, my + 30); }, false);
  else if (mt === "teeth") { g.fillStyle = "#fff"; g.beginPath(); g.roundRect(208, my - 12, 96, 34, 10); g.fill(); g.strokeStyle = ink; g.lineWidth = 6; g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(208, my + 5); g.lineTo(304, my + 5); for (let x = 224; x < 304; x += 16) { g.moveTo(x, my - 12); g.lineTo(x, my + 22); } g.stroke(); }
  // tears / sweat / vein
  if (E.tears) { g.fillStyle = "rgba(110,190,255,.9)"; for (const s of [-1, 1]) { const x = 256 + s * 112; g.beginPath(); g.moveTo(x, 280); g.quadraticCurveTo(x + s * 14, 340, x + s * 4, 400 + E.tears * 30); g.lineTo(x - s * 10, 400 + E.tears * 30); g.quadraticCurveTo(x - s * 6, 330, x, 280); g.fill(); } }
  if (E.sweat) { g.fillStyle = "rgba(140,205,255,.95)"; g.beginPath(); g.moveTo(388, 120); g.quadraticCurveTo(410, 160, 398, 174); g.quadraticCurveTo(376, 176, 380, 152); g.closePath(); g.fill(); }
  if (E.vein) { g.strokeStyle = "#d22"; g.lineWidth = 7; g.beginPath(); for (const [a, b, c, d] of [[360, 110, 384, 128], [384, 128, 366, 146], [396, 110, 378, 128], [378, 128, 396, 146]]) { g.moveTo(a, b); g.lineTo(c, d); } g.stroke(); }
}

// ---------------- clothing decals ----------------
function torsoTex(P) {
  return ctex(256, 256, (g, w, h) => {
    const c = P.shirt, a = P.shirt2 || shade(c, 0.7), t = P.top || "tee";
    g.lineCap = "round"; g.lineJoin = "round";
    const neck = (col, d = 34) => { g.fillStyle = col; g.beginPath(); g.ellipse(128, 0, 46, d, 0, 0, Math.PI); g.fill(); };
    if (t === "tee") { neck(shade(c, 0.75), 30); neck(P.skin, 24); if (P.logo) logo(g, P.logo, a); if (P.stripe) { g.fillStyle = a; g.fillRect(0, 120, w, 26); } }
    if (t === "hoodie") { g.fillStyle = shade(c, 0.78); g.beginPath(); g.ellipse(128, 6, 70, 46, 0, 0, Math.PI); g.fill(); neck(P.skin, 22); g.strokeStyle = P.shirt2 || "#f2f2f2"; g.lineWidth = 6; for (const x of [108, 148]) { g.beginPath(); g.moveTo(x, 40); g.lineTo(x + (x < 128 ? -4 : 4), 112); g.stroke(); g.fillStyle = g.strokeStyle; g.fillRect(x - 5 + (x < 128 ? -4 : 4), 110, 10, 12); } g.fillStyle = shade(c, 0.86); g.beginPath(); g.moveTo(58, 250); g.lineTo(82, 168); g.lineTo(174, 168); g.lineTo(198, 250); g.closePath(); g.fill(); g.strokeStyle = shade(c, 0.6); g.lineWidth = 3; g.stroke(); if (P.logo) logo(g, P.logo, a, 128, 112, 0.6); }
    if (t === "shirt") { g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.beginPath(); g.moveTo(84, 0); g.lineTo(128, 46); g.lineTo(172, 0); g.closePath(); g.fill(); neck(P.skin, 20); g.fillStyle = shade(c, 0.85); g.fillRect(122, 40, 12, 216); g.fillStyle = "#f4f4f4"; for (let y = 64; y < 250; y += 40) { g.beginPath(); g.arc(128, y, 5, 0, 7); g.fill(); } g.strokeStyle = shade(c, 0.6); g.lineWidth = 3; g.strokeRect(160, 80, 44, 40); if (P.tie) { g.fillStyle = P.tie; g.beginPath(); g.moveTo(118, 40); g.lineTo(138, 40); g.lineTo(146, 190); g.lineTo(128, 214); g.lineTo(110, 190); g.closePath(); g.fill(); } }
    if (t === "suit") { g.fillStyle = "#f4f4f4"; g.beginPath(); g.moveTo(84, 0); g.lineTo(128, 150); g.lineTo(172, 0); g.closePath(); g.fill(); neck(P.skin, 18); g.fillStyle = P.tie || "#c0392b"; g.beginPath(); g.moveTo(120, 28); g.lineTo(136, 28); g.lineTo(144, 120); g.lineTo(128, 146); g.lineTo(112, 120); g.closePath(); g.fill(); g.strokeStyle = shade(c, 0.55); g.lineWidth = 7; g.beginPath(); g.moveTo(84, 0); g.lineTo(122, 156); g.moveTo(172, 0); g.lineTo(134, 156); g.stroke(); g.fillStyle = shade(c, 0.6); g.fillRect(40, 150, 48, 6); g.fillStyle = "#f4f4f4"; g.beginPath(); g.moveTo(178, 70); g.lineTo(206, 70); g.lineTo(200, 82); g.closePath(); g.fill(); g.fillStyle = "#e6c35a"; for (const y of [176, 214]) { g.beginPath(); g.arc(128, y, 6, 0, 7); g.fill(); } }
    if (t === "jacket") { g.fillStyle = P.inner || "#f2f2f2"; g.fillRect(96, 0, 64, h); neck(P.skin, 22); if (P.logo) logo(g, P.logo, a, 128, 110, 0.5); g.strokeStyle = shade(c, 0.55); g.lineWidth = 6; g.beginPath(); g.moveTo(96, 0); g.lineTo(96, h); g.moveTo(160, 0); g.lineTo(160, h); g.stroke(); g.fillStyle = shade(c, 0.8); g.fillRect(14, 160, 56, 8); g.fillRect(186, 160, 56, 8); g.fillStyle = "#c9c9c9"; for (let y = 20; y < h; y += 20) g.fillRect(156, y, 6, 8); }
    if (t === "dress") { g.fillStyle = P.skin; g.beginPath(); g.moveTo(70, 0); g.quadraticCurveTo(128, 92, 186, 0); g.closePath(); g.fill(); g.strokeStyle = a; g.lineWidth = 6; g.beginPath(); g.moveTo(70, 0); g.quadraticCurveTo(128, 92, 186, 0); g.stroke(); g.fillStyle = a; g.fillRect(0, 196, w, 22); if (P.necklace) { g.strokeStyle = P.necklace; g.lineWidth = 5; g.beginPath(); g.arc(128, 10, 44, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); g.fillStyle = P.necklace; g.beginPath(); g.arc(128, 56, 8, 0, 7); g.fill(); } }
    if (t === "kurta") { neck(P.skin, 20); g.fillStyle = a; g.fillRect(118, 20, 20, 96); g.strokeStyle = P.trim || "#e6c35a"; g.lineWidth = 5; g.strokeRect(116, 18, 24, 100); g.fillStyle = P.trim || "#e6c35a"; for (let y = 34; y < 116; y += 22) { g.beginPath(); g.arc(128, y, 4, 0, 7); g.fill(); } g.lineWidth = 4; g.beginPath(); g.ellipse(128, 0, 50, 26, 0, 0, Math.PI); g.stroke(); }
    if (t === "saree") { g.fillStyle = P.skin; g.beginPath(); g.moveTo(80, 0); g.quadraticCurveTo(128, 64, 176, 0); g.closePath(); g.fill(); g.fillStyle = a; g.beginPath(); g.moveTo(160, 0); g.lineTo(256, 0); g.lineTo(256, 30); g.lineTo(40, 256); g.lineTo(0, 256); g.lineTo(0, 210); g.closePath(); g.fill(); g.strokeStyle = P.trim || "#e6c35a"; g.lineWidth = 8; g.beginPath(); g.moveTo(170, 0); g.lineTo(0, 220); g.moveTo(256, 30); g.lineTo(40, 250); g.stroke(); if (P.necklace) { g.strokeStyle = P.necklace; g.lineWidth = 6; g.beginPath(); g.arc(128, 6, 46, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); } }
    if (t === "vest") { g.fillStyle = P.inner || "#f4f4f4"; g.beginPath(); g.moveTo(80, 0); g.lineTo(128, 170); g.lineTo(176, 0); g.closePath(); g.fill(); neck(P.skin, 16); g.fillStyle = P.tie || "#c0392b"; g.beginPath(); g.moveTo(104, 22); g.lineTo(128, 32); g.lineTo(152, 22); g.lineTo(152, 46); g.lineTo(128, 36); g.lineTo(104, 46); g.closePath(); g.fill(); g.fillStyle = "#e6c35a"; for (const y of [190, 226]) { g.beginPath(); g.arc(128, y, 6, 0, 7); g.fill(); } g.strokeStyle = shade(c, 0.6); g.lineWidth = 5; g.beginPath(); g.moveTo(80, 0); g.lineTo(128, 172); g.lineTo(176, 0); g.stroke(); if (P.badge) { g.fillStyle = "#fff"; g.fillRect(170, 96, 56, 22); g.fillStyle = "#111"; g.font = "bold 16px Arial"; g.textAlign = "center"; g.fillText(P.badge, 198, 113); } }
    if (t === "uniform") { neck(P.skin, 20); g.fillStyle = shade(c, 0.85); g.fillRect(36, 70, 52, 40); g.fillRect(168, 70, 52, 40); g.fillStyle = "#e6c35a"; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * 6.28 - 1.57, r = k % 2 ? 9 : 20; g.lineTo(194 + Math.cos(a) * r, 52 + Math.sin(a) * r); } g.fill(); g.fillStyle = "#f4f4f4"; for (let y = 50; y < 250; y += 46) { g.beginPath(); g.arc(128, y, 5, 0, 7); g.fill(); } }
    if (t === "apron") { neck(P.skin, 24); g.fillStyle = P.shirt2 || "#f4f4f4"; g.fillRect(54, 60, 148, 196); g.strokeStyle = P.shirt2 || "#f4f4f4"; g.lineWidth = 8; g.beginPath(); g.moveTo(60, 64); g.lineTo(88, 0); g.moveTo(196, 64); g.lineTo(168, 0); g.stroke(); g.strokeStyle = "rgba(0,0,0,.25)"; g.lineWidth = 3; g.strokeRect(92, 150, 72, 50); }
    // belt
    if (P.belt !== false && !["dress", "kurta", "saree", "apron"].includes(t)) { g.fillStyle = P.beltColor || "#2a1d16"; g.fillRect(0, 232, w, 24); g.fillStyle = "#d9b44a"; g.fillRect(114, 232, 28, 24); g.fillStyle = P.beltColor || "#2a1d16"; g.fillRect(120, 238, 16, 12); }
  });
}
function logo(g, kind, col, x = 128, y = 120, k = 1) {
  g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = col; g.strokeStyle = col; g.lineWidth = 10;
  if (kind === "star") { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28 - 1.57, r = i % 2 ? 22 : 52; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); }
  else if (kind === "bolt") { g.beginPath(); g.moveTo(10, -60); g.lineTo(-30, 8); g.lineTo(0, 8); g.lineTo(-12, 60); g.lineTo(32, -12); g.lineTo(2, -12); g.closePath(); g.fill(); }
  else if (kind === "heart") { g.beginPath(); g.moveTo(0, 40); g.bezierCurveTo(-70, -10, -30, -60, 0, -22); g.bezierCurveTo(30, -60, 70, -10, 0, 40); g.fill(); }
  else if (kind === "smile") { g.beginPath(); g.arc(0, 0, 46, 0, 7); g.stroke(); g.beginPath(); g.arc(-16, -12, 6, 0, 7); g.arc(16, -12, 6, 0, 7); g.fill(); g.beginPath(); g.arc(0, 4, 26, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }
  else if (kind === "skull") { g.beginPath(); g.arc(0, -8, 40, 0, 7); g.fill(); g.fillRect(-24, 20, 48, 28); g.fillStyle = "#111"; g.beginPath(); g.arc(-15, -10, 11, 0, 7); g.arc(15, -10, 11, 0, 7); g.fill(); }
  else { g.font = "bold 64px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(kind, 0, 4); }
  g.restore();
}
const jeansCache = {};
function pantsTex(c, kind) {
  const k = c + kind; if (jeansCache[k]) return jeansCache[k];
  return (jeansCache[k] = ctex(128, 256, (g, w, h) => {
    g.fillStyle = c; g.fillRect(0, 0, w, h); const r = rng(77);
    for (let i = 0; i < 2600; i++) { g.fillStyle = r() > 0.5 ? shade(c, 0.82) : shade(c, 1.16); g.globalAlpha = 0.35; g.fillRect(r() * w, r() * h, 2, 1 + r() * 3); } g.globalAlpha = 1;
    if (kind === "jeans") { g.strokeStyle = "#d9a441"; g.setLineDash([6, 5]); g.lineWidth = 2; g.beginPath(); g.moveTo(8, 0); g.lineTo(8, h); g.moveTo(w - 8, 0); g.lineTo(w - 8, h); g.stroke(); g.setLineDash([]); g.fillStyle = shade(c, 1.15); g.fillRect(0, h - 26, w, 3); }
    if (kind === "track") { g.fillStyle = "#f4f4f4"; g.fillRect(w - 18, 0, 8, h); }
  }));
}

// ---------------- the character ----------------
export function person(P = {}) {
  P = { skin: "#f1c27d", shirt: "#3b7dd8", pants: "#2b3a5a", shoes: "#f4f4f4", sole: "#ffffff", hair: "messy", hairColor: "#2a1d16", eyeColor: "#5a3a22", top: "tee", legs: "jeans", sleeves: "long", scale: 1, build: "kid", face: "smile", ...P };
  if (!P.browColor) P.browColor = shade(P.hairColor || "#2a1d16", 0.7);
  const g = new THREE.Group(), root = new THREE.Group(); g.add(root);
  const skinM = sm(P.skin, { roughness: 0.6 }), shirtM = sm(P.shirt, { roughness: 0.75 });
  const pantsM = new THREE.MeshStandardMaterial({ color: "#fff", map: pantsTex(P.pants, P.legs), roughness: 0.85 });
  const wide = P.build === "fat" ? 1.25 : 1, tw = 2 * wide, td = P.build === "fat" ? 1.3 : 1;
  const limb = (m, x, y, len = 2, thick = 1) => { const p = new THREE.Group(); p.position.set(x, y, 0); const s = mesh(rbox(thick, len, thick, 0.16), m); s.position.y = -len / 2; p.add(s); root.add(p); return p; };
  const legL = limb(pantsM, -0.5 * wide, 2), legR = limb(pantsM, 0.5 * wide, 2);
  const shoeM = sm(P.shoes, { roughness: 0.5 }), soleM = sm(P.sole, { roughness: 0.6 });
  for (const L of [legL, legR]) { const sh = mesh(rbox(1.06, 0.42, 1.28, 0.14), shoeM); sh.position.set(0, -1.82, 0.12); L.add(sh); const so = mesh(rbox(1.1, 0.14, 1.34, 0.06), soleM); so.position.set(0, -1.98, 0.12); L.add(so); if (P.laces !== false) { const la = mesh(rbox(0.5, 0.06, 0.36, 0.03), sm("#ffffff")); la.position.set(0, -1.6, 0.52); L.add(la); } }
  const torso = mesh(rbox(tw, 2, td, 0.16), shirtM); torso.position.y = 3; root.add(torso);
  const deco = new THREE.Mesh(new THREE.PlaneGeometry(tw * 0.98, 2), new THREE.MeshStandardMaterial({ map: torsoTex(P), transparent: true, roughness: 0.75, polygonOffset: true, polygonOffsetFactor: -2 }));
  deco.position.set(0, 3, td / 2 + 0.012); root.add(deco);
  // skirt/kurta/saree hem
  if (["dress", "kurta", "saree"].includes(P.top) || P.skirt) { const len = P.top === "kurta" ? 1.0 : P.top === "saree" ? 1.85 : 1.25; const sk = mesh(new THREE.CylinderGeometry(tw * 0.62, tw * 0.74 + len * 0.12, len, 4, 1, false, Math.PI / 4), P.top === "saree" ? sm(P.shirt2 || P.shirt, { roughness: 0.6 }) : shirtM); sk.scale.z = td / tw * 1.2; sk.position.y = 2 - len / 2 + 0.02; root.add(sk); if (P.trim) { const hem = mesh(new THREE.CylinderGeometry(tw * 0.75 + len * 0.12, tw * 0.75 + len * 0.12, 0.14, 4, 1, false, Math.PI / 4), sm(P.trim, { metalness: 0.5, roughness: 0.35 })); hem.scale.z = td / tw * 1.2; hem.position.y = 2 - len + 0.08; root.add(hem); } }
  if (P.top === "hoodie") { const hood = mesh(rbox(1.7, 0.7, 0.6, 0.25), sm(shade(P.shirt, 0.85))); hood.position.set(0, 4.05, -0.42); root.add(hood); }
  if (P.top === "suit" || P.top === "jacket") { for (const x of [-1, 1]) { const sh = mesh(rbox(0.12, 1.96, td + 0.04, 0.05), sm(shade(P.shirt, 0.9))); sh.position.set(x * (tw / 2 - 0.02), 3, 0); root.add(sh); } }
  // arms with sleeves
  const arm = (x) => {
    const p = new THREE.Group(); p.position.set(x, 4, 0); root.add(p);
    const sl = P.sleeves === "short" ? 0.85 : P.sleeves === "none" ? 0 : 1.62;
    if (sl) { const s = mesh(rbox(1.02, sl, 1.02, 0.16), shirtM); s.position.y = -sl / 2; p.add(s); }
    const a = mesh(rbox(0.94, 2 - sl, 0.94, 0.16), skinM); a.position.y = -sl - (2 - sl) / 2; p.add(a);
    const hand = mesh(rbox(0.9, 0.5, 0.9, 0.2), skinM); hand.position.y = -1.78; p.add(hand);
    if (P.cuff) { const c = mesh(rbox(1.05, 0.14, 1.05, 0.05), sm(P.cuff)); c.position.y = -sl; p.add(c); }
    return p;
  };
  const armL = arm(-tw / 2 - 0.5), armR = arm(tw / 2 + 0.5);
  if (P.watch) { const w = mesh(rbox(1.0, 0.22, 1.0, 0.06), sm(P.watch, { metalness: 0.8, roughness: 0.25 })); w.position.y = -1.42; armL.add(w); }
  // head
  const headP = new THREE.Group(); headP.position.y = 4; root.add(headP);
  const prof = []; const R0 = 0.62, Hh = 1.24, rr = 0.14;
  prof.push(new THREE.Vector2(0, 0)); for (let i = 0; i <= 6; i++) { const a = -Math.PI / 2 + (i / 6) * Math.PI / 2; prof.push(new THREE.Vector2(R0 - rr + Math.cos(a) * rr, rr + Math.sin(a) * rr)); }
  for (let i = 0; i <= 6; i++) { const a = (i / 6) * Math.PI / 2; prof.push(new THREE.Vector2(R0 - rr + Math.cos(a) * rr, Hh - rr + Math.sin(a) * rr)); } prof.push(new THREE.Vector2(0, Hh));
  const head = mesh(new THREE.LatheGeometry(prof, 40), skinM); head.scale.z = 0.95; headP.add(head);
  const neckM = mesh(new THREE.CylinderGeometry(0.34, 0.38, 0.3, 16), skinM); neckM.position.y = -0.05; headP.add(neckM);
  // ears
  for (const s of [-1, 1]) { const e = mesh(SPH, skinM); e.scale.set(0.1, 0.2, 0.14); e.position.set(s * 0.62, 0.62, -0.02); headP.add(e); }
  const faceT = ctex(512, 512, () => {}); const faceM = new THREE.MeshStandardMaterial({ map: faceT, emissiveMap: faceT, emissive: "#ffffff", emissiveIntensity: 0.22, roughness: 0.6, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const faceMesh = new THREE.Mesh(new THREE.CylinderGeometry(R0 + 0.006, R0 + 0.006, 1.12, 40, 1, true, -0.95, 1.9), faceM); faceMesh.position.y = 0.62; faceMesh.scale.z = 0.95; headP.add(faceMesh);
  const hairG = P.hair ? buildHair(P.hair, P.hairColor, P.hairTip) : null; if (hairG) headP.add(hairG);
  // accessories
  const acc = {};
  if (P.glasses) { const gm = sm(P.glasses === true ? "#1b1b1f" : P.glasses, { roughness: 0.3, metalness: 0.4 }); const lens = new THREE.MeshStandardMaterial({ color: "#bfe4ff", transparent: true, opacity: P.shades ? 0.92 : 0.18, roughness: 0.05, metalness: 0.2 }); if (P.shades) lens.color.set("#111"); const gg = new THREE.Group(); for (const s of [-1, 1]) { const ring = new THREE.Mesh(P.squareGlasses || P.shades ? new THREE.TorusGeometry(0.22, 0.035, 6, 4) : new THREE.TorusGeometry(0.2, 0.03, 8, 24), gm); if (P.squareGlasses || P.shades) ring.rotation.z = Math.PI / 4; ring.position.set(s * 0.27, 0, 0); gg.add(ring); const l = new THREE.Mesh(new THREE.CircleGeometry(P.squareGlasses || P.shades ? 0.2 : 0.19, P.squareGlasses || P.shades ? 4 : 24), lens); if (P.squareGlasses || P.shades) l.rotation.z = Math.PI / 4; l.position.set(s * 0.27, 0, 0); gg.add(l); const arm_ = rb(0.04, 0.04, 0.6, gm); arm_.position.set(s * 0.5, 0, -0.3); gg.add(arm_); } const br = rb(0.16, 0.04, 0.04, gm); gg.add(br); gg.position.set(0, 0.74, 0.62); headP.add(gg); acc.glasses = gg; }
  if (P.cap) { const cm = sm(P.cap, { roughness: 0.7 }); const c = mesh(SPH, cm); c.scale.set(0.68, 0.36, 0.68); c.position.set(0, 1.08, -0.02); headP.add(c); const v = rb(1.0, 0.08, 0.6, cm, {}, 0.04); v.position.set(0, 1.08, P.capBack ? -0.86 : 0.66); headP.add(v); acc.cap = c; }
  if (P.headphones) { const hm = sm(P.headphones, { roughness: 0.4 }); const band = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.06, 8, 24, Math.PI), hm); band.position.set(0, 0.7, 0); headP.add(band); for (const s of [-1, 1]) { const cup = rb(0.2, 0.5, 0.42, hm, {}, 0.08); cup.position.set(s * 0.72, 0.66, 0); headP.add(cup); } }
  if (P.earrings) for (const s of [-1, 1]) { const e = mesh(SPH, sm(P.earrings, { metalness: 0.9, roughness: 0.2 })); e.scale.setScalar(0.07); e.position.set(s * 0.66, 0.4, 0); headP.add(e); }
  if (P.beard) { const bm = new THREE.MeshStandardMaterial({ color: "#fff", map: hairTex(P.beard, shade(P.beard, 1.3)), roughness: 0.5 }); const b = mesh(SPH, bm); b.scale.set(0.62, 0.32, 0.44); b.position.set(0, 0.26, 0.24); headP.add(b); }
  if (P.backpack) { const bp = rb(1.7, 1.9, 0.8, P.backpack, { roughness: 0.7 }, 0.25); bp.position.set(0, 3.1, -0.85); root.add(bp); const pk = rb(1.2, 0.8, 0.3, shade(P.backpack, 0.8), {}, 0.12); pk.position.set(0, 2.7, -1.3); root.add(pk); for (const x of [-0.6, 0.6]) { const st = rb(0.26, 2.0, 0.08, shade(P.backpack, 0.7), {}, 0.04); st.position.set(x, 3.1, td / 2 + 0.03); root.add(st); } }
  if (P.chain) { const ch = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.06, 8, 30, Math.PI), sm("#e6c35a", { metalness: 1, roughness: 0.2 })); ch.rotation.set(0, 0, Math.PI); ch.position.set(0, 4.0, td / 2 + 0.06); ch.scale.y = 1.2; root.add(ch); }
  if (P.crownHat) { const hat = mesh(new THREE.CylinderGeometry(0.5, 0.55, 0.5, 6), sm(P.crownHat, { metalness: 0.6, roughness: 0.3 })); hat.position.y = 1.5; headP.add(hat); }
  if (P.turban) { const t = mesh(SPH, sm(P.turban, { roughness: 0.8 })); t.scale.set(0.74, 0.5, 0.74); t.position.y = 1.15; headP.add(t); }
  g.scale.setScalar(P.scale);
  // face state
  const st = { expr: P.face, mouth: null, blink: false, lookX: 0, lookY: 0 }; let key = "";
  const redraw = () => { const k = [st.expr, st.mouth, st.blink, st.lookX.toFixed(2), st.lookY.toFixed(2)].join(); if (k === key) return; key = k; drawFace(faceT.userData.g, P, st); faceT.needsUpdate = true; };
  const parts = { root, legL, legR, armL, armR, headP, torso, faceMat: faceM, handL: armL.children[armL.children.length - 1], handR: armR.children[armR.children.length - 1], hair: hairG, acc, face0: P.face };
  g.userData = parts; g.P = P; g.isPerson = true;
  const phase = (P.name || "x").split("").reduce((a, c) => a + c.charCodeAt(0), 0) % 37 / 10;
  g.setFace = (k) => { st.expr = k; };
  g.look = (x = 0, y = 0) => { st.lookX = x; st.lookY = y; };
  g.say = (m) => { st.mouth = m; };
  g.pose = ({ walk = 0, amp = 0.7, armL: aL = 0, armR: aR = 0, armLz = 0, armRz = 0, head = 0, headX = 0, headZ = 0, bob = 0, sit = false, lean = 0, legLx = 0, legRx = 0 } = {}) => {
    const s = Math.sin(walk);
    legL.rotation.x = (sit ? -1.5 : s * amp) - legLx; legR.rotation.x = (sit ? -1.5 : -s * amp) - legRx;
    armL.rotation.x = -s * amp - aL; armR.rotation.x = s * amp - aR;
    armL.rotation.z = -armLz; armR.rotation.z = armRz;
    headP.rotation.set(headX, head, headZ);
    root.position.y = (walk ? Math.abs(Math.cos(walk)) * 0.15 : 0) + bob;
    root.rotation.x = lean;
  };
  // called by the engine after shot code each frame: blink, breathing, face upload
  g.live = (t) => {
    const bt = (t + phase) % (3.1 + phase * 0.4); st.blink = bt < 0.11;
    const br = Math.sin(t * 2.4 + phase) * 0.012; torso.scale.set(1 + br * 0.5, 1 + br, 1 + br * 0.5);
    redraw();
  };
  const hairMat = hairG && hairG.children[0] ? hairG.children[0].material : null;
  g.setHairColor = (c, tip) => { if (hairMat) hairMat.map = hairTex(c, tip || shade(c, 1.35)); };
  g.reset = () => { st.mouth = null; st.lookX = 0; st.lookY = 0; torso.scale.set(1, 1, 1); if (hairMat) hairMat.map = hairTex(P.hairColor, P.hairTip || shade(P.hairColor, 1.35)); if (hairG) hairG.visible = true; };
  g.pose(); redraw();
  return g;
}

// crowd of distinct background people
const SK = ["#f1c27d", "#e0ac69", "#c68642", "#8d5524", "#ffdbac", "#f5d0b0"], HC = ["#2a1d16", "#5a3a22", "#a0522d", "#e3b04b", "#111111", "#7a4a2a", "#c9c9c9"], SC = ["#e8322e", "#3b7dd8", "#2fae5f", "#f2b81c", "#8e44ad", "#ff7f50", "#1abc9c", "#ecf0f1", "#34495e", "#ff6fb5"];
const HS = ["messy", "sidepart", "long", "ponytail", "curly", "bun", "bob", "swoop", "buzz", "pigtails", "wavy", "braid"], TOPS = ["tee", "hoodie", "shirt", "jacket", "tee", "dress"];
export function crowd(n, seed = 3, o = {}) {
  const r = rng(seed), out = [];
  for (let i = 0; i < n; i++) {
    const hs = HS[Math.floor(r() * HS.length)], fem = ["long", "ponytail", "bun", "bob", "pigtails", "wavy", "braid"].includes(hs);
    const top = fem && r() > 0.5 ? "dress" : TOPS[Math.floor(r() * 5)];
    out.push(person({ name: "c" + seed + i, skin: SK[Math.floor(r() * SK.length)], hair: hs, hairColor: HC[Math.floor(r() * HC.length)], shirt: SC[Math.floor(r() * SC.length)], shirt2: SC[Math.floor(r() * SC.length)], pants: ["#2b3a5a", "#3a3a3a", "#5a4a3a", "#1e2a44", "#6b6b6b"][Math.floor(r() * 5)], top, logo: r() > 0.6 ? ["star", "bolt", "heart", "smile"][Math.floor(r() * 4)] : null, lashes: fem, eyeColor: ["#5a3a22", "#2f6db5", "#3a8a4a", "#2a1d16"][Math.floor(r() * 4)], shoes: ["#f4f4f4", "#111", "#e8322e", "#3b7dd8"][Math.floor(r() * 4)], glasses: r() > 0.85, backpack: o.backpacks && r() > 0.4 ? SC[Math.floor(r() * SC.length)] : null, face: ["smile", "neutral", "grin", "bored"][Math.floor(r() * 4)], scale: o.scale || 1, ...(o.adult ? { scale: 1.2 } : {}) }));
  }
  return out;
}
export { shade, mixc, rng, ctex, rbox };
