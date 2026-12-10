// Free Shorts kit engine: turns story.js (cast + shots) into window.renderAt(t). All acting, cameras, light and captions live here.
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { GTAOPass } from "three/addons/postprocessing/GTAOPass.js";
import { buildWorld, setLight } from "./world.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EXPR } from "./char.js";
import { makeActor } from "./looks.js";
import { PLACES, INDOOR, PROPS } from "./places.js";

const W = 1080, H = 1920;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
const ease = (x) => { x = cl(x); return x * x * (3 - 2 * x); };
const DEG = Math.PI / 180;

// ---------- acting: t = seconds in the shot, returns a pose ----------
const ACT = {
  stand: (t) => ({ armL: Math.sin(t * 2) * 0.05, armR: -Math.sin(t * 2) * 0.05, armLz: 0.08, armRz: 0.08, headZ: Math.sin(t * 1.3) * 0.04 }),
  walk: (t) => ({ walk: t * 7, amp: 0.75 }),
  run: (t) => ({ walk: t * 13, amp: 1.15, lean: 0.2 }),
  sneak: (t) => ({ walk: t * 5, amp: 0.45, lean: 0.35, armL: 1.1, armR: 1.1 }),
  sit: (t) => ({ sit: true, bob: -1, armL: 0.5, armR: 0.5, headZ: Math.sin(t * 1.3) * 0.04 }),
  wave: (t) => ({ armR: 2.9, armRz: 0.35 + Math.sin(t * 11) * 0.4, headZ: 0.08 }),
  point: (t) => ({ armR: 1.55 + Math.sin(t * 9) * 0.05, lean: 0.06 }),
  reach: (t) => ({ armR: 1.5 * ease(t / 1.2), lean: 0.16 * ease(t / 1.2) }),
  knock: (t) => ({ armR: 1.6 + Math.max(0, Math.sin(t * 14)) * 0.4 }),
  shrug: (t) => ({ armL: 0.6, armR: 0.6, armLz: 0.9 + Math.sin(t * 3) * 0.08, armRz: 0.9, headZ: 0.15 }),
  cheer: (t) => ({ armLz: 0.5, armRz: 0.5, armL: 2.8 + Math.sin(t * 10) * 0.2, armR: 2.8 - Math.sin(t * 10) * 0.2, bob: Math.abs(Math.sin(t * 7)) * 0.6 }),
  jump: (t) => ({ armLz: 0.5, armRz: 0.5, armL: 2.6, armR: 2.6, bob: Math.abs(Math.sin(t * 4)) * 1.6, legLx: 0.5, legRx: -0.2 }),
  dance: (t) => ({ walk: t * 8, amp: 0.4, armL: 1.4 + Math.sin(t * 8), armR: 1.4 - Math.sin(t * 8), headZ: Math.sin(t * 8) * 0.2 }),
  talk: (t) => ({ armL: 0.5 + Math.sin(t * 5) * 0.3, armR: 0.7 + Math.sin(t * 4 + 1) * 0.4, head: Math.sin(t * 2) * 0.1 }),
  scared: (t) => ({ armL: 0.9, armR: 0.9, armLz: 0.15, armRz: 0.15, lean: -0.12, headZ: Math.sin(t * 40) * 0.025, bob: Math.sin(t * 45) * 0.02 }),
  angry: (t) => ({ armL: 0.3, armR: 0.3, armLz: 0.5, armRz: 0.5, lean: 0.15, headZ: Math.sin(t * 24) * 0.04 }),
  cry: (t) => ({ armL: 0.4, armR: 0.4, armLz: 0.1, armRz: 0.1, headX: 0.25, bob: Math.sin(t * 9) * 0.05 }),
  think: (t) => ({ armR: 1.5, armRz: -0.3, headZ: 0.14, headX: 0.08 }),
  hold: (t) => ({ armR: 1.35 + Math.sin(t * 3) * 0.04, armRz: -0.25 }),
  carry: (t) => ({ walk: t * 6, amp: 0.4, armL: 0, armR: 0 }),
  hide: (t) => ({ sit: true, bob: -1, armL: 1.2, armR: 1.2, armLz: -0.2, armRz: -0.2, headX: 0.1, headZ: Math.sin(t * 40) * 0.02 }),
  sleep: (t) => ({ headX: 0.35 + Math.sin(t * 1.6) * 0.1, headZ: 0.15, armLz: 0.05, armRz: 0.05 }),
  shakehead: (t) => ({ head: Math.sin(t * 5) * 0.45 }),
  fall: (t) => ({ armL: 2.6 + Math.sin(t * 14) * 0.5, armR: 2.6 - Math.sin(t * 14) * 0.5, legLx: Math.sin(t * 12) * 0.6, legRx: -Math.sin(t * 12) * 0.6 }),
  dive: (t) => ({ armL: 2.9, armR: 2.9, armLz: 0.3, armRz: 0.3 }),
  float: (t) => ({ armL: 0.4, armR: 0.4, armLz: 1.2 + Math.sin(t * 2) * 0.1, armRz: 1.2 - Math.sin(t * 2) * 0.1, legLx: 0.1 }),
};
const LIE = new Set(["float", "lie", "dead"]);
ACT.lie = ACT.float; ACT.dead = ACT.float;
export const VOCAB = { acts: Object.keys(ACT), faces: Object.keys(EXPR), places: Object.keys(PLACES), props: Object.keys(PROPS) };

export async function makeShort(S) {
  const err = [];
  // a shot without a place stays where the last shot was
  S.shots.forEach((s, i) => { const q = S.shots[i - 1]; if (!q) return; if (!s.place) s.place = q.place; if (s.place === q.place) { s.time ??= q.time; s.placeOptions ??= q.placeOptions; } });
  for (const s of S.shots) { const [k, A, B] = (s.cam || "").split(/[\s,]+/), x = s.actors || {}; if (k === "over" && x[A] && x[B] && (x[A].at || [0, 0])[1] < (x[B].at || [0, 0])[1] - 1) s.cam = "medium " + B; } // the sets have no back side to film from
  for (const s of S.shots) if (INDOOR.has(s.place)) for (const d of Object.values(s.actors || {})) if (d.do === "lie" && !/sleep|dead/.test(d.face)) d.do = "hide"; // awake on the floor = crouching
  const vo = await fetch("./vo.json").then((r) => (r.ok ? r.json() : null)).catch(() => null);
  // ---------- timing: voice length if there is a voice, else `dur` ----------
  let t0 = 0;
  S.shots.forEach((s, i) => { const v = vo && vo[i]; s._i = i; s._s = t0; s._d = v ? v.dur : (s.dur || 2.5); s._w = v ? v.words : null; t0 += s._d; });
  window.DURATION = t0;

  const look = S.look || "block";
  const canvas = document.createElement("canvas"); document.body.prepend(canvas);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(1); renderer.setSize(W, H); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog("#ffd2a8", 160, 800);
  const camera = new THREE.PerspectiveCamera(36, W / H, 0.1, 2000);
  const world = buildWorld(scene);
  const keep = new Set([world.sky, world.sun, world.hemi, world.sun.target, world.flash, ...world.clouds, ...world.stormClouds]);
  [...scene.children].forEach((o) => { if (!keep.has(o)) scene.remove(o); });
  world.sun.shadow.mapSize.set(2048, 2048); const sc = world.sun.shadow.camera; sc.left = sc.bottom = -30; sc.right = sc.top = 30; sc.near = 1; sc.far = 300; sc.updateProjectionMatrix();
  world.sun.shadow.bias = -0.0004; world.sun.shadow.normalBias = 0.04;
  const pm = new THREE.PMREMGenerator(renderer), es = new THREE.Scene(); es.background = new THREE.Color("#8fb4dd");
  for (const [w, h, p, k] of [[10, 5, [-6, 9, 6], 4], [5, 12, [9, 3, -2], 2], [12, 4, [0, 5, -9], 1.4]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k), side: 2 })); m.position.set(...p); m.lookAt(0, 0, 0); es.add(m); }
  { const fl = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshBasicMaterial({ color: "#2b3340" })); fl.rotation.x = -Math.PI / 2; fl.position.y = -2; es.add(fl); }
  scene.environment = pm.fromScene(es, 0.02).texture; scene.environmentIntensity = 0.35;
  const key = new THREE.DirectionalLight('#fff2e2', 1); scene.add(key, key.target);
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType })); composer.setPixelRatio(1); composer.setSize(W, H);
  composer.addPass(new RenderPass(scene, camera));
  const gtao = new GTAOPass(scene, camera, W, H); gtao.updateGtaoMaterial({ radius: 0.9, distanceExponent: 1.4, thickness: 1.5, scale: 1.2, samples: 12 }); gtao.blendIntensity = 0.8; if (look !== "retro") composer.addPass(gtao);
  const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.35, 0.5, 0.9); composer.addPass(bloom); composer.addPass(new OutputPass());

  // ---------- build everything once ----------
  const places = {}, actors = {}, P = {};
  for (const [k, o] of Object.entries(S.cast || {})) { actors[k] = makeActor(look, { name: k, ...o }); actors[k].visible = false; scene.add(actors[k]); if (o.hat && PROPS[o.hat]) { const h = PROPS[o.hat](); h.position.y = o.hat === "crown" ? 1.3 : 0.74; if (o.hat === "crown" && look !== "block") h.position.y = 1.28; actors[k].userData.headP.add(h); actors[k].userData.hideHair = o.hat !== "crown"; } }
  for (const s of S.shots) {
    const key = (s.place || "studio") + JSON.stringify(s.placeOptions || {});
    if (!places[key]) { const f = PLACES[s.place || "studio"]; if (!f) err.push(`shot ${s._i + 1}: unknown place "${s.place}". Use: ${VOCAB.places.join(", ")}`); places[key] = (f || PLACES.studio)(s.placeOptions || {}); places[key].visible = false; scene.add(places[key]); }
    s._p = places[key]; s._g = new THREE.Group(); s._g.visible = false; scene.add(s._g); s._hold = [];
    for (const p of s.props || []) { const f = PROPS[p.type]; if (!f) { err.push(`shot ${s._i + 1}: unknown prop "${p.type}". Use: ${VOCAB.props.join(", ")}`); continue; } const o = f(p); o.position.set(...(p.at.length === 3 ? p.at : [p.at[0], 0, p.at[1]])); o.rotation.y = (p.turn || 0) * DEG; o.scale.setScalar(p.size || 1); s._g.add(o); }
    for (const [k, a] of Object.entries(s.actors || {})) {
      if (!actors[k]) { err.push(`shot ${s._i + 1}: actor "${k}" is not in cast`); delete s.actors[k]; continue; }
      if (a.do && !ACT[a.do]) err.push(`shot ${s._i + 1}: unknown do "${a.do}". Use: ${VOCAB.acts.join(", ")}`);
      for (const f of [].concat(a.face || [])) if (!EXPR[f]) err.push(`shot ${s._i + 1}: unknown face "${f}". Use: ${VOCAB.faces.join(", ")}`);
      if (a.holds) { const f = PROPS[a.holds]; if (!f) err.push(`shot ${s._i + 1}: unknown holds "${a.holds}"`); else { const o = f({}); s._g.add(o); s._hold.push([o, k]); } }
    }
    if (s.custom) { const r = s.custom(THREE, s._g); s._custom = typeof r === "function" ? r : r && r.update; }
  }
  const metalEnv = pm.fromScene(new RoomEnvironment(), 0.02).texture;
  { // high-contrast sky for liquid metal, so it reads as a mirror
    const ms = new THREE.Scene(), c = document.createElement("canvas"); c.width = 16; c.height = 256; const x = c.getContext("2d"), gr = x.createLinearGradient(0, 0, 0, 256); [[0, "#ffffff"], [0.2, "#eaf4ff"], [0.3, "#b4bfca"], [0.42, "#4a525c"], [0.5, "#dfeaf6"], [1, "#6a7684"]].forEach(([k, q]) => gr.addColorStop(k, q)); x.fillStyle = gr; x.fillRect(0, 0, 16, 256); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; ms.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 32), new THREE.MeshBasicMaterial({ map: tx, side: THREE.BackSide }))); const e = pm.fromScene(ms, 0.01).texture;
    for (const p of Object.values(places)) if (p.liquid) p.traverse((o) => { if (o.material && o.material.userData.liquid) { o.material.envMap = e; o.material.envMapIntensity = 1.1; o.material.userData.env = 1; } });
  }
  scene.traverse((o) => { if (o.isMesh && o.material && o.material.metalness >= 0.85 && !o.material.userData.env) { o.material.envMap = metalEnv; o.material.envMapIntensity = 1; } });
  if (err.length) { err.forEach((e) => console.error(e)); }

  // ---------- html overlays ----------
  const st = document.createElement("style"); st.textContent = `html,body{margin:0;width:1080px;height:1920px;overflow:hidden;background:#000}canvas{position:absolute;inset:0;display:block}.o{position:absolute;inset:0;pointer-events:none;opacity:0}
  #cap{position:absolute;left:50px;right:50px;top:1290px;text-align:center;font:900 112px/1.04 "Arial Black",Arial,sans-serif;color:#fff;-webkit-text-stroke:17px #000;paint-order:stroke fill;text-shadow:0 8px 0 rgba(0,0,0,.5);z-index:5}#cap b{color:#ffe23b}
  #vig{opacity:1;background:radial-gradient(ellipse at 50% 42%,transparent 52%,rgba(0,0,0,.42) 100%)}#peep{background:radial-gradient(circle at 50% 40%,transparent 0 360px,rgba(0,0,0,.6) 395px,#000 430px)}#white{background:#fff}#black{background:#000}#grain{opacity:${look === "retro" ? 0.2 : 0};mix-blend-mode:overlay}`;
  document.head.append(st);
  const el = {}; for (const id of ["vig", "peep", "grain", "white", "black", "cap"]) { el[id] = document.createElement(id === "grain" ? "canvas" : "div"); el[id].id = id; if (id !== "cap") el[id].className = "o"; document.body.append(el[id]); }
  el.grain.width = 270; el.grain.height = 480; el.grain.style.cssText += "width:1080px;height:1920px";
  if (look === "retro") canvas.style.filter = "sepia(.22) contrast(1.12) saturate(1.15)";

  // ---------- helpers ----------
  const GAP = look === "block" ? 3.4 : 3.8;
  const headY = (a) => a.position.y + (look === "block" ? 4.72 : look === "stick" ? 5.1 : 4.95) * a.scale.x - (a.userData.sitting ? 1 : 0);
  const facing = (a, f, cx, cz) => { if (f == null || f === "camera") return cx; if (typeof f === "number") return f * DEG; const DIR = { front: 0, back: 180, left: -90, right: 90 }; if (f in DIR) return DIR[f] * DEG; const b = actors[f]; return b ? Math.atan2(b.position.x - a.position.x, b.position.z - a.position.z) : 0; };
  function place(s, lt, u, t) {
    for (const [k, d] of Object.entries(s.actors || {})) {
      const a = actors[k]; a.visible = true; const at = d.at || [0, 0], to = d.to || at, e = ["walk", "run", "sneak", "carry"].includes(d.do) ? u : ease(u);
      const h0 = d.height || 0, h1 = d.toHeight ?? (d.do === "fall" || d.do === "dive" ? 0 : h0);
      a.position.set(lerp(at[0], to[0], e), lerp(h0, h1, d.do === "fall" || d.do === "dive" ? u * u : e), lerp(at[1], to[1], e)); a.scale.setScalar((d.size || 1) * (a.P.scale || 1));
    }
    const ks = Object.keys(s.actors || {}); for (let i = 1; i < ks.length; i++) for (let j = 0; j < i; j++) { const a = actors[ks[i]], b = actors[ks[j]], dx = a.position.x - b.position.x, dz = a.position.z - b.position.z; if (Math.hypot(dx, dz) < GAP && Math.abs(a.position.y - b.position.y) < 3) a.position.x = b.position.x + (dx < 0 ? -1 : 1) * Math.sqrt(Math.max(0, GAP * GAP - dz * dz)); }
    for (const k of ks) { const a = actors[k], lying = /sleep|lie|sit|dead/.test(s.actors[k].do); if (s.place === "castle") a.position.z = Math.max(a.position.z, -3.6); if (s.place === "bedroom" && !lying && a.position.z < 4) a.position.x = Math.max(a.position.x, -2.8); }
    for (const p of s.props || []) if (p.type === "phonebooth" || p.type === "tree") for (const k of ks) { const a = actors[k], pz = p.at[p.at.length - 1]; if (Math.hypot(a.position.x - p.at[0], a.position.z - pz) < 3.4) a.position.z = pz + 3.4; }
    for (const [k, d] of Object.entries(s.actors || {})) {
      if (d.look == null && !d.to) { const c = (s.cam || "").split(/[\s,]+/); if (c[0] === "over" && c[2] === k) d.look = c[1]; if (c[0] === "two" && ks.length > 1) d.look = ks.find((x) => x !== k); }
      const a = actors[k], mv = d.to && (d.to[0] !== (d.at || [0, 0])[0] || d.to[1] !== (d.at || [0, 0])[1]);
      const ry = d.look == null && mv ? Math.atan2(d.to[0] - d.at[0], d.to[1] - d.at[1]) : facing(a, d.look, 0);
      const toCam = Math.atan2(Math.sin(ry), Math.cos(ry)) * (d.look && Math.abs(Math.atan2(Math.sin(ry), Math.cos(ry))) < 2.2 ? 0.55 : 1); a.rotation.set(0, toCam, 0); if (d.spin) { const rx = u * d.spin * DEG; a.rotation.x = rx; a.position.y += 2.6 * (1 - Math.cos(rx)); a.position.z -= 2.6 * Math.sin(rx); }
      const p = (ACT[d.do || "stand"] || ACT.stand)(lt + (k.charCodeAt(0) % 7) * 0.13);
      if (LIE.has(d.do)) { a.rotation.x = -Math.PI / 2; a.position.y += 0.55 + Math.sin(t * 2) * 0.08; }
      if (d.holds === "briefcase" && p.armR > 0.7) p.armR = 0.7; a.userData.sitting = !!p.sit; a.pose(p);
      const fs = [].concat(d.face || a.P.face || "smile"); a.setFace(fs[Math.min(fs.length - 1, Math.floor(u * fs.length))] || "smile");
      a.look(d.lookX || 0, d.lookY || 0); a.say(d.talks && s._w ? (s._w.some((w) => lt >= w.s && lt <= w.e) ? (Math.floor(lt * 11) % 3 === 2 ? "talk2" : "talk") : null) : d.do === "talk" ? (Math.floor(lt * 9) % 2 ? "talk" : "talk2") : null);
    }
    for (const [o, k] of s._hold) { const hk = s.actors[k].holds; o.visible = !(hk === "briefcase" && /^(close|eyes)/.test(s.cam || "")); if (hk === "phone") o.scale.setScalar(0.45); const h = actors[k].userData.handR; h.updateWorldMatrix(true, false); o.position.set(0, -0.35, 0.2).applyMatrix4(h.matrixWorld); o.rotation.set(0, actors[k].rotation.y, 0); if (s.actors[k].holds === "briefcase") o.position.y -= 1.5; }
  }
  const ROOMS = { bedroom: [10, 10, 8.4, -6.2], living: [12, 11, 9.4, -9], hallway: [4.4, 9, 29, -29], castle: [60, 80, 200, -4.5], city: [5.5, 60, 200, -200], street: [60, 80, 200, 1] };
  const HK = { block: 1.15, toon: 1.45, stick: 1.55, retro: 1.3 }[look] || 1;
  const FR = { eyes: 2.7 * HK, close: 3.8 * HK, medium: 5.4 * Math.sqrt(HK), full: look === 'block' ? 9.2 : 10.4, wide: 17, huge: 34 };
  function cam(s, u, t) {
    let [kind = "medium", A, B] = (s.cam || "medium").split(/[\s,]+/); if (B && actors[B] && ["close", "medium", "full"].includes(kind)) kind = "two"; if (!s.actors || !s.actors[A]) A = null; if (!s.actors || !s.actors[B]) B = null; if (kind === "two" && !(A && B)) kind = "medium";
    const first = Object.keys(s.actors || {})[0], a = actors[A] || actors[first], b = actors[B];
    const size = { two: "medium", over: "medium", low: "full", high: "full", top: "full" }[kind] || (FR[kind] ? kind : "medium");
    let fh = FR[size], tx = 0, ty = 2.6, tz = 0, yaw = 0.32, pitch = 0.06;
    if (a) { tx = a.position.x; tz = a.position.z; yaw = a.rotation.y + 0.35; ty = size === "eyes" || size === "close" ? headY(a) - (size === "eyes" ? 0 : 0.3 * HK) : size === "medium" ? headY(a) - 1.1 : a.position.y + (look === 'block' ? 2.5 : 3); if (LIE.has((s.actors[A] || s.actors[first] || {}).do)) { ty = a.position.y + 0.4; tz -= size === "close" ? 4.6 : 3.4; yaw = a.rotation.y + 1.15; pitch = 0.5; if (size !== "wide") fh *= look === "block" ? 1.3 : 1.6; } }
    if (["wide", "huge"].includes(kind)) { const all = Object.keys(s.actors || {}).map((k) => actors[k]); if (all.length) tx = all.reduce((n, o) => n + o.position.x, 0) / all.length; yaw = 0.15; pitch = kind === "huge" ? 0.35 : a && LIE.has((s.actors[A] || s.actors[first] || {}).do) ? 0.5 : 0.12; if (pitch === 0.5) yaw = 0.7; ty = (a ? a.position.y : 0) + (kind === "huge" ? 4 : 4); }
    if (kind === "two" && a && b) { tx = (a.position.x + b.position.x) / 2; tz = (a.position.z + b.position.z) / 2; ty = (headY(a) + headY(b)) / 2 - 1; const sep = Math.hypot(a.position.x - b.position.x, a.position.z - b.position.z); fh = Math.max(6, (sep + 3) * 16 / 9 * 0.92); let nx = -(b.position.z - a.position.z), nz = b.position.x - a.position.x; if (nz < 0) { nx = -nx; nz = -nz; } yaw = Math.atan2(nx, nz); }
    if (kind === "over" && a && b) { fh = 5.6; const dx = b.position.x - a.position.x, dz = b.position.z - a.position.z; yaw = Math.atan2(-dx, -dz) + 0.32; tx = b.position.x; tz = b.position.z; ty = headY(b) - 0.8; }
    if (kind === "low") pitch = -0.3; if (kind === "high") pitch = 0.55; if (kind === "top") pitch = 1.25;
    if (s.angle != null) { const ANG = { front: 0, left: -60, right: 60, side: 80, back: 180, behind: 160 }; yaw = (a ? a.rotation.y : 0) + (typeof s.angle === "number" ? s.angle : ANG[s.angle] ?? 20) * DEG; }
    if (s.angle == null && Math.abs(yaw) > 0.9 && Math.abs(yaw) < 2.2 && kind !== "over") yaw = 0.9 * Math.sign(yaw); // sets face +z
    let k = 1; const mv = s.move || "push";
    if (mv === "push") k = lerp(1.1, 0.94, ease(u)); if (mv === "pull") k = lerp(0.92, 1.2, ease(u)); if (mv === "slam") k = u < 0.22 ? lerp(1.9, 1, 1 - (1 - u / 0.22) ** 3) : 1; if (mv === "pullfar") k = lerp(0.8, ["wide", "huge"].includes(kind) ? 1.3 : 2.6, ease(u));
    if (mv === "orbit") yaw += lerp(-0.45, 0.45, u); if (mv === "rise") pitch += lerp(-0.12, 0.35, ease(u)); if (mv === "fly") { yaw += lerp(0.5, 0, ease(u)); k = lerp(2.4, 1, ease(u)); pitch += lerp(0.3, 0, ease(u)); }
    let fov = 32, D = fh / 2 / Math.tan(fov * DEG / 2) * k; if (s.place === "city" || s.time === "night") D = Math.min(D, 62);
    ty -= fh * (size === "close" || size === "eyes" ? 0.12 : 0.07); // keep faces above the captions
    camera.fov = fov; camera.up.set(0, 1, 0);
    let px = tx + Math.sin(yaw) * Math.cos(pitch) * D, pz = tz + Math.cos(yaw) * Math.cos(pitch) * D, py = Math.max(0.5, ty + Math.sin(pitch) * D);
    px += Math.sin(t * 1.1) * 0.012 * D; py += Math.sin(t * 1.4 + 1) * 0.008 * D;
    let sh = s.shake === true ? 0.12 : s.shake || 0; if (s.shakeAt) sh = [].concat(s.shakeAt).reduce((m, x) => Math.max(m, (t - s._s) >= x ? 0.4 * Math.exp(-(t - s._s - x) * 7) : 0), 0);
    if (sh) { px += Math.sin(t * 61) * sh * D * 0.06; py += Math.sin(t * 47 + 1) * sh * D * 0.06; }
    const R = ROOMS[s.place]; // stay inside the set, and widen the lens by as much as the camera came closer
    if (R) { const d0 = Math.hypot(px - tx, py - ty, pz - tz); px = cl(px, -R[0], R[0]); py = cl(py, 0.6, R[1]); pz = cl(pz, R[3], R[2]); const d1 = Math.hypot(px - tx, py - ty, pz - tz); fov = Math.min(kind === "two" ? 78 : 62, 2 * Math.atan(Math.tan(16 * DEG) * d0 / Math.max(0.1, d1)) / DEG); if (d1 >= d0) fov = 32; camera.fov = fov; }
    camera.position.set(px, py, pz); camera.lookAt(tx, ty, tz); key.target.position.set(tx, ty, tz); key.position.set(tx + Math.sin(yaw - 0.6) * 20, ty + 14, tz + Math.cos(yaw - 0.6) * 20); key.target.updateMatrixWorld(); camera.updateProjectionMatrix();
  }
  function light(s, focus) {
    const time = s.time || (INDOOR.has(s.place) ? "indoor" : "day"), pre = { day: "day", sunset: "sunset", night: "night", storm: "storm", indoor: "sunset", dark: "night" }[time] || "day";
    if (!["day", "sunset", "night", "storm", "indoor", "dark"].includes(time) && !s._e) { s._e = 1; console.error(`shot ${s._i + 1}: unknown time "${time}"`); }
    setLight(world, scene, pre, pre, 0, focus); world.sun.position.copy(focus).add(new THREE.Vector3(18, 34, 26)); world.sun.target.position.copy(focus); world.sun.target.updateMatrixWorld();
    const ind = INDOOR.has(s.place); world.hemi.groundColor.set(ind ? "#7a6a5a" : s.place === "park" || s.place === "castle" ? "#5a8a4a" : "#8a90a0");
    scene.fog.near = time === "night" && !ind ? 26 : 160; scene.fog.far = time === "night" && !ind ? 130 : 800;
    let e = 1, hm = null, sn = null; if (time === "indoor") { hm = 1.2; sn = 1.1; } if (time === "night") { hm = ind ? 0.5 : 0.75; sn = ind ? 0.35 : 0.9; e = 1.15; } if (time === "dark") { hm = 0.28; sn = 0.15; e = 1.1; }
    if (hm != null) world.hemi.intensity = hm; if (sn != null) world.sun.intensity = sn; renderer.toneMappingExposure = e; bloom.strength = time === "night" || time === "dark" ? 0.55 : 0.25;
    key.intensity = { day: 1.1, sunset: 1.0, storm: 0.9, indoor: 2.2, night: 1.9, dark: 1.5 }[time] ?? 1; if (look === "stick") key.intensity *= 0.8; if (look === "retro") { key.intensity *= 0.6; bloom.strength *= 0.4; } key.color.set(time === 'night' || time === 'dark' || time === 'storm' ? '#b9c8ff' : '#fff0dc');
    scene.environmentIntensity = time === "night" || time === "dark" ? 0.12 : 0.4;
    if (s.place === "space") { world.sky.material.uniforms.top.value.set("#020208"); world.sky.material.uniforms.bot.value.set("#060612"); world.clouds.forEach((c) => (c.visible = false)); }
    if (s.place === "black") { world.sky.material.uniforms.top.value.set("#000"); world.sky.material.uniforms.bot.value.set("#05050a"); scene.fog.color.set("#000"); scene.fog.near = 10; scene.fog.far = 60; world.clouds.forEach((c) => (c.visible = false)); }
    if (s.place === "studio" || (s.place === "pool" && time === "day")) { world.sky.material.uniforms.top.value.set("#2f86e8"); world.sky.material.uniforms.bot.value.set("#8cc6f8"); scene.fog.color.set("#8cc6f8"); scene.fog.near = 60; scene.fog.far = s.place === "pool" ? 260 : 140; world.clouds.forEach((c) => (c.visible = false)); }
  }
  // ---------- captions: 1-3 words at a time from `say` (voice timing) or `caption` ----------
  for (const s of S.shots) {
    const words = s._w ? s._w : null; s._c = [];
    if (words) { let cur = []; words.forEach((w, i) => { cur.push(w); if (/[.,!?]$/.test(w.w) || cur.length === 2 || i === words.length - 1) { s._c.push([cur[0].s, cur.map((x) => x.w).join(" ")]); cur = []; } }); }
    else { const src = s.caption ? [].concat(s.caption) : (s.say || "").split(/\s+/).filter(Boolean).reduce((o, w) => { const l = o[o.length - 1]; if (!l || l.split(" ").length > 1 || /[.,!?]$/.test(l)) o.push(w); else o[o.length - 1] += " " + w; return o; }, []); src.forEach((c, i) => s._c.push([i / src.length * s._d, c])); }
    s._c.forEach((c) => (c[1] = c[1].replace(/[.,]$/, "").toUpperCase()));
  }
  const KEY = new Set((S.highlight || []).map((w) => w.toUpperCase()));

  window.renderAt = (t) => {
    let s = S.shots[S.shots.length - 1]; for (const x of S.shots) if (t >= x._s && t < x._s + x._d) s = x;
    const lt = t - s._s, u = cl(lt / s._d);
    for (const p of Object.values(places)) p.visible = p === s._p;
    for (const x of S.shots) x._g.visible = x === s;
    for (const a of Object.values(actors)) { a.visible = false; a.reset(); if (a.userData.hideHair && a.userData.hair) a.userData.hair.visible = false; }
    place(s, lt, u, t);
    if (s._p.anim) s._p.anim(lt, { ...s, splash: s.splash === true ? 0.01 : s.splash });
    if (s._custom) try { s._custom(lt, u, actors); } catch (e) { if (!s._x) { s._x = 1; console.error("custom shot " + (s._i + 1) + ": " + e.message); } }
    s._g.children.forEach((o) => { if (o.anim) o.anim(t); });
    for (const a of Object.values(actors)) if (a.visible) { a.live(t); if (a.userData.torso.userData.noScale) a.userData.torso.scale.set(1, 1, look === "stick" ? 0.8 : 0.85); }
    const f = actors[Object.keys(s.actors || {})[0]]; light(s, f ? f.position.clone().setY(0) : new THREE.Vector3());
    cam(s, u, t);
    el.peep.style.opacity = s.peephole ? 1 : 0; el.white.style.opacity = s.flash ? cl(1 - lt / 0.25) : 0; el.black.style.opacity = s.blackout && lt < 0.18 ? 1 : 0;
    const c = s._c.filter((x) => lt >= x[0] - 0.03).pop(); el.cap.innerHTML = c ? c[1].split(" ").map((w) => (KEY.has(w.replace(/[^A-Z0-9$]/g, "")) ? `<b>${w}</b>` : w)).join(" ") : "";
    if (c) { const k = cl((lt - c[0] + 0.03) / 0.12); el.cap.style.transform = `scale(${0.72 + 0.28 * (1 - (1 - k) * (1 - k))})`; }
    if (look === "retro") { const g = el.grain.getContext("2d"), im = g.createImageData(270, 480); let sd = Math.floor(t * 12) * 7919 + 1; for (let i = 0; i < im.data.length; i += 4) { sd = (sd * 1664525 + 1013904223) >>> 0; const v = sd >>> 24; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); }
    composer.render();
  };
}
