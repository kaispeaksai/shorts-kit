// Blocky R6-style avatars, robots and props. 1 unit = 1 stud. Original designs, no game assets.
import * as THREE from "three";

const matCache = new Map();
export function mat(color, o = {}) {
  const key = color + JSON.stringify(o);
  if (!matCache.has(key)) matCache.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.05, ...o }));
  return matCache.get(key);
}
export function box(w, h, d, color, o) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof color === "string" ? mat(color, o) : color);
  m.castShadow = true; m.receiveShadow = true; return m;
}
export function cyl(rt, rb, h, color, seg = 24, o) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), typeof color === "string" ? mat(color, o) : color);
  m.castShadow = true; m.receiveShadow = true; return m;
}
export function sph(r, color, o) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), typeof color === "string" ? mat(color, o) : color);
  m.castShadow = true; return m;
}
export function canvasTex(w, h, draw) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// ---------- faces (decal drawn on a canvas) ----------
const faceCache = {};
function faceTex(kind) {
  if (faceCache[kind]) return faceCache[kind];
  return (faceCache[kind] = canvasTex(256, 256, (g) => {
    g.fillStyle = "#111"; g.strokeStyle = "#111"; g.lineCap = "round";
    const eye = (x, y, rx, ry) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); };
    const arc = (x, y, r, a0, a1, w = 9) => { g.lineWidth = w; g.beginPath(); g.arc(x, y, r, a0, a1); g.stroke(); };
    const brow = (x0, y0, x1, y1) => { g.lineWidth = 9; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
    if (kind === "smile") { eye(98, 100, 11, 20); eye(158, 100, 11, 20); arc(128, 128, 46, 0.2 * Math.PI, 0.8 * Math.PI); }
    if (kind === "grin") { eye(98, 98, 11, 20); eye(158, 98, 11, 20); g.beginPath(); g.moveTo(80, 140); g.quadraticCurveTo(128, 205, 176, 140); g.closePath(); g.fill(); g.fillStyle = "#fff"; g.fillRect(92, 142, 72, 12); }
    if (kind === "sad") { eye(98, 104, 10, 16); eye(158, 104, 10, 16); arc(128, 196, 40, 1.25 * Math.PI, 1.75 * Math.PI); brow(80, 76, 110, 70); brow(146, 70, 176, 76); }
    if (kind === "shock") { eye(98, 96, 15, 24); eye(158, 96, 15, 24); g.fillStyle = "#fff"; eye(103, 88, 5, 7); eye(163, 88, 5, 7); g.fillStyle = "#111"; eye(128, 168, 20, 26); }
    if (kind === "smirk") { eye(98, 102, 11, 15); eye(158, 102, 11, 15); brow(80, 78, 112, 86); brow(144, 86, 176, 74); g.lineWidth = 9; g.beginPath(); g.moveTo(96, 156); g.quadraticCurveTo(140, 166, 170, 138); g.stroke(); }
    if (kind === "angry") { eye(100, 108, 11, 14); eye(156, 108, 11, 14); brow(78, 80, 118, 96); brow(138, 96, 178, 80); arc(128, 196, 36, 1.25 * Math.PI, 1.75 * Math.PI); }
    if (kind === "scared") { eye(98, 100, 13, 20); eye(158, 100, 13, 20); brow(78, 70, 112, 62); brow(144, 62, 178, 70); g.lineWidth = 8; g.beginPath(); g.moveTo(92, 166); for (let i = 0; i <= 6; i++) g.lineTo(92 + i * 12, 166 + (i % 2 ? -8 : 8)); g.stroke(); }
    if (kind === "determined") { eye(98, 104, 11, 16); eye(158, 104, 11, 16); brow(78, 80, 116, 90); brow(140, 90, 178, 80); g.lineWidth = 9; g.beginPath(); g.moveTo(98, 160); g.lineTo(158, 160); g.stroke(); }
  }));
}

// ---------- avatar ----------
export function avatar({ skin = "#f5c542", shirt = "#3b7dd8", pants = "#2b2f3a", hair = null, hairStyle = "short", face = "smile", hat = null, sleeves = true, mustache = false, glasses = false, scale = 1 } = {}) {
  const g = new THREE.Group(), root = new THREE.Group(); g.add(root);
  const limb = (color, x, y) => { const p = new THREE.Group(); p.position.set(x, y, 0); const m = box(1, 2, 1, color); m.position.y = -1; p.add(m); root.add(p); return p; };
  const legL = limb(pants, -0.5, 2), legR = limb(pants, 0.5, 2);
  const torso = box(2, 2, 1, shirt); torso.position.y = 3; root.add(torso);
  const armL = limb(sleeves ? shirt : skin, -1.5, 4), armR = limb(sleeves ? shirt : skin, 1.5, 4);
  // hands in skin tone
  [armL, armR].forEach((a) => { const h = box(1.01, 0.5, 1.01, skin); h.position.y = -1.75; a.add(h); });
  const headP = new THREE.Group(); headP.position.y = 4; root.add(headP);
  const head = cyl(0.62, 0.62, 1.2, skin, 32); head.position.y = 0.62; head.scale.z = 0.95; headP.add(head);
  const faceMat = new THREE.MeshBasicMaterial({ map: faceTex(face), transparent: true, depthWrite: false });
  const faceM = new THREE.Mesh(new THREE.CylinderGeometry(0.626, 0.626, 1.2, 32, 1, true, -0.9, 1.8), faceMat);
  faceM.position.y = 0.62; faceM.scale.z = 0.95; headP.add(faceM);
  if (hair) {
    if (hairStyle === "short" || hairStyle === "spiky") {
      const cap = box(1.34, 0.42, 1.3, hair); cap.position.set(0, 1.28, -0.04); headP.add(cap);
      const back = box(1.34, 0.9, 0.36, hair); back.position.set(0, 0.86, -0.5); headP.add(back);
      const fringe = box(1.3, 0.26, 0.3, hair); fringe.position.set(0.12, 1.1, 0.5); fringe.rotation.z = -0.15; headP.add(fringe);
      if (hairStyle === "spiky") for (let i = 0; i < 4; i++) { const s = box(0.35, 0.5, 0.35, hair); s.position.set(-0.45 + i * 0.3, 1.55, -0.1 + (i % 2) * 0.2); s.rotation.z = (i - 1.5) * 0.25; headP.add(s); }
    } else if (hairStyle === "long") {
      const cap = box(1.34, 0.42, 1.3, hair); cap.position.set(0, 1.28, -0.04); headP.add(cap);
      const back = box(1.4, 1.9, 0.4, hair); back.position.set(0, 0.45, -0.52); headP.add(back);
      for (const x of [-0.66, 0.66]) { const sd = box(0.2, 1.5, 1.0, hair); sd.position.set(x, 0.62, -0.1); headP.add(sd); }
      const fringe = box(1.3, 0.26, 0.3, hair); fringe.position.set(0, 1.12, 0.5); headP.add(fringe);
    } else if (hairStyle === "bald") {
      const side = box(1.32, 0.45, 1.1, hair); side.position.set(0, 0.7, -0.2); headP.add(side);
    }
  }
  if (hat === "party") { const c = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.1, 20), mat("#ff4fa3")); c.position.y = 1.85; headP.add(c); const b = sph(0.14, "#ffe14d"); b.position.y = 2.42; headP.add(b); }
  if (hat === "top") { const brim = cyl(0.85, 0.85, 0.08, "#15151c"); brim.position.y = 1.26; headP.add(brim); const top = cyl(0.55, 0.55, 1.0, "#15151c"); top.position.y = 1.78; headP.add(top); const band = cyl(0.56, 0.56, 0.16, "#c9a227"); band.position.y = 1.38; headP.add(band); }
  if (hat === "cap") { const c = box(1.36, 0.36, 1.34, hair || "#d33"); c.position.y = 1.3; headP.add(c); const v = box(1.1, 0.1, 0.7, hair || "#d33"); v.position.set(0, 1.14, 0.9); headP.add(v); }
  if (hat === "bow") { for (const x of [-0.28, 0.28]) { const b = box(0.4, 0.34, 0.18, "#ff4fa3"); b.position.set(0.35 + x, 1.55, 0.1); b.rotation.z = x > 0 ? -0.3 : 0.3; headP.add(b); } const k = box(0.16, 0.18, 0.2, "#d6247a"); k.position.set(0.35, 1.55, 0.12); headP.add(k); }
  if (mustache) { const m = box(0.8, 0.18, 0.12, "#e8e8e8"); m.position.set(0, 0.42, 0.62); headP.add(m); }
  if (glasses) { const gm = new THREE.MeshStandardMaterial({ color: "#222", roughness: 0.4 }); [-0.26, 0.26].forEach((x) => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 8, 20), gm); r.position.set(x, 0.72, 0.62); headP.add(r); }); }
  g.scale.setScalar(scale);
  const parts = { root, legL, legR, armL, armR, headP, torso, faceMat, handL: armL.children[1], handR: armR.children[1] };
  g.userData = parts;
  g.setFace = (k) => { faceMat.map = faceTex(k); };
  // pose: walk phase w (radians, 0 = still), extra arm angles (radians, + = forward raise)
  g.pose = ({ walk = 0, amp = 0.7, armL: aL = 0, armR: aR = 0, armLz = 0, armRz = 0, head = 0, headX = 0, bob = 0, sit = false, lean = 0 } = {}) => {
    const s = Math.sin(walk);
    legL.rotation.x = sit ? -1.5 : s * amp; legR.rotation.x = sit ? -1.5 : -s * amp;
    armL.rotation.x = -s * amp - aL; armR.rotation.x = s * amp - aR;
    armL.rotation.z = -armLz; armR.rotation.z = armRz;
    headP.rotation.y = head; headP.rotation.x = headX;
    root.position.y = (walk ? Math.abs(Math.cos(walk)) * 0.15 : 0) + bob;
    root.rotation.x = lean;
  };
  g.pose();
  return g;
}

// ---------- robots ----------
function eyeMat(color = "#5ff2ff") { return new THREE.MeshStandardMaterial({ color: "#111", emissive: color, emissiveIntensity: 2.2, roughness: 0.3 }); }

export function mower(color = "#3bbf5c") {
  const g = new THREE.Group();
  const body = box(2.4, 1.3, 3, color); body.position.y = 1.15; g.add(body);
  const top = box(1.8, 0.7, 1.6, "#e9eef2"); top.position.set(0, 2.1, -0.3); g.add(top);
  const eye = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.3, 0.1), eyeMat()); eye.position.set(0, 2.15, 0.52); g.add(eye);
  const wheels = [];
  [[-1.25, -1], [1.25, -1], [-1.25, 1], [1.25, 1]].forEach(([x, z]) => { const w = cyl(0.55, 0.55, 0.4, "#222"); w.rotation.z = Math.PI / 2; w.position.set(x, 0.55, z); g.add(w); wheels.push(w); });
  const blade = cyl(1.1, 1.1, 0.06, "#bbb", 6); blade.position.set(0, 0.3, 0); g.add(blade);
  g.userData = { eyes: [eye], wheels, blade };
  return g;
}

export function drone(color = "#7a5cff") {
  const g = new THREE.Group();
  const body = box(2.6, 0.8, 2.6, color); g.add(body);
  const belly = box(1.6, 0.5, 1.6, "#e9eef2"); belly.position.y = -0.6; g.add(belly);
  const eye = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.25, 0.1), eyeMat("#ff5fd2")); eye.position.set(0, -0.6, 0.82); g.add(eye);
  const rotors = [];
  [[-1.9, -1.9], [1.9, -1.9], [-1.9, 1.9], [1.9, 1.9]].forEach(([x, z]) => {
    const arm = box(0.3, 0.25, 1.6, "#333"); arm.position.set(x * 0.6, 0, z * 0.6); arm.lookAt(0, 0, 0); g.add(arm);
    const hub = cyl(0.25, 0.25, 0.4, "#333"); hub.position.set(x, 0.3, z); g.add(hub);
    const r = box(2.2, 0.05, 0.3, "#ddd"); r.position.set(x, 0.52, z); g.add(r); rotors.push(r);
  });
  g.userData = { eyes: [eye], rotors };
  return g;
}

// big legendary guard, ~14 studs tall
export function mech(color = "#f2b62b", trim = "#fff3c4") {
  const g = new THREE.Group(), root = new THREE.Group(); g.add(root);
  const leg = (x) => { const p = new THREE.Group(); p.position.set(x, 6, 0); const m = box(2.2, 6, 2.2, color, { metalness: 0.5, roughness: 0.3 }); m.position.y = -3; p.add(m); const f = box(2.6, 0.8, 3.2, "#333"); f.position.set(0, -5.6, 0.4); p.add(f); root.add(p); return p; };
  const legL = leg(-1.8), legR = leg(1.8);
  const torso = box(6.5, 5, 3.6, color, { metalness: 0.5, roughness: 0.3 }); torso.position.y = 8.6; root.add(torso);
  const chest = box(3, 2, 0.3, trim); chest.position.set(0, 9, 1.85); root.add(chest);
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.3, 24), eyeMat("#5ff2ff")); core.rotation.x = Math.PI / 2; core.position.set(0, 9, 2.05); root.add(core);
  const arm = (x) => { const p = new THREE.Group(); p.position.set(x, 10.5, 0); const s = box(2.2, 2.2, 2.4, trim); p.add(s); const m = box(1.8, 5.5, 1.8, color, { metalness: 0.5, roughness: 0.3 }); m.position.y = -3.4; p.add(m); const h = box(2.2, 1.4, 2.2, "#333"); h.position.y = -6.6; p.add(h); root.add(p); return p; };
  const armL = arm(-4.4), armR = arm(4.4);
  const headP = new THREE.Group(); headP.position.y = 11.1; root.add(headP);
  const head = box(3, 2.4, 2.8, color, { metalness: 0.5, roughness: 0.3 }); head.position.y = 1.2; headP.add(head);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.6, 0.1), eyeMat("#5ff2ff")); visor.position.set(0, 1.4, 1.42); headP.add(visor);
  const fin = box(0.3, 1.2, 2, trim); fin.position.set(0, 2.8, 0); headP.add(fin);
  g.userData = { root, legL, legR, armL, armR, headP, eyes: [visor, core] };
  g.pose = ({ walk = 0, armL: aL = 0, armR: aR = 0, head = 0, headX = 0 } = {}) => {
    const s = Math.sin(walk) * 0.4;
    legL.rotation.x = s; legR.rotation.x = -s; armL.rotation.x = -s - aL; armR.rotation.x = s - aR;
    headP.rotation.y = head; headP.rotation.x = headX;
  };
  return g;
}

// Bolt: small junk robot, one eye, one wheel, mismatched parts
export function bolt() {
  const g = new THREE.Group(), root = new THREE.Group(); g.add(root);
  const wheel = cyl(0.55, 0.55, 0.5, "#2a2a2a"); wheel.rotation.z = Math.PI / 2; wheel.position.y = 0.55; root.add(wheel);
  const hub = cyl(0.25, 0.25, 0.55, "#c0c0c0"); hub.rotation.z = Math.PI / 2; hub.position.y = 0.55; root.add(hub);
  const fork = box(0.25, 0.9, 0.3, "#777"); fork.position.set(-0.4, 1.0, 0); root.add(fork);
  const fork2 = fork.clone(); fork2.position.x = 0.4; root.add(fork2);
  const body = new THREE.Group(); body.position.y = 2.15; root.add(body);
  body.add(box(1.8, 1.7, 1.5, "#b5652b", { roughness: 0.8 }));
  const patch1 = box(0.7, 0.6, 0.05, "#5aa6d8"); patch1.position.set(-0.45, -0.45, 0.76); body.add(patch1);
  const patch2 = box(0.5, 0.5, 0.05, "#8fc94a"); patch2.position.set(0.55, 0.5, -0.76); body.add(patch2);
  const patch3 = box(0.05, 0.8, 0.7, "#e04848"); patch3.position.set(0.91, -0.2, 0.2); body.add(patch3);
  for (const [x, y] of [[-0.75, 0.7], [0.75, 0.7], [-0.75, -0.7], [0.75, -0.7]]) { const r = sph(0.07, "#ddd"); r.position.set(x, y, 0.76); body.add(r); }
  // mouth grille (it eats homework)
  const mouth = box(0.9, 0.18, 0.06, "#222"); mouth.position.set(0.15, -0.45, 0.77); body.add(mouth);
  const eyeRing = cyl(0.48, 0.48, 0.2, "#d8d8d8"); eyeRing.rotation.x = Math.PI / 2; eyeRing.position.set(0, 0.25, 0.8); body.add(eyeRing);
  const eye = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.1, 24), eyeMat("#ffd23f")); eye.rotation.x = Math.PI / 2; eye.position.set(0, 0.25, 0.92); body.add(eye);
  const pupil = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.05, 16), mat("#111")); pupil.rotation.x = Math.PI / 2; pupil.position.set(0, 0.25, 0.98); body.add(pupil);
  const ant = cyl(0.04, 0.04, 0.8, "#999"); ant.position.set(0.5, 1.2, 0); body.add(ant);
  const antBall = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), eyeMat("#ff4040")); antBall.position.set(0.5, 1.65, 0); body.add(antBall);
  const arm = (x, color, len) => { const p = new THREE.Group(); p.position.set(x, 0.4, 0); const a = box(0.3, len, 0.3, color); a.position.y = -len / 2; p.add(a); const c = box(0.45, 0.25, 0.45, "#555"); c.position.y = -len; p.add(c); body.add(p); return p; };
  const armL = arm(-1.05, "#8f8f8f", 1.3), armR = arm(1.05, "#2f7d5a", 1.1);
  g.userData = { root, body, wheel, eye, pupil, antBall, armL, armR, eyes: [eye, antBall], mouth };
  g.pose = ({ roll = 0, armL: aL = 0, armR: aR = 0, tilt = 0, shake = 0, look = 0 } = {}) => {
    wheel.rotation.x = roll; hub.rotation.x = roll;
    armL.rotation.x = -aL; armR.rotation.x = -aR;
    body.rotation.z = tilt + shake; body.rotation.y = look;
  };
  return g;
}

export function capsule(name = "", color = "#ffffff", stripe = "#3b7dd8") {
  const g = new THREE.Group();
  const shell = new THREE.Mesh(new THREE.CapsuleGeometry(1.1, 1.8, 8, 20), mat(color, { metalness: 0.4, roughness: 0.3 })); shell.castShadow = true; g.add(shell);
  const band = cyl(1.13, 1.13, 0.5, stripe); g.add(band);
  if (name) {
    const t = canvasTex(512, 128, (c, w, h) => { c.fillStyle = stripe; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.font = "bold 84px Arial Black, Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(name, w / 2, h / 2 + 4); });
    const lab = new THREE.Mesh(new THREE.CylinderGeometry(1.14, 1.14, 0.5, 32, 1, true, -0.9, 1.8), new THREE.MeshBasicMaterial({ map: t, transparent: true }));
    g.add(lab);
  }
  for (let i = 0; i < 3; i++) { const f = box(0.15, 1.1, 0.9, stripe); const a = (i / 3) * Math.PI * 2; f.position.set(Math.sin(a) * 1.1, -1.6, Math.cos(a) * 1.1); f.rotation.y = a; g.add(f); }
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.8, 3.5, 16), new THREE.MeshBasicMaterial({ color: "#ffb03b", transparent: true, opacity: 0.85 }));
  flame.position.y = -3.6; flame.rotation.x = Math.PI; g.add(flame);
  g.userData = { flame };
  return g;
}

export function setEyes(robot, on) { robot.userData.eyes.forEach((e) => (e.material.emissiveIntensity = 2.2 * on)); }
