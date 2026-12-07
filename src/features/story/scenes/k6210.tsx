/*
 * 成(なる・できあがる): だいくさんが かなづちで とんとん うちつけて、小屋が できあがる。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)  … だいくさん の あたま・どう・あし(さいごに 左はし で 立つ)
 *   2画目(一)  … 小屋の のきの 大きな はり
 *   3画目       … 手に もった かなづち(だいたい この あたり で うつ)
 *   4・5画目    … かべに うちつける ななめの 筋交い(X の かたち)
 *   6画目(丶)  … えんとつ から のぼる けむり(できあがりの しるし)
 *
 * ながれ
 *   小屋の はしら と やね だけ が 立っている。くもり空 で、いまにも 雨が ふりそう
 *   → だいくさんが あるいてきて、かべの いた を とんとん うつ(左 → まんなか → 右 と うつりながら)
 *   → 雨が ぱらぱら。いそいで うちおわる(かなづち は そっと おく)
 *   → くもり が はれて、左に もどって 「できた!」と りょううで を あげる
 *   → 筋交い が つき、えんとつ から けむり。ほね が ひかって、絵が うすくなり、字「成」が のこる
 *
 * 人は Person。あるきは walk、ふりむきは turnAround。かなづち は 手の 場所を personRig で もらって ここで 描く。
 */
import { backOut, during, easeIn, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, mixLimb, PALETTE, Person, personRig, posture, Rain, Sweat, turnAround, walk, type Limb, type PersonPose } from '../sceneFigures'

const CHAR = '成'

/** くぎり の時間(秒) */
const ARRIVE_FROM = 0.3
const ARRIVE_TO = 1.2
/** かなづち を おとす(うちおわって、あるき だす まえ) */
const PUT_DOWN = 6.15
const BACK_FROM = 6.2
const BACK_TO = 7.3
const CHEER = 7.6
const INK = 8.4
const DONE = 10.8
const DURATION = 11.6

const GROUND = 96
const HEIGHT = 58

/* ───── 小屋(かべ は x 30〜90、のき の はり は y 32、やね の てっぺん は 58,10) ───── */
const WALL_L = 30
const WALL_R = 90
const EAVE_Y = 32
const PEAK: Pt = [58, 10]
const ROOF_L = 22
const ROOF_R = 94
const PLANK_W = 5
const PLANKS_PER_SPOT = 4

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

/* ───── だいくさん の 作業場所(こし の x)と、うちはじめ ───── */
const SPOT_LEN = 1.25
/** かなづち 1回 の 長さ。うつ しゅんかん は 1回 の 8わり の ところ */
const CYCLE = 0.3
const HIT_AT = 0.8
const SPOTS = [
  { x: 24, start: 1.3 },
  { x: 44, start: 3.1 },
  { x: 64, start: 4.9 },
] as const
/** くぎ(うつ ところ)は こし から この きょり のさき、たかさ 57 */
const NAIL_DX = 16
const NAIL_Y = 57

/** あるく くぎり。さいごの 1本 は 左へ もどる */
const LEGS = [
  { from: -12, to: 24, start: ARRIVE_FROM, end: ARRIVE_TO },
  { from: 24, to: 44, start: SPOTS[0].start + SPOT_LEN, end: SPOTS[1].start },
  { from: 44, to: 64, start: SPOTS[1].start + SPOT_LEN, end: SPOTS[2].start },
  { from: 64, to: 24, start: BACK_FROM, end: BACK_TO },
] as const

/** i 本目 の いた を うつ 時刻 */
const hitTime = (spot: number, i: number): number => SPOTS[spot].start + CYCLE * (i + HIT_AT)

/** かなづち を ふる 1回 の うちの「あげ ぐあい」(0 = うった、1 = ふりあげた) */
function raise(f: number): number {
  if (f < 0.55) return easeOut(f / 0.55)
  if (f < HIT_AT) return 1 - easeIn((f - 0.55) / (HIT_AT - 0.55))
  return 0
}

/** いま うっている 場所(なければ null) */
function activeSpot(t: number): { readonly x: number; readonly start: number; readonly r: number; readonly ready: number } | null {
  for (const spot of SPOTS) {
    const ready = span(t, spot.start - 0.25, spot.start) * (1 - span(t, spot.start + SPOT_LEN, spot.start + SPOT_LEN + 0.2))
    if (ready > 0) {
      const f = Math.min(Math.max((t - spot.start) / CYCLE, 0), SPOT_LEN / CYCLE - 0.001) % 1
      return { x: spot.x, start: spot.start, r: t < spot.start ? 1 : raise(f), ready }
    }
  }
  return null
}

const HANG: Limb = { swing: 8, bend: 22 }

/** だいくさん の 場所・むき・かっこう */
function carpenterAt(t: number) {
  const leg = [...LEGS].reverse().find((l) => t >= l.start) ?? LEGS[0]
  const walking = walk(t, { ...leg, build: 'adult', height: HEIGHT, step: HEIGHT * 0.34, armSwing: 14 })
  const moving = t >= leg.start && t < leg.end
  const spot = activeSpot(t)
  const base = { ...walking, y: GROUND }
  const worry = t < SPOTS[0].start
  if (t >= CHEER) {
    return { ...base, ...turnAround(t, BACK_TO, 'left', 'right'), pose: posture('banzai', 'right') as PersonPose, face: 'joy' as const, spot: null, angle: 70 }
  }
  if (t >= BACK_TO) {
    return { ...base, ...turnAround(t, BACK_TO, 'left', 'right'), pose: { leftArm: HANG, rightArm: { swing: 10, bend: 20 } } as PersonPose, face: 'smile' as const, spot: null, angle: 70 }
  }
  if (spot !== null) {
    const strike: Pt = [spot.x + 7, NAIL_Y]
    const up: Pt = [spot.x + 4, 40]
    const hand: Limb = mixLimb(HANG, { to: [lerp(strike[0], up[0], spot.r), lerp(strike[1], up[1], spot.r)] }, spot.ready)
    // ぐっと 力を 入れて うつ。うで と むね も すこし まえ へ
    const pose: PersonPose = { leftArm: hand, rightArm: { swing: 28, bend: 40 }, torso: 6 * spot.ready, head: 4 * spot.ready }
    return { ...base, pose, face: 'strain' as const, spot, angle: lerp(70, -80 * spot.r, spot.ready) }
  }
  const pose: PersonPose = moving ? { ...walking.pose, leftArm: { swing: 20, bend: 30 }, torso: 4 } : { leftArm: HANG, rightArm: HANG }
  return { ...base, pose, face: worry || moving ? ('worried' as const) : ('normal' as const), spot: null, angle: 70 }
}

/** かなづち: 手の 場所 から 柄を のばし、先に 金の あたま(てまえ向き の 手 だけ) */
function Hammer({ x, y, angle, dir }: { readonly x: number; readonly y: number; readonly angle: number; readonly dir: 1 | -1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${dir} 1) rotate(${angle})`}>
      <rect x="-1.6" y="-0.7" width="9.6" height="1.4" rx="0.6" fill="#a5764b" />
      <rect x="6.4" y="-2.5" width="3.4" height="5" rx="0.8" fill="#8a929c" />
      <rect x="6.4" y="-2.5" width="1.2" height="5" rx="0.6" fill="#b8c0c8" />
    </g>
  )
}

/** うった しゅんかん に ぴかっと ひかる ひばな */
function Spark({ t }: SceneProps) {
  return (
    <>
      {SPOTS.flatMap((spot, s) =>
        Array.from({ length: PLANKS_PER_SPOT }, (_, i) => {
          const k = span(t, hitTime(s, i), hitTime(s, i) + 0.14)
          if (k <= 0 || k >= 1) return null
          const cx = spot.x + NAIL_DX + 1
          return (
            <g key={`${s}-${i}`} opacity={1 - k} stroke={PALETTE.sun} strokeWidth="0.9" strokeLinecap="round">
              <path d={`M${cx - 1} ${NAIL_Y - 2 - k * 3} l-2 -2 M${cx + 1} ${NAIL_Y - 2 - k * 3} l2 -2 M${cx} ${NAIL_Y - 3 - k * 4} v-2.4`} />
            </g>
          )
        }),
      )}
    </>
  )
}

/** かべ の いた。うった ときに うえ から ぽとんと はまる */
function Planks({ t }: SceneProps) {
  const WOOD = ['#e0b27a', '#d4a06a']
  return (
    <>
      {SPOTS.flatMap((_, s) =>
        Array.from({ length: PLANKS_PER_SPOT }, (_, i) => {
          const k = span(t, hitTime(s, i) - 0.12, hitTime(s, i), easeIn)
          if (k <= 0) return null
          const x = WALL_L + (s * PLANKS_PER_SPOT + i) * PLANK_W
          return (
            <g key={`${s}-${i}`} opacity={Math.min(1, k * 2)} transform={`translate(0 ${(1 - k) * -5})`}>
              <rect x={x} y={EAVE_Y} width={PLANK_W} height={GROUND - EAVE_Y} fill={WOOD[(s + i) % 2]} />
              <rect x={x} y={EAVE_Y} width="0.7" height={GROUND - EAVE_Y} fill="#a5764b" opacity="0.7" />
              <circle cx={x + PLANK_W / 2} cy={NAIL_Y} r="0.6" fill="#4a4f57" />
            </g>
          )
        }),
      )}
    </>
  )
}

/** 小屋の やね と えんとつ と はしら(はじまり で 立つ) */
function HutFrame({ t }: SceneProps) {
  const posts = span(t, 0, 0.5, backOut)
  const roof = span(t, 0.35, 1.0, backOut)
  const beam = span(t, 0.2, 0.7, easeOut)
  return (
    <>
      <ellipse cx="60" cy="97.6" rx="36" ry="2.6" fill="#000000" opacity="0.1" />
      <Layer scaleY={posts} origin={[60, GROUND]}>
        <rect x={WALL_L} y={EAVE_Y} width="3.4" height={GROUND - EAVE_Y} fill={PALETTE.bark} />
        <rect x={WALL_R - 3.4} y={EAVE_Y} width="3.4" height={GROUND - EAVE_Y} fill={PALETTE.bark} />
      </Layer>
      <Planks t={t} />
      <Layer scaleX={0.3 + 0.7 * beam} opacity={beam} origin={[27.5, 33]}>
        <Bone char={CHAR} n={2} color={PALETTE.bark} width={4.2} />
      </Layer>
      <Layer scale={roof} origin={[58, EAVE_Y]}>
        <rect x="74" y="15" width="6.4" height="11" rx="0.8" fill="#9a6a4a" />
        <path d={`M${ROOF_L} ${EAVE_Y} L${PEAK[0]} ${PEAK[1]} L${ROOF_R} ${EAVE_Y} Z`} fill="#cf6b52" />
        <path d={`M${PEAK[0]} ${PEAK[1]} L${ROOF_R} ${EAVE_Y} L${PEAK[0] + 4} ${EAVE_Y} Z`} fill="#b95a45" />
        <path d={`M${PEAK[0] - 1} ${PEAK[1] + 6} L${PEAK[0] - 17} ${EAVE_Y - 2} M${PEAK[0] + 3} ${PEAK[1] + 8} L${PEAK[0] + 18} ${EAVE_Y - 4}`} stroke="#b95a45" strokeWidth="0.8" fill="none" strokeLinecap="round" />
        <rect x="73.6" y="14" width="7.2" height="2.6" rx="1" fill="#7d553b" />
      </Layer>
    </>
  )
}

/** できあがり: 筋交い が つき、えんとつ から けむり */
function Finish({ t }: SceneProps) {
  const brace = span(t, PUT_DOWN + 0.2, BACK_TO, easeOut)
  const smokeOn = span(t, BACK_TO, BACK_TO + 0.5)
  return (
    <>
      <Layer opacity={brace > 0 ? 1 : 0}>
        <Bone char={CHAR} n={5} color="#8c5b3c" width={3} to={brace} />
        <Bone char={CHAR} n={4} color="#8c5b3c" width={3} from={0.3} to={Math.max(0.3, lerp(0.3, 1, brace))} />
      </Layer>
      {smokeOn > 0 &&
        [0, 0.5, 1].map((offset, i) => {
          const p = (((t - BACK_TO) * 0.5 + offset) % 1 + 1) % 1
          return <circle key={i} cx={78 + p * 7 + wave(t, 1.4, i) * 0.8} cy={14 - p * 7} r={1.6 + p * 2.2} fill="#c9d0da" opacity={smokeOn * (1 - p) * 0.9} />
        })}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 6)
  const me = carpenterAt(t)
  const { spot: _spot, angle, ...person } = me
  const rig = personRig({ ...person, build: 'adult', height: HEIGHT })
  const facingLeft = person.facing === 'left'
  const hand = facingLeft ? rig.world.arms.right.end : rig.world.arms.left.end
  // おわったら かなづち を ちかくの 地面に おく
  const drop = span(t, PUT_DOWN, PUT_DOWN + 0.3, easeIn)
  const lying: Pt = [70, 94.6]
  const hx = lerp(hand[0], lying[0], drop)
  const hy = lerp(hand[1], lying[1], drop)
  const hammerAngle = lerp(angle, 0, drop)
  const hammerVisible = t < CHEER
  const overcast = mix(t, 0.5, 2.8, 0, 1) * (1 - span(t, 5.6, 7.0))
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const sweat = during(t, SPOTS[2].start, SPOTS[2].start + SPOT_LEN + 0.3, 0.2)
  const head = rig.world.head
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} overcast={overcast} />
        <HutFrame t={t} />
        <Finish t={t} />
        <Layer opacity={span(t, ARRIVE_FROM - 0.2, ARRIVE_FROM + 0.1)}>
          <Person {...person} build="adult" height={HEIGHT} />
          {hammerVisible && <Hammer x={hx} y={hy} angle={hammerAngle} dir={facingLeft ? -1 : 1} />}
          <Sweat t={t} x={head[0] - 8} y={head[1] - 5} show={sweat} />
        </Layer>
        <Spark t={t} />
        <Rain t={t} amount={during(t, 3.4, 5.9, 0.5) * 0.55} ground={GROUND + 1} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
      <Layer scale={1 + bump} origin={[54.5, 54.5]}>
        <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      </Layer>
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: '小屋の はしら と やね が 立つ', sound: 'pop' },
    { at: ARRIVE_FROM, label: 'だいくさんが あるいてくる' },
    { at: SPOTS[0].start, label: 'とんとん と いたを うちつける', sound: 'pop' },
    { at: SPOTS[2].start, label: '雨が ふりそう。いそいで うつ' },
    { at: BACK_FROM, label: 'うちおわった。くもり が はれる' },
    { at: CHEER, label: '「できた!」 小屋が できあがり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '成 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
