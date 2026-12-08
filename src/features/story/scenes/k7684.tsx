/*
 * 的(まと): 白い まとに むかって、ひしゃくで 水を えいっ。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)      … まとの 上に たてた 小さな はた(さお)
 *   2・3画目       … 白い まとの 左はし と、上・右はし(まとの わく)
 *   4・5画目       … まとの まんなか の 線 と、した の 線(わく の よこ板)
 *   6画目(ノ)      … ひしゃくの え(もち手)
 *   7画目(まがり)  … ひしゃくの おわん の ぶぶん(子どもの からだの まえ あたり)
 *   8画目(てん)    … ひしゃくから とんでいく 水の つぶ
 *   (ひしゃくの 画は、字と ぴったり は かさならない。だいたい 同じ 場所・同じ 向き)
 *
 * ながれ
 *   白い まと が たつ → 男の子が ひしゃくを もって あるいてくる
 *   → バケツの 水を すくい、えいっ。でも 1かいめは とどかず 地面へ ぽちゃ(しょんぼり)
 *   → もう1ど すくって、ぐっと 力を 入れて えいっ → まとの まんなかに ぴちゃっ!(大よろこび)
 *   → ほね が ひかって、絵が うすくなり、字「的」が のこる
 *
 * 人は Person。あるきは walk。ひしゃく は 手に もつ ぼう(tools の stick)の さきに、おわんを 場面で 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Bucket, LOOKS, PALETTE, Person, personRig, Sigh, Sweat, walk, type PersonProps } from '../sceneFigures'

const CHAR = '的'

/** くぎり の時間(秒) */
const WALK_FROM = 0.9
const WALK_TO = 2.0
/** 1かいめ: すくう → ふりかぶる → えいっ(とどかない) */
const DIP1 = 2.3
const WIND1 = 3.0
const FLICK1 = 3.45
const LAND1 = 4.1
/** 2かいめ: すくう → ぐっと → えいっ(あたる) */
const DIP2 = 4.9
const WIND2 = 5.6
const FLICK2 = 6.05
const HIT = 6.65
const INK = 7.6
const DONE = 10.6
const DURATION = 11.4

const GROUND = 96
const KID_X = 84
const KID_HEIGHT = 44
type Pt = readonly [number, number]

/** まと の 場所(2・3画目の わく と そろえる)。まんなか の あか が 「あたり」 */
const BOARD = { x: 14, y: 33.5, w: 30, h: 46.5 } as const
const BULL: Pt = [29, 57]
/** バケツ の 場所(ひしゃく の おわん が とどく ところ) */
const BUCKET_X = 62
/** 1かいめ の おちる 場所(まと の てまえ の 地面) */
const SHORT_LAND: Pt = [47, 96]

const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]
const add = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]]
const sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]]

/** きまった 時間 に きまった 形 を 通り、あいだ を なめらかに つなぐ */
function keyed<T>(t: number, keys: readonly (readonly [number, T])[], blend: (a: T, b: T, k: number) => T): T {
  const [first] = keys
  if (t <= first[0]) return first[1]
  for (let i = 1; i < keys.length; i += 1) {
    const [t0, a] = keys[i - 1]
    const [t1, b] = keys[i]
    if (t <= t1) return blend(a, b, span(t, t0, t1, easeInOut))
  }
  return keys[keys.length - 1][1]
}

/** ひしゃく の 手 と おわん の 場所 */
type Grip = { readonly hand: Pt; readonly bowl: Pt }
const mixGrip = (a: Grip, b: Grip, k: number): Grip => ({ hand: lerpPt(a.hand, b.hand, k), bowl: lerpPt(a.bowl, b.bowl, k) })

/** もちあるく(おわん は 左 へ すこし 下がる) */
const CARRY: Grip = { hand: [74, 72], bowl: [55, 77] }
/** バケツ の 水に おわん を いれる */
const DIP: Grip = { hand: [73, 77], bowl: [BUCKET_X + 1, 89.5] }
/** すくって もちあげる(水が こぼれない ように ほぼ 水平) */
const LIFT: Grip = { hand: [73, 73], bowl: [56, 75] }
/** ふりかぶる(おわん を 手前の 下へ ひく) */
const WIND: Grip = { hand: [77, 74], bowl: [61, 83] }
/** えいっ(おわん が 前の 上へ はねあがる) */
const FLICK: Grip = { hand: [70, 63], bowl: [51, 55] }
/** 水が ぬけた あと の もどり */
const AFTER: Grip = { hand: [72, 70], bowl: [54, 73] }

function gripAt(t: number): Grip {
  return keyed<Grip>(
    t,
    [
      [0, CARRY],
      [WALK_TO, CARRY],
      [DIP1 + 0.3, DIP],
      [DIP1 + 0.55, DIP],
      [DIP1 + 0.9, LIFT],
      [WIND1, LIFT],
      [FLICK1 - 0.05, WIND],
      [FLICK1 + 0.12, FLICK],
      [FLICK1 + 0.5, AFTER],
      [DIP2 - 0.1, AFTER],
      [DIP2 + 0.3, DIP],
      [DIP2 + 0.55, DIP],
      [DIP2 + 0.9, LIFT],
      [WIND2, LIFT],
      [FLICK2 - 0.05, WIND],
      [FLICK2 + 0.12, FLICK],
      [FLICK2 + 0.6, AFTER],
    ],
    mixGrip,
  )
}

/** おわん に 水が 入っている 間(すくって から、えいっ と とばす まで) */
const waterInBowl = (t: number): number =>
  Math.max(span(t, DIP1 + 0.4, DIP1 + 0.6) * (1 - span(t, FLICK1 + 0.08, FLICK1 + 0.1)), span(t, DIP2 + 0.4, DIP2 + 0.6) * (1 - span(t, FLICK2 + 0.08, FLICK2 + 0.1)))

/** 男の子 の かっこう */
function kidAt(t: number): PersonProps {
  const w = walk(t, { from: 165, to: KID_X, start: WALK_FROM, end: WALK_TO, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  const grip = gripAt(t)
  const walking = t < WALK_TO
  const flick = Math.max(during(t, FLICK1 - 0.1, FLICK1 + 0.4, 0.15), during(t, FLICK2 - 0.1, FLICK2 + 0.5, 0.15))
  const winding = Math.max(during(t, WIND1, FLICK1, 0.1), during(t, WIND2, FLICK2, 0.1))
  const dipping = Math.max(during(t, DIP1 + 0.05, DIP1 + 0.7, 0.2), during(t, DIP2 + 0.05, DIP2 + 0.7, 0.2))
  const torso = 6 * dipping - 4 * winding + 7 * flick
  const head = 4 * dipping - 3 * winding + 3 * flick
  const face = t >= HIT ? 'joy' : t >= WIND2 ? 'strain' : t >= LAND1 ? 'sad' : t >= WIND1 ? 'strain' : 'normal'
  const hang = { swing: 6 + 16 * flick - 8 * winding, bend: 14 }
  const base = walking ? w.pose : {}
  return {
    ...w,
    y: GROUND,
    look: { ...LOOKS.boy, hat: 'cap' },
    face,
    // バケツ を 見る あいだ は 目線 を 下げる
    gazeY: 0.9 * dipping,
    pose: { ...base, rightArm: { to: grip.hand }, ...(walking ? {} : { leftArm: hang }), ...(walking ? {} : { torso, head }) },
  } as PersonProps
}

/** ひしゃく: 手に もつ ぼう(え)と、さきの おわん。水 が 入っていれば おわん の 中 に 見える */
function ladleOf(kid: PersonProps, grip: Grip, full: number) {
  const rigHand = personRig(kid).world.arms.right.end as Pt
  const tip = add(rigHand, sub(grip.bowl, grip.hand))
  return { tip, full, rigHand }
}

function Bowl({ tip, hand, full }: { readonly tip: Pt; readonly hand: Pt; readonly full: number }) {
  // え の むき(手 → さき)。おわん は え の さきに つき、口 は うえ がわ
  const angle = (Math.atan2(tip[1] - hand[1], tip[0] - hand[0]) * 180) / Math.PI
  return (
    <g transform={`translate(${tip[0]} ${tip[1]}) rotate(${angle})`}>
      {/* おわん の 外がわ → ふち → 中 */}
      <ellipse cx="2.6" cy="0" rx="3.8" ry="3.7" fill="#b98a55" />
      <ellipse cx="2.6" cy="0" rx="2.9" ry="2.8" fill="#8f6538" />
      {full > 0 && <ellipse cx="2.6" cy="0" rx={2.5 * full} ry={2.4 * full} fill="#9bd7f7" />}
      {full > 0 && <ellipse cx="1.8" cy="-0.8" rx={0.9 * full} ry={0.6 * full} fill="#ffffff" opacity="0.7" />}
    </g>
  )
}

/** 水の つぶ が とんでいく(from → to、ふわっと うえへ もちあがってから おちる) */
function Flight({ t, t0, t1, from, to, rise }: { readonly t: number; readonly t0: number; readonly t1: number; readonly from: Pt; readonly to: Pt; readonly rise: number }) {
  const drops = [0, 0.05, 0.1, 0.15, 0.2]
  return (
    <>
      {drops.map((delay, i) => {
        const p = span(t, t0 + delay, t1 + delay * 0.4)
        if (p <= 0 || p >= 1) return null
        const spread = (i - 2) * 1.2
        const x = lerp(from[0], to[0], p)
        const y = lerp(from[1], to[1], p) - rise * Math.sin(p * Math.PI) + spread * Math.sin(p * Math.PI)
        const r = Math.max(0.5, 1.5 - i * 0.12)
        return <ellipse key={delay} cx={x} cy={y} rx={r} ry={r * 1.25} fill="#7cc4f2" stroke="#4fa6dd" strokeWidth="0.3" />
      })}
    </>
  )
}

/** まと: 白い 板 を 2本の あし で たてる。上に 小さな はた。まんなか に あかい まる */
function Target({ t }: SceneProps) {
  const rise = span(t, 0, 0.7, backOut)
  const flag = span(t, 0.5, 0.9, backOut)
  const { x, y, w, h } = BOARD
  return (
    <Layer scale={rise} origin={[x + w / 2, GROUND]}>
      <ellipse cx={x + w / 2} cy="97.6" rx="19" ry="2.4" fill="#000000" opacity="0.1" />
      {/* あし(2本)と よこ板 */}
      <path d={`M${x + 5} ${y + h} L${x + 3} ${GROUND + 0.6} M${x + w - 5} ${y + h} L${x + w - 3} ${GROUND + 0.6}`} stroke={PALETTE.bark} strokeWidth="2.6" strokeLinecap="round" />
      {/* 上の はた(1画目) */}
      <Layer scale={flag} origin={[BULL[0], y]}>
        <path d={`M${x + 15} ${y} L${x + 10} ${y - 17}`} stroke={PALETTE.bark} strokeWidth="1.1" strokeLinecap="round" />
        <path d={`M${x + 14.8} ${y - 15.5} L${x + 6} ${y - 12.5} L${x + 13.4} ${y - 8.8} Z`} fill="#e5463b" />
      </Layer>
      {/* 白い 板(かげ → 板 → ふち) */}
      <rect x={x + 1.2} y={y + 1.2} width={w} height={h} rx="2.4" fill="#000000" opacity="0.12" />
      <rect x={x} y={y} width={w} height={h} rx="2.4" fill="#fbfbf7" stroke="#d6d3c7" strokeWidth="1" />
      {/* まる(あか・しろ・あか) */}
      <circle cx={BULL[0]} cy={BULL[1]} r="10.5" fill="#e5463b" />
      <circle cx={BULL[0]} cy={BULL[1]} r="7.2" fill="#fbfbf7" />
      <circle cx={BULL[0]} cy={BULL[1]} r="3.8" fill="#e5463b" />
    </Layer>
  )
}

/** まとに あたった 水: ぴちゃっ と はねて、しみが ひろがり、すこし たれる */
function HitSplash({ t }: SceneProps) {
  const p = span(t, HIT, HIT + 0.45, easeOut)
  if (p <= 0) return null
  const stain = span(t, HIT, HIT + 0.5, easeOut)
  const drip = span(t, HIT + 0.35, HIT + 1.6)
  const fade = 1 - span(t, HIT + 0.2, HIT + 0.55)
  const at: Pt = [BULL[0] + 2, BULL[1]]
  return (
    <>
      <ellipse cx={at[0]} cy={at[1]} rx={6 * stain} ry={5 * stain} fill="#7cc4f2" opacity="0.8" />
      <ellipse cx={at[0] - 1.5} cy={at[1] - 1.5} rx={2 * stain} ry={1.2 * stain} fill="#ffffff" opacity="0.55" />
      <rect x={at[0] - 0.6} y={at[1] + 2} width="1.2" height={Math.max(0, 14 * drip)} rx="0.6" fill="#7cc4f2" opacity="0.8" />
      <circle cx={at[0]} cy={at[1] + 2 + 14 * drip} r={Math.max(0, 1.2 * drip)} fill="#7cc4f2" opacity="0.8" />
      {fade > 0 &&
        [0, 1, 2, 3, 4, 5, 6].map((i) => {
          const a = (i / 7) * Math.PI * 2 + 0.3
          const d = 6 + 9 * p
          return <circle key={i} cx={at[0] + Math.cos(a) * d + 3 * p} cy={at[1] + Math.sin(a) * d * 0.9 + 4 * p * p} r={Math.max(0, 1.4 * (1 - p * 0.5))} fill="#9bd7f7" opacity={fade} />
        })}
    </>
  )
}

/** 1かいめ: とどかずに 地面へ ぽちゃ。みずたまり が すこし のこる */
function ShortSplash({ t }: SceneProps) {
  const p = span(t, LAND1, LAND1 + 0.4, easeOut)
  if (p <= 0) return null
  const fade = 1 - span(t, LAND1 + 0.1, LAND1 + 0.5)
  return (
    <>
      <ellipse cx={SHORT_LAND[0]} cy={SHORT_LAND[1] + 1.2} rx={5 * p} ry={1.2 * p} fill="#7cc4f2" opacity={0.7 * (1 - span(t, LAND1 + 1.5, LAND1 + 3.5) * 0.7)} />
      {fade > 0 &&
        [-1, 0, 1].map((i) => (
          <circle key={i} cx={SHORT_LAND[0] + i * 4 * p} cy={SHORT_LAND[1] - 4 * Math.sin(p * Math.PI) * (1 - Math.abs(i) * 0.3)} r="1.1" fill="#9bd7f7" opacity={fade} />
        ))}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const kid = kidAt(t)
  const grip = gripAt(t)
  const ladle = ladleOf(kid, grip, waterInBowl(t))
  const head = personRig(kid).world.head
  // えいっ の とき、おわん の さき から 水が とぶ
  const release1 = ladleOf({ ...kid, pose: { ...(kid.pose ?? {}), rightArm: { to: FLICK.hand } } } as PersonProps, FLICK, 0).tip
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const bowlHand: Pt = ladle.rigHand
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[96, 14]} clouds={[[70, 12, 0.7], [30, 8, 0.5]]} />
        <Target t={t} />
        <Layer scale={span(t, 0.3, 0.7, backOut)} origin={[BUCKET_X, GROUND]}>
          <Bucket x={BUCKET_X} y={GROUND} width={11} water />
        </Layer>
        <Bird x={140 - span(t, 0.8, 3.4) * 170} y={13 + wave(t, 1.6) * 1.5} t={t} flying facing="left" size={0.8} />
        <Person {...kid} tools={{ right: { kind: 'stick', tip: ladle.tip } }} />
        <Bowl tip={ladle.tip} hand={bowlHand} full={ladle.full} />
        <Flight t={t} t0={FLICK1 + 0.12} t1={LAND1} from={release1} to={SHORT_LAND} rise={9} />
        <Flight t={t} t0={FLICK2 + 0.12} t1={HIT} from={release1} to={[BULL[0] + 6, BULL[1]]} rise={7} />
        <ShortSplash t={t} />
        <HitSplash t={t} />
        <Sweat t={t} x={head[0] + 5} y={head[1] - 6} show={during(t, LAND1 + 0.1, DIP2 + 0.4, 0.2)} />
        <Sigh x={head[0] + 5} y={head[1] + 4} p={span(t, LAND1 + 0.2, LAND1 + 0.9, easeOut)} show={during(t, LAND1 + 0.2, LAND1 + 0.9, 0.2)} dir={1} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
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
    { at: 0, label: '白い まとが たつ', sound: 'pop' },
    { at: WALK_FROM, label: '男の子が ひしゃくを もって やってくる' },
    { at: DIP1, label: 'バケツの 水を すくって、えいっ' },
    { at: LAND1, label: 'とどかない…', sound: 'pop' },
    { at: DIP2, label: 'もういちど すくって、ぐっと 力を 入れる' },
    { at: HIT, label: 'ぴちゃっ! まとに あたった', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '的 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
