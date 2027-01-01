// THE FILM: "What if your phone battery was your own energy?" One line of script.json = one shot, a few lines have two.
import { act, live, push, say, still, type Key } from "../anim";
import { sec, shot, to, type Actor, type Cam, type Cut, type Film, type Script, type V3 } from "../direct";
import { amazed, hop, idle, WOW } from "../gestures";
import { clockFace, dust, phoneInsert } from "../inserts";
import { pose, stance, type Pose, type Spec } from "../puppet";
import { holding, sit, spot, thing, walkTo, wave, point } from "../acting";
import { close, insert, medium, wide, type Framed } from "../shots";
import { CLASSMATE, FRIEND, GROWN_UP, HERO } from "./cast";
import { cable, strip } from "./extras";
import json from "./script.json";
const S = json as Script;

// TIMING: every cut hangs from a line. half(i) = the second shot of line i.
const L = (i: number) => (i >= S.lines.length ? sec(S.seconds) : Math.max(0, sec(S.lines[i].t) - 2));
const half = (i: number, k = 0.5) => Math.round(L(i) + (L(i + 1) - L(i)) * k);

// PLACES in metres. H = where the history class happens.
const H: V3 = [-4.2, 0, 13], F: V3 = [-3.12, 0, 12.85], FL: V3 = [-5.65, 0, 12.75], T: V3 = [-2.2, 0, 12.45], M: V3 = [-5.75, 0, 12.4];
const STRIP: V3 = [-4.95, 0, 13.35], H2: V3 = [H[0], 0, H[2]];
const who = { at: H, h: 1.4 }, sitting = { at: H, h: 1.15, heads: 2.16 };

// PEOPLE
const clampYaw = (y: number) => Math.sign(y || 1) * Math.min(52, Math.max(20, Math.abs(y)));
const person = (f: number, c: Cam, spec: Spec, at: V3, look: V3, keys: Key[] = [], seed = 1, extra: Pose = {}, mouth: Parameters<typeof say>[2] = []): Actor =>
  ({ spec, at, pose: say(live(act(pose({ yaw: clampYaw(to(at, c, look)), face: { lid: 0.2 }, ...extra }), [...idle(seed, 0, 40).map((k) => ({ ...k, at: k.at + f - (f % 60) })), ...keys], f), f, seed, [30 + seed * 17, 400 + seed * 31, 900 + seed * 13, 1400 + seed * 7]), f, mouth) });
const me = (f: number, yaw: number, keys: Key[] = [], face: Pose["face"] = {}, mouth: Parameters<typeof say>[2] = [], at: V3 = H, base?: Pose): Actor =>
  ({ spec: HERO, at, pose: say(live(act(base ?? stance(HERO)({ yaw, face: { lid: 0.4, ...face } }), keys, f), f, 0, [70, 520, 1010, 1330]), f, mouth) });
/** he sits on the grass from the moment the legs switch off */
const down = (f: number, yaw: number, keys: Key[] = [], face: Pose["face"] = {}): Actor =>
  me(f, yaw, [...sit(HERO, -200, { seat: 0, side: 1 }), { at: -150, d: 5, p: { yaw } }, ...keys], { lid: 0.45, ...face }, [], H, pose({ yaw, face: { lid: 0.45, ...face } }));
const nod = (at: number): Key[] => [{ at, d: 6, p: { headTilt: 7 } }, { at: at + 9, d: 8, p: { headTilt: -3 } }];
const openTalk = (from: number, to_: number, step = 5): Parameters<typeof say>[2] => { const o: Parameters<typeof say>[2] = []; for (let f = from, i = 0; f < to_; f += step, i++) o.push([f, i % 2 ? "half" : "open"]); o.push([to_, "rest"]); return o; };
const wow = (at: number): Key[] => [{ at, d: 6, over: 0.07, p: { face: { ...WOW }, head: [0, 0.04] } }];
const megaphone = { armR: holding({ spec: GROWN_UP, h: 1.78 }, "megaphone", -1) };
const badge = (a: Actor, c: Cam): V3 => spot({ at: a.at, h: 1.4, spec: HERO }, c, [0.12, HERO.body.sh - 0.42], 0.14);
/** the cable from the strip to the hoodie */
const plugged = (a: Actor, c: Cam): Actor[] => { const b = badge(a, c), s: V3 = [STRIP[0] + 0.24, 0.1, STRIP[2]]; return [strip(STRIP), cable([s, [s[0] + 0.25, 0.03, s[2] + 0.12], [b[0] - 0.08, 0.28, b[2] + 0.1], b])]; };

// RUNNING: short cycle, so the legs and the ground agree; a puff of dust behind him
const run = (f: number, c: Cam, from: V3, dir: number, start: number, z2 = from[2]): Actor[] => {
  const w = walkTo(f, c, { spec: HERO, h: 1.4 }, from, [from[0] + dir * 30, 0, z2], start, stance(HERO)({ yaw: dir * 60 }), { leave: true, cycle: 6 });
  const s = Math.max(0, f - start), back: V3 = [w.at[0] - dir * 0.6, 0, w.at[2]];
  return [...dust(back, 1.4, s % 9), { spec: HERO, at: w.at, pose: live({ ...w.pose, lean: dir * 20, armL: { ...w.pose.armL, a: 24, a2: 10, f2: (w.pose.armL?.f ?? 0) + 95, hand: "fist" }, armR: { ...w.pose.armR, a: 24, a2: 10, f2: (w.pose.armR?.f ?? 0) + 95, hand: "fist" }, face: { lid: 0.3, mouth: "smile" } }, f, 0, []) }];
};

// SHOT BUILDER: a helper camera, breathing or pushing in
type Size = "close" | "full" | "insert" | "wide";
const s = (name: string, from: number, size: Size, F_: Framed, p: number, what: (f: number, c: Cam, yaw: number) => Actor[], more: object = {}): Cut =>
  shot(name, from, { push: p, size, quiet: size === "insert" }, (f, t) => (p ? push(F_.cam, p, t) : still(F_.cam, f)), (f, _t, c) => ({ sat: 1.15, ...(F_.blur ? { blur: F_.blur, focus: F_.focus } : {}), ...more, actors: what(f, c, F_.yaw) }));

const cuts: Cut[] = [
  // 0 the rule
  s("the rule", L(0), "close", close(who, { from: 8 }), 3, (f, _c, y) => [me(f, y, [{ at: 20, d: 8, p: { face: { gaze: [-0.8, 0.9] } } }, { at: 44, d: 8, p: { face: { gaze: [0, 0] } } }])]),
  s("the rule, with a witness", half(0), "full", medium(who, { from: -6 }), 0, (f, c, y) => [me(f, y), person(f, c, FRIEND, F, H, nod(half(0) + 8))]),
  // 1 full
  s("fully charged", L(1), "wide", wide(who, { room: 2.1 }), 2, (f, c, y) => [me(f, y, [{ at: L(1), d: 6, over: 0.08, p: { face: { lid: 0.25, mouth: "smile" }, squash: 1.04 } }]), person(f, c, FRIEND, F, H, wow(L(1) + 8), 1, {}, [[L(1) + 8, "o"]])]),
  // 2 run
  shot("he runs", L(2), { size: "wide" }, (f) => { const x = -6.4 + 0.062 * (f - L(2)); return { pos: [x + 0.5, 1.15, 17.6], look: [x + 0.3, 0.8, 13.6], fov: 40 }; }, (f, _t, c) => ({ sat: 1.15, actors: [...run(f, c, [-6.4, 0, 13.6], 1, L(2)), person(f, c, CLASSMATE, [-4.5, 0, 12.4], [-6.4 + 0.062 * (f - L(2)), 0, 13.6], wow(L(2) + 10), 2, {}, [[L(2) + 10, "o"]])] })),
  // 3 flagpole
  shot("past the flagpole", L(3), { size: "wide", push: 2 }, (_f, t) => push({ pos: [-7.6, 1.5, 17.2], look: [-8.4, 1.45, 10.5], fov: 40 }, 2, t), (f, _t, c) => ({ sat: 1.1, actors: [...run(f, c, [-10.4, 0, 11.2], 1, L(3)), person(f, c, FRIEND, [-6.2, 0, 13.3], [-9, 0, 11.2], [{ at: L(3) + 20, d: 12, p: { headTilt: -6 } }], 1, { face: { lid: 0.25 } })] })),
  // 4 green blur
  s("a green blur", L(4), "wide", medium({ at: F, h: 1.34, heads: 2.65 }, { side: -1, from: 6 }), 0, (f, c) => [person(f, c, FRIEND, F, H, [{ at: L(4), d: 5, p: { headYaw: -22, face: { gaze: [-1, 0] } } }, { at: L(4) + 14, d: 5, p: { headYaw: 24, face: { gaze: [1, 0] } } }, { at: L(4) + 30, d: 6, p: { headYaw: 0, face: { ...WOW, gaze: [0, 0] } } }], 1, {}, [[L(4) + 30, "o"]]), ...run(f, c, [-6.6, 0, 10.4], 1, L(4) + 2)]),
  // 5 cat
  s("insert: the cat", L(5), "insert", insert([-5.9, 0.3, 14.2], 0.62), 4, (f) => [{ cat: { shock: f > L(5) + 16 ? 1 : 0, look: [0.4, 0] }, at: [-5.9, 0, 14.2], h: 0.62 }]),
  // 6 ball
  s("insert: the ball on the roof", L(6), "insert", insert([1.75, 4.25, 2.86], 0.62, { from: -12 }), 0, () => []),
  s("the ball, rescued", half(6, 0.42), "full", medium(who, { from: 8 }), 0, (f, c, y) => [me(f, y, [], { lid: 0.3, mouth: "smile" }, [], H, pose({ yaw: y, armL: holding({ spec: HERO, h: 1.4 }, "ball", 1), face: { lid: 0.3, mouth: "smile" } })), person(f, c, FRIEND, F, H, amazed(FRIEND, half(6, 0.42) + 8, -0.4, 2), 1, {}, [[half(6, 0.42) + 8, "shock"]])], { stuck: false }),
  // 7 clock
  s("insert: the clock", L(7), "insert", { cam: { pos: [-1.5, 5.75, 6.3], look: [0.05, 7.0, 1.8], fov: 36 }, yaw: 0 }, 3, (_f) => [clockFace([-0.12, 6.94, 2.3], _f / 30)], { stuck: false }),
  // 8 forty
  s("forty percent", L(8), "close", close(who, { side: -1, from: -8 }), 0, (f, _c, y) => [me(f, y, [{ at: L(8) + 6, d: 14, p: { headTilt: -8, head: [0, -0.05], face: { lid: 0.62 } } }])]),
  // 9 grandfather
  shot("like a grandfather", L(9), { size: "wide" }, (f) => still({ pos: [-3.5, 1.15, 17.4], look: [-3.8, 0.8, 13], fov: 40 }, f), (f, _t, c) => { const w = walkTo(f, c, { spec: HERO, h: 1.4 }, [-5.3, 0, 13.2], [-2.5, 0, 13.2], L(9) - 10, pose({ yaw: 55, lean: 13, face: { lid: 0.65, mouth: "line" } }), { leave: true, cycle: 44 }); return { sat: 1.15, actors: [{ spec: HERO, at: w.at, pose: live({ ...w.pose, lean: 14, head: [0.05, -0.07] }, f, 0, [L(9) + 25]) }, person(f, c, CLASSMATE, [-2.3, 0, 12.2], w.at, nod(L(9) + 20), 2)] }; }),
  // 10 teacher
  s("the teacher talks", L(10), "wide", wide(who, { room: 2.1, from: -8 }), 2, (f, c, y) => [me(f, y, [], { lid: 0.55 }), person(f, c, GROWN_UP, T, H, point(GROWN_UP, L(10) + 16, [-1.2, 1.7]), 3, {}, openTalk(L(10), L(11) - 4)), person(f, c, FRIEND, FL, T, [], 1)]),
  // 11 kings
  s("every king costs", L(11), "close", close(who, { from: 10 }), 3, (f, _c, y) => [me(f, y, [{ at: L(11) + 8, d: 5, p: { face: { lid: 0.6 }, head: [0, -0.03] } }, { at: L(11) + 26, d: 5, p: { face: { lid: 0.74 }, head: [0, -0.06], headTilt: 7 } }])]),
  // 12 ten
  s("ten percent", L(12), "full", medium(who, { from: -10 }), 0, (f, c, y) => [me(f, y, [{ at: L(12), d: 20, p: { lean: 5, head: [0, -0.06], face: { lid: 0.72 } } }], {}, [[L(12) + 20, "half"], [L(12) + 34, "m"]]), person(f, c, FRIEND, F, H, [{ at: L(12) + 18, d: 8, p: { headTilt: -8, lean: -5 } }])]),
  // 13 may I
  s("may... I... charge", L(13), "close", close(who, { from: -4 }), 4, (f, _c, y) => [me(f, y, [], { lid: 0.7 }, [[L(13), "m"], [L(13) + 8, "open"], [L(13) + 22, "m"], [L(13) + 30, "o"], [L(13) + 46, "line"], [L(13) + 54, "half"], [L(13) + 66, "m"], [L(13) + 74, "o"]])]),
  // 14 plug
  s("insert: the strip", L(14), "insert", insert([STRIP[0] + 0.15, 0.1, STRIP[2]], 0.55, { from: 20 }), 0, () => [strip(STRIP), cable([[STRIP[0] + 0.24, 0.1, STRIP[2]], [STRIP[0] + 0.45, 0.04, STRIP[2] + 0.12], [STRIP[0] + 0.9, 0.04, STRIP[2] + 0.05]], false)]),
  s("plugged in", half(14, 0.4), "full", medium(who, { from: 4, side: -1 }), 0, (f, c, y) => { const a = me(f, y, [], { lid: 0.5 }); return [a, ...plugged(a, c), person(f, c, FRIEND, [-5.3, 0, 12.85], H, nod(half(14, 0.4) + 10))]; }),
  // 15 electricity
  s("sweet electricity", L(15), "close", close(who, { side: -1, from: 6 }), 3, (f, c, y) => { const a = me(f, y, [{ at: L(15) + 4, d: 10, p: { face: { lid: 1, mouth: "smile" }, headTilt: -8 } }], { lid: 0.4 }); return [a, ...plugged(a, c)]; }),
  // 16 dead phone
  s("insert: a dead phone", L(16), "insert", { cam: { pos: [-3.0, 1.35, 16.2], look: [-3.35, 1.15, 12.9], fov: 30 }, yaw: 0, blur: 14, focus: 3.3 }, 3, (f) => [phoneInsert([-3.35, 1.15, 12.9], 0.42, Math.sin(f * 0.9) * 3, 0, FRIEND, "0%")]),
  // 17 five minutes
  s("just five minutes", L(17), "full", medium({ at: F, h: 1.34, heads: 2.65 }, { side: -1, from: 8 }), 0, (f, c) => [person(f, c, FRIEND, F, H, wave(FRIEND, L(17) + 12, -1, 3), 1, { face: { lid: 0.1, mouth: "smile" } }, openTalk(L(17), L(18) - 4)), me(f, 34, [], { lid: 0.45 })]),
  // 18 charger goes
  shot("insert: there goes the charger", L(18), { size: "insert", quiet: true }, (f) => still({ pos: [-4.1, 0.9, 15.6], look: [-4.55, 0.12, 13.3], fov: 32 }, f), (f) => { const k = Math.min(1, (f - L(18)) / 22), x = STRIP[0] + 0.3 + k * 1.6; return { sat: 1.15, blur: 10, focus: 2.6, actors: [strip(STRIP), cable([[x, 0.05, STRIP[2]], [x + 0.4, 0.04, STRIP[2] + 0.1], [x + 0.9, 0.05, STRIP[2]]], false), ...dust([x, 0, STRIP[2]], 0.6, f - L(18) - 2)] }; }),
  s("friend walks off", half(18), "wide", wide(who, { room: 2.1, side: -1 }), 0, (f, c, y) => { const w = walkTo(f, c, { spec: FRIEND, h: 1.34 }, [-3.3, 0, 12.6], [2, 0, 12.6], half(18) - 12, pose({ yaw: 50 }), { leave: true, cycle: 16 }); return [me(f, y, [{ at: half(18) + 4, d: 8, p: { headYaw: 50, face: { gaze: [1, 0] } } }], { lid: 0.4 }), { spec: FRIEND, at: w.at, pose: live(w.pose, f, 1, []) }]; }),
  // 19 low power
  s("low power mode", L(19), "close", close(who, { from: -10 }), 0, (f, _c, y) => [me(f, y, [{ at: L(19) + 6, d: 16, p: { face: { lid: 0.68, browL: { h: -0.03, r: 0 }, browR: { h: -0.03, r: 0 }, mouth: "line" }, head: [0, -0.04] } }])]),
  // 20 legs
  s("the legs switch off", L(20), "wide", wide(who, { room: 2.1 }), 0, (f, c) => [me(f, 32, sit(HERO, L(20) + 16, { seat: 0, side: 1 }), { lid: 0.55 }, [], H, pose({ yaw: 32, face: { lid: 0.55 } })), person(f, c, FRIEND, FL, H, wow(L(20) + 18), 1, {}, [[L(20) + 18, "o"]]), person(f, c, CLASSMATE, [-2.7, 0, 12.6], H, wow(L(20) + 23), 2, {}, [[L(20) + 23, "o"]])]),
  // 21 arms, mouth
  s("arms, then mouth", L(21), "full", medium(sitting, { from: -8 }), 3, (f, c) => [down(f, 40, [{ at: L(21) + 6, d: 10, p: { lean: 7, headTilt: 10, head: [0, -0.05] } }, { at: L(21) + 36, d: 4, p: { face: { mouth: "line" } } }]), person(f, c, FRIEND, [-3.1, 0, 12.9], H, [{ at: L(21) + 20, d: 8, p: { lean: 7, headTilt: 8 } }])]),
  // 22 megaphone
  s("the megaphone", L(22), "wide", wide(who, { room: 2.25, from: 6 }), 0, (f, c) => [down(f, 40), person(f, c, GROWN_UP, T, H, [], 3, megaphone), person(f, c, FRIEND, FL, T, [], 1)]),
  s("the teacher, close", half(22), "full", wide({ at: T, h: 1.78, heads: 3.43 }, { room: 1.35, side: -1 }), 4, (f, c) => [person(f, c, GROWN_UP, T, H, nod(half(22) + 6), 3, megaphone), person(f, c, CLASSMATE, [-3.35, 0, 12.2], T, [], 2)]),
  // 23 question
  s("the question", L(23), "full", medium({ at: F, h: 1.34, heads: 2.65 }, { side: 1, from: -8 }), 0, (f, c) => [person(f, c, FRIEND, F, T, [], 1), person(f, c, CLASSMATE, [-2.1, 0, 12.6], [-1, 0, 13], [], 2)]),
  // 24 everyone stares
  s("everyone stares", L(24), "wide", wide(who, { room: 2.25 }), 0, (f, c) => [down(f, 30), person(f, c, FRIEND, FL, H, [{ at: L(24) + 2, d: 6, p: { lean: 6 } }], 1), person(f, c, CLASSMATE, [-3.05, 0, 12.7], H, [{ at: L(24) + 7, d: 6, p: { lean: -6 } }], 2), person(f, c, GROWN_UP, T, H, [{ at: L(24) + 12, d: 6, p: { lean: -5 } }], 3)]),
  // 25 one thing left
  s("one thing left", L(25), "close", close(sitting, { from: 4 }), 4, (f) => [down(f, 30, [{ at: L(25) + 8, d: 8, p: { face: { gaze: [0.5, 0.8] } } }, { at: L(25) + 30, d: 8, p: { face: { gaze: [0, 0] } } }])]),
  // 26 eyebrow
  s("one eyebrow", L(26), "close", close(sitting, { from: -2, side: -1 }), 0, (f) => [down(f, -24, [{ at: L(26) + 26, d: 8, over: 0.08, p: { face: { browL: { h: 0.17, r: 14 } } } }])]),
  s("the teacher sees it", half(26, 0.68), "wide", wide(who, { room: 2.1 }), 0, (f, c) => [person(f, c, FRIEND, F, H, amazed(FRIEND, half(26, 0.68) + 2, -0.4, 5), 1, {}, [[half(26, 0.68) + 2, "shock"]]), down(f, 40, [], { browL: { h: 0.17, r: 14 } })]),
  // 27 full marks
  s("full marks", L(27), "wide", wide(who, { room: 2.25, from: -6 }), 2, (f, c) => [down(f, 30, [], { browL: { h: 0.17, r: 14 } }), person(f, c, GROWN_UP, T, H, nod(L(27) + 12), 3, {}, openTalk(L(27), L(27) + 26)), person(f, c, FRIEND, FL, H, amazed(FRIEND, L(27) + 16, 0.4, 5), 1, {}, [[L(27) + 16, "open"]]), person(f, c, CLASSMATE, [-3.05, 0, 12.7], H, amazed(CLASSMATE, L(27) + 21, -0.4, 2), 2, {}, [[L(27) + 21, "open"]])]),
];

// THE NUMBER: the battery
const STEPS: [number, number][] = [[0, 100], [half(2), 93], [L(3), 81], [L(5), 72], [L(6), 64], [L(8), 40], [half(11, 0.3), 35], [half(11, 0.65), 25], [half(11, 0.9), 15], [L(12), 10], [L(13), 8], [L(15), 14], [half(15), 17], [L(18), 5], [L(19), 2], [L(23), 1]];
export const FILM: Film = { dur: sec(S.seconds), cuts, pill: (f) => { const [at, v] = [...STEPS].reverse().find((q) => f >= q[0]) ?? STEPS[0]; return { text: v + "%", since: at === 0 ? 99 : f - at }; } };
