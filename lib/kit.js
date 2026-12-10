// Batch06 props + sets. Rounded edges, procedural textures, live canvas screens. 1 unit = 1 stud. Original designs only.
import * as THREE from "three";
import { rb, ctex, shade, rng } from "./char.js";
import { T, tmat, tbox, floor, room, glowMat, lampLight, door } from "./sets.js";
import { car } from "./gta.js";
export { car };
const sm = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, ...o });
const cyl = (rt, rb_, h, c, seg = 24, o) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb_, h, seg), typeof c === "string" ? sm(c, o) : c); m.castShadow = m.receiveShadow = true; return m; };
const sph = (r, c, o) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), typeof c === "string" ? sm(c, o) : c); m.castShadow = true; return m; };
export { cyl, sph, sm };

// ---------- text on a plane ----------
export function label(text, w, h, bg = "#fff", fg = "#111", font = "bold 120px Arial Black, Arial", glow = 0) {
  const t = ctex(1024, Math.round(1024 * h / w), (g, W, H) => { if (bg) { g.fillStyle = bg; g.fillRect(0, 0, W, H); } g.fillStyle = fg; g.font = font; g.textAlign = "center"; g.textBaseline = "middle"; const lines = text.split("\n"); lines.forEach((l, i) => g.fillText(l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * H / lines.length * 0.9)); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glow ? new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: "#fff", emissiveIntensity: glow, transparent: !bg }) : new THREE.MeshStandardMaterial({ map: t, transparent: !bg, roughness: 0.7 }));
  return m;
}
// a screen whose canvas you redraw: s.draw((g,W,H)=>{...}) each frame
export function screen(w, h, res = 512, glow = 1.2) {
  const t = ctex(res, Math.round(res * h / w), () => {});
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: "#ffffff", emissiveIntensity: glow, roughness: 0.2 }));
  m.draw = (fn) => { const { g, c } = t.userData; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); fn(g, c.width, c.height); t.needsUpdate = true; };
  return m;
}
export function phone(color = "#1b1b22") {
  const g = new THREE.Group(); const b = rb(0.9, 1.8, 0.12, color, { metalness: 0.5, roughness: 0.3 }, 0.08); g.add(b);
  const s = screen(0.8, 1.66, 360); s.position.z = 0.065; g.add(s); g.userData.screen = s; return g;
}
export function tv(w = 8, h = 4.6) {
  const g = new THREE.Group(); const f = rb(w + 0.4, h + 0.4, 0.4, "#111", { roughness: 0.3 }, 0.1); g.add(f);
  const s = screen(w, h, 768, 1.0); s.position.z = 0.21; g.add(s); g.userData.screen = s; return g;
}
// ---------- furniture ----------
export function table(w = 8, d = 4.5, h = 3.2, top = "#8a5a3a", cloth = null) {
  const g = new THREE.Group(); const t = tbox(w, 0.35, d, T.wood(top, [2, 1])); t.position.y = h; g.add(t);
  for (const [x, z] of [[-w / 2 + 0.4, -d / 2 + 0.4], [w / 2 - 0.4, -d / 2 + 0.4], [-w / 2 + 0.4, d / 2 - 0.4], [w / 2 - 0.4, d / 2 - 0.4]]) { const l = rb(0.35, h, 0.35, shade(top, 0.75)); l.position.set(x, h / 2, z); g.add(l); }
  if (cloth) { const c = rb(w + 0.3, 0.12, d + 0.3, cloth, { roughness: 0.9 }, 0.05); c.position.y = h + 0.22; g.add(c); }
  return g;
}
export function chair(c = "#6b4429") { const g = new THREE.Group(); const s = rb(1.8, 0.3, 1.8, c); s.position.y = 1.7; g.add(s); const b = rb(1.8, 2, 0.25, c); b.position.set(0, 2.8, -0.8); g.add(b); for (const [x, z] of [[-0.75, -0.75], [0.75, -0.75], [-0.75, 0.75], [0.75, 0.75]]) { const l = rb(0.22, 1.6, 0.22, shade(c, 0.8)); l.position.set(x, 0.8, z); g.add(l); } return g; }
export function plate(food = null) {
  const g = new THREE.Group(); const p = cyl(0.75, 0.6, 0.1, "#f7f7f2", 32, { roughness: 0.2 }); g.add(p); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.05, 6, 32), sm("#3b6fd6")); rim.rotation.x = Math.PI / 2; rim.position.y = 0.06; g.add(rim);
  const f = new THREE.Group(); if (food) { const r = rng(food.length); for (let i = 0; i < 5; i++) { const b = sph(0.18 + r() * 0.12, ["#c0392b", "#e8a85a", "#3a8a3a", "#f2d16b", "#8a4a2a"][i], { roughness: 0.6 }); b.position.set((r() - 0.5) * 0.7, 0.12, (r() - 0.5) * 0.7); b.scale.y = 0.6; f.add(b); } } g.add(f); g.userData.food = f; return g;
}
export function bigWindow(w = 5, h = 5, night = true) {
  const g = new THREE.Group(); const gl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ color: night ? "#0d1633" : "#bfe6ff", emissive: night ? "#16224a" : "#dff2ff", emissiveIntensity: night ? 0.6 : 0.5, roughness: 0.05, metalness: 0.3 })); g.add(gl);
  for (const [x, y, ww, hh] of [[0, h / 2, w + 0.5, 0.35], [0, -h / 2, w + 0.5, 0.35], [-w / 2, 0, 0.35, h], [w / 2, 0, 0.35, h], [0, 0, 0.2, h], [0, 0, w, 0.2]]) { const f = rb(ww, hh, 0.3, "#f4efe4"); f.position.set(x, y, 0.05); g.add(f); }
  return g;
}
export function stairs(n = 8, w = 4, step = 0.9, rise = 0.7, c = "#8a5a3a") { const g = new THREE.Group(); for (let i = 0; i < n; i++) { const s = tbox(w, rise, step, T.wood(c, [1, 0.3])); s.position.set(0, rise / 2 + i * rise, -i * step); g.add(s); const f = rb(w, rise * (i + 1), 0.1, shade(c, 0.7)); f.position.set(0, rise * (i + 1) / 2, -i * step - step / 2); g.add(f); } return g; }
export function ladder(h = 12) { const g = new THREE.Group(); for (const x of [-0.7, 0.7]) { const r = rb(0.22, h, 0.22, "#c9ccd2", { metalness: 0.7, roughness: 0.3 }); r.position.set(x, h / 2, 0); g.add(r); } for (let y = 0.8; y < h; y += 0.9) { const s = rb(1.5, 0.14, 0.18, "#c9ccd2", { metalness: 0.7 }); s.position.y = y; g.add(s); } return g; }
export function fridge(note = null) {
  const g = new THREE.Group(); const b = rb(4, 9, 3.2, "#e9eef2", { roughness: 0.25, metalness: 0.3 }, 0.25); b.position.y = 4.5; g.add(b);
  const seam = rb(4.02, 0.08, 3.22, "#9aa"); seam.position.y = 6.2; g.add(seam); for (const y of [7.6, 4.2]) { const h = rb(0.2, 1.6, 0.25, "#9aa", { metalness: 0.8 }); h.position.set(1.6, y, 1.7); g.add(h); }
  if (note) { const n = label(note, 2.2, 2.8, "#fffbe0", "#1b1b6b", "bold 70px Comic Sans MS, Arial"); n.position.set(-0.4, 5.4, 1.62); n.rotation.z = 0.04; g.add(n); const mg = sph(0.15, "#e8322e"); mg.position.set(-0.4, 6.75, 1.66); g.add(mg); g.userData.note = n; }
  return g;
}
export function bunk(c = "#ff9ac8") { const g = new THREE.Group(); const fr = tbox(4.2, 1, 7.4, T.wood("#e8d4b4", [1, 2])); fr.position.y = 1; g.add(fr); const mt = rb(4, 0.8, 7.2, "#fafafa"); mt.position.y = 1.9; g.add(mt); const bl = rb(4.1, 0.45, 4.8, c, { roughness: 0.9 }); bl.position.set(0, 2.45, 1.2); g.add(bl); const pl = rb(2.8, 0.6, 1.3, "#fff"); pl.position.set(0, 2.55, -2.7); g.add(pl); const hb = rb(4.2, 3, 0.4, "#e8d4b4"); hb.position.set(0, 2.5, -3.7); g.add(hb); return g; }
export function sofa(c = "#5a6b8a") { const g = new THREE.Group(); const m = T.carpet(c, [2, 1]); const base = tbox(8, 1.6, 3.4, m); base.position.y = 1.2; g.add(base); const back = rb(8, 2.6, 0.9, c, { roughness: 0.95 }, 0.3); back.position.set(0, 2.6, -1.3); g.add(back); for (const x of [-3.7, 3.7]) { const a = rb(0.9, 2.2, 3.4, c, { roughness: 0.95 }, 0.3); a.position.set(x, 1.9, 0); g.add(a); } for (const x of [-1.9, 1.9]) { const cu = rb(3.6, 0.6, 2.4, shade(c, 1.15), { roughness: 0.95 }, 0.25); cu.position.set(x, 2.25, 0.3); g.add(cu); } return g; }
// ---------- vehicles ----------
export function sportsCar(color = "#ffb400") {
  const g = car(color, true); const b = g.userData.body;
  const nose = rb(4.0, 0.5, 2.0, color, { roughness: 0.2, metalness: 0.6 }, 0.2); nose.position.set(0, 1.85, 3.0); b.add(nose);
  for (const x of [-2.15, 2.15]) { const v = rb(0.1, 0.5, 1.6, "#111"); v.position.set(x, 1.4, -1.2); b.add(v); }
  const plate = label("DLR-777", 1.6, 0.42, "#fff", "#1b2a6b", "bold 150px Arial"); plate.position.set(0, 1.05, 4.33); b.add(plate); g.userData.plate = plate;
  return g;
}
export function policeCar() {
  const g = car("#f4f4f4", false); const b = g.userData.body;
  for (const z of [-1, 1]) { const d = rb(4.25, 0.9, 2.4, "#111", { roughness: 0.3 }); d.position.set(0, 1.3, z * 1.6 - 0.2); b.add(d); }
  const bar = new THREE.Group(); bar.position.set(0, 3.45, -0.4); b.add(bar);
  const red = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.4, 0.6), glowMat("#ff2a2a", 0)), blue = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.4, 0.6), glowMat("#2a6bff", 0)); red.position.x = -0.7; blue.position.x = 0.7; bar.add(red, blue);
  const lr = lampLight("#ff2a2a", 0, 30), lb = lampLight("#2a6bff", 0, 30); lr.position.set(-1, 4, 0); lb.position.set(1, 4, 0); b.add(lr, lb);
  for (const s of [-1, 1]) { const t = label("POLICE", 3, 0.6, null, "#1b2a6b", "bold 180px Arial Black"); t.position.set(s * 2.12, 1.45, 0); t.rotation.y = s * Math.PI / 2; b.add(t); }
  g.flash = (t) => { const k = Math.floor(t * 6) % 2; red.material.emissiveIntensity = k ? 4 : 0.3; blue.material.emissiveIntensity = k ? 0.3 : 4; lr.intensity = k ? 120 : 0; lb.intensity = k ? 0 : 120; };
  return g;
}
export function horse(c = "#f4f1ea") {
  const g = new THREE.Group(), root = new THREE.Group(); g.add(root); const m = sm(c, { roughness: 0.7 }), mane = sm("#e8d9b0", { roughness: 0.6 });
  const body = rb(2.4, 2.4, 5.4, m, {}, 0.6); body.position.y = 4.4; root.add(body);
  const neck = rb(1.3, 3, 1.4, m, {}, 0.4); neck.position.set(0, 6.2, 2.4); neck.rotation.x = 0.5; root.add(neck);
  const headP = new THREE.Group(); headP.position.set(0, 7.4, 3.2); root.add(headP);
  const head = rb(1.2, 1.2, 2.6, m, {}, 0.35); head.position.set(0, 0, 0.9); head.rotation.x = 0.35; headP.add(head);
  for (const x of [-0.62, 0.62]) { const e = sph(0.14, "#111"); e.position.set(x, 0.25, 0.6); headP.add(e); const ear = rb(0.25, 0.6, 0.2, m); ear.position.set(x * 0.6, 0.85, 0.1); headP.add(ear); }
  const mn = rb(0.4, 2.6, 1.0, mane, {}, 0.15); mn.position.set(0, 6.6, 1.9); mn.rotation.x = 0.5; root.add(mn);
  const tail = rb(0.5, 2.6, 0.5, mane, {}, 0.2); tail.position.set(0, 4.2, -3.0); tail.rotation.x = -0.4; root.add(tail);
  const saddle = rb(2.6, 0.4, 2, "#b0172a", { roughness: 0.5 }, 0.15); saddle.position.set(0, 5.7, -0.2); root.add(saddle);
  const gold = rb(2.7, 0.15, 2.1, "#e6c35a", { metalness: 0.8, roughness: 0.3 }, 0.05); gold.position.set(0, 5.55, -0.2); root.add(gold);
  const legs = []; for (const [x, z] of [[-0.8, 2], [0.8, 2], [-0.8, -2], [0.8, -2]]) { const p = new THREE.Group(); p.position.set(x, 3.4, z); const l = rb(0.6, 3.4, 0.6, m, {}, 0.2); l.position.y = -1.7; p.add(l); const h = rb(0.66, 0.4, 0.7, "#3a2a1a"); h.position.y = -3.2; p.add(h); root.add(p); legs.push(p); }
  g.userData = { root, headP, legs };
  g.pose = ({ walk = 0, head = 0, rear = 0 } = {}) => { legs.forEach((l, i) => (l.rotation.x = Math.sin(walk + (i % 2 ? Math.PI : 0) + (i > 1 ? Math.PI / 2 : 0)) * 0.5 * (walk ? 1 : 0) - (i < 2 ? rear * 0.9 : 0))); headP.rotation.x = head; root.rotation.x = -rear * 0.5; root.position.y = rear * 1.2; };
  return g;
}
// ---------- places ----------
export function restaurant(name = "LA VIDA") {
  const g = new THREE.Group();
  const front = tbox(40, 16, 1, T.brick("#6b2a2a", [5, 2])); front.position.set(0, 8, -6); g.add(front);
  const sign_ = label(name, 14, 3, "#111", "#ffd86b", "bold 200px Georgia", 1.6); sign_.position.set(0, 12.5, -5.4); g.add(sign_);
  for (const x of [-12, 12]) { const w = bigWindow(8, 6, false); w.children[0].material = new THREE.MeshStandardMaterial({ color: "#3a2a1a", emissive: "#ffb85a", emissiveIntensity: 0.9 }); w.position.set(x, 5.5, -5.4); g.add(w); }
  const dr = door({ color: "#2a1d16", w: 4.2, h: 7.2 }); dr.position.set(0, 0, -5.4); g.add(dr);
  const awn = rb(10, 0.4, 4, "#8b1a1a", { roughness: 0.8 }, 0.1); awn.position.set(0, 8.2, -3.6); awn.rotation.x = 0.25; g.add(awn);
  const carpet = rb(4, 0.08, 10, "#a31d2a", { roughness: 1 }, 0.02); carpet.position.set(0, 0.05, 0); g.add(carpet);
  const stand = new THREE.Group(); stand.position.set(7, 0, 2); const pod = rb(2.2, 3.6, 1.6, "#2a1d16"); pod.position.y = 1.8; stand.add(pod); const vs = label("VALET", 2, 0.6, "#d9b44a", "#111", "bold 170px Arial Black"); vs.position.set(0, 2.9, 0.81); stand.add(vs); g.add(stand);
  for (const x of [-18, 18]) { const p = cyl(0.15, 0.15, 7, "#222"); p.position.set(x, 3.5, 4); g.add(p); const l = sph(0.5, "#fff6c9", { emissive: "#ffe9a0", emissiveIntensity: 2 }); l.position.set(x, 7.2, 4); g.add(l); const ll = lampLight("#ffd28a", 80, 30); ll.position.set(x, 7, 4.5); g.add(ll); }
  g.add(floor(120, 120, T.asphalt([12, 12]), 0.01));
  const walk = tbox(60, 0.3, 8, T.concrete([15, 2])); walk.position.set(0, 0.15, -1.5); g.add(walk);
  return g;
}
export function diningRoom({ wall = "#e9dcc4", floorC = "#9a6a40", night = false } = {}) {
  const g = room({ w: 30, d: 24, h: 12, wall: T.wallpaper(wall, shade(wall, 0.92)), floorMap: T.wood(floorC, [4, 3]) });
  const lampG = new THREE.Group(); lampG.position.set(0, 10.4, 0); const shadeM = new THREE.Mesh(new THREE.ConeGeometry(1.4, 1.2, 24, 1, true), new THREE.MeshStandardMaterial({ color: "#f4e4c4", emissive: "#ffcf8a", emissiveIntensity: 1, side: THREE.DoubleSide })); lampG.add(shadeM); const cord = cyl(0.04, 0.04, 2, "#222"); cord.position.y = 1.4; lampG.add(cord); const ll = lampLight("#ffc27a", night ? 140 : 60, 40); ll.position.y = -0.5; lampG.add(ll); g.add(lampG);
  g.userData.lamp = ll; return g;
}
export function mandap() {
  const g = new THREE.Group(); const r = rng(5);
  const base = rb(18, 1, 14, "#b0172a", { roughness: 0.8 }, 0.1); base.position.y = 0.5; g.add(base);
  const trim = rb(18.4, 0.3, 14.4, "#e6c35a", { metalness: 0.7, roughness: 0.3 }, 0.05); trim.position.y = 1.0; g.add(trim);
  for (const [x, z] of [[-8, -6], [8, -6], [-8, 6], [8, 6]]) { const p = cyl(0.45, 0.55, 12, "#e6c35a", 16, { metalness: 0.7, roughness: 0.3 }); p.position.set(x, 7, z); g.add(p); for (let y = 2; y < 12; y += 1.4) { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.22, 8, 16), sm(y % 2.8 < 1.4 ? "#ff8c1a" : "#ffd21f", { roughness: 0.9 })); ring.rotation.x = Math.PI / 2; ring.position.set(x, y, z); g.add(ring); } }
  const roof = new THREE.Mesh(new THREE.ConeGeometry(12, 4, 4), sm("#d81b60", { roughness: 0.7 })); roof.rotation.y = Math.PI / 4; roof.position.y = 15; roof.scale.z = 0.8; g.add(roof);
  const canopy = rb(18, 0.6, 14, "#ff4081", { roughness: 0.8 }, 0.2); canopy.position.y = 13; g.add(canopy);
  // marigold garlands hanging between pillars
  for (const [x0, z0, x1, z1] of [[-8, 6, 8, 6], [-8, -6, 8, -6], [-8, -6, -8, 6], [8, -6, 8, 6]]) for (let i = 0; i <= 16; i++) { const k = i / 16; const b = sph(0.28, i % 2 ? "#ff8c1a" : "#ffd21f", { roughness: 0.9 }); b.position.set(x0 + (x1 - x0) * k, 12.4 - Math.sin(k * Math.PI) * 2.2, z0 + (z1 - z0) * k); g.add(b); }
  const fire = new THREE.Group(); fire.position.set(0, 1.2, 1); const bowl = cyl(1.1, 0.7, 0.8, "#8a4a2a"); bowl.position.y = 0.4; fire.add(bowl); const fl = new THREE.Mesh(new THREE.ConeGeometry(0.6, 1.8, 10), new THREE.MeshBasicMaterial({ color: "#ffb03b", transparent: true, opacity: 0.9 })); fl.position.y = 1.6; fire.add(fl); const fll = lampLight("#ff9a3a", 26, 16); fll.position.y = 2; fire.add(fll); g.add(fire); g.userData.flame = fl;
  for (let i = 0; i < 60; i++) { const p = sph(0.18, ["#ff4081", "#ffd21f", "#ff8c1a", "#ffffff"][i % 4]); p.position.set((r() - 0.5) * 16, 1.2, (r() - 0.5) * 12); p.scale.y = 0.3; g.add(p); }
  return g;
}
export function elevator() {
  const g = new THREE.Group(); const steel = tmat(T.concrete([2, 2]), { color: "#c9ccd2", metalness: 0.7, roughness: 0.35 });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(8, 10), steel); back.position.set(0, 5, -4); g.add(back);
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(8, 10), steel); w.position.set(s * 4, 5, 0); w.rotation.y = -s * Math.PI / 2; g.add(w); }
  const fl = floor(8, 8, T.tile("#5a5a60", [2, 2]), 0.01); g.add(fl); const ce = rb(8, 0.3, 8, "#e8e8e8"); ce.position.y = 10; g.add(ce);
  const light = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), glowMat("#fff4d8", 2)); light.rotation.x = Math.PI / 2; light.position.y = 9.84; g.add(light); const pl = lampLight("#fff2d8", 60, 20); pl.position.y = 9; g.add(pl); g.userData.light = pl; g.userData.lightMesh = light;
  const panel = screen(1.6, 3.8, 256, 0.5); panel.position.set(3.95, 5, 2.2); panel.rotation.y = -Math.PI / 2; g.add(panel); g.userData.panel = panel;
  const disp = screen(2, 0.8, 256, 1.4); disp.position.set(0, 9.2, 3.9); disp.rotation.y = Math.PI; g.add(disp); g.userData.disp = disp;
  const doors = []; for (const s of [-1, 1]) { const d = rb(4, 9.6, 0.25, "#b8bcc4", { metalness: 0.85, roughness: 0.25 }, 0.05); d.position.set(s * 2, 4.9, 4); g.add(d); doors.push(d); }
  g.userData.doors = doors; g.open = (k) => doors.forEach((d, i) => (d.position.x = (i ? 1 : -1) * (2 + k * 3.8)));
  g.reset = () => g.open(0);
  return g;
}
export function drawPanel(g, W, H, lit = -1, glow13 = 0) { g.fillStyle = "#2a2c33"; g.fillRect(0, 0, W, H); for (let i = 1; i <= 14; i++) { const n = i === 14 ? "⚠" : String(i); const col = i <= 7 ? 0 : 1, row = (i - 1) % 7; const x = 70 + col * 116, y = 70 + row * 80; g.beginPath(); g.arc(x, y, 30, 0, 7); g.fillStyle = i === lit ? "#ffcf3a" : i === 13 && glow13 ? `rgba(255,40,40,${glow13})` : "#c9ccd2"; g.fill(); g.fillStyle = "#111"; g.font = "bold 30px Arial"; g.textAlign = "center"; g.textBaseline = "middle"; if (i < 14) g.fillText(n, x, y + 1); } }
export function acUnit() {
  const g = new THREE.Group(); const b = rb(7, 2.2, 1.6, "#f4f6f8", { roughness: 0.3 }, 0.4); g.add(b);
  for (let i = 0; i < 5; i++) { const v = rb(6, 0.08, 0.3, "#c9ccd2"); v.position.set(0, -0.75 + i * 0.06, 0.75); v.rotation.x = 0.5; g.add(v); }
  const disp = screen(1.2, 0.5, 256, 1.6); disp.position.set(2.2, 0.3, 0.81); g.add(disp); g.userData.disp = disp;
  const logo = label("COOL-MAX", 1.8, 0.3, null, "#7a8a9a", "bold 140px Arial"); logo.position.set(-2, 0.4, 0.81); g.add(logo);
  return g;
}
export function remote() { const g = new THREE.Group(); const b = rb(0.5, 1.5, 0.22, "#f4f4f4", { roughness: 0.35 }, 0.1); g.add(b); const s = screen(0.38, 0.4, 128, 1.2); s.position.set(0, 0.42, 0.115); g.add(s); g.userData.screen = s; for (let i = 0; i < 6; i++) { const k = sph(0.06, i === 0 ? "#e8322e" : "#3b6fd6"); k.position.set((i % 2 - 0.5) * 0.22, 0.05 - Math.floor(i / 2) * 0.22, 0.12); k.scale.z = 0.4; g.add(k); } return g; }
export function chappal(c = "#3a6bd8") { const g = new THREE.Group(); const sole = rb(0.9, 0.18, 2.1, "#f4f4f4", { roughness: 0.8 }, 0.08); g.add(sole); const top = rb(0.92, 0.1, 1.9, c, {}, 0.05); top.position.y = 0.12; g.add(top); for (const s of [-1, 1]) { const st = rb(0.1, 0.4, 0.7, c, {}, 0.04); st.position.set(s * 0.35, 0.3, 0.3); st.rotation.y = -s * 0.5; g.add(st); } return g; }
export function meter() { const g = new THREE.Group(); const b = rb(1.6, 2.2, 0.8, "#c9ccd2", { metalness: 0.5 }, 0.15); g.add(b); const glass = cyl(0.55, 0.55, 0.2, "#dff2ff", 24, { transparent: true, opacity: 0.5, roughness: 0.05 }); glass.rotation.x = Math.PI / 2; glass.position.z = 0.45; g.add(glass); const disc = cyl(0.42, 0.42, 0.04, "#d0d0d0", 24, { metalness: 0.9 }); disc.rotation.x = Math.PI / 2; disc.position.z = 0.42; g.add(disc); const mark = rb(0.1, 0.4, 0.02, "#e8322e"); mark.position.z = 0.02; disc.add(mark); mark.position.y = 0.2; const nums = screen(0.8, 0.25, 128, 1.0); nums.position.set(0, -0.75, 0.42); g.add(nums); g.userData = { disc, nums }; return g; }
export function ceilingFan() { const g = new THREE.Group(); const hub = cyl(0.4, 0.5, 0.5, "#8a6a4a"); g.add(hub); const rod = cyl(0.08, 0.08, 1.2, "#555"); rod.position.y = 0.8; g.add(rod); const blades = new THREE.Group(); for (let i = 0; i < 3; i++) { const b = rb(3.4, 0.08, 0.6, "#8a6a4a"); b.position.x = 1.9; const p = new THREE.Group(); p.rotation.y = i * 2.094; p.add(b); blades.add(p); } g.add(blades); g.userData.blades = blades; return g; }
export function indianFlat() {
  const g = room({ w: 30, d: 24, h: 12, wall: T.wallpaper("#f6e7b8", "#efd994"), floorMap: T.tile("#e9e2d2", [6, 5]) });
  const ac = acUnit(); ac.position.set(0, 9.6, -11.2); g.add(ac); g.userData.ac = ac;
  const so = sofa("#8e3b2e"); so.position.set(0, 0, -6); g.add(so);
  const t = tv(6, 3.4); t.position.set(-13.8, 5.5, 0); t.rotation.y = Math.PI / 2; g.add(t); g.userData.tv = t;
  const fan = ceilingFan(); fan.position.set(0, 10.6, 2); g.add(fan); g.userData.fan = fan;
  const rug = rb(10, 0.06, 6, "#b0172a", { roughness: 1 }, 0.02); rug.position.set(0, 0.04, -1); g.add(rug);
  const frame = label("HOME\nSWEET HOME", 4, 2.6, "#fff6d8", "#8e3b2e", "bold 110px Georgia"); frame.position.set(8, 7, -11.88); g.add(frame);
  const wl = bigWindow(5, 4, false); wl.position.set(13.85, 6, 0); wl.rotation.y = -Math.PI / 2; g.add(wl); g.userData.window = wl;
  return g;
}
export function indianStreet(n = 10) {
  const g = new THREE.Group(), r = rng(31); g.add(floor(400, 400, T.asphalt([40, 40]), 0)); const road = floor(300, 14, T.asphalt([30, 1.4]), 0.02); g.add(road);
  const cols = ["#f2c14e", "#e46b6b", "#6bb0e4", "#8dd17a", "#f29b4e", "#c58be8", "#f6e7b8", "#ff8fa3"]; g.userData.wins = [];
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) {
    const h = 14 + r() * 10, w = 10 + r() * 3; const b = tbox(w, h, 10, T.siding(cols[Math.floor(r() * cols.length)], [2, 3])); b.position.set(-60 + i * 13, h / 2, s * 15); g.add(b);
    for (let y = 3; y < h - 2; y += 3.6) for (const x of [-w / 4, w / 4]) { const wm = new THREE.Mesh(new THREE.PlaneGeometry(2, 2.2), new THREE.MeshStandardMaterial({ color: "#1a2433", emissive: "#ffd28a", emissiveIntensity: 1 })); wm.position.set(-60 + i * 13 + x, y, s * (15 - 5.02)); if (s > 0) wm.rotation.y = Math.PI; g.add(wm); g.userData.wins.push(wm); }
    const bal = rb(w * 0.6, 0.3, 1.6, "#d9d4c7"); bal.position.set(-60 + i * 13, h * 0.55, s * (15 - 5.8)); g.add(bal);
  }
  for (let i = 0; i < 9; i++) { const p = cyl(0.2, 0.25, 14, "#6b6b6b"); p.position.set(-58 + i * 15, 7, 8.5); g.add(p); }
  const wm2 = new THREE.MeshStandardMaterial({ color: "#111", roughness: 0.6 }); for (let k = 0; k < 4; k++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 130, 6), wm2); c.rotation.z = Math.PI / 2; c.position.set(2, 13.4 - k * 0.5 - Math.sin(k) * 0.4, 8.5 + (k - 1.5) * 0.3); g.add(c); }
  g.lights = (k) => g.userData.wins.forEach((w, i) => (w.material.emissiveIntensity = (((i * 37) % 100) / 100 < k ? 1 : 0.02)));
  return g;
}
export function letterTex(lines, hand = "#1b2a6b", shaky = false) {
  return ctex(512, 640, (g, W, H) => { g.fillStyle = "#fbf6e8"; g.fillRect(0, 0, W, H); g.strokeStyle = "#c9d8ea"; g.lineWidth = 2; for (let y = 120; y < H; y += 56) { g.beginPath(); g.moveTo(30, y); g.lineTo(W - 30, y); g.stroke(); } g.fillStyle = hand; g.font = `${shaky ? "italic " : ""}bold 44px "Segoe Script", "Comic Sans MS", cursive`; const r = rng(3); lines.forEach((l, i) => { g.save(); g.translate(44, 108 + i * 56); if (shaky) g.rotate((r() - 0.5) * 0.05); g.fillText(l, 0, 0); g.restore(); }); });
}
export function letter(lines, opts) { const m = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 4), new THREE.MeshStandardMaterial({ map: letterTex(lines, opts?.hand, opts?.shaky), roughness: 0.9, side: THREE.DoubleSide })); m.castShadow = true; return m; }
export function envelope(c = "#f4ead2") { const g = new THREE.Group(); const b = rb(2.6, 1.7, 0.08, c, { roughness: 0.9 }, 0.03); g.add(b); const flap = new THREE.Mesh(new THREE.ConeGeometry(1.55, 0.9, 3), sm(shade(c, 0.9))); flap.rotation.set(Math.PI / 2, 0, Math.PI); flap.scale.z = 0.05; flap.position.set(0, 0.4, 0.05); g.add(flap); const st = rb(0.4, 0.5, 0.02, "#e8322e"); st.position.set(0.95, 0.5, 0.06); g.add(st); return g; }
export function mailbox() { const g = new THREE.Group(); const post = rb(0.4, 4, 0.4, "#6b4429"); post.position.y = 2; g.add(post); const box_ = rb(1.6, 1.4, 2.6, "#2a5ab0", { metalness: 0.4, roughness: 0.4 }, 0.5); box_.position.y = 4.6; g.add(box_); const flag = rb(0.1, 1, 0.3, "#e8322e"); flag.position.set(0.85, 5.2, -0.6); g.add(flag); return g; }
export function mop() { const g = new THREE.Group(); const h = cyl(0.08, 0.08, 6, "#c9a77a"); h.position.y = 3; g.add(h); const head = new THREE.Group(); for (let i = 0; i < 14; i++) { const s = cyl(0.06, 0.06, 1.1, "#e8e2d0", 6); s.position.set(Math.cos(i) * 0.3, -0.4, Math.sin(i) * 0.3); s.rotation.set(Math.sin(i) * 0.3, 0, Math.cos(i) * 0.3); head.add(s); } g.add(head); return g; }
export function bucket() { const g = new THREE.Group(); const b = cyl(0.9, 0.7, 1.4, "#f2b81c"); b.position.y = 0.7; g.add(b); const w = cyl(0.82, 0.82, 0.05, "#7ab8d8", 20, { roughness: 0.1 }); w.position.y = 1.3; g.add(w); return g; }
export function cup(c = "#ff7a1a", liquid = "#ff9a2a") { const g = new THREE.Group(); const b = cyl(0.35, 0.28, 0.9, c, 20, { transparent: true, opacity: 0.85, roughness: 0.2 }); g.add(b); const l = cyl(0.31, 0.27, 0.6, liquid, 20); l.position.y = -0.1; g.add(l); const st = cyl(0.04, 0.04, 1.2, "#fff"); st.position.set(0.1, 0.5, 0); st.rotation.z = 0.2; g.add(st); return g; }
export function stream(c = "#ff9a2a", n = 18) { const g = new THREE.Group(); for (let i = 0; i < n; i++) { const d = sph(0.12 + (i % 3) * 0.04, c, { transparent: true, opacity: 0.9, roughness: 0.1 }); g.add(d); } g.flow = (t, from, to) => g.children.forEach((d, i) => { const k = ((t * 2 + i / n) % 1); d.position.set(from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k - k * k * 0.5, from[2] + (to[2] - from[2]) * k); }); return g; }
export function briefcase() { const g = new THREE.Group(); const b = rb(1.8, 1.3, 0.5, "#3a2416", { roughness: 0.45 }, 0.1); g.add(b); const h = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.06, 6, 12, Math.PI), sm("#222")); h.position.y = 0.65; g.add(h); for (const x of [-0.5, 0.5]) { const l = rb(0.2, 0.15, 0.05, "#e6c35a", { metalness: 0.9 }); l.position.set(x, 0.45, 0.27); g.add(l); } return g; }
export function cash() { const g = new THREE.Group(); for (let i = 0; i < 4; i++) { const b = rb(1.3, 0.25, 0.65, "#5aa65a", { roughness: 0.8 }, 0.04); b.position.y = i * 0.26; b.rotation.y = (i - 1.5) * 0.15; g.add(b); const band = rb(0.25, 0.27, 0.67, "#f4ead2"); band.position.y = i * 0.26; band.rotation.y = b.rotation.y; g.add(band); } return g; }
export function busStop() { const g = new THREE.Group(); const p = cyl(0.12, 0.12, 8, "#666"); p.position.y = 4; g.add(p); const s = label("BUS\nSTOP", 1.8, 1.8, "#1b6bd8", "#fff", "bold 230px Arial Black"); s.position.set(0, 7.4, 0.1); g.add(s); const bench = rb(4, 0.3, 1.2, "#8a5a3a"); bench.position.set(3, 1.4, 0); g.add(bench); return g; }
export function bridge() {
  const g = new THREE.Group(); const parts = [];
  for (let i = 0; i < 6; i++) { const d = tbox(10, 1.2, 14, T.concrete([3, 4])); d.position.set(-25 + i * 10, 8, 0); g.add(d); parts.push(d); const rail = rb(10, 1, 0.3, "#c0392b"); rail.position.set(-25 + i * 10, 9.1, 6.8); g.add(rail); parts.push(rail); const rail2 = rail.clone(); rail2.position.z = -6.8; g.add(rail2); parts.push(rail2); }
  for (const x of [-30, 30]) { const pier = tbox(4, 16, 10, T.concrete([1, 4])); pier.position.set(x, 0, 0); g.add(pier); }
  const water = new THREE.Mesh(new THREE.PlaneGeometry(200, 120), new THREE.MeshStandardMaterial({ color: "#2a6a8a", roughness: 0.1, metalness: 0.4 })); water.rotation.x = -Math.PI / 2; water.position.y = -2; g.add(water);
  parts.forEach((p) => (p.userData.p0 = p.position.clone()));
  g.collapse = (k) => parts.forEach((p, i) => { const x = p.userData.p0.x; const c = Math.max(0, k * 1.6 - Math.abs(x) / 40); p.position.y = p.userData.p0.y - c * c * 14; p.rotation.z = (x > 0 ? -1 : 1) * c * 0.5; p.rotation.x = Math.sin(i) * c * 0.2; });
  return g;
}
export function teethThing() {
  const g = new THREE.Group(), root = new THREE.Group(); g.add(root); const dark = sm("#0b0a10", { roughness: 0.9 });
  const body = rb(2.2, 7, 1.4, dark, {}, 0.6); body.position.y = 7.5; root.add(body);
  const headP = new THREE.Group(); headP.position.y = 11.6; root.add(headP); const head = rb(2.4, 2.6, 2.0, dark, {}, 0.8); headP.add(head);
  const eyes = []; for (const x of [-0.5, 0.5]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), new THREE.MeshStandardMaterial({ color: "#000", emissive: "#e8f4ff", emissiveIntensity: 3 })); e.position.set(x, 0.4, 1.0); headP.add(e); eyes.push(e); }
  const mouth = new THREE.Group(); mouth.position.set(0, -0.5, 1.0); headP.add(mouth); const gum = rb(2.0, 0.7, 0.1, "#3a0a12"); mouth.add(gum); for (let i = 0; i < 16; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.3, 4), sm("#f4f0e0", { roughness: 0.3 })); t.position.set(-0.9 + i * 0.12, i % 2 ? 0.2 : -0.2, 0.06); t.rotation.z = i % 2 ? Math.PI : 0; mouth.add(t); }
  const arm = (s) => { const p = new THREE.Group(); p.position.set(s * 1.3, 10.6, 0); const a = rb(0.5, 7.5, 0.5, dark, {}, 0.2); a.position.y = -3.75; p.add(a); for (let i = 0; i < 4; i++) { const f = rb(0.12, 1.4, 0.12, dark, {}, 0.05); f.position.set((i - 1.5) * 0.14, -8.1, 0); f.rotation.z = (i - 1.5) * 0.12; p.add(f); } root.add(p); return p; };
  const armL = arm(-1), armR = arm(1);
  const legs = []; for (const s of [-1, 1]) { const p = new THREE.Group(); p.position.set(s * 0.6, 4, 0); const l = rb(0.55, 4, 0.55, dark, {}, 0.2); l.position.y = -2; p.add(l); root.add(p); legs.push(p); }
  g.userData = { root, headP, armL, armR, mouth, eyes };
  g.pose = ({ walk = 0, smile = 0, head = 0, headX = 0, armL: aL = 0, armR: aR = 0, hunch = 0.15 } = {}) => { legs[0].rotation.x = Math.sin(walk) * 0.4; legs[1].rotation.x = -Math.sin(walk) * 0.4; armL.rotation.x = -aL - Math.sin(walk) * 0.2; armR.rotation.x = -aR + Math.sin(walk) * 0.2; headP.rotation.set(headX, head, 0); root.rotation.x = hunch; mouth.scale.set(0.3 + smile * 0.9, 0.3 + smile * 1.2, 1); mouth.visible = smile > 0.05; };
  g.pose(); return g;
}
export function photoFrame(drawFn, w = 4, h = 3) { const g = new THREE.Group(); const f = rb(w + 0.5, h + 0.5, 0.2, "#6b4429", {}, 0.08); g.add(f); const s = screen(w, h, 512, 0.15); s.position.z = 0.11; g.add(s); s.draw(drawFn); g.userData.screen = s; return g; }
export function samosaBox(n = "RAJU'S\nSAMOSAS") { const g = new THREE.Group(); const b = rb(2.4, 1.6, 1.6, "#e8a85a", { roughness: 0.85 }, 0.08); g.add(b); const l = label(n, 2.2, 1.2, "#b0172a", "#ffd21f", "bold 170px Arial Black"); l.position.z = 0.81; g.add(l); return g; }
export function samosa() { const m = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.8, 3), sm("#d99a3a", { roughness: 0.7 })); m.rotation.x = Math.PI / 2; m.scale.z = 0.5; m.castShadow = true; return m; }
export function hospitalBed() { const g = new THREE.Group(); const fr = rb(4, 0.6, 7.4, "#c9ccd2", { metalness: 0.6 }); fr.position.y = 2.4; g.add(fr); const mt = rb(3.8, 0.6, 7, "#f4f8fc"); mt.position.y = 3; g.add(mt); const bl = rb(3.9, 0.4, 4.6, "#9ac8e8", { roughness: 0.9 }); bl.position.set(0, 3.45, 1.1); g.add(bl); const pl = rb(2.6, 0.6, 1.2, "#fff"); pl.position.set(0, 3.6, -2.7); g.add(pl); for (const [x, z] of [[-1.8, -3.4], [1.8, -3.4], [-1.8, 3.4], [1.8, 3.4]]) { const l = rb(0.2, 2.2, 0.2, "#9aa"); l.position.set(x, 1.1, z); g.add(l); } const mon = screen(1.6, 1.2, 256, 1.4); mon.position.set(3, 6, -3); mon.rotation.y = -0.5; g.add(mon); g.userData.mon = mon; return g; }
export function wig(c = "#e3b04b") { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshStandardMaterial({ color: c, roughness: 0.45 })); m.scale.set(0.74, 0.48, 0.74); m.castShadow = true; return m; }
export function stage() { const g = new THREE.Group(); const s = tbox(30, 2.4, 10, T.wood("#9a6a40", [5, 2])); s.position.y = 1.2; g.add(s); const curt = rb(34, 16, 0.5, "#8b1a1a", { roughness: 0.95 }, 0.2); curt.position.set(0, 10, -5); g.add(curt); const ban = label("SCHOOL ASSEMBLY", 18, 2.4, "#1b3a8a", "#fff", "bold 140px Arial Black"); ban.position.set(0, 14, -4.6); g.add(ban); const mic = cyl(0.06, 0.06, 4, "#333"); mic.position.set(4, 4.4, 2); g.add(mic); return g; }
export { T, tmat, tbox, floor, room, glowMat, lampLight, door, rb, ctex, shade, rng };
