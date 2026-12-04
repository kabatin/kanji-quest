/*
 * 味(あじ): えだの さきの み を ぱくり。どんな あじ?(口 + 未)
 *
 * ほね(画と絵の対応)
 *   1・2・3画目(口)   … 子どもの あたまの 左うえに ぽん と出る「あじの ふきだし」の 中の、大きく あけた 口
 *   4画目             … 木の 上の ほうの えだ(小鳥が とまる)
 *   5画目             … 木の 下の ほうの 長い えだ。左の さきに 赤い み が なる
 *   6画目             … 木の みき
 *   7・8画目          … みき から 左右へ たれた えだ(葉っぱ いっぱい)
 *
 * ながれ
 *   木が そだち、えだの さきに 赤い み が なる
 *   → おなかを すかせた 子どもが とぼとぼ あるいてきて、み を 見つけて「はっ」
 *   → せのび と ジャンプ。1回目は のびあがり、2回目で もぎとる
 *   → ぱくり! すると 左うえに ふきだしが ぽん と出て、大きな 口の 中で もぐもぐ(あまい あじ)
 *   → 子どもは にっこり。ほね が ひかって、絵が うすくなり、字「味」が のこる
 *
 * 人は Person、あるきは walk。み を とる うで は { to } で 点を さす(手先が み に とどく)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Sigh, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '味'

/** くぎり の時間(秒) */
const WALK_FROM = 1.0
const WALK_TO = 2.6
const NOTICE = 3.0
const HOP1 = 3.5
const HOP2 = 4.2
/** 2回目の ジャンプの てっぺん = もぎとる しゅんかん */
const PLUCK = HOP2 + 0.28
const MOUTH = 5.1
const BUBBLE = 5.3
const INK = 7.0
const DONE = 9.8
const DURATION = 10.6

const GROUND = 96
const KID_X = 50
const KID_HEIGHT = 44
/** えだの さきに なる み(5画目の 左はし の ちょっと 下) */
const FRUIT: Point = [41.4, 56.6]
const FRUIT_R = 2.5

type Point = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const clamp01 = (v: number): number => Math.min(1, Math.max(0, v))

const FRUIT_RED = '#e5463b'
const FRUIT_SHINE = '#ff8f7d'
const LIP = '#e36a6a'
const MOUTH_IN = '#7d2b2f'
const TONGUE = '#f39ab0'
const BUBBLE_FILL = '#fff6ef'
const BUBBLE_RIM = '#f7c9b8'

/** きまった 時間に きまった かっこう を とおり、あいだ を なめらかに つなぐ */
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

/** 葉の ふさ(こい 色 の 上に 明るい 色) */
function Leaves({ x, y, r }: { readonly x: number; readonly y: number; readonly r: number }) {
  return (
    <>
      <circle cx={x} cy={y} r={r} fill={PALETTE.leafDark} />
      <circle cx={x - r * 0.25} cy={y - r * 0.3} r={r * 0.72} fill={PALETTE.leaf} />
      <circle cx={x - r * 0.4} cy={y - r * 0.45} r={r * 0.32} fill={PALETTE.leafLight} />
    </>
  )
}

/** 木: みき → えだ → 葉 の じゅんに そだつ。5画目の えだ は 風と、もぎとった ときに ゆれる */
function Tree({ t }: SceneProps) {
  const trunk = span(t, 0, 0.55, backOut)
  const boughs = span(t, 0.3, 0.75, backOut)
  const leaves = span(t, 0.55, 1.05, backOut)
  const wind = wave(t, 3.4) * 0.8
  const since = Math.max(0, t - PLUCK)
  // もぎとった とき、5画目の えだ が はずんで しずまる
  const bounce = t >= PLUCK ? Math.sin(since * 22) * Math.exp(-since * 4.5) * 3.2 : 0
  const fruit = span(t, 1.0, 1.5, backOut)
  const fruitOn = t < PLUCK
  return (
    <>
      <ellipse cx="63.6" cy="97.8" rx={22 * trunk} ry="3" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[63.6, 96]}>
        <path d="M54 97.5 Q60.4 92 59.2 84 L68 84 Q67.6 92 74 97.5 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={6} color={PALETTE.bark} width={9} />
        <path d="M61.4 30 q1.6 5 0 11 M66 62 q-1.4 5 0.2 10" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.2" strokeLinecap="round" />
      </Layer>
      <Layer scale={boughs} origin={[63.6, 50]}>
        <Bone char={CHAR} n={4} color={PALETTE.bark} width={4.6} />
        <Bone char={CHAR} n={7} color={PALETTE.bark} width={3.6} />
        <Bone char={CHAR} n={8} color={PALETTE.bark} width={3.6} />
      </Layer>
      {/* 5画目の えだ: みき の 近くで ゆれる(ゆれ の じく は みき) */}
      <Layer scale={boughs} origin={[63.6, 50]}>
        <Layer rotate={bounce + wind * 0.4} origin={[63.6, 50]}>
          <Bone char={CHAR} n={5} color={PALETTE.bark} width={4.8} />
          <Layer scale={leaves} origin={[88, 48]}>
            <Leaves x={88} y={44} r={4.6} />
          </Layer>
          <Layer scale={leaves} origin={[48, 50]}>
            <Leaves x={48} y={47} r={3.6} />
          </Layer>
          {/* み: えだ の さき から ちいさな へた で ぶらさがる */}
          {fruitOn && fruit > 0 && (
            <Layer scale={fruit} origin={[FRUIT[0], FRUIT[1] - FRUIT_R]}>
              <path d={`M${FRUIT[0] + 0.4} 52.2 Q${FRUIT[0] + 0.2} ${FRUIT[1] - 3.4} ${FRUIT[0]} ${FRUIT[1] - FRUIT_R}`} fill="none" stroke={PALETTE.barkDark} strokeWidth="0.7" strokeLinecap="round" />
              <FruitBody x={FRUIT[0]} y={FRUIT[1]} s={1} />
            </Layer>
          )}
        </Layer>
      </Layer>
      <Layer scale={leaves} origin={[63.6, 20]} rotate={wind}>
        <Leaves x={63.6} y={15} r={10} />
        <Leaves x={52} y={22} r={6} />
        <Leaves x={75} y={22} r={6.4} />
        <Leaves x={48} y={27} r={4.4} />
        <Leaves x={80} y={26.6} r={4.6} />
        <Leaves x={31} y={82} r={4.8} />
        <Leaves x={94} y={79} r={5} />
        <Leaves x={44} y={68} r={3.6} />
        <Leaves x={82} y={66} r={3.6} />
      </Layer>
    </>
  )
}

/** み(まるい 赤い み。x, y は まんなか、s は 大きさ) */
function FruitBody({ x, y, s }: { readonly x: number; readonly y: number; readonly s: number }) {
  const r = FRUIT_R * s
  if (r <= 0) return null
  return (
    <>
      <circle cx={x} cy={y} r={r} fill={FRUIT_RED} />
      <circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.32} fill={FRUIT_SHINE} />
      <path d={`M${x} ${y - r} q${r * 0.5} ${-r * 0.7} ${r * 0.9} ${-r * 0.45}`} fill="none" stroke={PALETTE.leaf} strokeWidth="0.8" strokeLinecap="round" />
    </>
  )
}

/** 小鳥: 4画目の えだ に とまっている。子どもが ジャンプ して み を とると おどろいて とんでいく */
function Songbird({ t }: SceneProps) {
  const arrive = span(t, 1.6, 2.3, easeOut)
  const leave = span(t, PLUCK, PLUCK + 0.8, easeInOut)
  if (arrive <= 0 || leave >= 1) return null
  const perch: Point = [73, 27.6]
  const x = arrive < 1 ? lerp(118, perch[0], arrive) : lerp(perch[0], 122, leave)
  const y = arrive < 1 ? lerp(6, perch[1], arrive) - Math.sin(arrive * Math.PI) * 5 : lerp(perch[1], -4, leave)
  const flying = arrive < 1 || leave > 0
  const hop = flying ? 0 : Math.max(0, wave(t, 1.1)) * 0.8
  return <Bird x={x} y={y - hop} t={t} flying={flying} facing={leave > 0 ? 'right' : 'left'} />
}

/** 子どもの もとの かっこう(うで の しじ は あとで かさねる) */
function kidBase(t: number): PersonProps {
  const walking = walk(t, { from: KID_X + 70, to: KID_X, start: WALK_FROM, end: WALK_TO, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  const hop = Math.sin(span(t, HOP1, HOP1 + 0.45) * Math.PI) * 2.4 + Math.sin(span(t, HOP2, HOP2 + 0.56) * Math.PI) * 4.6
  const looking = during(t, NOTICE - 0.1, PLUCK + 0.5, 0.25)
  const chew = t >= BUBBLE ? wave(t - BUBBLE, 0.45) : 0
  const jumping = (t >= HOP1 && t < HOP1 + 0.45) || (t >= HOP2 && t < HOP2 + 0.56)
  const face =
    t < NOTICE ? 'sad' : t < HOP1 ? 'surprised' : jumping ? 'strain' : t < PLUCK + 0.5 ? 'normal' : t < BUBBLE + 0.1 ? 'smile' : t < INK - 0.4 ? 'joy' : 'smile'
  return {
    ...walking,
    y: GROUND,
    look: LOOKS.boy,
    face,
    lift: hop,
    gazeY: -0.9 * looking,
    opacity: span(t, WALK_FROM - 0.05, WALK_FROM + 0.1),
    pose: {
      ...(t < WALK_TO ? walking.pose : {}),
      torso: t < WALK_TO ? 6 : -5 * looking + chew * 1.2,
      head: t < WALK_TO ? 8 : -13 * looking + chew * 3,
    },
  }
}

/** うで: おなかを おさえる → み を さす → 2回 のびあがる → もぎとって くちへ → おろす */
function kidArms(t: number, kidX: number, mouth: Point): Limb {
  const hang: Limb = { swing: 2, bend: 8 }
  const belly: Limb = { to: [kidX - 4, 76] }
  const reach: Limb = { to: FRUIT }
  const eat: Limb = { to: mouth }
  return keyed<Limb>(
    t,
    [
      [WALK_TO, hang],
      [WALK_TO + 0.3, belly],
      [NOTICE - 0.1, belly],
      [NOTICE + 0.3, reach],
      [HOP1 + 0.45, reach],
      [HOP1 + 0.6, hang],
      [HOP2 - 0.05, hang],
      [HOP2 + 0.15, reach],
      [PLUCK + 0.05, reach],
      [MOUTH - 0.1, eat],
      [BUBBLE + 0.8, eat],
      [INK - 0.9, hang],
    ],
    mixLimb,
  )
}

/** 食べている み(もぎとった あと、手に もたれ、ぱくり で 小さく なって きえる) */
function HeldFruit({ t, hand }: { readonly t: number; readonly hand: Point }) {
  if (t < PLUCK) return null
  const s = 1 - 0.4 * span(t, MOUTH, MOUTH + 0.2) - 0.6 * span(t, BUBBLE + 0.1, BUBBLE + 0.45)
  if (s <= 0.02) return null
  return <FruitBody x={hand[0] - 0.8} y={hand[1] - 0.8} s={s} />
}

/** あじの ふきだし(口の 画の ばしょ)。大きく あけた 口 に み が おちて、もぐもぐ。おいしくて ハート */
function TasteBubble({ t, tail }: { readonly t: number; readonly tail: Point }) {
  const pop = span(t, BUBBLE, BUBBLE + 0.4, backOut)
  if (pop <= 0) return null
  const open = 0.9 * span(t, BUBBLE + 0.1, BUBBLE + 0.4) * (1 - span(t, BUBBLE + 0.75, BUBBLE + 0.95)) + (t > BUBBLE + 0.95 ? 0.3 + 0.22 * (wave(t - BUBBLE, 0.5) + 1) / 2 : 0)
  const mouthH = 5 + 14 * clamp01(open)
  const drop = span(t, BUBBLE + 0.2, BUBBLE + 0.78)
  const fruitY = lerp(33, 49, easeOut(drop))
  const fruitS = 1.2 * (1 - span(t, BUBBLE + 0.62, BUBBLE + 0.8))
  const cx = 23
  const top = 41
  return (
    <>
      {/* ふきだし の 小さな まる(あたま の ほう へ) */}
      <Layer scale={pop} origin={[cx, 48]}>
        <circle cx={tail[0]} cy={tail[1]} r="1.4" fill={BUBBLE_FILL} stroke={BUBBLE_RIM} strokeWidth="0.6" />
        <circle cx={tail[0] - 3.2} cy={tail[1] - 2.4} r="2.1" fill={BUBBLE_FILL} stroke={BUBBLE_RIM} strokeWidth="0.6" />
        <rect x="6.5" y="30" width="33" height="34" rx="11" fill={BUBBLE_FILL} stroke={BUBBLE_RIM} strokeWidth="0.9" />
        {/* 口: くちびる → 中 → は → した */}
        <rect x={cx - 10.5} y={top - 2} width="21" height={mouthH + 4} rx="7" fill={LIP} />
        <rect x={cx - 8.2} y={top} width="16.4" height={mouthH} rx="5" fill={MOUTH_IN} />
        <rect x={cx - 6.6} y={top} width="13.2" height="2.4" rx="1" fill="#ffffff" />
        <ellipse cx={cx} cy={top + mouthH - 1.6} rx="5.4" ry={Math.min(3.2, mouthH * 0.4)} fill={TONGUE} />
        {fruitS > 0 && drop > 0 && <FruitBody x={cx} y={fruitY} s={fruitS} />}
        <circle cx={cx - 14} cy="52" r="2" fill="#ff9aa8" opacity="0.5" />
        <circle cx={cx + 14} cy="52" r="2" fill="#ff9aa8" opacity="0.5" />
      </Layer>
      <Hearts t={t} x={cx + 9} y={30} show={during(t, BUBBLE + 1.0, INK - 0.2, 0.25)} />
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const base = kidBase(t)
  const baseRig = personRig(base)
  const head = baseRig.world.head
  const headR = baseRig.body.headR * baseRig.scale
  const mouth: Point = [head[0] - headR * 0.75, head[1] + headR * 0.5]
  const kid: PersonProps = { ...base, pose: { ...base.pose, rightArm: kidArms(t, KID_X, mouth) } }
  const hand = personRig(kid).world.arms.right.end
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Tree t={t} />
        <Songbird t={t} />
        <Person {...kid} />
        <HeldFruit t={t} hand={hand} />
        <Sigh x={mouth[0]} y={mouth[1]} p={span(t, WALK_TO + 0.1, NOTICE, easeOut)} show={during(t, WALK_TO + 0.1, NOTICE, 0.2)} />
        <Notice x={head[0]} y={head[1]} r={headR} show={during(t, NOTICE, HOP1, 0.15)} />
        <TasteBubble t={t} tail={[head[0] - headR - 3.4, head[1] - headR + 1]} />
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
    { at: 0, label: '木が そだち、えだの さきに 赤い み が なる', sound: 'pop' },
    { at: WALK_FROM, label: 'おなかを すかせた 子が あるいてくる' },
    { at: NOTICE, label: 'み を 見つけた!', sound: 'pop' },
    { at: HOP1, label: 'のびあがって ジャンプ! もぎとる' },
    { at: MOUTH, label: 'ぱくり。どんな あじ?', sound: 'pop' },
    { at: BUBBLE + 0.6, label: '口の 中で もぐもぐ。あまい!' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '味 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
