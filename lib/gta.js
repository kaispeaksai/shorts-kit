// GTA-6-style sunshine city props for ep04 (original designs: no real logos, brands or map names)
import * as THREE from "three";
import { box, cyl, sph, mat, canvasTex } from "./roblox.js";
import { rng, sign } from "./world.js";

const neon = (c, i = 2) => mat(c, { emissive: c, emissiveIntensity: i });

export function palm(r = Math.random) {
  const g = new THREE.Group(), h = 10 + r() * 4, lean = (r() - 0.5) * 0.25;
  for (let i = 0; i < 6; i++) { const s = cyl(0.42 - i * 0.03, 0.46 - i * 0.03, h / 6 + 0.05, "#8a6a3e", 10); s.position.set(Math.sin(lean) * i * h / 6, i * h / 6 + h / 12, 0); g.add(s); }
  const top = new THREE.Group(); top.position.set(Math.sin(lean) * h, h, 0); g.add(top);
  for (let i = 0; i < 7; i++) { const f = box(0.9, 0.18, 5, i % 2 ? "#2f9a3e" : "#3cb84a"); f.position.z = 2.3; const p = new THREE.Group(); p.rotation.y = (i / 7) * Math.PI * 2; p.rotation.x = 0.35; p.add(f); top.add(p); }
  top.add(sph(0.6, "#6b4a22"));
  return g;
}

// art-deco block with neon trim
function deco(r, w, h, d) {
  const cols = ["#ff9ec7", "#7fe3e0", "#ffe08a", "#c9a7ff", "#ffffff", "#ffb48a", "#9ad4ff"], ne = ["#ff3db4", "#2ef2ff", "#ffe23b", "#b45bff"];
  const g = new THREE.Group(), c = cols[Math.floor(r() * cols.length)], n = ne[Math.floor(r() * ne.length)];
  const b = box(w, h, d, c); b.position.y = h / 2; g.add(b);
  const trim = box(w + 0.3, 0.35, d + 0.3, n, { emissive: n, emissiveIntensity: 1.6 }); trim.position.y = h - 0.6; g.add(trim);
  const t2 = box(w + 0.3, 0.25, d + 0.3, n, { emissive: n, emissiveIntensity: 1.2 }); t2.position.y = 4.2; g.add(t2);
  const winM = mat("#3a5a8a", { roughness: 0.2, metalness: 0.3, emissive: "#ffcf7a", emissiveIntensity: 0 });
  for (let y = 5.5; y < h - 1.5; y += 3) for (let x = -w / 2 + 1.6; x < w / 2 - 1; x += 2.6) { const wi = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.6), winM); wi.position.set(x, y, d / 2 + 0.02); g.add(wi); }
  g.userData.win = winM;
  return g;
}

export function city(scene) {
  const r = rng(11), C = { wins: [], neon: [] };
  const asphalt = new THREE.Mesh(new THREE.PlaneGeometry(900, 24), mat("#3a3c44", { roughness: 0.95 })); asphalt.rotation.x = -Math.PI / 2; asphalt.position.y = 0.03; asphalt.receiveShadow = true; scene.add(asphalt);
  for (let x = -440; x < 440; x += 9) { const d = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 0.4), mat("#fff")); d.rotation.x = -Math.PI / 2; d.position.set(x, 0.05, 0); scene.add(d); }
  for (const z of [-15, 15]) { const s = box(900, 0.5, 6, "#d8d2c4"); s.position.set(0, 0.25, z); s.receiveShadow = true; scene.add(s); }
  // sand + ocean behind the south row
  const sand = new THREE.Mesh(new THREE.PlaneGeometry(900, 60), mat("#f2dca0", { roughness: 1 })); sand.rotation.x = -Math.PI / 2; sand.position.set(0, 0.02, -75); scene.add(sand);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(1600, 700), mat("#2ec4d6", { roughness: 0.15, metalness: 0.2 })); sea.rotation.x = -Math.PI / 2; sea.position.set(0, 0.05, -450); scene.add(sea); C.sea = sea;
  // building rows (north side faces the street; south side low so the sea shows)
  for (let x = -200; x < 220; x += 18) {
    if (x > -40 && x < 10) continue;        // open lot for the hot-dog corner
    if (x > 125) { if (r() > 0.45) { const s = deco(r, 12, 8 + r() * 6, 10); s.position.set(x + 6, 0, -28); scene.add(s); C.wins.push(s.userData.win); } continue; }   // mansion lot
    const n = deco(r, 14, 14 + r() * 26, 12); n.position.set(x + r() * 2, 0, 28); n.rotation.y = Math.PI; scene.add(n); C.wins.push(n.userData.win);
    if (r() > 0.45) { const s = deco(r, 12, 8 + r() * 6, 10); s.position.set(x + 6, 0, -28); scene.add(s); C.wins.push(s.userData.win); }
  }
  // skyline towers far north
  for (let i = 0; i < 18; i++) { const h = 50 + r() * 90, t = deco(r, 16 + r() * 10, h, 16); t.position.set(-260 + i * 32 + r() * 8, 0, 120 + r() * 60); t.rotation.y = Math.PI; scene.add(t); C.wins.push(t.userData.win); }
  // palms along both kerbs
  for (let x = -200; x < 220; x += 14) for (const z of [-17.5, 17.5]) { if (Math.abs(x + 15) < 9 && z > 0) continue; const p = palm(r); p.position.set(x + r() * 3, 0.5, z); p.rotation.y = r() * 6; scene.add(p); }
  // lot behind the cart: low wall with tally marks + bus stop
  const wall = box(30, 6, 1, "#e8d9c0"); wall.position.set(-15, 3, 30); scene.add(wall);
  C.tally = sign("", 14, 4.5, "#e8d9c0", "#222"); C.tally.position.set(-15, 3.2, 29.4); C.tally.rotation.y = Math.PI; scene.add(C.tally);
  const bs = new THREE.Group(); bs.position.set(14, 0.5, 19);
  const roof = box(9, 0.4, 3.6, "#2ef2ff", { emissive: "#2ef2ff", emissiveIntensity: 0.6 }); roof.position.y = 6; bs.add(roof);
  for (const x of [-4, 4]) { const p = box(0.3, 6, 0.3, "#444"); p.position.set(x, 3, 1.2); bs.add(p); }
  const bench = box(7, 0.4, 1.4, "#8a5a32"); bench.position.set(0, 1.6, 0.6); bs.add(bench);
  const back = box(9, 4, 0.2, "#b8f4ff", { transparent: true, opacity: 0.35 }); back.position.set(0, 3.4, 1.7); bs.add(back);
  const bsign = sign("BUS", 2.4, 1.2, "#ffe23b", "#111", 140); bsign.position.set(-4, 5.3, 1.0); bs.add(bsign);
  scene.add(bs); C.bus = bs;
  // mansion with gold gate (legendary NPC)
  const M = new THREE.Group(); M.position.set(160, 0, 60);
  const mb = box(40, 16, 22, "#fff7ea"); mb.position.y = 8; M.add(mb);
  const mr = box(44, 1.2, 26, "#ffcf6a", { emissive: "#ffb43a", emissiveIntensity: 0.4 }); mr.position.y = 16.5; M.add(mr);
  for (let x = -16; x <= 16; x += 6.4) { const col = cyl(0.8, 0.8, 14, "#ffffff", 16); col.position.set(x, 7, -12); M.add(col); }
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(26, 9), mat("#3fe0ff", { emissive: "#1fb4e0", emissiveIntensity: 0.4 })); pool.rotation.x = -Math.PI / 2; pool.position.set(0, 0.1, -22); M.add(pool);
  scene.add(M); C.mansion = M;
  return C;
}

export function car(color = "#e8322e", sport = false) {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const lo = box(4.2, 1.2, 8.6, color, { roughness: 0.25, metalness: 0.4 }); lo.position.y = 1.3; body.add(lo);
  const cab = box(3.6, sport ? 1.0 : 1.4, sport ? 3.4 : 4.4, "#1a2433", { roughness: 0.1, metalness: 0.6 }); cab.position.set(0, sport ? 2.4 : 2.6, sport ? -0.6 : -0.4); body.add(cab);
  if (sport) { const sp = box(4, 0.2, 1, color); sp.position.set(0, 2.6, -4); body.add(sp); for (const x of [-1.6, 1.6]) { const p = box(0.2, 0.7, 0.2, "#222"); p.position.set(x, 2.2, -4); body.add(p); } }
  for (const x of [-1.4, 1.4]) { const hl = box(0.9, 0.4, 0.1, "#fff8d0", { emissive: "#fff2b0", emissiveIntensity: 1.5 }); hl.position.set(x, 1.5, 4.32); body.add(hl); const tl = box(0.9, 0.35, 0.1, "#ff2a2a", { emissive: "#ff2a2a", emissiveIntensity: 1.2 }); tl.position.set(x, 1.5, -4.32); body.add(tl); }
  g.userData.wheels = [];
  for (const [x, z] of [[-2.1, 2.8], [2.1, 2.8], [-2.1, -2.8], [2.1, -2.8]]) { const w = cyl(0.8, 0.8, 0.6, "#151515", 16); w.rotation.z = Math.PI / 2; w.position.set(x, 0.8, z); g.add(w); g.userData.wheels.push(w); }
  g.userData.body = body;
  g.drive = (dist) => g.userData.wheels.forEach((w) => (w.rotation.x = dist / 0.8));
  return g;
}

export function cart() {
  const g = new THREE.Group();
  const b = box(5, 3, 2.6, "#ffffff"); b.position.y = 2.2; g.add(b);
  const stripe = box(5.05, 0.8, 2.65, "#e8322e"); stripe.position.y = 2.6; g.add(stripe);
  const top = box(5.2, 0.3, 2.8, "#c9ccd2", { metalness: 0.6, roughness: 0.3 }); top.position.y = 3.85; g.add(top);
  for (const x of [-1.9, 1.9]) { const w = cyl(0.6, 0.6, 0.4, "#222", 16); w.rotation.x = Math.PI / 2; w.position.set(x, 0.6, 1.4); g.add(w); }
  const pole = cyl(0.08, 0.08, 6, "#888"); pole.position.set(2.3, 6.8, -1.1); g.add(pole);   // pole at the back corner so it never crosses a face
  const umb = new THREE.Mesh(new THREE.ConeGeometry(4, 1.6, 8, 1, true), mat("#ffe23b", { side: THREE.DoubleSide })); umb.position.set(2.3, 9.8, -1.1); g.add(umb);
  const um2 = new THREE.Mesh(new THREE.ConeGeometry(4.02, 1.6, 8, 1, true, 0, Math.PI / 4), mat("#e8322e", { side: THREE.DoubleSide })); um2.position.set(2.3, 9.8, -1.1); g.add(um2);
  const s = sign("HOT DOGS", 4.6, 0.9, "#e8322e", "#fff", 120); s.position.set(0, 2.6, 1.34); g.add(s);
  [-1.2, 0, 1.2].forEach((x) => { const d = hotdog(); d.position.set(x, 4.05, 0.5); d.scale.setScalar(0.7); g.add(d); });
  return g;
}

export function hotdog() {
  const g = new THREE.Group();
  const bun = cyl(0.32, 0.32, 1.7, "#e8a85a", 12); bun.rotation.z = Math.PI / 2; bun.scale.set(1, 1, 0.7); g.add(bun);
  const dog = cyl(0.2, 0.2, 2.0, "#b4422a", 12); dog.rotation.z = Math.PI / 2; dog.position.y = 0.2; g.add(dog);
  const mus = box(1.6, 0.06, 0.1, "#ffd21f"); mus.position.y = 0.42; g.add(mus);
  return g;
}

export function marker() {
  const g = new THREE.Group();
  const c = cyl(2.2, 2.2, 7, "#ffe23b", 32, { transparent: true, opacity: 0.45, emissive: "#ffd21f", emissiveIntensity: 1.6, depthWrite: false }); c.position.y = 3.5; g.add(c);
  const ring = new THREE.Mesh(new THREE.RingGeometry(2.2, 2.9, 32), neon("#ffe23b", 2)); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.1; g.add(ring);
  return g;
}

// floating player name tag (always faces camera)
export function nameTag(text, color = "#ffffff") {
  const tex = canvasTex(512, 96, (g) => { g.font = "bold 58px Arial"; g.textAlign = "center"; g.lineWidth = 10; g.strokeStyle = "#000"; g.strokeText(text, 256, 68); g.fillStyle = color; g.fillText(text, 256, 68); });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  s.scale.set(3.4, 0.65, 1); s.renderOrder = 10;
  return s;
}

// light beam a player falls through
export function beam(color = "#7ff7ff") {
  const m = cyl(1.6, 1.6, 120, color, 20, { transparent: true, opacity: 0.35, emissive: color, emissiveIntensity: 2, depthWrite: false });
  m.position.y = 60; const g = new THREE.Group(); g.add(m); return g;
}

// jagged crack across the sky
export function skyCrack() {
  const tex = canvasTex(1024, 1024, (g) => {
    const r = rng(5); g.strokeStyle = "#fff"; g.lineCap = "round"; g.shadowColor = "#bff"; g.shadowBlur = 30;
    const br = (x, y, a, len, w, d) => { if (d > 5 || w < 1) return; let px = x, py = y; g.lineWidth = w; g.beginPath(); g.moveTo(px, py); for (let i = 0; i < 6; i++) { a += (r() - 0.5) * 0.9; px += Math.cos(a) * len / 6; py += Math.sin(a) * len / 6; g.lineTo(px, py); if (r() > 0.6) { g.stroke(); br(px, py, a + (r() - 0.5) * 2, len * 0.55, w * 0.6, d + 1); g.beginPath(); g.moveTo(px, py); } } g.stroke(); };
    br(512, 0, Math.PI / 2, 900, 18, 0);
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, fog: false, opacity: 1 }));
  return m;
}

// the Update: a moving wall of white with a pixel-grid face and a fringe of loose cubes
export function updateWall() {
  const g = new THREE.Group();
  const tex = canvasTex(512, 512, (c) => { c.fillStyle = "#f4fbff"; c.fillRect(0, 0, 512, 512); c.strokeStyle = "#bfe6ff"; c.lineWidth = 3; for (let i = 0; i <= 512; i += 32) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 512); c.moveTo(0, i); c.lineTo(512, i); c.stroke(); } });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(20, 8);
  const w = new THREE.Mesh(new THREE.BoxGeometry(500, 160, 4), new THREE.MeshStandardMaterial({ map: tex, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 0.9, fog: false }));
  w.position.y = 80; g.add(w);
  const r = rng(9); g.userData.bits = [];
  const bm = new THREE.MeshStandardMaterial({ color: "#ffffff", emissive: "#dff6ff", emissiveIntensity: 1.6, transparent: true });
  for (let i = 0; i < 160; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), bm); b.userData.o = [(r() - 0.5) * 120, r() * 50, 3 + r() * 14, 0.6 + r() * 1.8, r()]; g.add(b); g.userData.bits.push(b); }
  g.anim = (t) => g.userData.bits.forEach((b) => { const [x, y, z, s, p] = b.userData.o; const k = (t * 0.6 + p) % 1; b.position.set(x, y + k * 10, z * (1 - k)); b.scale.setScalar(s * (1 - k)); b.rotation.set(t + p * 6, t * 1.3, 0); });
  return g;
}

// pixel burst for an NPC being deleted
export function burst(color = "#ffffff", n = 40) {
  const g = new THREE.Group(), r = rng(n);
  const m = new THREE.MeshStandardMaterial({ color, emissive: "#dff6ff", emissiveIntensity: 1.2, transparent: true });
  for (let i = 0; i < n; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 0.6), m); b.userData.o = [(r() - 0.5) * 2.5, r() * 7, (r() - 0.5) * 1.5, (r() - 0.5) * 8, 4 + r() * 10, (r() - 0.5) * 8]; g.add(b); }
  g.set = (k) => { m.opacity = 1 - k; g.children.forEach((b) => { const [x, y, z, vx, vy, vz] = b.userData.o; b.position.set(x + vx * k, y + vy * k, z + vz * k); b.rotation.set(k * 6, k * 4, 0); b.scale.setScalar(1 - 0.6 * k); }); };
  return g;
}

// the developer's giant monitor in the white void
export function monitor() {
  const g = new THREE.Group();
  const f = box(26, 15, 1.2, "#22252c"); g.add(f);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(24, 13), new THREE.MeshBasicMaterial({ color: "#0b1a2a" })); scr.position.z = 0.62; g.add(scr); g.userData.scr = scr;
  const code = canvasTex(1024, 560, (c) => { c.fillStyle = "#0b1a2a"; c.fillRect(0, 0, 1024, 560); c.font = "bold 34px monospace"; const L = ["if (npc.memory > 0) {", "   update.delete(npc);", "}", "", "// npc_hotdog_07", "memory: 47 crashes", "protected_player: Mia_07", "status: ???"]; L.forEach((s, i) => { c.fillStyle = i >= 4 ? "#ffe23b" : "#7ff7a0"; c.fillText(s, 40, 70 + i * 60); }); });
  scr.material.map = code; scr.material.color.set("#ffffff");
  const st = box(2, 6, 1, "#22252c"); st.position.y = -10; g.add(st);
  return g;
}

// hoodie for avatars
export function hoodie(av, color = "#2a2d36") {
  const h = box(1.5, 0.9, 1.45, color); h.position.set(0, 0.9, -0.12); av.userData.headP.add(h);
  const b = box(1.5, 1.4, 0.4, color); b.position.set(0, 0.4, -0.6); av.userData.headP.add(b);
}
export function apron(av) {
  const a = box(1.6, 1.8, 0.1, "#ffffff"); a.position.set(0, 2.9, 0.53); av.userData.root.add(a);
}
