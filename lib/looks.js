// Four looks for the same character: block, toon, stick, retro. Same pose()/setFace()/look() API for all.
import * as THREE from "three";
import { person } from "./char.js";

export function outline(root, w = 0.035, color = "#14101a") {
  const m = new THREE.MeshBasicMaterial({ color, side: THREE.BackSide });
  m.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace("#include <begin_vertex>", `vec3 transformed = position + normal * ${w.toFixed(4)};`); };
  const list = []; root.traverse((o) => { if (o.isMesh && !o.userData.noLine && !o.material.transparent && o.visible) list.push(o); });
  for (const o of list) { const c = new THREE.Mesh(o.geometry, m); c.userData.noLine = true; o.add(c); }
}
const faceOnSphere = (r) => new THREE.SphereGeometry(r, 40, 30, Math.PI / 2 - 1.0, 2.0, Math.PI / 2 - 0.95, 1.8);

export function makeActor(look, P = {}) {
  const stick = look === "stick", retro = look === "retro";
  const opt = { ...P };
  if (stick) Object.assign(opt, { skin: "#eeeae2", browColor: "#1a1420", hairColor: P.hairColor || "#2a1d16", hair: P.hair || null, eyeColor: "#1a1420" });
  const g = person(opt), u = g.userData;
  if (look === "block") return g;
  // ---- rounder bodies for the other looks ----
  const head = u.headP.children.find((o) => o.geometry && o.geometry.type === "LatheGeometry");
  const face = u.headP.children.find((o) => o.geometry && o.geometry.type === "CylinderGeometry" && o.geometry.parameters.openEnded);
  head.geometry = new THREE.SphereGeometry(0.68, 40, 30); head.scale.set(1, 1, 1); head.position.y = 0.62;
  face.geometry = faceOnSphere(0.69); face.position.y = 0.62; face.scale.z = 1;
  if (stick) u.headP.children.forEach((o) => { if (o.geometry && o.geometry.type === "CylinderGeometry" && !o.geometry.parameters.openEnded) o.visible = false; });
  u.headP.scale.setScalar(stick ? 1.75 : retro ? 1.25 : 1.6);
  const cap = (r, len) => new THREE.CapsuleGeometry(r, Math.max(0.01, len - 2 * r), 8, 20);
  u.root.children.forEach((o) => { if (o.isMesh && o !== u.torso && o.geometry.type === "PlaneGeometry") o.visible = stick ? false : true; });
  u.torso.geometry = cap(stick ? 0.62 : retro ? 0.95 : 0.82, 2.25); u.torso.userData.noScale = true;
  if (look !== "block") u.root.children.forEach((o) => { if (o.isMesh && o !== u.torso && o.geometry.type === "RoundedBoxGeometry") o.visible = false; });
  u.root.children.forEach((o) => { if (o.isMesh && o !== u.torso && o.geometry.type !== "CylinderGeometry") o.visible = false; });
  const deco = u.root.children.find((o) => o.geometry && o.geometry.type === "PlaneGeometry"); if (deco) deco.visible = false;
  const ink = new THREE.MeshStandardMaterial({ color: "#17131c", roughness: 0.8 });
  for (const L of [u.legL, u.legR]) {
    L.children[0].geometry = cap(stick ? 0.13 : 0.36, 2); if (stick) { L.children[0].material = ink; L.children.slice(3).forEach((o) => (o.visible = false)); L.children[2].visible = false; const s = L.children[1]; s.geometry = new THREE.SphereGeometry(0.3, 18, 12); s.scale.set(1, 0.6, 1.5); s.material = ink; }
    if (!stick) { const f = L.children[1]; f.geometry = new THREE.SphereGeometry(0.46, 20, 14); f.scale.set(1, 0.62, 1.45); L.children[2].visible = false; L.children.slice(3).forEach((o) => { if (o.geometry && o.geometry.type === "RoundedBoxGeometry") o.visible = false; }); }
    L.position.x *= stick ? 0.55 : 0.8;
  }
  for (const [A, s] of [[u.armL, -1], [u.armR, 1]]) {
    A.position.x = s * (stick ? 0.55 : retro ? 1.12 : 0.98); A.position.y = 3.75;
    const meshes = A.children.filter((o) => o.isMesh), hand = meshes[meshes.length - 1];
    meshes.slice(0, -1).forEach((m, i) => { if (i === 0) { m.geometry = cap(stick ? 0.12 : 0.3, 1.9); m.position.y = -0.85; if (stick) m.material = ink; } else m.visible = false; });
    hand.geometry = new THREE.SphereGeometry(stick ? 0.24 : 0.38, 20, 14); if (stick) hand.material = ink;
  }
  if (retro) {
    g.traverse((o) => { if (o.isMesh && o.material.isMeshStandardMaterial && !o.material.transparent) { const m = o.material; o.material = new THREE.MeshToonMaterial({ color: m.color, map: m.map, gradientMap: ramp() }); } });
    if (P.moustache !== false && P.top === "suit") { const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.42, 6, 12), new THREE.MeshToonMaterial({ color: P.hairColor || "#2a1d16", gradientMap: ramp() })); b.rotation.z = Math.PI / 2; b.position.set(0, 0.42, 0.66); u.headP.add(b); }
  }
  if (stick || retro) outline(g, stick ? 0.035 : 0.03);
  return g;
}
let RAMP; export function ramp() { if (RAMP) return RAMP; const d = new Uint8Array([70, 150, 255]); RAMP = new THREE.DataTexture(d, 3, 1, THREE.RedFormat); RAMP.minFilter = RAMP.magFilter = THREE.NearestFilter; RAMP.needsUpdate = true; return RAMP; }
