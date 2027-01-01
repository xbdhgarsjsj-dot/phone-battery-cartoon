// THE FILM: "What if your phone battery was your own energy?" One line of the script = one shot, long lines get a second angle.
import { act, live, push, say, still, type Key } from "../anim";
import { sec, shot, to, type Actor, type Cam, type Cut, type Film, type Script, type V3 } from "../direct";
import { amazed, idle, WOW } from "../gestures";
import { clockFace, dust, phoneInsert } from "../inserts";
import { pose, stance, type Pose, type Spec } from "../puppet";
import { holding, palm, sit, spot, thing, walkTo, wave, point } from "../acting";
import { close, insert, medium, wide, type Framed } from "../shots";
import { CLASSMATE, FRIEND, GROWN_UP, HERO, KID, MUM, NEWSMAN, PRINCIPAL, UNCLE } from "./cast";
import * as X from "./extras";
import json from "./script.json";
const S = json as Script;
const L = (i: number) => (i >= S.lines.length ? sec(S.seconds) : Math.max(0, sec(S.lines[i].t) - 2));

// PLACES
const H: V3 = [-4.2, 0, 13], F: V3 = [-3.12, 0, 12.85], FL: V3 = [-5.6, 0, 12.75], R: V3 = [-2.15, 0, 12.5], STRIP: V3 = [-4.95, 0, 13.35];
const R0 = X.ROOM, BED: V3 = [R0[0] - 0.1, R0[1], R0[2] - 0.15];

// HOW HE FEELS
type Mood = "flat" | "smile" | "tired" | "dead" | "shut" | "sad" | "wow" | "brow" | "happy";
const FACE: Record<Mood, NonNullable<Pose["face"]>> = {
  flat: { lid: 0.4, mouth: "rest" }, smile: { lid: 0.3, mouth: "smile" }, happy: { lid: 1, mouth: "smile" }, tired: { lid: 0.62, mouth: "line" }, dead: { lid: 0.78, mouth: "line" },
  shut: { lid: 1, mouth: "line" }, sad: { lid: 0.35, mouth: "sad", browL: { h: 0.06, r: 14 }, browR: { h: 0.06, r: 14 } }, wow: { ...WOW }, brow: { lid: 0.62, mouth: "line", browL: { h: 0.17, r: 14 } },
};

// PEOPLE
const clampYaw = (y: number) => Math.sign(y || 1) * Math.min(52, Math.max(20, Math.abs(y)));
type Mouths = Parameters<typeof say>[2];
const talk = (from: number, n = 36, step = 5): Mouths => { const o: Mouths = []; for (let f = from + 2, i = 0; f < from + n; f += step, i++) o.push([f, i % 2 ? "half" : "open"]); o.push([from + n, "rest"]); return o; };
let T0 = 0;   // first frame of the shot being drawn
const person = (f: number, c: Cam, spec: Spec, at: V3, look: V3, keys: Key[] = [], mouth: Mouths = [], extra: Pose = {}): Actor => {
  const seed = spec.name.length % 5, o = { spec, at, pose: say(live(act(pose({ yaw: clampYaw(to(at, c, look)), face: { lid: 0.2 }, ...extra }), [...idle(seed, f - (f % 90), f - (f % 90) + 40), ...keys.map((k) => (k.at >= 0 && k.at < 200 && T0 > 200 ? { ...k, at: k.at + T0 } : k))], f), f, seed, [(f - (f % 120)) + 30 + seed * 11]), f, mouth.map(([a, m]): Mouths[number] => [a < 200 && T0 > 200 ? a + T0 : a, m])) };
  return at[1] > 15 ? { ...o, on: "the bedroom floor", noShadow: true } : o; };
type Me = { mood?: Mood; yaw?: number; keys?: Key[]; mouth?: Mouths; sit?: boolean; arms?: Pose; at?: V3; h?: number };
const me = (f: number, yaw: number, o: Me = {}): Actor => {
  const face = FACE[o.mood ?? "flat"], at = o.at ?? H, y = o.yaw ?? yaw;
  const base = o.sit ? pose({ yaw: y, face }) : o.arms ? pose({ ...o.arms, yaw: y, face }) : stance(HERO)({ yaw: y, face });
  const rel = (o.keys ?? []).map((k) => (k.at > -20 && k.at < 200 ? { ...k, at: k.at + T0 } : k));
  const keys: Key[] = [...(o.sit ? [...sit(HERO, -200, { seat: 0, side: 1 }), { at: -150, d: 5, p: { yaw: y } }] : []), ...rel];
  const a: Actor = { spec: HERO, at, h: o.h, pose: say(live(act(base, keys, f), f, 0, [(f - (f % 100)) + 55]), f, (o.mouth ?? []).map(([a, m]): Mouths[number] => [a < 200 ? a + T0 : a, m])) };
  return at[1] > 15 ? { ...a, on: "the bedroom floor", noShadow: true } : a; };
const nod = (at: number): Key[] => [{ at, d: 6, p: { headTilt: 8 } }, { at: at + 9, d: 8, p: { headTilt: -3 } }];
const no = (at: number): Key[] => [{ at, d: 4, p: { headYaw: -22 } }, { at: at + 5, d: 4, p: { headYaw: 20 } }, { at: at + 10, d: 5, p: { headYaw: 0 } }];
const look = (at: number, x: number, y = 0): Key[] => [{ at, d: 6, p: { face: { gaze: [x, y] } } }];
const wow = (at: number): Key[] => [{ at, d: 6, over: 0.07, p: { face: { ...WOW }, head: [0, 0.04] } }];
const raise = (at: number): Key[] => [{ at, d: 10, over: 0.08, p: { face: { browL: { h: 0.17, r: 14 } } } }];
const holdPhone = (s: Spec, side: 1 | -1 = -1) => ({ [side > 0 ? "armL" : "armR"]: { to: [side * 0.55, s.body.sh - 0.15], bend: -side, hand: "grip", front: true, hold: { name: "phone", scale: 0.75, rot: 0, text: "0%" } } }) as Pose;
const reachOut = (s: Spec, side: 1 | -1): Pose => ({ [side > 0 ? "armL" : "armR"]: palm(s, side, [side * 0.95, s.body.sh - 0.25], side * 90, "palmUp") });
const hand = (a: Actor, c: Cam, side: 1 | -1 = 1, dx = 0.95, dy = -0.15): V3 => spot({ at: a.at, h: a.h ?? a.spec!.heightM, spec: a.spec! }, c, [side * dx, a.spec!.body.sh + dy], 0.16);
const badge = (a: Actor, c: Cam): V3 => spot({ at: a.at, h: 1.4, spec: HERO }, c, [0.12, HERO.body.sh - 0.42], 0.14);
const plugged = (a: Actor, c: Cam): Actor[] => { const b = badge(a, c), s: V3 = [STRIP[0] + 0.24, 0.1, STRIP[2]]; return [X.strip(STRIP), X.cable([s, [s[0] + 0.25, 0.03, s[2] + 0.12], [b[0] - 0.08, 0.28, b[2] + 0.1], b])]; };

// SHOT BUILDERS. f = frame of the film, t0 = first frame of this shot
type What = (f: number, c: Cam, y: number, t0: number) => Actor[];
type Size = "close" | "full" | "insert" | "wide";
type Def = { name: string; size: Size; F: Framed; what: What; more?: object };
const who = { at: H, h: 1.4 }, sitting = { at: H, h: 1.15, heads: 2.16 };
const D = (name: string, size: Size, F_: Framed, what: What, more: object = {}): Def => ({ name, size, F: F_, what, more });
const person_ = (s: Spec, at: V3) => ({ at, h: s.heightM, heads: s.H });
const CU = (o: Me = {}, side: 1 | -1 = 1): Def => D("close on you", "close", close(o.sit ? sitting : o.at ? { at: o.at, h: 1.4 } : who, { side, from: side * 6 }), (f, c, y, t0) => [me(f, y, o)]);
const MD = (o: Me, other?: (f: number, c: Cam, t0: number) => Actor[], side: 1 | -1 = 1): Def => D("you and one other", "full", medium(o.sit ? sitting : who, { side, from: side * 5 }), (f, c, y, t0) => [me(f, y, o), ...(other ? other(f, c, t0) : [person(f, c, FRIEND, side > 0 ? F : [H[0] - 1.08, 0, F[2]], H)])]);
/** somebody else, waist up */
const P = (s: Spec, keys: (t0: number) => Key[] = () => [], mouth: (t0: number) => Mouths = () => [], other: Spec = CLASSMATE, extra: Pose = {}, side: 1 | -1 = -1): Def =>
  D(s.name, "full", s.H > 3 ? wide(person_(s, F), { room: 1.25, side }) : medium(person_(s, F), { side, from: -side * 6 }), (f, c, y, t0) => [person(f, c, s, F, H, keys(t0), mouth(t0), extra), person(f, c, other, [F[0] + side * (s.H > 3 ? 1.25 : 1.05), 0, F[2] - 0.2], F)]);
const WD = (what: What, o: { room?: number; from?: number; side?: 1 | -1 } = {}, more: object = {}): Def => D("the yard", "wide", wide(who, { room: 2.25, ...o }), what, more);
const INS = (name: string, p: V3, size: number, what: What, from = 10, more: object = {}): Def => D(name, "insert", insert(p, size, { from }), what, more);
const CAM = (name: string, size: Size, pos: V3, lk: V3, fov: number, what: What, more: object = {}): Def => D(name, size, { cam: { pos, look: lk, fov }, yaw: 32 }, what, more);
const ROOMSHOT = (name: string, size: Size, pos: V3, lk: V3, fov: number, what: What, on = true, more: object = {}): Def => CAM(name, size, [R0[0] + pos[0], R0[1] + pos[1], R0[2] + pos[2]], [R0[0] + lk[0], R0[1] + lk[1], R0[2] + lk[2]], fov, (f, c, y, t0) => [X.bedroom(on), ...what(f, c, y, t0)], more);
/** running past: he is on the move for the whole shot, the camera goes with him */
const RUN = (z: number, x0: number, dir: 1 | -1, cheer?: Spec, wx = 0.9): Def => D("you run", "wide", { cam: { pos: [x0, 1.15, z + 4.6], look: [x0, 0.75, z], fov: 42 }, yaw: dir * 60 }, (f, c, _y, t0) => {
  const w = walkTo(f, c, { spec: HERO, h: 1.4 }, [x0 - dir * 1.6, 0, z], [x0 + dir * 30, 0, z], t0, stance(HERO)({ yaw: dir * 60 }), { leave: true, cycle: 6 });
  const s = f - t0, a = w.pose;
  return [...dust([w.at[0] - dir * 0.6, 0, z], 1.4, s % 9), { spec: HERO, at: w.at, pose: live({ ...a, lean: dir * 20, armL: { ...a.armL, a: 24, a2: 10, f2: (a.armL?.f ?? 0) + 95, hand: "fist" }, armR: { ...a.armR, a: 24, a2: 10, f2: (a.armR?.f ?? 0) + 95, hand: "fist" }, face: { ...FACE.smile } }, f, 0, []) },
    person(f, c, cheer ?? FRIEND, [x0 + wx, 0, z - 1.1], w.at, wow(t0 + 8), [[t0 + 8, "o"]])];
});

// THE SHOT LIST, in the order of the script
const ball = (a: Actor, c: Cam) => thing("ball", hand(a, c, 1, 0.9, -0.5), 0.9);
const cu = (mood: Mood, o: Me = {}, side: 1 | -1 = 1) => CU({ mood, ...o }, side);
const sat = { sit: true } as Me;
const LIST: (Def | Def[] | null)[] = [
  // 0-3 the rule
  CU({}), MD({ mood: "smile" }), cu("tired", {}, -1), [MD({}, (f, c, t0) => [person(f, c, FRIEND, F, H, no(t0 + 12))]), cu("flat")],
  // 4-12 morning
  ROOMSHOT("the alarm", "wide", [0.2, 1.5, 4.4], [0, 0.85, 0], 42, (f, c) => [me(f, 0, { at: BED, yaw: 10, mood: "shut" }), X.blanket(0.78), X.phone([R0[0] + 0.95, R0[1] + 0.94, R0[2] + 0.3])]),
  [ROOMSHOT("eyes open", "close", [0.15, 1.35, 2.2], [-0.1, 1.05, -0.15], 34, (f, c, _y, t0) => [me(f, 12, { at: BED, mood: "shut", keys: [{ at: t0 + 12, d: 4, p: { face: { ...WOW, mouth: "smile" } } }] }), X.blanket(0.6)]), ROOMSHOT("full charge", "full", [-0.3, 1.4, 3.2], [-0.1, 0.95, 0], 38, (f, c) => [me(f, -14, { at: BED, mood: "smile" }), X.blanket(0.55)])],
  ROOMSHOT("never before", "close", [-0.5, 1.3, 2.4], [-0.15, 1.05, -0.15], 34, (f, c, _y, t0) => [me(f, -24, { at: BED, mood: "smile", keys: look(t0 + 10, -0.8, 0.5) }), X.blanket(0.6)]),
  ROOMSHOT("you launch", "wide", [0.6, 1.4, 4.6], [0.4, 0.9, 0], 44, (f, c, _y, t0) => { const k = Math.max(0, f - t0 - 30), x = -0.1 + k * 0.11; return [...dust([R0[0] - 0.1, R0[1], R0[2] + 0.5], 1.4, f - t0 - 30), me(f, 55, { at: [R0[0] + x, R0[1], R0[2] + (k ? 0.75 : -0.15)], mood: "smile", keys: [{ at: t0 + 30, d: 4, p: { lean: 20 } }] }), X.blanket(0.5)]; }),
  ROOMSHOT("brushing", "full", [0.3, 1.25, 3.0], [0.15, 0.95, 0.6], 36, (f, c, y) => { const a = me(f, 22, { at: [R0[0], R0[1], R0[2] + 0.6], mood: "smile", arms: reachOut(HERO, 1) }); return [a, X.toothbrush(hand(a, c, 1, 0.5, 0.12), Math.sin(f * 2.4) * 0.06)]; }),
  ROOMSHOT("breakfast", "full", [-0.3, 1.25, 3.0], [-0.15, 0.95, 0.6], 36, (f, c, _y, t0) => { const a = me(f, -22, { at: [R0[0], R0[1], R0[2] + 0.6], mood: "smile", mouth: [[t0, "o"], [t0 + 20, "smile"]], arms: reachOut(HERO, -1) }); return [a, ...(f < t0 + 22 ? [X.samosa(hand(a, c, -1, 0.7, 0))] : [])]; }),
  ROOMSHOT("mum asks", "wide", [0, 1.55, 4.6], [0, 1.05, 0], 40, (f, c, _y, t0) => [person(f, c, MUM, [R0[0] + 0.9, R0[1], R0[2] + 0.1], [R0[0] - 1, R0[1], R0[2] + 0.5], point(MUM, t0 + 8, [-1.1, 2.0]), talk(t0 + 6, 40)), me(f, 40, { at: [R0[0] - 0.8, R0[1], R0[2] + 0.4] })]),
  D("already at school", "wide", wide(who, { room: 2.25 }), (f, c, y, t0) => [...dust([H[0] - 0.4, 0, H[2]], 1.4, f - t0), me(f, y, { mood: "smile" }), person(f, c, FRIEND, FL, H, wow(t0 + 6), [[t0 + 6, "o"]])]),
  ROOMSHOT("mum, still", "full", [0.2, 1.4, 3.6], [0.15, 1.15, 0.4], 38, (f, c, _y, t0) => [person(f, c, MUM, [R0[0] + 0.15, R0[1], R0[2] + 0.5], [R0[0] - 1, R0[1], R0[2] + 0.5], look(t0 + 30, -1), talk(t0 + 20, 20, 8))]),
  // 13-21 the yard
  RUN(13.6, -5.4, 1), [RUN(11.2, -8.6, 1, CLASSMATE, 3.2), RUN(13.6, -3.6, -1)],
  MD({}, undefined) && P(FRIEND, (t0) => [{ at: t0 + 2, d: 5, p: { headYaw: -24, face: { gaze: [-1, 0] } } }, { at: t0 + 24, d: 5, p: { headYaw: 24, face: { gaze: [1, 0] } } }, { at: t0 + 48, d: 5, p: { headYaw: 0, face: { ...WOW } } }]),
  INS("the cat", [-5.9, 0.3, 14.2], 0.62, (f, c, y, t0) => [{ cat: { shock: f > t0 + 14 ? 1 : 0, look: [0.4, 0] }, at: [-5.9, 0, 14.2], h: 0.62 }]),
  CAM("the flag", "wide", [-7.4, 1.5, 19.5], [-8.6, 2.5, 9.5], 52, (f, c) => [person(f, c, CLASSMATE, [-7.0, 0, 13.6], [-9.2, 4, 9.5], [], [], { headTilt: -8, face: { gaze: [0, 1] } })]),
  [INS("the ball on the roof", [1.75, 4.25, 2.86], 0.62, () => [], -12), CAM("you look up", "full", [-3.6, 0.9, 16.4], [-4.0, 1.15, 13], 38, (f, c) => [me(f, 24, { keys: [{ at: 0, d: 1, p: { headTilt: -10, face: { gaze: [0.6, 1] } } }] }), person(f, c, FRIEND, F, H, [], [], { face: { gaze: [0, 1] } })])],
  D("you bring it down", "full", medium(who, { from: 8 }), (f, c, y) => [me(f, y, { mood: "smile", arms: { armL: holding({ spec: HERO, h: 1.4 }, "ball", 1) } }), person(f, c, FRIEND, F, H, wow(0), [[0, "shock"]])], { stuck: false }),
  WD((f, c, y, t0) => [me(f, y, { mood: "smile" }), person(f, c, FRIEND, FL, H, amazed(FRIEND, t0 + 2, 0.4, 5), [[t0 + 2, "open"]]), person(f, c, CLASSMATE, [-3.0, 0, 12.7], H, amazed(CLASSMATE, t0 + 7, -0.4, 5), [[t0 + 7, "open"]]), person(f, c, GROWN_UP, R, H, nod(t0 + 12))], {}, { stuck: false }),
  cu("happy", { keys: nod(0) }),
  // 22-30 jobs
  WD((f, c, y, t0) => [me(f, y, { mood: "smile" }), person(f, c, FRIEND, FL, H, nod(t0 + 10)), person(f, c, CLASSMATE, [-3.0, 0, 12.7], H)], { side: -1 }),
  MD({}, (f, c, t0) => [person(f, c, CLASSMATE, F, H, point(CLASSMATE, t0 + 10, [-0.9, 1.2]), talk(t0, 30))]),
  P(FRIEND, (t0) => point(FRIEND, t0 + 6, [-0.9, 0.9]), (t0) => talk(t0, 26)),
  MD({ mood: "smile", arms: { armL: holding({ spec: HERO, h: 1.4 }, "ball", 1) } }),
  D("push my bicycle", "wide", wide(who, { room: 2.1 }), (f, c, y, t0) => [me(f, y), X.bicycle([-3.15, 0, 13.25]), person(f, c, CLASSMATE, [-2.35, 0, 12.7], H, point(CLASSMATE, t0 + 8, [-1, 0.8]), talk(t0, 26))]),
  CAM("you push the rider too", "wide", [-3.4, 1.2, 18], [-3.4, 0.8, 13], 44, (f, c, _y, t0) => { const x = -5.4 + Math.max(0, f - t0) * 0.075; return [...dust([x - 0.9, 0, 13], 1.4, (f - t0) % 9), me(f, 60, { at: [x, 0, 13], mood: "smile", keys: [{ at: t0 - 8, d: 4, p: { lean: 22 } }], arms: reachOut(HERO, 1) }), X.bicycle([x + 0.95, 0, 13], -f * 0.5), person(f, c, CLASSMATE, [x + 1.7, 0, 13], [x, 0, 13], wow(t0), [[t0, "shock"]])]; }),
  P(GROWN_UP, (t0) => point(GROWN_UP, t0 + 6, [-1, 2.6]), (t0) => talk(t0, 24)),
  WD((f, c, y, t0) => [me(f, f < t0 + 20 ? y : y, { mood: "smile", keys: [{ at: t0 + 2, d: 4, p: { head: [0, 0.05], squash: 1.04 } }] }), person(f, c, FRIEND, FL, H, amazed(FRIEND, t0 + 14, 0.4, 0), [[t0 + 14, "shock"]]), person(f, c, CLASSMATE, [-3.0, 0, 12.7], H, amazed(CLASSMATE, t0 + 19, -0.4, 5), [[t0 + 19, "open"]]), person(f, c, GROWN_UP, R, H, wow(t0 + 24))]),
  P(PRINCIPAL, (t0) => no(t0 + 12), (t0) => talk(t0 + 2, 50), KID),
  // 31-34 the number drops
  MD({ mood: "flat" }), cu("tired", {}, -1), MD({ mood: "flat", keys: no(20) }, undefined, -1), cu("tired", { keys: look(0, 0, -0.6) }),
  // 35-49 everyone's charger
  P(FRIEND, (t0) => wow(t0 + 6), (t0) => [[t0 + 6, "o"]]),
  D("they touch you", "full", medium(who, { from: 4 }), (f, c, y, t0) => [me(f, y, { mood: "flat" }), person(f, c, FRIEND, [H[0] + 0.86, 0, 12.9], H, [], [[t0 + 8, "smile"]], { armR: palm(FRIEND, -1, [-1.05, FRIEND.body.sh - 0.35], -90, "open") })]),
  WD((f, c, y, t0) => [me(f, y), person(f, c, FRIEND, [-3.15, 0, 12.9], H), person(f, c, CLASSMATE, [-2.35, 0, 12.6], H, wow(t0 + 10)), person(f, c, KID, [-1.6, 0, 12.3], H)]),
  D("friends of friends", "wide", wide(who, { room: 2.4 }), (f, c, y, t0) => [me(f, y, { mood: "flat" }), person(f, c, FRIEND, [-3.15, 0, 12.9], H, nod(t0 + 6)), person(f, c, CLASSMATE, [-2.35, 0, 12.6], H, nod(t0 + 30)), person(f, c, KID, [-5.4, 0, 12.8], H, wave(KID, t0 + 45, 1, 2))]),
  [P(UNCLE, (t0) => wave(UNCLE, t0 + 10, -1, 3), () => [], FRIEND), cu("flat", { keys: look(0, 1, 0.4) })],
  P(UNCLE, (t0) => [], () => [], KID, { ...holdPhone(UNCLE, -1), ...holdPhone(UNCLE, 1) }),
  D("a toothbrush", "insert", insert([-3.0, 1.0, 12.9], 0.34, { from: 6 }), (f) => [X.toothbrush([-3.0, 1.0, 12.9], Math.sin(f * 2.6) * 0.012)]),
  WD((f, c, y) => [me(f, y), person(f, c, UNCLE, R, H)], { room: 2.1 }),
  P(UNCLE, (t0) => nod(t0 + 30), (t0) => talk(t0, 40), FRIEND, { face: { lid: 0.2, mouth: "smile" } }),
  cu("tired"),
  WD((f, c, y, t0) => [me(f, y, { mood: "smile" }), X.stall([H[0] + 0.05, 0, H[2] + 0.35], 7), person(f, c, FRIEND, FL, H, wow(t0 + 6)), person(f, c, UNCLE, R, H)]),
  D("one samosa", "full", medium(who, { from: 6 }), (f, c, y, t0) => [me(f, y, { mood: "smile" }), X.stall([H[0] + 0.25, 0, H[2] + 0.4], 7), person(f, c, FRIEND, [H[0] + 1.15, 0, 12.9], H, nod(t0 + 20))]),
  INS("two samosas", [H[0], 0.72, H[2] + 0.35], 0.6, (f, c, y, t0) => [X.stall([H[0], 0, H[2] + 0.35], f < t0 + 30 ? 6 : 4)]),
  WD((f, c, y, t0) => [me(f, y, { mood: "smile" }), X.stall([H[0] + 0.05, 0, H[2] + 0.35], 3), person(f, c, CLASSMATE, [-3.0, 0, 12.7], H, nod(t0 + 8)), person(f, c, UNCLE, R, H, nod(t0 + 14)), person(f, c, KID, [-5.4, 0, 12.8], H)]),
  D("you shrink", "full", medium(who, { from: -6 }), (f, c, y, t0) => [me(f, y, { mood: "dead", h: 1.4 - 0.22 * Math.min(1, Math.max(0, (f - t0 - 6) / 30)) }), person(f, c, FRIEND, F, H, wow(t0 + 20), [[t0 + 20, "o"]])]),
  // 50-62 history
  CAM("the clock", "insert", [-1.5, 5.75, 6.3], [0.05, 7.0, 1.8], 36, (f) => [clockFace([-0.12, 6.94, 2.3], f / 30)]),
  WD((f, c, y) => [me(f, y), person(f, c, GROWN_UP, R, H), person(f, c, FRIEND, FL, R), person(f, c, CLASSMATE, [-3.0, 0, 12.7], R)], { from: -10 }),
  cu("tired", {}, -1),
  CAM("like a grandfather", "wide", [-3.5, 1.15, 17.4], [-3.8, 0.8, 13], 40, (f, c, _y, t0) => { const w = walkTo(f, c, { spec: HERO, h: 1.4 }, [-5.2, 0, 13.2], [-2.5, 0, 13.2], t0 - 10, pose({ yaw: 55, lean: 13, face: FACE.tired }), { leave: true, cycle: 44 }); return [{ spec: HERO, at: w.at, pose: live({ ...w.pose, lean: 14, head: [0.05, -0.07] }, f, 0, []) }, person(f, c, CLASSMATE, [-2.3, 0, 12.2], w.at, nod(t0 + 20))]; }),
  P(GROWN_UP, (t0) => point(GROWN_UP, t0 + 14, [-1.2, 1.7]), (t0) => talk(t0, 66)),
  cu("tired", { keys: [{ at: 0, d: 8, p: { head: [0, -0.02] } }] }),
  MD({ mood: "tired", keys: [{ at: 0, d: 20, p: { lean: 5, head: [0, -0.04] } }] }),
  [P(GROWN_UP, (t0) => wave(GROWN_UP, t0 + 20, -1, 2), (t0) => talk(t0, 60), FRIEND), cu("wow")],
  D("half gone", "full", medium(who, { from: -8 }), (f, c, y, t0) => [me(f, y, { mood: "dead", keys: [{ at: t0 + 4, d: 8, p: { lean: 9, head: [0.04, -0.08], headTilt: 10 } }] }), person(f, c, FRIEND, F, H, wow(t0 + 12), [[t0 + 12, "o"]])]),
  P(GROWN_UP, () => [], (t0) => talk(t0, 30)),
  [MD({ mood: "sad", arms: { armL: palm(HERO, 1, [0.04, HERO.body.sh - 0.35], 0, "palmUp"), armR: palm(HERO, -1, [-0.04, HERO.body.sh - 0.35], 0, "palmUp") } }, (f, c) => [person(f, c, FRIEND, F, H)]), cu("sad")],
  P(GROWN_UP, (t0) => nod(t0 + 12), () => [[0, "smile"]], CLASSMATE),
  P(GROWN_UP, (t0) => [...point(GROWN_UP, t0 + 4, [-1.2, 2.2]), { at: t0 + 24, d: 8, p: { lean: -8 } }], (t0) => talk(t0, 50, 3), FRIEND),
  // 63-73 ten percent
  cu("dead"),
  MD({ mood: "dead" }, (f, c, t0) => [person(f, c, FRIEND, F, H, [{ at: t0 + 8, d: 8, p: { lean: -5, headTilt: -8 } }])]),
  [cu("dead", { mouth: [[0, "line"]] }, -1), cu("dead", { keys: [{ at: 0, d: 30, p: { head: [0, -0.04] } }] })],
  WD((f, c, y, t0) => [me(f, y, { mood: "dead" }), ...[walkTo(f, c, { spec: CLASSMATE, h: 1.46 }, [-3.0, 0, 12.4], [1.5, 0, 12.4], t0 + 10, pose({ yaw: 50 }), { leave: true, cycle: 16 })].map((w) => ({ spec: CLASSMATE, at: w.at, pose: w.pose })), person(f, c, FRIEND, FL, H)], { side: -1 }),
  [P(FRIEND, (t0) => [{ at: t0 + 20, d: 8, p: { headTilt: 12 } }], (t0) => talk(t0 + 20, 40)), cu("dead")],
  MD({ mood: "shut", keys: [{ at: 8, d: 14, p: { lean: 8, head: [0, -0.06] } }] }),
  cu("tired", { keys: look(0, 0.4, 0.4) }),
  cu("shut", { keys: [{ at: 0, d: 20, p: { head: [0, 0.03], squash: 1.03 } }, { at: 28, d: 16, p: { head: [0, -0.02], squash: 0.98 } }] }),
  [cu("flat", { keys: [{ at: 16, d: 4, p: { face: { lidL: 1 } } }, { at: 36, d: 4, p: { face: { lidL: 0.4 } } }, { at: 44, d: 4, p: { face: { lidR: 1 } } }, { at: 66, d: 4, p: { face: { lidR: 0.4 } } }] }), cu("tired", {}, -1)],
  MD({ mood: "dead" }, (f, c, t0) => [person(f, c, FRIEND, F, H, amazed(FRIEND, t0 + 4, -0.4, 2), [[t0 + 4, "open"], [t0 + 30, "sad"]])]),
  cu("flat", { keys: look(30, 1) }),
  // 74-89 the search
  MD({ mood: "tired", keys: [...look(4, -1), ...look(24, 1)] }),
  [INS("the cat looks away", [-5.9, 0.3, 14.2], 0.62, (f, c, y, t0) => [{ cat: { shock: 0, look: [f < t0 + 20 ? 0.4 : -1, 0] }, at: [-5.9, 0, 14.2], h: 0.62 }]), cu("tired", {}, -1)],
  INS("the cat remembers", [-5.9, 0.34, 14.2], 0.5, (f, c, y, t0) => [{ cat: { shock: 0, look: [-1, -0.4] }, at: [-5.9, 0, 14.2], h: 0.62 }], -6),
  MD({ mood: "tired", arms: { armL: holding({ spec: HERO, h: 1.4 }, "megaphone", 1) } }),
  MD({ mood: "tired", arms: { armL: { to: [0.45, HERO.body.sh + 0.05], bend: -1, hand: "grip", front: true, hold: { name: "megaphone", scale: 0.8, rot: 0 } } }, mouth: talk(0, 30, 8) }, (f, c) => [person(f, c, CLASSMATE, F, H)]),
  D("too heavy", "full", medium(who, { from: -6 }), (f, c, y, t0) => [me(f, y, { mood: "dead", arms: { armL: holding({ spec: HERO, h: 1.4 }, "megaphone", 1) }, keys: [{ at: t0 + 10, d: 14, p: { lean: 12, head: [0.04, -0.08], armL: { a: 8, f: 10, a2: 4, f2: 10, tk: 0 } } }] }), person(f, c, FRIEND, F, H, wow(t0 + 30), [[t0 + 30, "o"]])]),
  CAM("under the flagpole", "wide", [-7.9, 1.2, 15.6], [-8.3, 0.85, 10.8], 42, (f, c) => [me(f, 30, { at: [-8.0, 0, 11.2], sit: true, mood: "tired" }), person(f, c, KID, [-6.9, 0, 11.4], [-8, 0, 11.2])]),
  CAM("a wire from a window", "insert", [-3.4, 1.9, 9.5], [-6.0, 1.55, 3.2], 34, () => [X.cable([[-6.0, 2.6, 3.15], [-5.95, 1.6, 3.5], [-6.05, 0.5, 3.9], [-5.8, 0.06, 4.7]], true)]),
  INS("an extension board", [STRIP[0] + 0.15, 0.1, STRIP[2]], 0.55, () => [X.strip(STRIP), X.cable([[STRIP[0] + 0.24, 0.1, STRIP[2]], [STRIP[0] + 0.5, 0.04, STRIP[2] + 0.12], [STRIP[0] + 0.9, 0.04, STRIP[2] + 0.05]], false)], 20),
  cu("wow", { keys: look(0, -0.6, -0.8) }),
  D("you plug in", "full", medium(who, { from: 4, side: -1 }), (f, c, y, t0) => { const a = me(f, y, { mood: "smile" }); return [a, ...plugged(a, c), person(f, c, FRIEND, [-5.3, 0, 12.85], H, nod(t0 + 10))]; }),
  D("aah", "close", close(who, { side: -1, from: 6 }), (f, c, y) => { const a = me(f, y, { mood: "happy", keys: [{ at: 0, d: 10, p: { headTilt: -9 } }] }); return [a, ...plugged(a, c)]; }),
  WD((f, c, y, t0) => { const a = me(f, y, { mood: "happy" }); return [a, ...plugged(a, c), person(f, c, FRIEND, FL, H, nod(t0 + 10)), person(f, c, CLASSMATE, [-3.0, 0, 12.7], H)]; }),
  [D("charging up", "full", medium(who, { from: -5 }), (f, c, y) => { const a = me(f, y, { mood: "happy", keys: [{ at: 0, d: 20, p: { squash: 1.03 } }] }); return [a, ...plugged(a, c), person(f, c, FRIEND, F, H, look(0, -1))]; }), cu("smile")],
  D("such peace", "close", close(who, { from: 8 }), (f, c, y) => { const a = me(f, y, { mood: "happy", keys: [{ at: 0, d: 30, p: { headTilt: 8 } }] }); return [a, ...plugged(a, c)]; }),
  WD((f, c, y) => { const a = me(f, y, { mood: "happy" }); return [a, ...plugged(a, c), person(f, c, KID, [-3.0, 0, 12.7], H), X.sunny([-5.4, 1.75, 11.8])]; }),
  // 90-101 the friend
  WD((f, c, y, t0) => { const a = me(f, y, { mood: "flat" }); const w = walkTo(f, c, { spec: FRIEND, h: 1.34 }, [-1.2, 0, 12.8], F, t0 + 30, pose({ yaw: -40 }), {}); return [a, ...plugged(a, c), { spec: FRIEND, at: w.at, pose: w.pose }]; }),
  D("a dead phone", "insert", { cam: { pos: [-3.0, 1.35, 16.2], look: [-3.35, 1.15, 12.9], fov: 30 }, yaw: 0, blur: 14, focus: 3.3 }, (f) => [phoneInsert([-3.35, 1.15, 12.9], 0.42, Math.sin(f * 0.9) * 3, 0, FRIEND, "0%")]),
  P(FRIEND, (t0) => [], (t0) => talk(t0, 26), CLASSMATE, { face: { lid: 0.1, mouth: "smile" } }),
  cu("flat", { keys: no(14), mouth: talk(8, 12) }),
  P(FRIEND, (t0) => nod(t0 + 10), (t0) => talk(t0, 38), CLASSMATE, reachOut(FRIEND, -1)),
  cu("flat", { keys: no(0) }, -1),
  P(FRIEND, (t0) => point(FRIEND, t0 + 8, [-1, 1.6]), (t0) => talk(t0, 36), CLASSMATE),
  D("nothing you can do", "full", medium(who, { from: 4, side: 1 }), (f, c, y, t0) => { const a = me(f, y, { mood: "sad" }); return [a, ...plugged(a, c), person(f, c, FRIEND, F, H, [], [[t0, "smile"]])]; }),
  cu("sad", { keys: [{ at: 4, d: 14, p: { head: [0, -0.04] } }] }),
  CAM("the charger goes", "insert", [-4.1, 0.9, 15.6], [-4.55, 0.12, 13.3], 32, (f, c, _y, t0) => { const x = STRIP[0] + 0.3 + Math.min(1, (f - t0) / 24) * 1.6; return [X.strip(STRIP), X.cable([[x, 0.05, STRIP[2]], [x + 0.4, 0.04, STRIP[2] + 0.1], [x + 0.9, 0.05, STRIP[2]]], false), ...dust([x, 0, STRIP[2]], 0.6, f - t0 - 2)]; }),
  P(FRIEND, (t0) => [{ at: t0 + 10, d: 6, p: { headTilt: 10 } }, { at: t0 + 28, d: 6, p: { headTilt: -8 } }], () => [[0, "smile"]], CLASSMATE, holdPhone(FRIEND, -1)),
  MD({ mood: "flat", keys: look(10, 1) }, (f, c) => [person(f, c, FRIEND, F, [-2, 0, 13], [], [[0, "smile"]], holdPhone(FRIEND, -1))]),
  // 102-110 desperate ideas
  cu("tired", { keys: look(6, 0, 1) }),
  WD((f, c, y, t0) => [me(f, 30, { sit: true, mood: "happy" }), X.sunny([-5.0, 1.8, 11.8]), person(f, c, FRIEND, FL, H), person(f, c, KID, [-3.0, 0, 12.7], H)]),
  WD((f, c, y, t0) => [me(f, 30, { sit: true, mood: "sad", keys: look(t0 + 12, 0, 1) }), X.sunny([-5.0, 1.8, 11.8]), X.cloud([-7 + Math.min(2.1, (f - t0) * 0.09), 1.85, 12.2], 0.9), person(f, c, KID, [-3.0, 0, 12.7], H, wow(t0 + 16))]),
  D("a balloon", "full", medium(who, { from: 5 }), (f, c, y) => { const a = me(f, y, { mood: "flat", arms: reachOut(HERO, 1) }); return [a, X.balloon(hand(a, c, 1, 0.75 + Math.sin(f * 0.9) * 0.15, 0.55), 1), person(f, c, FRIEND, F, H)]; }),
  D("the balloon bursts", "full", medium(who, { from: -4 }), (f, c, y, t0) => { const pop = t0 + Math.round((L(107) - t0) * 0.5), a = me(f, y, { mood: "flat", arms: reachOut(HERO, 1), keys: [{ at: pop, d: 4, p: { face: { ...WOW } } }, { at: pop + 16, d: 8, p: { face: FACE.dead } }] }), p = hand(a, c, 1, 0.8, 0.55); return [a, ...(f < pop ? [X.balloon(p, 1)] : f < pop + 10 ? [X.burst(p, (f - pop) / 10)] : []), person(f, c, FRIEND, F, H, wow(pop))]; }),
  D("a power bank", "full", medium(who, { from: 6 }), (f, c, y, t0) => { const k = person(f, c, KID, [H[0] + 1.05, 0, 12.95], H, [], [[0, "smile"]], reachOut(KID, -1)); return [me(f, y, { mood: "flat" }), k, X.powerbank(hand(k, c, -1, 0.9, -0.1))]; }),
  cu("sad", { keys: [{ at: 0, d: 10, p: { face: { eye: 1.15 } } }] }),
  INS("empty too", [H[0] + 0.6, 0.85, 13.0], 0.3, () => [X.powerbank([H[0] + 0.6, 0.85, 13.0])]),
  P(KID, (t0) => [...nod(t0 + 14)], () => [[0, "smile"]], FRIEND, reachOut(KID, -1)),
  // 111-119 low power
  null,
  cu("dead"),
  WD((f, c, y, t0) => [me(f, 32, { mood: "tired", arms: {}, keys: sit(HERO, t0 + 16, { seat: 0, side: 1 }) }), person(f, c, FRIEND, FL, H, wow(t0 + 18), [[t0 + 18, "o"]]), person(f, c, CLASSMATE, [-2.7, 0, 12.6], H, wow(t0 + 23))]),
  MD({ sit: true, mood: "dead" }),
  MD({ sit: true, mood: "dead", keys: [{ at: 6, d: 10, p: { lean: 8, headTilt: 10, head: [0, -0.05] } }] }, undefined, -1),
  cu("dead", { sit: true, mouth: [[0, "half"], [14, "line"]] }),
  D("the colours go dull", "full", medium(sitting, { from: -8 }), (f, c, y) => [me(f, y, { sit: true, mood: "dead" }), person(f, c, FRIEND, [H[0] + 1.1, 0, 12.9], H, [{ at: 10, d: 8, p: { lean: 7, headTilt: 8 } }])], { sat: 0.45 }),
  [WD((f, c) => [me(f, 30, { sit: true, mood: "dead" }), person(f, c, FRIEND, FL, H), person(f, c, CLASSMATE, [-3.0, 0, 12.7], H), person(f, c, KID, [-2.35, 0, 12.3], H)]), cu("dead", { sit: true }, -1)],
  cu("dead", { sit: true, keys: [{ at: 10, d: 6, over: 0.1, p: { face: { browL: { h: 0.17, r: 14 } } } }, { at: 24, d: 6, p: { face: { browL: { h: 0, r: 0 } } } }, { at: 34, d: 6, over: 0.1, p: { face: { browL: { h: 0.17, r: 14 } } } }] }, -1),
  // 120-135 the question
  D("the megaphone rises", "wide", wide(who, { room: 2.25, from: 6 }), (f, c, y, t0) => [me(f, 40, { sit: true, mood: "dead" }), person(f, c, GROWN_UP, R, H, [], [], { armR: holding({ spec: GROWN_UP, h: 1.78 }, "megaphone", -1) }), person(f, c, FRIEND, FL, R)]),
  P(GROWN_UP, () => [], (t0) => talk(t0, 66), CLASSMATE, { armR: holding({ spec: GROWN_UP, h: 1.78 }, "megaphone", -1) }),
  WD((f, c, y, t0) => [me(f, 30, { sit: true, mood: "dead" }), person(f, c, FRIEND, FL, H, [{ at: t0 + 4, d: 6, p: { lean: 6 } }]), person(f, c, CLASSMATE, [-3.05, 0, 12.7], H, [{ at: t0 + 9, d: 6, p: { lean: -6 } }]), person(f, c, GROWN_UP, R, H, [{ at: t0 + 14, d: 6, p: { lean: -5 } }])]),
  P(FRIEND, (t0) => no(t0 + 8), () => [[0, "line"]], CLASSMATE),
  cu("dead", { sit: true, keys: no(6) }),
  cu("dead", { sit: true, keys: look(8, 0.5, 0.8) }, -1),
  cu("dead", { sit: true, keys: [{ at: 14, d: 30, over: 0.05, p: { face: { browL: { h: 0.17, r: 14 } } } }] }),
  P(GROWN_UP, (t0) => wow(t0 + 6), () => [[0, "o"]], FRIEND),
  P(GROWN_UP, () => [{ at: 0, d: 10, p: { face: { eye: 1.1, browL: { h: 0.06, r: 14 }, browR: { h: 0.06, r: 14 } }, headTilt: 8 } }], () => [[0, "sad"]], CLASSMATE),
  [P(GROWN_UP, (t0) => point(GROWN_UP, t0 + 10, [-1.2, 1.7]), (t0) => talk(t0, 110), FRIEND, { face: { lid: 0.2, mouth: "smile" } }), MD({ sit: true, mood: "brow" })],
  WD((f, c, y, t0) => [me(f, 30, { sit: true, mood: "brow" }), person(f, c, FRIEND, FL, H, amazed(FRIEND, t0, 0.4, 5), [[t0, "open"]]), person(f, c, CLASSMATE, [-3.05, 0, 12.7], H, amazed(CLASSMATE, t0 + 5, -0.4, 5), [[t0 + 5, "open"]]), person(f, c, GROWN_UP, R, H, nod(t0 + 8))]),
  WD((f, c, y, t0) => [me(f, 30, { sit: true, mood: "brow" }), person(f, c, FRIEND, F, H, amazed(FRIEND, t0, -0.4, 5), [[t0, "shock"]])], { room: 2.1 }),
  D("a medal", "wide", wide(who, { room: 2.25, from: 5 }), (f, c, y) => { const p = person(f, c, PRINCIPAL, [H[0] + 1.2, 0, 12.75], H, [], [[0, "smile"]], { armR: palm(PRINCIPAL, -1, [-1.0, PRINCIPAL.body.sh - 0.9], -90, "open"), lean: -8 }), a = me(f, y, { sit: true, mood: "brow" }); return [a, p, X.medal([H[0] + 0.5, 0.72, 13.15])]; }),
  D("a photo", "wide", wide(who, { room: 2.25 }), (f, c, y) => { const n = person(f, c, NEWSMAN, [-2.6, 0, 13.1], H, [], [], { armL: palm(NEWSMAN, 1, [0.25, NEWSMAN.body.sh - 0.3], -60, "open"), armR: palm(NEWSMAN, -1, [-0.5, NEWSMAN.body.sh - 0.3], -70, "open") }); return [me(f, 30, { sit: true, mood: "brow" }), n, X.camera(spot({ at: n.at, h: 1.74, spec: NEWSMAN }, c, [-0.3, NEWSMAN.body.sh - 0.15], 0.25)), person(f, c, FRIEND, FL, H)]; }),
  cu("wow", { sit: true }),
  cu("dead", { sit: true, keys: [{ at: 20, d: 20, p: { face: { lid: 1 }, headTilt: 14, head: [0, -0.08], lean: 10 } }] }),
  // 136-144 the end
  ROOMSHOT("eyes open", "close", [0.15, 1.35, 2.2], [-0.1, 1.05, -0.15], 34, (f, c, _y, t0) => [me(f, 12, { at: BED, mood: "shut", keys: [{ at: t0 + 8, d: 5, p: { face: { lid: 0.2, mouth: "o" } } }] }), X.blanket(0.6)]),
  ROOMSHOT("your own bed", "wide", [0.4, 1.6, 4.6], [0, 0.85, 0], 42, (f, c) => [me(f, 10, { at: BED, mood: "flat", keys: [...look(6, -1), ...look(28, 1)] }), X.blanket(0.7)]),
  ROOMSHOT("on charge", "insert", [1.0, 1.0, 1.9], [0.95, 0.85, 0.3], 32, () => [X.phone([R0[0] + 0.95, R0[1] + 0.94, R0[2] + 0.3]), X.cable([[R0[0] + 0.95, R0[1] + 0.76, R0[2] + 0.3], [R0[0] + 1.25, R0[1] + 0.3, R0[2] + 0.1], [R0[0] + 1.25, R0[1] + 1.15, R0[2] - 1.38]], false)]),
  ROOMSHOT("a dream", "close", [-0.4, 1.3, 2.4], [-0.15, 1.05, -0.15], 34, (f) => [me(f, -22, { at: BED, mood: "smile", mouth: talk(30, 30) }), X.blanket(0.6)]),
  ROOMSHOT("the switch", "close", [-0.35, 1.3, 2.3], [-0.05, 1.05, -0.15], 34, (f, c, _y, t0) => [me(f, 26, { at: BED, mood: "smile", keys: [...look(t0 + 6, 1, 0.3), { at: t0 + 20, d: 6, p: { face: FACE.flat } }] }), X.blanket(0.6)]),
  ROOMSHOT("the switch is off", "insert", [1.25, 1.2, 0.35], [1.25, 1.2, -1.4], 30, () => [], false),
  ROOMSHOT("in your hoodie", "full", [0.5, 1.35, 3.6], [0.35, 1.0, -0.2], 40, (f, c, _y, t0) => { const a = me(f, 24, { at: BED, mood: "wow", keys: look(t0, -0.5, -1) }), b = badge({ ...a, at: BED }, c); return [a, X.blanket(0.45), X.cable([[R0[0] + 1.25, R0[1] + 1.15, R0[2] - 1.38], [R0[0] + 0.7, R0[1] + 0.35, R0[2] + 0.2], [b[0] + 0.1, b[1] - 0.2, b[2] + 0.2], b])]; }, false),
  ROOMSHOT("mum calls", "full", [2.0, 1.45, 3.4], [1.8, 1.15, 0], 38, (f, c, _y, t0) => [person(f, c, MUM, [R0[0] + 2.0, R0[1], R0[2] + 0.1], BED, wave(MUM, t0 + 20, -1, 2), talk(t0, 36))], false),
  ROOMSHOT("five minutes, dear", "close", [0.2, 1.35, 2.3], [-0.05, 1.05, -0.15], 34, (f, c, _y, t0) => [me(f, 18, { at: BED, mood: "flat", keys: [...look(t0 + 20, 1), ...raise(t0 + 50)] }), X.blanket(0.6)], false),
];

// BUILD: line i starts at L(i); a pair splits its line in two. A small slow push on about 4 shots in 10
const cuts: Cut[] = [];
LIST.forEach((d, i) => {
  if (!d) return;
  let next = i + 1; while (next < LIST.length && !LIST[next]) next++;
  const a = L(i), b = L(next), parts = Array.isArray(d) ? d : [d];
  parts.forEach((p, k) => {
    const from = a + Math.round(((b - a) * k) / parts.length), n = cuts.length, ins = p.size === "insert", mv = !ins && [1, 4, 7].includes(n % 8) || n % 8 === 5 && !ins ? 2.5 : 0;
        cuts.push(shot(`${i}: ${p.name}`, from, { push: mv, size: p.size, quiet: ins }, (f, t) => (mv ? push(p.F.cam, mv, t) : still(p.F.cam, f)), (f, t, c) => ({ sat: 1.15, ...(p.F.blur ? { blur: p.F.blur, focus: p.F.focus } : {}), ...(p.more ?? {}), actors: ((T0 = from), p.what(f, c, p.F.yaw, from)) })));
  });
});

// THE NUMBER: the battery, line by line
const STEPS: [number, number][] = ([[0, 100], [13, 98], [22, 94], [25, 92], [27, 88], [29, 85], [32, 90], [33, 70], [37, 66], [40, 60], [44, 50], [46, 48], [49, 44], [52, 40], [55, 35], [56, 30], [58, 15], [63, 10], [68, 8], [79, 5], [84, 8], [86, 10], [87, 13], [92, 14], [99, 9], [103, 10], [104, 9], [106, 8], [111, 2], [135, 1], [136, 100]] as [number, number][]).map(([i, v]) => [L(i), v]);
const fl = L(134) + 20;
export const FILM: Film = { dur: sec(S.seconds), cuts,
  pill: (f) => { const [at, v] = [...STEPS].reverse().find((q) => f >= q[0]) ?? STEPS[0]; return { text: v + "%", since: at === 0 ? 99 : f - at }; },
  flash: (f) => (f >= fl && f < fl + 12 ? { color: "#FFFFFF", alpha: 1 - (f - fl) / 12 } : f >= L(136) - 14 && f < L(136) + 8 ? { color: "#000000", alpha: f < L(136) ? 1 : 1 - (f - L(136)) / 8 } : { color: "#000000", alpha: 0 }) };
