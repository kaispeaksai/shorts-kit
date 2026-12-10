// Sets for the robot story. Town street on the x axis at z=0; wall far at z=-90; tower at x=60; junkyard x=-70; jail x=140.
import * as THREE from "three";
import { box, cyl, sph, mat, canvasTex } from "./roblox.js";

export function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

function signTex(text, bg, fg, w = 1024, h = 256, font = 150) {
  return canvasTex(w, h, (c) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.fillStyle = fg; c.font = `bold ${font}px Arial Black, Arial`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(text, w / 2, h / 2 + 6); });
}
function sign(text, w, h, bg, fg, font) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: signTex(text, bg, fg, 1024, Math.round(1024 * h / w), font), roughness: 0.6 })); return m; }

export function house(r, color, roof) {
  const g = new THREE.Group();
  const w = 12 + r() * 4, d = 10, h = 8 + r() * 3;
  const b = box(w, h, d, color); b.position.y = h / 2; g.add(b);
  const roofG = new THREE.CylinderGeometry(0.01, d * 0.72, w + 1, 4, 1); // prism roof
  const rm = new THREE.Mesh(new THREE.BoxGeometry(w + 1.2, 1, d + 1.2), mat(roof)); rm.position.y = h + 0.5; rm.castShadow = true; g.add(rm);
  const peak = new THREE.Mesh(new THREE.CylinderGeometry(0, (d + 1) / 2 * 1.42, 4, 4, 1), mat(roof)); peak.rotation.y = Math.PI / 4; peak.scale.set(1, 1, 1); peak.position.y = h + 3; peak.scale.x = (w + 1) / (d + 1); peak.castShadow = true; g.add(peak);
  const door = box(2.4, 4.2, 0.3, "#7a4a2a"); door.position.set(0, 2.1, d / 2 + 0.1); g.add(door);
  for (const x of [-w / 3, w / 3]) { const win = box(2.6, 2.4, 0.2, "#bfe6ff", { roughness: 0.1, metalness: 0.2 }); win.position.set(x, h * 0.55, d / 2 + 0.05); g.add(win); const fr = box(3, 2.8, 0.1, "#fff"); fr.position.set(x, h * 0.55, d / 2 - 0.02); g.add(fr); }
  return g;
}

function tree(r) {
  const g = new THREE.Group();
  const t = box(1.2, 5, 1.2, "#7a4f2a"); t.position.y = 2.5; g.add(t);
  const n = 3 + Math.floor(r() * 2);
  for (let i = 0; i < n; i++) { const s = 3 + r() * 1.5; const l = box(s, s, s, ["#3fa34d", "#4cb85a", "#2f8f3f"][i % 3]); l.position.set((r() - 0.5) * 2.5, 6 + r() * 2.5, (r() - 0.5) * 2.5); l.rotation.y = r(); g.add(l); }
  return g;
}

function cloud(r, color) {
  const g = new THREE.Group();
  for (let i = 0; i < 5; i++) { const s = 5 + r() * 6; const c = new THREE.Mesh(new THREE.SphereGeometry(s, 14, 10), new THREE.MeshStandardMaterial({ color, roughness: 1, emissive: color, emissiveIntensity: 0.25 })); c.position.set(i * 6 - 12, r() * 3, r() * 4); c.scale.y = 0.6; g.add(c); }
  return g;
}

export { sign };
export function buildWorld(scene) {
  const r = rng(7), W = {};
  // sky dome with day / night / storm blend
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color("#3f95ff") }, bot: { value: new THREE.Color("#cfe9ff") } },
    vertexShader: `varying vec3 vP; void main(){ vP=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform vec3 top; uniform vec3 bot; varying vec3 vP; void main(){ float h=clamp(vP.y*1.6+0.15,0.,1.); gl_FragColor=vec4(mix(bot,top,h),1.); }`,
  });
  W.sky = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), skyMat); scene.add(W.sky);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), mat("#58b34f", { roughness: 0.9 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

  // street along x
  const road = new THREE.Mesh(new THREE.PlaneGeometry(600, 10), mat("#4a4d55", { roughness: 0.95 })); road.rotation.x = -Math.PI / 2; road.position.y = 0.02; road.receiveShadow = true; scene.add(road);
  for (let x = -300; x < 300; x += 8) { const d = new THREE.Mesh(new THREE.PlaneGeometry(4, 0.4), mat("#ffd23f")); d.rotation.x = -Math.PI / 2; d.position.set(x, 0.03, 0); scene.add(d); }
  for (const z of [-7, 7]) { const s = box(600, 0.4, 4, "#c9ccd2"); s.position.set(0, 0.2, z); s.castShadow = false; scene.add(s); }
  const colors = ["#f2c14e", "#e46b6b", "#6bb0e4", "#8dd17a", "#f2f2f2", "#c58be8", "#f29b4e"];
  const roofs = ["#8a3b2e", "#3b4a8a", "#2e2e33", "#6b3b8a"];
  W.houses = [];
  // houses only where no set or camera needs the space: town x -48..32, plus north side x 88..125 for the walk to school
  const spots = [];
  for (let x = -46; x <= 32; x += 17) for (const side of [-1, 1]) if (!(side < 0 && x > -44 && x < -16)) spots.push([x, side]);
  for (let x = 90; x <= 124; x += 17) spots.push([x, 1]);
  for (const [x0, side] of spots) {
    const x = x0 + r() * 2;
    const h = house(r, colors[Math.floor(r() * colors.length)], roofs[Math.floor(r() * roofs.length)]);
    h.position.set(x, 0, side * 21); h.rotation.y = side > 0 ? Math.PI : 0; scene.add(h); W.houses.push(h);
    if (r() > 0.4) { const t = tree(r); t.position.set(x + 9, 0, side * 13); scene.add(t); }
  }
  // lamps along street
  for (let x = -100; x < 140; x += 24) for (const z of [-8.5, 8.5]) { const p = cyl(0.18, 0.22, 7, "#2b2b30"); p.position.set(x, 3.5, z); scene.add(p); const l = box(1, 0.6, 1, "#fff6c9", { emissive: "#fff2b0", emissiveIntensity: 0.3 }); l.position.set(x, 7.2, z); scene.add(l); }

  // grandpa porch: house at x=-34, z=-16 already; add porch + rocking chair at (-34,0,-9.5)
  W.porch = new THREE.Group(); W.porch.position.set(-30, 0, -26);
  const ph = house(rng(3), "#e8d7b0", "#6b3b2a"); W.porch.add(ph);
  const deck = box(16, 0.6, 5, "#9b6a3e"); deck.position.set(0, 0.3, 7.5); W.porch.add(deck);
  for (const x of [-7.5, 7.5]) { const post = box(0.5, 7, 0.5, "#fff"); post.position.set(x, 3.8, 9.7); W.porch.add(post); }
  const pr = box(16.5, 0.5, 5.5, "#6b3b2a"); pr.position.set(0, 7.4, 7.6); W.porch.add(pr);
  W.chair = new THREE.Group(); W.chair.position.set(2, 0.6, 7.2);
  const seat = box(2.4, 0.3, 2.2, "#5a3a22"); seat.position.y = 1.6; W.chair.add(seat);
  const backr = box(2.4, 2.8, 0.3, "#5a3a22"); backr.position.set(0, 3, -1); W.chair.add(backr);
  for (const x of [-1.1, 1.1]) { const rk = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.12, 6, 24, 1.1), mat("#5a3a22")); rk.rotation.y = Math.PI / 2; rk.rotation.z = -Math.PI / 2 - 0.55; rk.position.set(x, 2.2, 0); W.chair.add(rk); }
  W.porch.add(W.chair); scene.add(W.porch);

  // the wall far behind town
  W.wall = new THREE.Group(); W.wall.position.set(0, 0, -95);
  const wb = box(500, 34, 12, "#8d8f96", { roughness: 0.85 }); wb.position.y = 17; W.wall.add(wb);
  for (let x = -248; x < 250; x += 8) { const c = box(4, 4, 12, "#8d8f96", { roughness: 0.85 }); c.position.set(x, 36, 0); W.wall.add(c); }
  for (let x = -240; x < 250; x += 40) { const tw = box(14, 44, 16, "#7b7d84", { roughness: 0.85 }); tw.position.set(x, 22, 0); W.wall.add(tw); }
  scene.add(W.wall);
  // mountains beyond the wall
  for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.ConeGeometry(60 + r() * 40, 90 + r() * 60, 4), mat("#6e7f92", { roughness: 1 })); m.position.set(-320 + i * 80, 40, -260 - r() * 80); m.rotation.y = r(); scene.add(m); }

  // mayor tower + plaza
  W.tower = new THREE.Group(); W.tower.position.set(60, 0, -40);
  const plaza = box(50, 0.4, 36, "#d9d4c7"); plaza.position.set(0, 0.2, 14); W.tower.add(plaza);
  const tb = box(16, 90, 16, "#2d3a66", { metalness: 0.4, roughness: 0.35 }); tb.position.y = 45; W.tower.add(tb);
  for (let y = 6; y < 88; y += 6) { const band = box(16.3, 1.6, 16.3, "#9ad7ff", { emissive: "#6ec3ff", emissiveIntensity: 0.15, roughness: 0.1 }); band.position.y = y; W.tower.add(band); }
  const st = sign("STEEL", 15, 4, "#c9a227", "#1a1a1a", 300); st.position.set(0, 70, 8.2); W.tower.add(st);
  const banner = sign("BUY NEW!", 10, 4, "#e23a3a", "#fff", 190); banner.position.set(0, 14, 8.2); W.tower.add(banner);
  // storm machine on roof
  W.machine = new THREE.Group(); W.machine.position.set(0, 90, 0);
  const mb = box(10, 3, 10, "#222"); mb.position.y = 1.5; W.machine.add(mb);
  const coil = cyl(1.6, 2.4, 10, "#555", 16); coil.position.y = 8; W.machine.add(coil);
  W.coilGlow = new THREE.Mesh(new THREE.SphereGeometry(2.6, 20, 14), new THREE.MeshStandardMaterial({ color: "#2a0a40", emissive: "#b44bff", emissiveIntensity: 3 })); W.coilGlow.position.y = 14; W.machine.add(W.coilGlow);
  for (let i = 0; i < 4; i++) { const ring = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.25, 8, 24), mat("#888", { metalness: 0.8 })); ring.rotation.x = Math.PI / 2; ring.position.y = 4.5 + i * 2.2; W.machine.add(ring); }
  W.plug = new THREE.Group(); W.plug.position.set(4.8, 1.5, 5.2);
  const pb = box(1.6, 2.2, 1.2, "#e8e8e8"); W.plug.add(pb); for (const x of [-0.4, 0.4]) { const pin = box(0.2, 0.8, 0.2, "#c9a227", { metalness: 1, roughness: 0.2 }); pin.position.set(x, -1.4, 0); W.plug.add(pin); }
  const cord = cyl(0.25, 0.25, 6, "#111"); cord.rotation.x = Math.PI / 2; cord.position.set(0, 0.3, 3.4); W.plug.add(cord);
  W.machine.add(W.plug);
  W.tower.add(W.machine);
  // cables from tower base toward the wall (Bolt follows them)
  for (let i = 0; i < 3; i++) { const c = cyl(0.35, 0.35, 90, "#111"); c.position.set(-7.6 + i * 0.9, 45, 7.9); W.tower.add(c); }
  // podium
  W.podium = new THREE.Group(); W.podium.position.set(0, 0.4, 22);
  const pod = box(3.4, 3.6, 2, "#6b3b2a"); pod.position.y = 1.8; W.podium.add(pod);
  const ps = sign("VOTE STEEL", 3.2, 1.2, "#2d3a66", "#ffd23f", 150); ps.position.set(0, 2, 1.02); W.podium.add(ps);
  W.tower.add(W.podium);
  scene.add(W.tower);

  // school (walk shot end) at x=120
  W.school = new THREE.Group(); W.school.position.set(130, 0, -26);
  const sb = box(40, 14, 14, "#b9473f"); sb.position.y = 7; W.school.add(sb);
  const ss = sign("SCHOOL", 14, 3, "#f4f1e8", "#222", 220); ss.position.set(0, 11.5, 7.05); W.school.add(ss);
  scene.add(W.school);

  // junkyard at x=-75
  W.junk = new THREE.Group(); W.junk.position.set(-80, 0, 0);
  const jg = box(70, 0.3, 50, "#8a7a5c", { roughness: 1 }); jg.position.y = 0.15; jg.receiveShadow = true; W.junk.add(jg);
  const jc = ["#9a4a2a", "#5a6b7a", "#7a7a3a", "#3a5a8a", "#8a2a2a", "#555", "#b07a2a"];
  for (let i = 0; i < 46; i++) {
    const pile = new THREE.Group(); const px = (r() - 0.5) * 60, pz = (r() - 0.5) * 40; if (Math.hypot(px, pz) < 14) continue;
    for (let j = 0; j < 6; j++) { const s = 1 + r() * 3; const b = box(s * (0.8 + r()), s * 0.7, s, jc[Math.floor(r() * jc.length)], { roughness: 0.9 }); b.position.set((r() - 0.5) * 4, j * 1.2, (r() - 0.5) * 4); b.rotation.set(r() * 0.5, r() * 3, r() * 0.5); pile.add(b); }
    if (r() > 0.5) { const t = new THREE.Mesh(new THREE.TorusGeometry(1, 0.45, 8, 16), mat("#1d1d1d")); t.position.set(1, 0.5, 2); t.rotation.x = Math.PI / 2; pile.add(t); }
    pile.position.set(px, 0, pz); W.junk.add(pile);
  }
  for (let x = -35; x <= 35; x += 2.5) for (const z of [-25, 25]) { const f = box(0.2, 6, 2.5, "#9aa0a6", { metalness: 0.6 }); f.position.set(x, 3, z); W.junk.add(f); }
  const js = sign("JUNKYARD", 12, 3, "#3a3a3a", "#ffd23f", 160); js.position.set(0, 7, 25.2); W.junk.add(js);
  // workbench lamp for night build
  W.lampLight = new THREE.PointLight("#ffcf7a", 0, 30, 1.6); W.lampLight.position.set(2, 6, 3); W.junk.add(W.lampLight);
  const lamp = box(0.6, 0.6, 0.6, "#fff2b0", { emissive: "#ffcf7a", emissiveIntensity: 2 }); lamp.position.copy(W.lampLight.position); W.junk.add(lamp);
  const lp = cyl(0.1, 0.1, 6, "#333"); lp.position.set(2, 3, 3); W.junk.add(lp);
  // scattered pieces (crash)
  W.pieces = new THREE.Group();
  for (let i = 0; i < 40; i++) { const s = 0.3 + r() * 0.8; const b = box(s, s * 0.6, s, ["#b5652b", "#5aa6d8", "#8fc94a", "#d8d8d8", "#e04848", "#777"][i % 6]); const a = r() * Math.PI * 2, d = 1.5 + r() * 7; b.position.set(Math.cos(a) * d, s * 0.3, Math.sin(a) * d); b.rotation.set(r(), r() * 3, r()); W.pieces.add(b); }
  const crater = new THREE.Mesh(new THREE.CircleGeometry(4, 24), mat("#3d3326", { roughness: 1 })); crater.rotation.x = -Math.PI / 2; crater.position.y = 0.32; W.pieces.add(crater);
  W.junk.add(W.pieces);
  W.smoke = []; for (let i = 0; i < 10; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshStandardMaterial({ color: "#777", transparent: true, opacity: 0.6, roughness: 1, depthWrite: false })); W.junk.add(s); W.smoke.push(s); }
  // homework papers
  W.papers = []; for (let i = 0; i < 6; i++) { const p = box(0.9, 0.02, 1.2, "#fbfbf5"); W.papers.push(p); scene.add(p); }
  scene.add(W.junk);

  // jail cell interior at x=140, z=80
  W.jail = new THREE.Group(); W.jail.position.set(160, 0, 80);
  const jr = box(14, 0.4, 12, "#6f6f73"); jr.position.y = 0.2; W.jail.add(jr);
  const jb = box(14, 12, 0.6, "#8a8a90"); jb.position.set(0, 6, -6); W.jail.add(jb);
  for (const x of [-7, 7]) { const s = box(0.6, 12, 12, "#8a8a90"); s.position.set(x, 6, 0); W.jail.add(s); }
  for (let x = -6.4; x <= 6.4; x += 0.9) { const b = cyl(0.12, 0.12, 12, "#4a4a50", 10, { metalness: 0.8, roughness: 0.3 }); b.position.set(x, 6, 3); W.jail.add(b); }
  const jbed = box(5, 1, 2.6, "#c9c9c9"); jbed.position.set(-3.5, 1, -4); W.jail.add(jbed);
  scene.add(W.jail);

  // clouds
  W.clouds = []; for (let i = 0; i < 14; i++) { const c = cloud(r, "#ffffff"); c.position.set(-260 + i * 40 + r() * 20, 70 + r() * 30, -120 - r() * 120); scene.add(c); W.clouds.push(c); }
  W.stormClouds = []; for (let i = 0; i < 14; i++) { const c = cloud(r, "#3a2350"); c.position.set(-260 + i * 40, 55 + r() * 20, -110 - r() * 50); c.scale.setScalar(1.6); scene.add(c); W.stormClouds.push(c); }

  // lightning bolts: chains of thin emissive boxes
  W.bolts = [];
  const lm = new THREE.MeshBasicMaterial({ color: "#e9c8ff" });
  for (let i = 0; i < 6; i++) {
    const g = new THREE.Group(); let p = new THREE.Vector3(0, 0, 0);
    for (let k = 0; k < 12; k++) { const q = p.clone().add(new THREE.Vector3((r() - 0.5) * 10, -8 - r() * 4, (r() - 0.5) * 4)); const len = p.distanceTo(q); const s = new THREE.Mesh(new THREE.BoxGeometry(0.8, len, 0.8), lm); s.position.copy(p).lerp(q, 0.5); s.lookAt(q); s.rotateX(Math.PI / 2); g.add(s); p = q; }
    g.visible = false; scene.add(g); W.bolts.push(g);
  }

  // lights
  W.hemi = new THREE.HemisphereLight("#cfe6ff", "#5a8a4a", 1.4); scene.add(W.hemi);
  W.sun = new THREE.DirectionalLight("#fff4dd", 2.6); W.sun.castShadow = true;
  W.sun.shadow.mapSize.set(2048, 2048); const sc = W.sun.shadow.camera; sc.left = -45; sc.right = 45; sc.top = 45; sc.bottom = -45; sc.near = 1; sc.far = 300; W.sun.shadow.bias = -0.0005; W.sun.shadow.normalBias = 0.04;
  scene.add(W.sun); scene.add(W.sun.target);
  W.flash = new THREE.DirectionalLight("#d9b3ff", 0); W.flash.position.set(0, 100, -50); scene.add(W.flash);
  return W;
}

const PRESETS = {
  day:    { top: "#3f95ff", bot: "#cfe9ff", fog: "#bfe0ff", hemi: 1.4, sun: 2.6, sunC: "#fff4dd", hemiC: "#cfe6ff", exp: 1.0 },
  sunset: { top: "#5a7fd6", bot: "#ffc48a", fog: "#ffd2a8", hemi: 1.2, sun: 2.4, sunC: "#ffc98a", hemiC: "#ffe2c4", exp: 1.0 },
  night:  { top: "#0d1433", bot: "#2b3a75", fog: "#1e2a55", hemi: 1.0, sun: 0.9, sunC: "#9bb4ff", hemiC: "#8fa4e0", exp: 1.0 },
  storm:  { top: "#1e0d33", bot: "#5a3487", fog: "#3a2160", hemi: 1.15, sun: 0.9, sunC: "#c9b3ff", hemiC: "#a08ad6", exp: 1.0 },
};
const ca = new THREE.Color(), cb = new THREE.Color();
const mix = (a, b, k) => ca.set(a).lerp(cb.set(b), k).clone();
// set lighting to preset a blended toward b by k; centre shadows on focus point
export function setLight(W, scene, a, b = a, k = 0, focus = new THREE.Vector3()) {
  const A = PRESETS[a], B = PRESETS[b];
  W.sky.material.uniforms.top.value.copy(mix(A.top, B.top, k));
  W.sky.material.uniforms.bot.value.copy(mix(A.bot, B.bot, k));
  scene.fog.color.copy(mix(A.fog, B.fog, k));
  W.hemi.intensity = A.hemi + (B.hemi - A.hemi) * k; W.hemi.color.copy(mix(A.hemiC, B.hemiC, k));
  W.sun.intensity = A.sun + (B.sun - A.sun) * k; W.sun.color.copy(mix(A.sunC, B.sunC, k));
  W.sun.position.copy(focus).add(new THREE.Vector3(40, 80, 50)); W.sun.target.position.copy(focus);
  const storminess = (a === "storm" ? 1 - k : 0) + (b === "storm" ? k : 0);
  const dayness = (a === "day" || a === "sunset" ? 1 - k : 0) + (b === "day" || b === "sunset" ? k : 0);
  W.clouds.forEach((c) => (c.visible = dayness > 0.3));
  W.stormClouds.forEach((c) => (c.visible = storminess > 0.3));
}
