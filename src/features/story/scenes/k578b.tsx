/*
 * 型(かた): すなばで バケツに すなを つめて、ぽん。おなじ かたちが できる。
 *
 * ほね(画と絵の対応)
 *   1〜6画目(刑) … 空の ひろがり。できた すなの かたが 左右に ならぶ ところ(だいたい の 場所)
 *   7画目(一)    … たて札(すなばの かんばん)の よこ板。かたの 絵が 3つ ならぶ
 *   8画目(丨)    … たて札を ささえる 柱
 *   9画目(一)    … すなばの わく(いちばん下の 長い 板)。うえが すなの 地面
 *
 * ながれ
 *   すなばが できる → バケツを もった 子が あるいてきて、まんなかに しゃがむ
 *   → すなを すくって バケツに つめる → ぎゅっと おす(力を 入れる)
 *   → くるっと ひっくりかえして ぽん → バケツを もちあげると、おなじ かたちの すなの かたが できている!
 *   → もう 1回。おなじ かたちが もう 1つ(左がわ)
 *   → 子が たちあがって バケツを かかげ、「できた!」と よろこぶ
 *   → ほね が ひかって、絵が うすくなり、字「型」が のこる
 *
 * 人は Person(あるきは walk、ふりむきは turnAround、しゃがみは posture('squat'))。
 * バケツ・すなの かた・たて札 は この 場面だけの 物なので、ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, holdPose, LOOKS, mixPose, Person, posture, turnAround, walk, type Limb, type PersonPose } from '../sceneFigures'

const CHAR = '型'

/** くぎり の時間(秒) */
const TURN = 2.0
const CHEER = 6.15
const INK = 7.5
const DONE = 10.0
const DURATION = 10.6

/** 地面(子の足もと・すなの かたの 底) */
const GY = 98
const KID_X = 27
const KID_HEIGHT = 44

/** すなの いろ */
const SAND = '#efd49a'
const SAND_DARK = '#d9b877'
const SAND_CAKE = '#e8c88a'
const WOOD = '#b9824f'
const WOOD_DARK = '#946036'
const PAIL = '#e8574b'
const PAIL_DARK = '#c4403a'

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]

/** 1回ぶん の しごと: side = +1 は 画面の 右がわ、-1 は 左がわ に かたを つくる */
type Round = { readonly t0: number; readonly s: number; readonly side: 1 | -1 }
const ROUNDS: readonly Round[] = [
  { t0: 2.4, s: 0.8, side: 1 },
  { t0: 4.4, s: 0.65, side: -1 },
]
/** 1回の 長さ(u の 単位) */
const ROUND_U = 2.5
const roundEnd = (r: Round): number => r.t0 + ROUND_U * r.s

/** バケツ(うつぶせ に おいた とき の 中心)と、かた の 場所 */
const B0: Pt = [KID_X, GY - 4.5]
const REACH = 15
const castX = (side: 1 | -1): number => KID_X + side * REACH
/** すなを ほる 場所(バケツ の よこ の 地面) */
const digSpot = (side: 1 | -1): Pt => [KID_X + side * 11, GY - 0.8]
const mouthOf = (side: 1 | -1): Pt => [KID_X + side * 1.5, GY - 10.5]

/** バケツ の ようす */
type PailState = {
  readonly x: number
  readonly y: number
  readonly rot: number
  readonly fill: number
  /** 手の 場所(なければ だらり) */
  readonly leftHand?: Pt
  readonly rightHand?: Pt
  readonly lump?: Pt
  readonly face: 'normal' | 'smile' | 'strain' | 'joy'
}

/** バケツ の よこ(はしの つかみ場所)。手は ここを もつ */
const grip = (p: Pt, side: number, dy = -0.5): Pt => [p[0] + side * 5.3, p[1] + dy]

function roundState(t: number, r: Round): PailState {
  const u = (t - r.t0) / r.s
  const side = r.side
  const work = (hand: Pt): Pick<PailState, 'leftHand' | 'rightHand'> => (side > 0 ? { leftHand: hand } : { rightHand: hand })
  const other = (hand: Pt): Pick<PailState, 'leftHand' | 'rightHand'> => (side > 0 ? { rightHand: hand } : { leftHand: hand })
  const b1: Pt = [castX(side), B0[1]]
  if (u < 0.3) return { x: B0[0], y: B0[1], rot: 0, fill: 0, ...work(mouthOf(side)), face: 'smile' }
  if (u < 1.0) {
    // すくう: ほる → もちあげて バケツへ、を 2回
    const ph = ((u - 0.3) / 0.7) * 2
    const frac = ph % 1
    const dig = digSpot(side)
    const mouth = mouthOf(side)
    const down = frac < 0.5
    const hand = down ? lerpPt(mouth, dig, easeInOut(frac * 2)) : lerpPt(dig, mouth, easeInOut((frac - 0.5) * 2))
    const lump: Pt | undefined = down ? undefined : [hand[0], hand[1] + 1.3]
    return { x: B0[0], y: B0[1], rot: 0, fill: span(u, 0.35, 1.0), ...work(hand), lump, face: 'smile' }
  }
  if (u < 1.4) {
    // ぎゅっと おす(りょう手で バケツの 口を おさえる)
    const press = Math.abs(Math.sin(span(u, 1.0, 1.4) * Math.PI * 2)) * 1.4
    return { x: B0[0], y: B0[1], rot: 0, fill: 1, ...work([B0[0] + side * 1.5, B0[1] - 6.2 + press]), ...other([B0[0] - side * 3, B0[1] - 6.2 + press]), face: 'strain' }
  }
  if (u < 1.9) {
    // くるっと ひっくりかえして、かたの 場所へ
    const k = easeInOut(span(u, 1.4, 1.9))
    const p: Pt = [lerp(B0[0], b1[0], k), lerp(B0[1], b1[1], k) - Math.sin(k * Math.PI) * 9]
    return { x: p[0], y: p[1], rot: side * 180 * k, fill: 1, ...work(grip(p, side)), face: 'strain' }
  }
  if (u < 2.1) {
    // ぽん!(上から 1回 おして おく)
    const press = Math.sin(span(u, 1.9, 2.1) * Math.PI) * 0.9
    return { x: b1[0], y: b1[1] + press * 0.4, rot: side * 180, fill: 1, ...work([b1[0], b1[1] - 6.4 + press]), face: 'strain' }
  }
  // もちあげる: かたが のこる
  const k = easeInOut(span(u, 2.1, 2.5))
  const p: Pt = [lerp(b1[0], B0[0], k), lerp(b1[1], B0[1], k) - Math.sin(k * Math.PI) * 11]
  return { x: p[0], y: p[1], rot: side * 180 * (1 - k), fill: 0, ...work(grip(p, side)), face: 'joy' }
}

/** 子の ようす ぜんぶ(あるく → しゃがむ → 2回の しごと → よろこぶ) */
function plan(t: number) {
  const walking = walk(t, { from: -12, to: KID_X, start: 0.6, end: 1.9, build: 'child', height: KID_HEIGHT })
  const turn = turnAround(t, TURN, 'right', 'front')
  const stand = posture('stand', 'front')
  const squat = posture('squat', 'front')
  const frontPlace = { x: KID_X, y: GY, facing: 'front', build: 'child', height: KID_HEIGHT, pose: stand } as const
  const hold = holdPose(frontPlace, 'overhead', 9)

  const sq = span(t, ROUNDS[0].t0, ROUNDS[0].t0 + 0.24, easeInOut) * (1 - span(t, CHEER, CHEER + 0.5, easeInOut))
  const base = mixPose(stand, squat, sq)
  const round = ROUNDS.find((r) => t >= r.t0 && t < roundEnd(r))

  let pail: PailState
  let pose: PersonPose
  let lift = 0
  if (t < TURN) {
    // バケツを 手に さげて あるいてくる
    const carry: Pt = [walking.x + 8, 88.5]
    pail = { x: carry[0], y: carry[1], rot: 0, fill: 0, leftHand: [carry[0], carry[1] - 6], face: 'normal' }
    pose = walking.pose
  } else if (t < ROUNDS[0].t0) {
    // むきを かえて、バケツを まえに おく
    const k = easeInOut(span(t, TURN, ROUNDS[0].t0))
    const p = lerpPt([KID_X + 8, 88.5], B0, k)
    pail = { x: p[0], y: p[1], rot: 0, fill: 0, leftHand: [p[0] + 5.3, p[1] - 1], rightHand: [p[0] - 5.3, p[1] - 1], face: 'smile' }
    pose = base
  } else if (round) {
    pail = roundState(t, round)
    pose = base
  } else if (t < CHEER) {
    // 2回めが おわって、たちあがる まえ
    pail = { x: B0[0], y: B0[1], rot: 0, fill: 0, leftHand: [B0[0] + 5.3, B0[1] - 1], rightHand: [B0[0] - 5.3, B0[1] - 1], face: 'joy' }
    pose = base
  } else {
    // たちあがって、バケツを かかげる
    const k = easeInOut(span(t, CHEER, CHEER + 0.55))
    const jump = span(t, CHEER + 0.55, INK) > 0 ? Math.abs(Math.sin((t - CHEER - 0.55) * 7)) * 2.6 : 0
    lift = jump
    const p = lerpPt(B0, hold.at, k)
    pail = { x: p[0], y: p[1] - jump, rot: 0, fill: 0, face: 'joy' }
    pose = mixPose(base, { ...stand, ...hold.pose }, k)
  }

  const arm = (hand: Pt | undefined, current: Limb | undefined): Limb | undefined => (hand ? { to: hand } : current)
  const finalPose: PersonPose = t >= CHEER
    ? pose
    : { ...pose, leftArm: arm(pail.leftHand, pose.leftArm), rightArm: arm(pail.rightHand, pose.rightArm) }
  const place = t < TURN ? walking : { ...walking, ...turn }
  return { place, pail, pose: finalPose, lift }
}

/** バケツ(ふち が ひとつ、すなが もりあがる) */
function Pail({ x, y, rot, fill }: { readonly x: number; readonly y: number; readonly rot: number; readonly fill: number }) {
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${rot.toFixed(1)})`}>
      <path d="M-5 -4.5 H5 L4 4.5 H-4 Z" fill={PAIL} />
      <path d="M2.2 -4.5 H5 L4 4.5 H1.6 Z" fill={PAIL_DARK} opacity="0.5" />
      <path d="M-4.4 0 H4.4" stroke="#f58a7e" strokeWidth="0.9" />
      <rect x="-5.5" y="-5.4" width="11" height="1.8" rx="0.9" fill={PAIL_DARK} />
      {fill > 0 && <ellipse cx="0" cy="-5.3" rx="4.2" ry={0.4 + fill * 1.7} fill={SAND_CAKE} />}
    </g>
  )
}

/** すなの かた(バケツと おなじ かたち)。底の まんなかが x、y */
function Cast({ x, y, bump }: { readonly x: number; readonly y: number; readonly bump: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(1 ${1 + bump})`}>
      <path d="M-5 0 L-4 -8 Q-4 -9.2 -2.8 -9.2 H2.8 Q4 -9.2 4 -8 L5 0 Z" fill={SAND_CAKE} />
      <path d="M1.6 -9.2 H2.8 Q4 -9.2 4 -8 L5 0 H1.2 Z" fill={SAND_DARK} opacity="0.55" />
      <path d="M-4.5 -4.5 H4.6 M-4.8 -1.6 H4.9" stroke={SAND_DARK} strokeWidth="0.7" strokeLinecap="round" />
    </g>
  )
}

/** すなばの うしろ の たて札(かたの 絵が 3つ) */
function Sign() {
  return (
    <>
      <rect x="53" y="66" width="3.2" height="25" rx="0.8" fill={WOOD_DARK} />
      <rect x="33" y="57" width="44" height="13" rx="2" fill={WOOD} />
      <rect x="34.5" y="58.5" width="41" height="10" rx="1.4" fill="#d9a76a" />
      {[43, 55, 67].map((cx) => (
        <path key={cx} d={`M${cx - 3.2} 67.4 L${cx - 2.6} 61.6 Q${cx - 2.6} 61 ${cx - 2} 61 H${cx + 2} Q${cx + 2.6} 61 ${cx + 2.6} 61.6 L${cx + 3.2} 67.4 Z`} fill={PAIL} />
      ))}
    </>
  )
}

/** すなばの 地面と わく */
function Sandbox({ t }: SceneProps) {
  const grow = span(t, 0, 0.7, backOut)
  return (
    <Layer opacity={Math.min(1, grow * 1.4)} origin={[54.5, 98]} scaleY={0.6 + 0.4 * Math.min(1, grow)}>
      <rect x="-2" y="90" width="113" height="21" fill={SAND} />
      <g fill={SAND_DARK} opacity="0.7">
        {[[8, 102], [20, 106], [33, 101], [47, 105], [78, 103], [92, 107], [101, 100], [64, 108]].map(([cx, cy]) => (
          <circle key={`${cx}${cy}`} cx={cx} cy={cy} r="0.7" />
        ))}
      </g>
      <rect x="-2" y="87.4" width="113" height="4.2" rx="1" fill={WOOD} />
      <rect x="-2" y="90.2" width="113" height="1.4" fill={WOOD_DARK} />
    </Layer>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const { place, pail, pose, lift } = plan(t)
  const revealed = ROUNDS.map((r) => ({ x: castX(r.side), at: r.t0 + 1.9 * r.s }))
  // 1ぴきの 小鳥が たて札に とまる
  const arrive = span(t, 3.0, 3.9, easeOut)
  const landed = arrive >= 1
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Sign />
        <Sandbox t={t} />
        {revealed.map((c, i) =>
          t >= c.at ? <Cast key={i} x={c.x} y={GY} bump={Math.sin(span(t, c.at + 0.2, c.at + 0.6) * Math.PI) * 0.07} /> : null,
        )}
        <Layer opacity={span(t, 0.45, 0.65)}>
          <Person
            {...place}
            y={GY}
            lift={lift}
            look={LOOKS.boy}
            pose={pose}
            face={pail.face}
            held={<Pail x={pail.x} y={pail.y} rot={pail.rot} fill={pail.fill} />}
          />
          {pail.lump && <circle cx={pail.lump[0]} cy={pail.lump[1]} r="1.5" fill={SAND_CAKE} />}
        </Layer>
        {arrive > 0 && <Bird x={118 - arrive * 82} y={10 + arrive * 44 - Math.sin(arrive * Math.PI) * 8 - (landed ? Math.abs(Math.sin(t * 4)) * 0.8 : 0)} t={t} flying={!landed} />}
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'すなばが できる', sound: 'pop' },
    { at: 0.6, label: 'バケツを もった 子が くる' },
    { at: ROUNDS[0].t0 + 0.3 * ROUNDS[0].s, label: 'すなを バケツに つめる' },
    { at: ROUNDS[0].t0 + 1.9 * ROUNDS[0].s, label: 'ぽん! おなじ かたちが できた', sound: 'pop' },
    { at: ROUNDS[1].t0 + 1.9 * ROUNDS[1].s, label: 'もう 1つ。おなじ かたち', sound: 'pop' },
    { at: CHEER, label: 'できた! と よろこぶ' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '型 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
