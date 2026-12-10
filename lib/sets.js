// Batch05 sets + props with procedural textures (no flat untextured boxes). 1 unit = 1 stud. Original designs.
import * as THREE from "three";
import { box, cyl, sph, mat, canvasTex, avatar } from "./roblox.js";
import { rng, house } from "./world.js";

// ---------- procedural textures ----------
const TX = {};
function tex(key, w, h, draw, rep = [1, 1]) {
  if (!TX[key]) { const t = canvasTex(w, h, draw); t.wrapS = t.wrapT = THREE.RepeatWrapping; TX[key] = t; }
  const t = TX[key].clone(); t.needsUpdate = true; t.repeat.set(rep[0], rep[1]); return t;
}
function noise(g, w, h, r, n, a, cols) { for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; g.globalAlpha = a * (0.4 + r() * 0.6); const s = 1 + r() * 3; g.fillRect(r() * w, r() * h, s, s); } g.globalAlpha = 1; }
const shade = (hex, k) => { const c = new THREE.Color(hex); c.multiplyScalar(k); return "#" + c.getHexString(); };
export const T = {
  wood: (c = "#9a6a40", rep) => tex("wood" + c, 512, 512, (g, w, h) => { const r = rng(3); g.fillStyle = c; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 64) { g.fillStyle = shade(c, 0.8 + r() * 0.35); g.fillRect(0, y, w, 62); g.fillStyle = shade(c, 0.55); g.fillRect(0, y + 62, w, 2); const off = r() * w; g.fillRect(off, y, 2, 62); } g.strokeStyle = shade(c, 0.7); g.globalAlpha = 0.35; for (let i = 0; i < 90; i++) { const y = r() * h; g.lineWidth = 1 + r() * 2; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + (r() - .5) * 12, w * .7, y + (r() - .5) * 12, w, y); g.stroke(); } g.globalAlpha = 1; noise(g, w, h, r, 3000, 0.2, [shade(c, 0.6), shade(c, 1.2)]); }, rep),
  wallpaper: (a = "#e9dcc4", b = "#d9c6a4", rep) => tex("wp" + a + b, 256, 256, (g, w, h) => { const r = rng(4); g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 10, h); for (let i = 0; i < 16; i++) { g.beginPath(); g.arc(16 + (i % 4) * 64 + 16, 32 + Math.floor(i / 4) * 64, 5, 0, 7); g.fill(); } noise(g, w, h, r, 2500, 0.12, ["#000", "#fff"]); }, rep),
  carpet: (c = "#7a3a3a", rep) => tex("cp" + c, 256, 256, (g, w, h) => { const r = rng(5); g.fillStyle = c; g.fillRect(0, 0, w, h); noise(g, w, h, r, 14000, 0.35, [shade(c, 0.6), shade(c, 1.4)]); }, rep),
  tile: (c = "#e8eef2", rep) => tex("tl" + c, 256, 256, (g, w, h) => { const r = rng(6); g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = shade(c, 0.7); for (let i = 0; i <= w; i += 64) { g.fillRect(i - 2, 0, 4, h); g.fillRect(0, i - 2, w, 4); } noise(g, w, h, r, 1500, 0.15, ["#000", "#fff"]); }, rep),
  brick: (c = "#a8483a", rep) => tex("br" + c, 512, 512, (g, w, h) => { const r = rng(7); g.fillStyle = "#cfc6b8"; g.fillRect(0, 0, w, h); for (let y = 0, row = 0; y < h; y += 32, row++) for (let x = -64 * (row % 2) / 2; x < w; x += 64) { g.fillStyle = shade(c, 0.75 + r() * 0.4); g.fillRect(x + 2, y + 2, 60, 28); } noise(g, w, h, r, 5000, 0.2, ["#000", "#fff"]); }, rep),
  siding: (c = "#8dc6e8", rep) => tex("sd" + c, 256, 256, (g, w, h) => { const r = rng(8); g.fillStyle = c; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) { g.fillStyle = shade(c, 0.78); g.fillRect(0, y + 28, w, 4); g.fillStyle = shade(c, 1.08); g.fillRect(0, y, w, 6); } noise(g, w, h, r, 2500, 0.15, ["#000", "#fff"]); }, rep),
  snow: (rep) => tex("snow", 512, 512, (g, w, h) => { const r = rng(9); g.fillStyle = "#eef4fb"; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { const gr = g.createRadialGradient(r() * w, r() * h, 0, r() * w, r() * h, 60); gr.addColorStop(0, "rgba(180,200,230,.25)"); gr.addColorStop(1, "rgba(180,200,230,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, h); } noise(g, w, h, r, 9000, 0.4, ["#ffffff", "#cdd9ea", "#dfe8f5"]); }, rep),
  asphalt: (rep) => tex("asph", 512, 512, (g, w, h) => { const r = rng(10); g.fillStyle = "#4a4d55"; g.fillRect(0, 0, w, h); noise(g, w, h, r, 20000, 0.45, ["#2d2f35", "#6a6d75", "#3a3c42"]); }, rep),
  grass: (rep) => tex("grass", 512, 512, (g, w, h) => { const r = rng(11); g.fillStyle = "#5fae4f"; g.fillRect(0, 0, w, h); noise(g, w, h, r, 24000, 0.5, ["#4a9a3d", "#77c260", "#3d8a33"]); }, rep),
  concrete: (rep) => tex("conc", 256, 256, (g, w, h) => { const r = rng(12); g.fillStyle = "#c9ccd2"; g.fillRect(0, 0, w, h); g.fillStyle = "#a9acb2"; g.fillRect(0, 0, w, 3); g.fillRect(0, 0, 3, h); noise(g, w, h, r, 6000, 0.3, ["#9a9da3", "#e2e4e8"]); }, rep),
};
export const tmat = (map, o = {}) => new THREE.MeshStandardMaterial({ map, roughness: 0.8, ...o });
export function tbox(w, h, d, map, o) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), tmat(map, o)); m.castShadow = m.receiveShadow = true; return m; }
export function floor(w, d, map, y = 0) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), tmat(map)); m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true; return m; }
export function glowMat(c, k = 2) { return new THREE.MeshStandardMaterial({ color: "#111", emissive: c, emissiveIntensity: k }); }
export function lampLight(color = "#ffcf8a", intensity = 60, dist = 40) { const l = new THREE.PointLight(color, intensity, dist, 1.6); l.castShadow = false; return l; }

// ---------- room: floor, 3 or 4 walls, optional ceiling; front (+z) open by default ----------
export function room({ w = 24, d = 20, h = 11, wall = T.wallpaper(), floorMap = T.wood("#9a6a40", [3, 3]), ceil = true, front = false, base = "#f4efe4" } = {}) {
  const g = new THREE.Group();
  g.add(floor(w, d, floorMap));
  const wm = tmat(wall); wall.repeat.set(w / 8, h / 8);
  const wl = (ww, x, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(ww, h), wm); m.position.set(x, h / 2, z); m.rotation.y = ry; m.receiveShadow = true; g.add(m); const b = box(ww, 0.8, 0.2, base); b.position.set(x + Math.sin(ry) * 0.1, 0.4, z + Math.cos(ry) * 0.1); b.rotation.y = ry; g.add(b); };
  wl(w, 0, -d / 2, 0); wl(d, -w / 2, 0, Math.PI / 2); wl(d, w / 2, 0, -Math.PI / 2); if (front) wl(w, 0, d / 2, Math.PI);
  if (ceil) { const c = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat("#f2efe8", { roughness: 1 })); c.rotation.x = Math.PI / 2; c.position.y = h; g.add(c); }
  return g;
}

// ---------- hinged door (opens with .open(k), 0..1) ----------
export function door({ color = "#7a4a2a", w = 3.2, h = 6.6, peephole = false, bolt = false, dir = 1 } = {}) {
  const g = new THREE.Group(), hinge = new THREE.Group(); hinge.position.x = -w / 2 * dir; g.add(hinge);
  const slab = tbox(w, h, 0.3, T.wood(color, [1, 2])); slab.position.set(w / 2 * dir, h / 2, 0); hinge.add(slab);
  for (const [y, hh] of [[h * 0.72, h * 0.32], [h * 0.3, h * 0.36]]) { const p = box(w * 0.7, hh, 0.08, shade(color, 0.8)); p.position.set(w / 2 * dir, y, 0.18); hinge.add(p); }
  const knob = sph(0.18, "#e0b84a", { metalness: 0.9, roughness: 0.25 }); knob.position.set((w - 0.4) * dir, h * 0.48, 0.3); hinge.add(knob);
  if (peephole) { const ph = cyl(0.1, 0.1, 0.1, "#222"); ph.rotation.x = Math.PI / 2; ph.position.set(w / 2 * dir, h * 0.78, 0.2); hinge.add(ph); }
  let lock = null; if (bolt) { lock = new THREE.Group(); lock.position.set((w - 0.4) * dir, h * 0.6, 0.25); const plate = box(0.4, 0.6, 0.06, "#c9a227", { metalness: 0.9, roughness: 0.3 }); lock.add(plate); const turn = box(0.12, 0.42, 0.12, "#c9a227", { metalness: 0.9, roughness: 0.3 }); turn.position.z = 0.1; lock.add(turn); lock.userData.turn = turn; hinge.add(lock); }
  const frame = box(w + 0.6, 0.4, 0.5, "#f4efe4"); frame.position.y = h + 0.2; g.add(frame);
  for (const x of [-w / 2 - 0.2, w / 2 + 0.2]) { const f = box(0.4, h, 0.5, "#f4efe4"); f.position.set(x, h / 2, 0); g.add(f); }
  g.userData = { hinge, lock };
  g.open = (k) => (hinge.rotation.y = -k * 1.6 * dir);
  g.reset = () => { hinge.rotation.y = 0; if (lock) lock.userData.turn.rotation.z = 0; };
  return g;
}

// ---------- exterior house with porch, light, doorbell ----------
export function porchHouse(color = "#8dc6e8", seed = 1) {
  const g = new THREE.Group(), w = 18, d = 12, h = 10;
  const body = tbox(w, h, d, T.siding(color, [3, 2])); body.position.y = h / 2; g.add(body);
  const roofM = tmat(T.wood("#4a3a3a", [4, 2]), { roughness: 0.9 });
  for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.BoxGeometry(w + 2, 0.5, d * 0.62), roofM); r.position.set(0, h + 1.9, s * d * 0.26); r.rotation.x = s * 0.62; r.castShadow = true; g.add(r); }
  const dr = door({ color: "#8a2a2a", peephole: true }); dr.position.set(0, 0.6, d / 2 + 0.05); g.add(dr);
  const deck = tbox(w, 0.6, 4, T.wood("#9b6a3e", [3, 1])); deck.position.set(0, 0.3, d / 2 + 2); g.add(deck);
  const mat2 = box(3, 0.06, 1.8, "#5a3a2a"); mat2.position.set(0, 0.64, d / 2 + 1.4); g.add(mat2);
  const bell = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.1, 16), glowMat("#ffd27a", 1.5)); bell.rotation.x = Math.PI / 2; bell.position.set(2.2, 4, d / 2 + 0.12); g.add(bell);
  const lampBox = box(0.7, 1, 0.5, "#222"); lampBox.position.set(-2.4, 6.4, d / 2 + 0.3); g.add(lampBox);
  const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.6, 0.3), glowMat("#ffcf7a", 3)); bulb.position.set(-2.4, 6.3, d / 2 + 0.5); g.add(bulb);
  const pl = lampLight("#ffbf6a", 50, 22); pl.position.set(-2.4, 6, d / 2 + 2); g.add(pl);
  const winM = new THREE.MeshStandardMaterial({ color: "#2a3550", emissive: "#ffcf8a", emissiveIntensity: 0, roughness: 0.2 });
  for (const x of [-5.5, 5.5]) { const win = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3, 0.2), winM); win.position.set(x, 5, d / 2 + 0.05); g.add(win); const fr = box(3.9, 3.5, 0.1, "#fff"); fr.position.set(x, 5, d / 2 - 0.02); g.add(fr); const sill = box(4.2, 0.3, 0.6, "#fff"); sill.position.set(x, 3.3, d / 2 + 0.2); g.add(sill); }
  g.userData = { door: dr, bell, porchLight: pl, winM, bulb };
  g.reset = () => dr.reset();
  return g;
}

export function couch(c = "#5a6b8a") {
  const g = new THREE.Group(), m = T.carpet(c, [2, 1]);
  const base = tbox(8, 1.6, 3.4, m); base.position.y = 1.2; g.add(base);
  const back = tbox(8, 2.6, 0.9, m); back.position.set(0, 2.6, -1.3); g.add(back);
  for (const x of [-3.7, 3.7]) { const a = tbox(0.9, 2.2, 3.4, m); a.position.set(x, 1.9, 0); g.add(a); }
  for (const x of [-1.9, 1.9]) { const cu = tbox(3.6, 0.6, 2.4, T.carpet(shade(c, 1.15))); cu.position.set(x, 2.25, 0.3); g.add(cu); }
  return g;
}
export function lamp() {
  const g = new THREE.Group();
  const b = cyl(0.6, 0.8, 0.3, "#333"); b.position.y = 0.15; g.add(b); const p = cyl(0.1, 0.1, 4, "#333"); p.position.y = 2.2; g.add(p);
  const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 1.2, 1.4, 20, 1, true), new THREE.MeshStandardMaterial({ color: "#f4e4c4", emissive: "#ffcf8a", emissiveIntensity: 0.8, side: THREE.DoubleSide })); sh.position.y = 4.4; g.add(sh);
  const l = lampLight("#ffc27a", 24, 30); l.position.y = 4.2; g.add(l); g.userData.light = l;
  return g;
}
// wall clock with settable hands (h 0-12, m 0-60)
export function wallClock() {
  const g = new THREE.Group();
  const face = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.2, 40), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c) => { c.fillStyle = "#fbf6ea"; c.fillRect(0, 0, 256, 256); c.fillStyle = "#222"; c.font = "bold 30px Arial"; c.textAlign = "center"; c.textBaseline = "middle"; for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2; c.fillText(i, 128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100); } }) }));
  face.rotation.x = Math.PI / 2; g.add(face);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.12, 8, 40), mat("#3a2a1a")); g.add(rim);
  const hand = (len, w) => { const p = new THREE.Group(); const b = box(w, len, 0.05, "#111"); b.position.y = len / 2; p.add(b); p.position.z = 0.14; g.add(p); return p; };
  const hh = hand(0.7, 0.12), mh = hand(1.05, 0.08);
  g.set = (h, m) => { mh.rotation.z = -m / 60 * Math.PI * 2; hh.rotation.z = -(h + m / 60) / 12 * Math.PI * 2; };
  return g;
}
export function slippers() { const g = new THREE.Group(); for (const x of [-0.5, 0.55]) { const s = box(0.8, 0.35, 1.8, "#ff9ac8"); s.position.set(x, 0.18, x * 0.3); s.rotation.y = x * 0.4; g.add(s); const f = sph(0.32, "#ffd6ea"); f.position.set(x, 0.45, x * 0.3 + 0.5); g.add(f); } return g; }

// ---------- school ----------
export function bus() {
  const g = new THREE.Group();
  const b = box(24, 7, 7, "#f2b81c", { roughness: 0.45 }); b.position.y = 4.5; g.add(b);
  const nose = box(4, 4, 6.8, "#f2b81c"); nose.position.set(13.5, 3, 0); g.add(nose);
  const stripe = box(28.2, 0.4, 7.05, "#111"); stripe.position.set(1.8, 3.4, 0); g.add(stripe);
  const winM = new THREE.MeshStandardMaterial({ color: "#1a2433", roughness: 0.1, metalness: 0.4 });
  for (let x = -10; x < 10; x += 3.4) for (const z of [-3.55, 3.55]) { const w = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.4, 0.1), winM); w.position.set(x, 6, z); g.add(w); }
  for (const [x, z] of [[-8, -3.6], [-8, 3.6], [9, -3.6], [9, 3.6]]) { const w = cyl(1.4, 1.4, 1, "#1a1a1a"); w.rotation.x = Math.PI / 2; w.position.set(x, 1.4, z); g.add(w); }
  const sign_ = canvasTex(512, 96, (c) => { c.fillStyle = "#f2b81c"; c.fillRect(0, 0, 512, 96); c.fillStyle = "#111"; c.font = "bold 64px Arial Black"; c.textAlign = "center"; c.fillText("SCHOOL BUS", 256, 72); });
  for (const z of [-3.56, 3.56]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(10, 1.8), new THREE.MeshStandardMaterial({ map: sign_ })); s.position.set(0, 8.6 - 0.6, z * 1.003); if (z < 0) s.rotation.y = Math.PI; g.add(s); }
  return g;
}
export function flowers() {
  const g = new THREE.Group();
  const vase = cyl(0.35, 0.28, 1, "#9ad7ff", 20, { transparent: true, opacity: 0.7, roughness: 0.1 }); vase.position.y = 0.5; g.add(vase);
  const r = rng(4), cols = ["#ffffff", "#ffe14d", "#ff9ac8", "#ffffff"];
  for (let i = 0; i < 7; i++) { const st = cyl(0.04, 0.04, 1.6, "#3a8a3a"); const a = i / 7 * 6.28; st.position.set(Math.cos(a) * 0.2, 1.4, Math.sin(a) * 0.2); st.rotation.set(Math.sin(a) * 0.3, 0, Math.cos(a) * 0.3); g.add(st); const f = sph(0.26, cols[i % 4]); f.position.set(Math.cos(a) * 0.45, 2.2, Math.sin(a) * 0.45); g.add(f); }
  const card = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1), new THREE.MeshStandardMaterial({ map: canvasTex(256, 180, (c) => { c.fillStyle = "#fff"; c.fillRect(0, 0, 256, 180); c.fillStyle = "#333"; c.font = "bold 34px Georgia"; c.textAlign = "center"; c.fillText("We miss", 128, 70); c.fillText("you, Sam", 128, 120); }) }));
  card.position.set(0.9, 0.5, 0.6); card.rotation.x = -0.6; g.add(card);
  return g;
}
// clone materials so this avatar can fade without touching others
export function ghostable(av) {
  av.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; o.userData.op0 = o.material.opacity; } });
  av.ghost = (k) => av.traverse((o) => { if (o.isMesh) { o.material.opacity = (o.userData.op0 ?? 1) * k; o.material.depthWrite = k > 0.95; o.castShadow = k > 0.5; } });
  return av;
}
export function ball(c = "#e8322e") { const b = sph(0.7, c, { roughness: 0.4 }); const s = new THREE.Mesh(new THREE.TorusGeometry(0.71, 0.05, 6, 30), mat("#fff")); b.add(s); return b; }

// ---------- street / truck ----------
export function truck() {
  const g = new THREE.Group();
  const cargo = tbox(16, 9, 7.6, T.siding("#e8e8ea", [2, 1])); cargo.position.set(-3, 6, 0); g.add(cargo);
  const cab = box(6, 6.5, 7.4, "#2e6be8", { roughness: 0.4, metalness: 0.2 }); cab.position.set(8.5, 4.6, 0); g.add(cab);
  const ws = box(0.2, 3, 6.6, "#1a2433", { roughness: 0.05, metalness: 0.5 }); ws.position.set(11.55, 6, 0); g.add(ws);
  const grill = box(0.3, 2.2, 5, "#bbb", { metalness: 0.8, roughness: 0.3 }); grill.position.set(11.6, 2.6, 0); g.add(grill);
  for (const z of [-2.8, 2.8]) { const hl = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.8, 1.2), glowMat("#fff6d8", 3)); hl.position.set(11.7, 2.8, z); g.add(hl); }
  for (const [x, z] of [[-8, -3.6], [-8, 3.6], [-3, -3.6], [-3, 3.6], [8.5, -3.6], [8.5, 3.6]]) { const w = cyl(1.4, 1.4, 1, "#1a1a1a"); w.rotation.x = Math.PI / 2; w.position.set(x, 1.4, z); g.add(w); }
  return g;
}
export function street(scene, { snow = false } = {}) {
  const g = new THREE.Group(), r = rng(21);
  g.add(floor(800, 800, snow ? T.snow([60, 60]) : T.grass([80, 80])));
  const road = floor(600, 12, snow ? T.snow([60, 1]) : T.asphalt([60, 1.2]), 0.03); g.add(road);
  if (!snow) for (let x = -300; x < 300; x += 9) { const d = new THREE.Mesh(new THREE.PlaneGeometry(4, 0.35), mat("#f4f4f4")); d.rotation.x = -Math.PI / 2; d.position.set(x, 0.05, 0); g.add(d); }
  for (const z of [-8, 8]) { const s = tbox(600, 0.4, 4, snow ? T.snow([60, 1]) : T.concrete([150, 1])); s.position.set(0, 0.2, z); g.add(s); }
  const cols = ["#f2c14e", "#e46b6b", "#6bb0e4", "#8dd17a", "#f2f2f2", "#c58be8", "#f29b4e"], roofs = ["#8a3b2e", "#3b4a8a", "#2e2e33", "#6b3b8a"];
  g.userData.houses = [];
  for (let x = -120; x <= 120; x += 19) for (const side of [-1, 1]) {
    const h = house(r, cols[Math.floor(r() * cols.length)], snow ? "#f4f8fc" : roofs[Math.floor(r() * roofs.length)]);
    h.position.set(x + r() * 3, 0, side * 24); h.rotation.y = side > 0 ? Math.PI : 0; g.add(h); g.userData.houses.push(h);
  }
  return g;
}

// ---------- snow: blocky snowman, flakes, fire ----------
export function snowman({ buttons = 1 } = {}) {
  const g = new THREE.Group(), root = new THREE.Group(); g.add(root);
  const sm = tmat(T.snow([1, 1]), { roughness: 0.95 });
  const blob = (s, y, sx = 1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(s * sx, s, s), sm); m.position.y = y; m.castShadow = m.receiveShadow = true; root.add(m); return m; };
  const base = blob(4, 2), mid = blob(3, 5.3);
  const headP = new THREE.Group(); headP.position.y = 6.8; root.add(headP);
  const head = new THREE.Mesh(new THREE.BoxGeometry(2.3, 2.1, 2.2), sm); head.position.set(0.15, 1.05, 0); head.rotation.z = 0.12; head.castShadow = true; headP.add(head);
  const lump = new THREE.Mesh(new THREE.BoxGeometry(1, 0.9, 1), sm); lump.position.set(-0.8, 1.9, 0.3); lump.rotation.set(0.3, 0.4, 0.5); headP.add(lump);
  for (const x of [-0.4, 0.55]) { const e = box(0.28, 0.28, 0.1, "#111"); e.position.set(x, 1.3 + (x > 0 ? 0.1 : 0), 1.12); headP.add(e); }
  const carrot = new THREE.Mesh(new THREE.ConeGeometry(0.2, 1.2, 8), mat("#ff7a1a")); carrot.rotation.x = Math.PI / 2; carrot.position.set(0.1, 0.95, 1.6); headP.add(carrot);
  const mouth = []; for (let i = 0; i < 5; i++) { const s = box(0.14, 0.14, 0.1, "#222"); s.position.set(-0.45 + i * 0.22, 0.45 - Math.sin(i / 4 * Math.PI) * 0.15, 1.12); headP.add(s); mouth.push(s); }
  const arm = (s) => { const p = new THREE.Group(); p.position.set(s * 1.5, 5.8, 0); const st = cyl(0.09, 0.12, 3.2, "#5a3a22", 6); st.rotation.z = s * -1.1; st.position.set(s * 1.4, 0.7, 0); p.add(st); const tw = cyl(0.06, 0.08, 0.9, "#5a3a22", 6); tw.position.set(s * 2.6, 1.6, 0); tw.rotation.z = s * 0.4; p.add(tw); root.add(p); return p; };
  const armL = arm(-1), armR = arm(1);
  const btns = []; for (let i = 0; i < 2; i++) { const b = cyl(0.25, 0.25, 0.12, "#c0392b"); b.rotation.x = Math.PI / 2; b.position.set(0, 5.6 - i * 1, 1.52); root.add(b); btns.push(b); }
  const scarf = box(2.6, 0.5, 2.6, "#c0392b"); scarf.position.y = 6.9; root.add(scarf);
  g.userData = { root, headP, armL, armR, btns, carrot, scarf, face0: "x" };
  g.setButtons = (n) => btns.forEach((b, i) => (b.visible = i < n));
  g.pose = ({ walk = 0, armL: aL = 0, armR: aR = 0, head = 0, melt = 0, hop = 0 } = {}) => {
    const s = Math.sin(walk);
    root.rotation.z = s * 0.12; root.position.y = Math.abs(Math.cos(walk)) * 0.4 * (walk ? 1 : 0) + hop;
    armL.rotation.z = aL; armR.rotation.z = -aR; headP.rotation.y = head;
    root.scale.set(1 + melt * 0.3, 1 - melt * 0.85, 1 + melt * 0.3);
  };
  g.setButtons(buttons); g.reset = () => g.setButtons(buttons);
  return g;
}
export function flakes(n = 1500, spread = 80, hgt = 50) {
  const r = rng(13), a = new Float32Array(n * 3), seed = [];
  for (let i = 0; i < n; i++) { a.set([(r() - 0.5) * spread, r() * hgt, (r() - 0.5) * spread], i * 3); seed.push(r()); }
  const geo = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(a, 3));
  const p = new THREE.Points(geo, new THREE.PointsMaterial({ color: "#ffffff", size: 0.35, transparent: true, opacity: 0.9, depthWrite: false }));
  p.anim = (t, speed = 3) => { const pos = geo.attributes.position; for (let i = 0; i < n; i++) { const y0 = seed[i] * hgt; pos.setY(i, ((y0 - t * speed * (0.6 + seed[i] * 0.6)) % hgt + hgt) % hgt); pos.setX(i, a[i * 3] + Math.sin(t + seed[i] * 20) * 0.8); } pos.needsUpdate = true; };
  return p;
}
export function fire(n = 26, w = 14, d = 3) {
  const g = new THREE.Group(), r = rng(17);
  const cols = ["#ffde6a", "#ff9a2a", "#ff5a1a"];
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(0.8 + r() * 0.9, 3 + r() * 4, 6), new THREE.MeshBasicMaterial({ color: cols[i % 3], transparent: true, opacity: 0.85, depthWrite: false, fog: false })); m.userData.o = [(r() - 0.5) * w, (r() - 0.5) * d, r() * 10, 0.7 + r() * 0.6]; g.add(m); }
  const l = lampLight("#ff7a2a", 140, 70); l.position.y = 4; g.add(l); g.userData.light = l;
  g.anim = (t, k = 1) => { g.children.forEach((m) => { if (!m.userData.o) return; const [x, z, p, s] = m.userData.o; const f = 0.75 + 0.35 * Math.sin(t * 13 + p * 7) + 0.15 * Math.sin(t * 29 + p); m.position.set(x + Math.sin(t * 5 + p) * 0.2, (2 + s) * f * k * 0.5, z); m.scale.set(s * k, f * s * k, s * k); }); l.intensity = 140 * k * (0.85 + 0.25 * Math.sin(t * 17)); };
  return g;
}
export function smoke(n = 30) {
  const g = new THREE.Group(), r = rng(19);
  const m = new THREE.MeshStandardMaterial({ color: "#3a3a40", transparent: true, opacity: 0.5, depthWrite: false, roughness: 1 });
  for (let i = 0; i < n; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(2.5, 2.5, 2.5), m); s.userData.o = [(r() - 0.5) * 8, r(), (r() - 0.5) * 4]; g.add(s); }
  g.anim = (t) => g.children.forEach((s) => { const [x, p, z] = s.userData.o; const k = (t * 0.25 + p) % 1; s.position.set(x + k * 4, k * 26, z); s.scale.setScalar(0.6 + k * 2.5); s.rotation.set(k * 3, k * 2, 0); });
  return g;
}
export function freezer() {
  const g = new THREE.Group();
  const b = box(5, 11, 4, "#e9eef2", { roughness: 0.3, metalness: 0.2 }); b.position.y = 5.5; g.add(b);
  const seam = box(5.05, 0.1, 4.05, "#9aa"); seam.position.y = 7.4; g.add(seam);
  for (const y of [9, 5]) { const h = box(0.3, 1.6, 0.3, "#9aa", { metalness: 0.8 }); h.position.set(2, y, 2.1); g.add(h); }
  return g;
}

// ---------- mirror bits ----------
export function sink() {
  const g = new THREE.Group();
  const cab = tbox(7, 4.4, 3.2, T.wood("#e8e0d0", [1, 1])); cab.position.y = 2.2; g.add(cab);
  const top = box(7.4, 0.4, 3.6, "#f4f4f4", { roughness: 0.2 }); top.position.y = 4.6; g.add(top);
  const bowl = cyl(1.1, 0.8, 0.5, "#ffffff", 24, { roughness: 0.15 }); bowl.position.set(0, 4.65, 0.2); g.add(bowl);
  const tap = box(0.3, 1, 0.3, "#c9ccd2", { metalness: 0.9, roughness: 0.2 }); tap.position.set(0, 5.3, -1.1); g.add(tap);
  const spout = box(0.25, 0.25, 0.9, "#c9ccd2", { metalness: 0.9, roughness: 0.2 }); spout.position.set(0, 5.75, -0.75); g.add(spout);
  const cup = cyl(0.3, 0.25, 0.8, "#5ad1c9"); cup.position.set(2.5, 5.2, -0.6); g.add(cup);
  return g;
}
export function toothbrush() { const g = new THREE.Group(); const h = box(0.16, 0.14, 1.6, "#3b7dd8"); g.add(h); const b = box(0.18, 0.22, 0.4, "#ffffff"); b.position.set(0, 0.12, 0.65); g.add(b); return g; }
export function monsterEyes() {
  const g = new THREE.Group(), m = glowMat("#ff2a2a", 4);
  for (const x of [-0.5, 0.5]) { const e = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.18, 0.05), m); e.position.x = x; e.rotation.z = x < 0 ? -0.25 : 0.25; g.add(e); }
  const fingers = []; for (let i = 0; i < 4; i++) { const f = box(0.16, 1.6 - Math.abs(i - 1.5) * 0.25, 0.16, "#07050a"); f.position.set(1.4, -1.2 - i * 0.45, 0.1); f.rotation.z = 1.4; g.add(f); fingers.push(f); }
  g.userData = { fingers };
  return g;
}
export function clawMarks() {
  return new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3), new THREE.MeshStandardMaterial({ transparent: true, map: canvasTex(256, 320, (c) => { c.strokeStyle = "#2a1a12"; c.lineCap = "round"; for (let i = 0; i < 4; i++) { c.lineWidth = 10 - i; c.beginPath(); c.moveTo(50 + i * 45, 30 + i * 6); c.quadraticCurveTo(70 + i * 45, 160, 40 + i * 50, 300 - i * 10); c.stroke(); c.strokeStyle = "#f4e8d0"; c.lineWidth = 3; c.stroke(); c.strokeStyle = "#2a1a12"; } }) }));
}
export function bed2(c = "#5a7ae0") {
  const g = new THREE.Group();
  const fr = tbox(4.4, 1, 8, T.wood("#8a5a3a", [1, 2])); fr.position.y = 1; g.add(fr);
  const mt = box(4.1, 0.8, 7.6, "#f4f4f4"); mt.position.y = 1.9; g.add(mt);
  const bl = tbox(4.3, 0.4, 5.2, T.carpet(c, [1, 1])); bl.position.set(0, 2.45, 1.2); g.add(bl);
  const pl = box(3, 0.6, 1.4, "#fff"); pl.position.set(0, 2.5, -2.9); g.add(pl);
  const hb = tbox(4.4, 3, 0.4, T.wood("#8a5a3a")); hb.position.set(0, 2.5, -3.9); g.add(hb);
  return g;
}
export { avatar, box, cyl, sph, mat, canvasTex, rng, house, shade };
