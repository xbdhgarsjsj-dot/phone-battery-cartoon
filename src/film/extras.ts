// Props of this film, real 3D with the purple line: charger, stall, bicycle, balloon, power bank, medal, toothbrush, cloud, bedroom.
import * as THREE from "three";
import { INK } from "../puppet";
import type { Actor, V3 } from "../direct";

const obj = (build: (g: THREE.Group) => void, at: V3): Actor => ({ at, noShadow: true, custom: () => {
  const g = new THREE.Group(), trash: { dispose: () => void }[] = [];
  build(g);
  g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.renderOrder = o.userData.order ?? 5; trash.push(m.geometry, m.material as THREE.Material); } });
  g.userData.free = () => trash.forEach((d) => d.dispose());
  return g; } });
const flat = (c: string, side: THREE.Side = THREE.FrontSide) => new THREE.MeshBasicMaterial({ color: c, side, toneMapped: false });
const add = (g: THREE.Group, geo: THREE.BufferGeometry, p: V3, c: string, line = 0.012, r: V3 = [0, 0, 0]) => {
  const m = new THREE.Mesh(geo, flat(c)); m.position.set(...p); m.rotation.set(...r); g.add(m);
  if (line) { geo.computeBoundingBox(); const s = geo.boundingBox!.getSize(new THREE.Vector3()), o = new THREE.Mesh(geo.clone(), flat(INK, THREE.BackSide)); o.position.set(...p); o.rotation.set(...r);
    o.scale.set(1 + (2 * line) / Math.max(s.x, 0.02), 1 + (2 * line) / Math.max(s.y, 0.02), 1 + (2 * line) / Math.max(s.z, 0.02)); g.add(o); } };
const box = (g: THREE.Group, w: number, h: number, d: number, p: V3, c: string, line = 0.012) => add(g, new THREE.BoxGeometry(w, h, d), p, c, line);
const ball = (g: THREE.Group, r: number, p: V3, c: string, line = 0.012) => add(g, new THREE.SphereGeometry(r, 24, 18), p, c, line);
const cyl = (g: THREE.Group, r: number, h: number, p: V3, c: string, rot: V3 = [0, 0, 0], line = 0.012, r2 = r) => add(g, new THREE.CylinderGeometry(r2, r, h, 24), p, c, line, rot);
const v = (a: V3, x: number, y: number, z = 0): V3 => [a[0] + x, a[1] + y, a[2] + z];

export const strip = (at: V3): Actor => obj((g) => {
  box(g, 0.5, 0.09, 0.17, v(at, 0, 0.06), "#F4F1FF");
  for (const x of [-0.14, 0, 0.14]) box(g, 0.07, 0.012, 0.08, v(at, x, 0.112), "#4A4470");
  box(g, 0.05, 0.03, 0.06, v(at, 0.215, 0.12), "#E5382E");
}, at);
export const cable = (pts: V3[], plug = true): Actor => obj((g) => {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 60, 0.019, 10), flat(INK)));
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 60, 0.01, 10), flat("#FFD93B")));
  if (plug) box(g, 0.07, 0.07, 0.07, pts[pts.length - 1], "#FFFFFF");
}, pts[pts.length - 1]);
/** the samosa shop: a table, a cloth, samosas and a price board. n = samosas left */
export const stall = (at: V3, n = 7): Actor => obj((g) => {
  box(g, 1.15, 0.07, 0.45, v(at, 0, 0.62), "#C98A4B");
  for (const x of [-0.5, 0.5]) box(g, 0.07, 0.6, 0.35, v(at, x, 0.3), "#8A5A30");
  box(g, 0.8, 0.26, 0.02, v(at, 0, 0.44, 0.24), "#FF5A4A");
  cyl(g, 0.3, 0.025, v(at, 0, 0.67), "#E9E6F5");
  for (let i = 0; i < n; i++) add(g, new THREE.ConeGeometry(0.075, 0.12, 3), v(at, -0.2 + (i % 4) * 0.13, 0.74 + Math.floor(i / 4) * 0.09, (i % 2) * 0.06), "#E8A33D", 0.01, [0, i * 0.7, 0]);
}, at);
export const samosa = (at: V3): Actor => obj((g) => add(g, new THREE.ConeGeometry(0.085, 0.13, 3), at, "#E8A33D", 0.012), at);
export const bicycle = (at: V3, roll = 0): Actor => obj((g) => {
  for (const x of [-0.36, 0.36]) { add(g, new THREE.TorusGeometry(0.22, 0.03, 10, 36), v(at, x, 0.25), "#35304F", 0.012);
    for (let i = 0; i < 4; i++) add(g, new THREE.BoxGeometry(0.4, 0.012, 0.012), v(at, x, 0.25), "#C9C4E0", 0, [0, 0, roll + (i * Math.PI) / 4]); }
  const bar = (x: number, y: number, len: number, a: number) => cyl(g, 0.022, len, v(at, x, y), "#E5382E", [0, 0, a]);
  bar(-0.18, 0.36, 0.42, -1.0); bar(0.02, 0.4, 0.46, 0.35); bar(-0.06, 0.53, 0.46, Math.PI / 2); bar(0.24, 0.43, 0.46, -0.45);
  box(g, 0.16, 0.05, 0.09, v(at, -0.18, 0.62), "#35304F"); box(g, 0.05, 0.05, 0.22, v(at, 0.15, 0.67), "#35304F");
}, at);
export const balloon = (at: V3, s = 1): Actor => obj((g) => { ball(g, 0.16 * s, at, "#FF4F7B"); add(g, new THREE.ConeGeometry(0.035 * s, 0.05 * s, 10), v(at, 0, -0.175 * s), "#FF4F7B", 0.008); }, at);
export const burst = (at: V3, k: number): Actor => obj((g) => { for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283; box(g, 0.1, 0.035, 0.02, v(at, Math.cos(a) * (0.08 + k * 0.3), Math.sin(a) * (0.08 + k * 0.3)), i % 2 ? "#FF4F7B" : "#FFD93B", 0.008); } }, at);
export const powerbank = (at: V3): Actor => obj((g) => { box(g, 0.13, 0.22, 0.05, at, "#3A3F6B"); for (let i = 0; i < 4; i++) box(g, 0.018, 0.018, 0.005, v(at, -0.036 + i * 0.024, -0.07, 0.03), "#6B6890", 0); box(g, 0.06, 0.06, 0.005, v(at, 0, 0.03, 0.03), "#FFD93B", 0); }, at);
export const medal = (at: V3): Actor => obj((g) => { for (const s of [-1, 1]) add(g, new THREE.BoxGeometry(0.035, 0.2, 0.01), v(at, s * 0.045, 0.09), "#E5382E", 0.007, [0, 0, -s * 0.45]); cyl(g, 0.085, 0.025, at, "#FFC21A", [Math.PI / 2, 0, 0]); cyl(g, 0.05, 0.03, at, "#FFE27A", [Math.PI / 2, 0, 0], 0); }, at);
export const toothbrush = (at: V3, buzz = 0): Actor => obj((g) => { const p = v(at, buzz, 0); box(g, 0.04, 0.26, 0.04, p, "#37C6D0"); box(g, 0.05, 0.07, 0.04, v(p, 0, 0.16), "#FFFFFF"); box(g, 0.04, 0.05, 0.03, v(p, 0, 0.165, 0.035), "#9AD8FF"); }, at);
export const camera = (at: V3): Actor => obj((g) => { box(g, 0.24, 0.16, 0.09, at, "#35304F"); cyl(g, 0.055, 0.06, v(at, 0, 0, 0.07), "#6B6890", [Math.PI / 2, 0, 0]); box(g, 0.07, 0.05, 0.05, v(at, -0.06, 0.1), "#E9E6F5"); }, at);
export const cloud = (at: V3, s = 1): Actor => obj((g) => { for (const [x, y, r] of [[-0.35, 0, 0.22], [0, 0.1, 0.32], [0.35, 0, 0.24], [0.08, -0.06, 0.26]] as const) ball(g, r * s, v(at, x * s, y * s), "#C9D2EA", 0.018); }, at);
export const sunny = (at: V3): Actor => obj((g) => { ball(g, 0.24, at, "#FFD93B", 0.018); for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283; add(g, new THREE.BoxGeometry(0.16, 0.05, 0.03), v(at, Math.cos(a) * 0.4, Math.sin(a) * 0.4), "#FFB01F", 0.01, [0, 0, a]); } }, at);

/** THE BEDROOM: its own little box, high above the yard. floor at O[1]. on = the wall switch */
export const ROOM: V3 = [0, 20, 0];
export const bedroom = (on: boolean): Actor => obj((g) => {
  const O = ROOM;
  box(g, 7, 0.1, 6, v(O, 0, -0.06, 0), "#C48A5C", 0); for (let i = -6; i < 7; i++) box(g, 0.012, 0.005, 6, v(O, i * 0.5, -0.006, 0), "#A66F45", 0);
  box(g, 7, 4.4, 0.1, v(O, 0, 2.2, -1.5), "#F6D9A8", 0); box(g, 0.1, 4.4, 6, v(O, -3.5, 2.2, 0), "#EBC58F", 0); box(g, 0.1, 4.4, 6, v(O, 3.5, 2.2, 0), "#EBC58F", 0);
  box(g, 1.25, 1.05, 0.06, v(O, -1.4, 1.75, -1.44), "#1F7A7A"); box(g, 1.08, 0.9, 0.02, v(O, -1.4, 1.75, -1.4), "#9FD4FF", 0); box(g, 0.05, 0.9, 0.02, v(O, -1.4, 1.75, -1.38), "#1F7A7A", 0); ball(g, 0.13, v(O, -1.15, 1.95, -1.39), "#FFE27A", 0);
  box(g, 0.34, 0.44, 0.04, v(O, 1.25, 1.2, -1.43), "#FFFFFF"); box(g, 0.12, 0.18, 0.04, v(O, 1.25, on ? 1.24 : 1.16, -1.4), on ? "#3DB54A" : "#E5382E");
  box(g, 1.5, 0.75, 0.12, v(O, -0.1, 0.72, -0.75), "#8A4B2E");                                   // head board
  box(g, 0.5, 0.72, 0.5, v(O, 0.95, 0.36, 0.28), "#A9683F");                                      // bedside table
}, [ROOM[0], ROOM[1], ROOM[2] - 2]);
/** the blanket, in front of the one in the bed */
export const blanket = (top = 0.62): Actor => { const a = obj((g) => {
  box(g, 1.5, top, 0.1, v(ROOM, -0.1, top / 2, 0.3), "#3F78C9"); box(g, 1.52, 0.11, 0.14, v(ROOM, -0.1, top, 0.31), "#F4F1FF"); for (let i = -3; i < 4; i++) box(g, 0.05, top - 0.14, 0.005, v(ROOM, -0.1 + i * 0.2, (top - 0.1) / 2, 0.36), "#5A93E0", 0);
}, [ROOM[0], ROOM[1], ROOM[2] + 0.3]); return a; };
/** the phone on the bedside table, charging: a green battery on its screen */
export const phone = (at: V3): Actor => obj((g) => { box(g, 0.24, 0.42, 0.04, at, "#35304F"); box(g, 0.2, 0.36, 0.005, v(at, 0, 0, 0.024), "#9FD4FF", 0); box(g, 0.12, 0.07, 0.005, v(at, 0, 0.02, 0.029), "#3DB54A"); box(g, 0.02, 0.03, 0.005, v(at, 0.07, 0.02, 0.029), "#3DB54A", 0); }, at);
