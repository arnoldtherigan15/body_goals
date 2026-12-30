/**
 * Our own line drawings for exercises without photos. A pose describes where the joints are at the
 * start and end of a rep; limbs keep their length in between. Canvas is 300 x 200, facing right.
 */
type P = [number, number]
type Tone = 'body' | 'far' | 'hot' | 'frame' | 'pad' | 'plate' | 'cable'
export type Shape =
  | { k: 'line'; x1: number; y1: number; x2: number; y2: number; w: number; c: Tone }
  | { k: 'circle'; cx: number; cy: number; r: number; c: Tone }

const TORSO = 50, UPPER = 27, FORE = 25, THIGH = 40, SHIN = 40
const rad = (d: number) => (d * Math.PI) / 180
const line = (a: P, b: P, w: number, c: Tone): Shape => ({ k: 'line', x1: a[0], y1: a[1], x2: b[0], y2: b[1], w, c })
const dot = (p: P, r: number, c: Tone): Shape => ({ k: 'circle', cx: p[0], cy: p[1], r, c })
const add = (p: P, x: number, y: number): P => [p[0] + x, p[1] + y]
const mix = (a: number, b: number, t: number) => a + (b - a) * t
/** point at `len` from p; 0 deg = straight down, positive = forward */
const swing = (p: P, deg: number, len: number): P => [p[0] + Math.sin(rad(deg)) * len, p[1] + Math.cos(rad(deg)) * len]

/** middle joint between a and b for two bones */
function bend(a: P, b: P, l1: number, l2: number, side: number): P {
  const dx = b[0] - a[0], dy = b[1] - a[1]
  const d = Math.max(1, Math.hypot(dx, dy))
  const along = d >= l1 + l2 ? (d * l1) / (l1 + l2) : (l1 * l1 - l2 * l2 + d * d) / (2 * d)
  const h = Math.sqrt(Math.max(0, l1 * l1 - along * along)) * (d >= l1 + l2 ? 0 : side)
  return [a[0] + (dx * along - dy * h) / d, a[1] + (dy * along + dx * h) / d]
}

interface Pose {
  hip: P
  /** torso lean in degrees, positive = forward; or give the shoulder directly */
  lean?: number
  shoulder?: P
  /** hand position, or [upper arm, forearm] angles, or a point [down, forward] relative to the torso */
  hand?: P
  arm?: P
  chest?: P
  foot?: P
  leg?: P
  foot2?: P
}
interface Joints { hip: P; shoulder: P; elbow: P; hand: P; knee: P; foot: P; knee2?: P; foot2?: P; head: P; on: (down: number, forward: number) => P }

function joints(a: Pose, b: Pose, t: number): Joints {
  const m = (x: P, y: P): P => [mix(x[0], y[0], t), mix(x[1], y[1], t)]
  const hip = m(a.hip, b.hip)
  const lean = mix(a.lean ?? 0, b.lean ?? 0, t)
  const shoulder = a.shoulder && b.shoulder ? m(a.shoulder, b.shoulder) : swing(hip, 180 - lean, TORSO)
  const L = Math.hypot(shoulder[0] - hip[0], shoulder[1] - hip[1])
  const up: P = [(shoulder[0] - hip[0]) / L, (shoulder[1] - hip[1]) / L]
  const on = (down: number, fwd: number): P => [shoulder[0] - up[0] * down - up[1] * fwd, shoulder[1] - up[1] * down + up[0] * fwd]
  let elbow: P, hand: P
  if (a.arm && b.arm) {
    const [u, f] = m(a.arm, b.arm)
    elbow = swing(shoulder, u, UPPER)
    hand = swing(elbow, f, FORE)
  } else {
    hand = a.chest && b.chest ? on(...m(a.chest, b.chest)) : m(a.hand!, b.hand!)
    elbow = bend(shoulder, hand, UPPER, FORE, 1)
  }
  let knee: P, foot: P
  if (a.leg && b.leg) {
    const [th, sh] = m(a.leg, b.leg)
    knee = swing(hip, th, THIGH)
    foot = swing(knee, sh, SHIN)
  } else {
    foot = m(a.foot!, b.foot!)
    knee = bend(hip, foot, THIGH, SHIN, -1)
  }
  const foot2 = a.foot2 && b.foot2 ? m(a.foot2, b.foot2) : undefined
  return { hip, shoulder, elbow, hand, knee, foot, foot2, knee2: foot2 && bend(hip, foot2, THIGH, SHIN, -1), head: on(-20, 0), on }
}

type Hot = 'torso' | 'arm' | 'thigh' | 'glute' | 'delt'
function body(j: Joints, hot: Hot): Shape[] {
  const c = (h: Hot): Tone => (h === hot ? 'hot' : 'body')
  return [
    ...(j.foot2 && j.knee2 ? [line(j.hip, j.knee2, 13, 'far'), line(j.knee2, j.foot2, 10, 'far'), line(j.foot2, add(j.foot2, 9, 1), 7, 'far')] : []),
    line(j.hip, j.knee, 14, c('thigh')), line(j.knee, j.foot, 11, 'body'), line(j.foot, add(j.foot, 9, 1), 7, 'body'),
    line(j.shoulder, j.hip, 20, c('torso')), ...(hot === 'glute' ? [dot(j.hip, 12, 'hot')] : []),
    dot(j.head, 11, 'body'),
    line(j.elbow, j.hand, 8, 'body'), line(j.shoulder, j.elbow, 10, c('arm')), ...(hot === 'delt' ? [dot(j.shoulder, 9, 'hot')] : []),
  ]
}

interface Scene { back?: (j: Joints, t: number) => Shape[]; front?: (j: Joints, t: number) => Shape[]; a: Pose; b: Pose; hot: Hot }
const side = (s: Scene) => (t: number): Shape[] => {
  const j = joints(s.a, s.b, t)
  return [line([20, 194], [280, 194], 2, 'cable'), ...(s.back?.(j, t) ?? []), ...body(j, s.hot), ...(s.front?.(j, t) ?? [])]
}
const dumbbell = (p: P): Shape[] => [line(add(p, -9, 0), add(p, 9, 0), 4, 'plate'), line(add(p, -9, -5), add(p, -9, 5), 6, 'plate'), line(add(p, 9, -5), add(p, 9, 5), 6, 'plate')]
const post = (x: number, top = 14): Shape[] => [line([x, 192], [x, top], 8, 'frame'), line([x - 22, 192], [x + 22, 192], 6, 'frame')]

// --- pull-up family: pull the shoulders up to the bar ---
const pullUp = (grip: 'bar' | 'parallel', assisted: boolean) => side({
  hot: 'torso',
  a: { hip: [148, 123], hand: [164, 24], foot: assisted ? [110, 167] : [136, 199 - 0.5] },
  b: { hip: [148, 84], hand: [164, 24], foot: assisted ? [110, 128] : [136, 160] },
  back: (j, t) => [
    ...post(228), line([228, 14], [160, 14], 7, 'frame'), line([164, 14], [164, 24], 4, 'frame'),
    ...(assisted ? [
      line([246, 70], [246, 188], 3, 'cable'), line([246, 150 + t * 28], [246, 166 + t * 18], 18, 'plate'),
      line([228, j.knee[1] + 12], add(j.knee, -4, 12), 6, 'frame'), line(add(j.knee, -20, 12), add(j.knee, 8, 12), 10, 'pad'),
    ] : []),
  ],
  front: () => (grip === 'bar' ? [dot([164, 24], 6, 'frame')] : [line([152, 24], [178, 24], 7, 'frame')]),
})

// --- seated pulldowns ---
const pulldown = (plates: boolean) => side({
  hot: 'torso',
  a: { hip: [120, 132], lean: -4, hand: [142, 38], foot: [160, 187] },
  b: { hip: [120, 132], lean: -14, hand: [140, 82], foot: [160, 187] },
  back: (j) => [
    ...post(222), line([95, 146], [140, 146], 10, 'pad'), line([118, 150], [118, 192], 7, 'frame'),
    ...(plates
      ? [line([222, 60], j.hand, 6, 'frame'), line([222, 60], [258, 60 + (82 - j.hand[1]) * 0.8], 6, 'frame'), dot([258, 60 + (82 - j.hand[1]) * 0.8], 17, 'plate')]
      : [line([222, 14], [142, 14], 7, 'frame'), dot([142, 16], 6, 'plate'), line([142, 16], j.hand, 2, 'cable')]),
  ],
  front: (j) => [line([152, 134], [172, 134], 11, 'pad'), line([172, 134], [222, 134], 5, 'frame'), line(add(j.hand, -11, 0), add(j.hand, 11, 0), 6, 'frame')],
})

const lever = (from: P, to: P): Shape => line(from, to, 6, 'frame')

// --- front view, for raises to the side ---
function frontView(t: number, o: { seated: boolean; cable: boolean }): Shape[] {
  const x = 150, sy = o.seated ? 76 : 60, hy = sy + 48, deg = mix(o.cable ? -14 : 12, 88, t)
  const s: P[] = [[x - 19, sy], [x + 19, sy]]
  const arm = (i: number, d: number): [P, P] => { const e = swing(s[i], i ? d : -d, UPPER); return [e, swing(e, i ? d - 8 : 8 - d, FORE)] }
  const [e1, h1] = arm(1, deg)
  const [e0, h0] = arm(0, o.cable ? 12 : deg)
  const legs = [-1, 1].flatMap((d) => o.seated
    ? [line([x + d * 9, hy], [x + d * 22, hy + 16], 15, 'body'), line([x + d * 22, hy + 16], [x + d * 22, 187], 11, 'body')]
    : [line([x + d * 9, hy], [x + d * 13, 187], 13, 'body')])
  return [
    line([20, 194], [280, 194], 2, 'cable'),
    ...(o.seated ? [line([x, 192], [x, 20], 10, 'frame'), line([x - 60, sy], [x + 60, sy], 6, 'frame'), line([x - 26, hy + 12], [x + 26, hy + 12], 12, 'pad'), line([x, sy + 6], [x, hy], 34, 'pad')] : []),
    ...(o.cable ? [line([48, 192], [48, 20], 9, 'frame'), dot([54, 180], 7, 'plate')] : []),
    ...legs, line([x, sy + 5], [x, hy], 30, 'body'), line(s[0], s[1], 13, 'body'), dot([x, sy - 24], 12, 'body'),
    line(s[0], e0, 10, 'body'), line(e0, h0, 8, 'body'), line(s[1], e1, 10, 'body'), line(e1, h1, 8, 'body'),
    dot(s[1], 10, 'hot'), ...(o.cable ? [line([54, 180], h1, 2, 'cable'), dot(h1, 5, 'plate')] : [dot(s[0], 10, 'hot')]),
    ...(o.seated ? [e0, e1].map((e, i) => line(add(e, 0, 0), i ? h1 : h0, 13, 'pad')) : []),
  ]
}

/** seen from above: legs stay put, shoulders turn */
function twist(t: number): Shape[] {
  const c: P = [150, 92], a = mix(-40, 40, t)
  const at = (deg: number, r: number): P => [c[0] + Math.sin(rad(deg)) * r, c[1] + Math.cos(rad(deg)) * r]
  const l = at(a - 90, 32), r = at(a + 90, 32), p = at(a, 44)
  return [
    line([112, 82], [188, 82], 52, 'pad'), dot(c, 58, 'frame'), dot(c, 52, 'pad'),
    line([134, 104], [130, 158], 18, 'body'), line([166, 104], [170, 158], 18, 'body'), line([118, 150], [182, 150], 9, 'frame'),
    line(l, r, 26, 'hot'), line(l, p, 10, 'body'), line(r, p, 10, 'body'),
    line(at(a - 24, 48), at(a + 24, 48), 11, 'plate'), dot(c, 14, 'body'),
  ]
}

export const FIGURES: Record<string, (t: number) => Shape[]> = {
  x_assisted_pull_up: pullUp('bar', true),
  x_assisted_chin_up: pullUp('bar', true),
  x_assisted_neutral_chin_up: pullUp('parallel', true),
  x_neutral_pull_up: pullUp('parallel', false),
  x_plate_pulldown: pulldown(true),
  x_neutral_pulldown: pulldown(false),
  x_wide_cable_row: side({
    hot: 'torso',
    a: { hip: [100, 146], lean: 12, hand: [160, 106], foot: [172, 162] },
    b: { hip: [100, 146], lean: -8, hand: [114, 122], foot: [172, 162] },
    back: (j) => [...post(244, 60), line([70, 160], [150, 160], 10, 'pad'), line([110, 164], [110, 192], 7, 'frame'), dot([236, 116], 7, 'plate'), line([236, 116], j.hand, 2, 'cable'), line([186, 140], [186, 180], 8, 'frame')],
    front: (j) => [dot(j.hand, 6, 'frame')],
  }),
  x_chest_supported_row: side({
    hot: 'torso',
    a: { hip: [110, 140], lean: 6, hand: [164, 100], foot: [150, 187] },
    b: { hip: [110, 140], lean: 6, hand: [122, 112], foot: [150, 187] },
    back: (j) => [...post(214, 60), line([88, 154], [132, 154], 10, 'pad'), line([110, 158], [110, 192], 7, 'frame'), line([134, 88], [132, 118], 10, 'pad'), line([136, 106], [214, 106], 5, 'frame'), lever([196, 176], j.hand), dot([204, 170], 15, 'plate')],
    front: (j) => [line(add(j.hand, 0, -8), add(j.hand, 0, 8), 6, 'frame')],
  }),
  x_pullover_machine: side({
    hot: 'torso',
    a: { hip: [130, 140], lean: -6, arm: [150, 160], foot: [172, 187] },
    b: { hip: [130, 140], lean: -6, arm: [22, 62], foot: [172, 187] },
    back: (j) => [line([104, 192], [104, 60], 9, 'frame'), line([84, 192], [150, 192], 6, 'frame'), line([106, 154], [152, 154], 10, 'pad'), line(j.on(0, -15), j.on(44, -15), 9, 'pad'), lever(j.shoulder, j.hand)],
    front: (j) => [line(add(j.elbow, 0, 0), j.elbow, 15, 'pad'), dot(j.hand, 6, 'frame')],
  }),
  x_pendlay_row: side({
    hot: 'torso',
    a: { hip: [102, 118], lean: 84, hand: [154, 164], foot: [118, 187] },
    b: { hip: [102, 118], lean: 84, hand: [140, 128], foot: [118, 187] },
    front: (j) => [dot(j.hand, 26, 'plate'), dot(j.hand, 5, 'frame')],
  }),
  x_back_extension_machine: side({
    hot: 'torso',
    a: { hip: [130, 138], lean: 42, chest: [16, 14], foot: [178, 172] },
    b: { hip: [130, 138], lean: -18, chest: [16, 14], foot: [178, 172] },
    back: (j) => [line([110, 152], [152, 152], 10, 'pad'), line([128, 156], [128, 192], 8, 'frame'), line([96, 192], [200, 192], 6, 'frame'), line([184, 160], [196, 184], 8, 'frame'), lever([126, 150], j.on(12, -17)), line(j.on(4, -17), j.on(22, -17), 12, 'pad')],
  }),
  x_assisted_dip: side({
    hot: 'torso',
    a: { hip: [138, 110], lean: 12, hand: [152, 110], foot: [100, 154] },
    b: { hip: [134, 134], lean: 22, hand: [152, 110], foot: [96, 178] },
    back: (j, t) => [...post(228), line([246, 70], [246, 188], 3, 'cable'), line([246, 160 - t * 18], [246, 176 - t * 10], 18, 'plate'), line([228, j.knee[1] + 11], add(j.knee, -4, 11), 6, 'frame'), line(add(j.knee, -20, 11), add(j.knee, 8, 11), 10, 'pad')],
    front: () => [line([146, 113], [228, 113], 6, 'frame')],
  }),
  x_dumbbell_skullcrusher: side({
    hot: 'arm',
    a: { hip: [168, 130], shoulder: [118, 130], arm: [180, 180], foot: [206, 187] },
    b: { hip: [168, 130], shoulder: [118, 130], arm: [186, 292], foot: [206, 187] },
    back: () => [line([84, 146], [182, 146], 10, 'pad'), line([100, 150], [100, 192], 6, 'frame'), line([166, 150], [166, 192], 6, 'frame')],
    front: (j) => dumbbell(j.hand),
  }),
  x_lateral_raise_machine: (t) => frontView(t, { seated: true, cable: false }),
  x_cable_lateral_raise: (t) => frontView(t, { seated: false, cable: true }),
  x_bayesian_curl: side({
    hot: 'arm',
    a: { hip: [150, 110], lean: 6, arm: [-24, -14], foot: [168, 187], foot2: [134, 187] },
    b: { hip: [150, 110], lean: 6, arm: [-14, 128], foot: [168, 187], foot2: [134, 187] },
    back: (j) => [...post(48, 20), dot([54, 174], 7, 'plate'), line([54, 174], j.hand, 2, 'cable')],
    front: (j) => [dot(j.hand, 5, 'plate')],
  }),
  x_bulgarian_split_squat: side({
    hot: 'thigh',
    a: { hip: [150, 114], lean: 8, arm: [0, 0], foot: [170, 187], foot2: [92, 148] },
    b: { hip: [146, 146], lean: 16, arm: [0, 0], foot: [170, 187], foot2: [92, 148] },
    back: () => [line([56, 158], [106, 158], 10, 'pad'), line([66, 162], [66, 192], 6, 'frame'), line([98, 162], [98, 192], 6, 'frame')],
    front: (j) => dumbbell(j.hand),
  }),
  x_dumbbell_rdl: side({
    hot: 'thigh',
    a: { hip: [148, 110], lean: 2, arm: [6, 6], foot: [148, 187] },
    b: { hip: [122, 118], lean: 74, arm: [-4, -4], foot: [148, 187] },
    front: (j) => dumbbell(j.hand),
  }),
  x_single_leg_press: side({
    hot: 'thigh',
    a: { hip: [112, 154], lean: -48, chest: [44, 14], foot: [160, 98], foot2: [166, 187] },
    b: { hip: [112, 154], lean: -48, chest: [44, 14], foot: [136, 122], foot2: [166, 187] },
    back: (j) => [line(j.on(-6, -16), j.on(52, -16), 11, 'pad'), line([90, 168], [90, 192], 8, 'frame'), line([120, 184], [240, 50], 7, 'frame'), line([240, 50], [240, 192], 7, 'frame'), line([60, 192], [262, 192], 6, 'frame')],
    front: (j) => [line(add(j.foot, -14, -22), add(j.foot, 28, 16), 9, 'frame'), dot(add(j.foot, 26, -22), 17, 'plate')],
  }),
  x_hip_thrust_machine: side({
    hot: 'glute',
    a: { hip: [134, 156], shoulder: [94, 124], chest: [34, 16], foot: [184, 186] },
    b: { hip: [144, 124], shoulder: [94, 122], chest: [34, 16], foot: [184, 186] },
    back: () => [line([80, 118], [84, 146], 14, 'pad'), line([70, 150], [70, 192], 8, 'frame'), line([50, 192], [230, 192], 6, 'frame')],
    front: (j) => [lever([228, 176], add(j.hip, 6, -15)), line(add(j.hip, -10, -15), add(j.hip, 14, -15), 11, 'pad'), dot([222, 170], 17, 'plate')],
  }),
  x_glute_kickback_machine: side({
    hot: 'glute',
    a: { hip: [134, 112], lean: 52, hand: [196, 116], leg: [42, -30], foot2: [142, 187] },
    b: { hip: [134, 112], lean: 52, hand: [196, 116], leg: [-36, -42], foot2: [142, 187] },
    back: (j) => [...post(214, 70), line([214, 108], [168, 118], 6, 'frame'), line([148, 122], [176, 100], 11, 'pad'), line([196, 116], [214, 116], 6, 'frame'), lever([150, 60], add(j.foot, -4, 4)), line([150, 60], [214, 74], 6, 'frame')],
    front: (j) => [line(add(j.foot, -8, -10), add(j.foot, -4, 14), 8, 'frame')],
  }),
  x_pendulum_squat: side({
    hot: 'thigh',
    a: { hip: [124, 108], lean: -14, chest: [4, 18], foot: [156, 176] },
    b: { hip: [112, 142], lean: -10, chest: [4, 18], foot: [156, 176] },
    back: (j) => [line([232, 192], [232, 30], 8, 'frame'), line([60, 192], [256, 192], 6, 'frame'), line([140, 186], [188, 176], 9, 'frame'), lever([232, 34], [70, j.shoulder[1] - 14]), lever([70, j.shoulder[1] - 14], j.on(20, -18)), dot([70, j.shoulder[1] - 14], 17, 'plate'), line(j.on(-6, -17), j.on(50, -17), 10, 'pad')],
    front: (j) => [line(j.on(-9, -10), j.on(-7, 10), 9, 'pad')],
  }),
  x_belt_squat: side({
    hot: 'thigh',
    a: { hip: [146, 104], lean: 6, hand: [188, 92], foot: [154, 180] },
    b: { hip: [128, 138], lean: 24, hand: [188, 92], foot: [154, 180] },
    back: (j) => [...post(212, 80), line([212, 92], [186, 92], 6, 'frame'), line([120, 188], [190, 188], 9, 'frame'), lever([60, 172], [142, j.hip[1] + 46]), dot([66, 166], 17, 'plate')],
    front: (j) => [line(add(j.hip, -11, -5), add(j.hip, 11, -3), 7, 'plate'), line(add(j.hip, 4, 0), [142, j.hip[1] + 46], 3, 'cable')],
  }),
  x_nordic_curl: side({
    hot: 'thigh',
    a: { hip: [126, 138], lean: 4, chest: [20, 16], foot: [86, 182] },
    b: { hip: [156, 158], lean: 60, chest: [20, 18], foot: [86, 182] },
    back: () => [line([70, 192], [150, 192], 7, 'pad')],
    front: () => [line([84, 170], [98, 170], 12, 'plate'), line([72, 190], [72, 166], 5, 'frame'), line([72, 168], [90, 168], 5, 'frame')],
  }),
  x_torso_rotation_machine: twist,
}
