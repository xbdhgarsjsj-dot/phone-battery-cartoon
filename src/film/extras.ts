// The charger of this film: a power strip on the grass and a cable from it to the badge on the hoodie. Real 3D, with the purple line of the characters.
import * as THREE from "three";
import { INK } from "../puppet";
import type { Actor, V3 } from "../direct";

const obj = (build: (g: THREE.Group) => void, at: V3): Actor => ({ at, noShadow: true, custom: () => {
  const g = new THREE.Group(), trash: { dispose: () => void }[] = [];
  build(g);
  g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.renderOrder = 90; trash.push(m.geometry, m.material as THREE.Material); } });
  g.userData.free = () => trash.forEach((d) => d.dispose());
  return g; } });
const flat = (c: string, side: THREE.Side = THREE.FrontSide) => new THREE.MeshBasicMaterial({ color: c, side, toneMapped: false });
const box = (g: THREE.Group, w: number, h: number, d: number, p: V3, c: string) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), flat(c)); m.position.set(...p); g.add(m);
  const o = new THREE.Mesh(new THREE.BoxGeometry(w + 0.022, h + 0.022, d + 0.022), flat(INK, THREE.BackSide)); o.position.set(...p); g.add(o); };

/** the power strip, lying on the grass, with its red switch */
export const strip = (at: V3): Actor => obj((g) => {
  box(g, 0.5, 0.09, 0.17, [at[0], at[1] + 0.06, at[2]], "#F4F1FF");
  for (const x of [-0.14, 0, 0.14]) box(g, 0.07, 0.012, 0.08, [at[0] + x, at[1] + 0.112, at[2]], "#4A4470");
  box(g, 0.05, 0.03, 0.06, [at[0] + 0.215, at[1] + 0.12, at[2]], "#E5382E");
}, at);
/** a cable through the points, with a white plug on its last point */
export const cable = (pts: V3[], plug = true): Actor => obj((g) => {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 60, 0.019, 10), flat(INK)));
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 60, 0.01, 10), flat("#FFD93B")));
  if (plug) box(g, 0.07, 0.07, 0.07, pts[pts.length - 1], "#FFFFFF");
}, pts[pts.length - 1]);
