/*
 * 憲(けん): 大きな やねの 下に あつまって、こころを こめて きめた、くにの きまり。
 *
 * ほね(画と絵の対応)
 *   1画目       … やねの てっぺんの かざり(ほうじゅ)
 *   2画目       … 広間の 左の はしら
 *   3画目       … やね の のき(よこに ながい 線)
 *   4・6・7画目 … かべに かかった 大きな 紙の よこの 文字の 行(きまりが 書かれていく)
 *   5画目       … 紙の まんなかの しきり
 *   8〜12画目   … 長い つくえ と、その 上の「きまり ばこ」
 *   13〜16画目(心) … みんなの 気もちが あつまった 大きな ハート(つくえの 前)
 *
 * ながれ
 *   広間が できる(やね が とん と のる)→ おじさん と おばさん が 左右から あるいてきて、
 *   「こうしたい」「いや こう だ」と 言いあらそう。男の子は おろおろ
 *   → 男の子が 手を むねに あてて「みんなの 気もちが 大事」と 気づく(ハートが ふわっと 出る)
 *   → 2人も おちついて 手を むねに あてる。3つの ハートが 1つに あつまり、大きな ハートに なる
 *   → かべの 紙に、きまりの 行が 1行ずつ 書かれる。3人は にっこり うなずく
 *   → ほね が ひかって、絵が うすくなり、字「憲」が のこる
 *
 * 人は Person。あるきは walk、ふりむきは turnAround。
 * 言いあらそう おじさん・おばさん は 向かいあう 横むき、男の子は 正面。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hall, LOOKS, mixLimb, Person, Sweat, TiledRoof, turnAround, walk, Notice, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '憲'

const WOOD = '#b98556'
const WOOD_DARK = '#8f5f3a'
const WOOD_LIGHT = '#d9a874'
const PAPER = '#fbf3dc'
const SUMI = '#3a3330'
const GOLD = '#f2c14e'
const HEART = '#f2678a'
const HEART_LIGHT = '#ff9db4'

/** くぎり の時間(秒) */
const WALK_IN = 0.9
const ARGUE = 2.7
const IDEA = 4.2
const CHEST = 4.7
const CALM = 5.4
const FLY = 5.9
const MERGE = 6.8
const WRITE = 7.1
const INK = 8.4
const DONE = 11.3
const DURATION = 12

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k

const FLOOR = 96
const MAN_X = 12
const WOMAN_X = 97
const KID_X = 26
const KID_HEIGHT = 44
const ADULT_HEIGHT = 58
/** それぞれの むね(ハートの 出る ところ) */
const KID_CHEST: Pt = [24.6, 68]
const MAN_CHEST: Pt = [15.4, 61]
const WOMAN_CHEST: Pt = [93.6, 61]
/** あつまった 大きな ハートの まんなか */
const HEART_AT: Pt = [56, 87.5]

/** ハートの かたち(まんなか が 0,0。よこ ±8 くらい) */
const HEART_PATH = 'M0 5 C-10 -2 -8 -10 -3.5 -8 C-1.5 -7.2 0 -5.5 0 -4.4 C0 -5.5 1.5 -7.2 3.5 -8 C8 -10 10 -2 0 5 Z'

/** 広間: はしら・かべ が 立ち、さいごに やね が とん と のる */
function Meeting({ t }: SceneProps) {
  const posts = span(t, 0, 0.45, backOut)
  const roofDrop = mix(t, 0.3, 0.8, -22, 0, backOut)
  return (
    <>
      <Layer scaleY={posts} origin={[54.5, 101]}>
        <Hall x={54.5} width={72} top={29} floor={64} front={100} roof={false} />
      </Layer>
      <Layer y={roofDrop} opacity={span(t, 0.3, 0.45)}>
        <TiledRoof x={54.5} y={29.5} width={72} height={14} />
        {/* 1画目: やね の てっぺん の ほうじゅ */}
        <rect x="52.6" y="12.6" width="1.4" height="3" fill={GOLD} />
        <path d="M53.3 8.2 C55.6 10.6 55.4 12.8 53.3 13.2 C51.2 12.8 51 10.6 53.3 8.2 Z" fill={GOLD} />
      </Layer>
    </>
  )
}

/** かべの 大きな 紙。きまりの 行が 1行ずつ 書かれる(まんなかに しきり) */
function RuleBoard({ t }: SceneProps) {
  const pop = span(t, 0.6, 0.95, backOut)
  const rows: readonly number[] = [35.5, 43.5, 52]
  const write = (row: number, side: 0 | 1, p: number): string => {
    if (p <= 0) return ''
    const x0 = side === 0 ? 35.5 : 58
    const len = side === 0 ? 17 : 15.5
    return `M${x0} ${row} L${(x0 + len * p).toFixed(2)} ${(row + Math.sin(p * 9) * 0.25).toFixed(2)}`
  }
  return (
    <Layer scale={pop} origin={[54.5, 43]}>
      <rect x="32" y="31" width="45" height="25.5" rx="0.8" fill={PAPER} />
      <rect x="31" y="30" width="47" height="2.2" rx="1" fill={WOOD_DARK} />
      <rect x="31" y="55.4" width="47" height="2.2" rx="1" fill={WOOD_DARK} />
      <rect x="53.7" y="31" width="1.5" height="25" fill={WOOD} />
      {rows.map((row, i) => {
        const p = span(t, WRITE + i * 0.4, WRITE + i * 0.4 + 0.55)
        return (
          <g key={row} fill="none" stroke={SUMI} strokeWidth="1.1" strokeLinecap="round" strokeDasharray="2 0.9">
            <path d={write(row, 0, p)} />
            <path d={write(row, 1, p)} />
          </g>
        )
      })}
    </Layer>
  )
}

/** 長い つくえ と「きまり ばこ」 */
function TableAndBox({ t }: SceneProps) {
  const pop = span(t, 0.7, 1.05, backOut)
  return (
    <Layer scale={pop} origin={[54, FLOOR]}>
      {/* つくえ: あし 2本・はば板・天板 */}
      <rect x="32" y="74" width="3.4" height="22" fill={WOOD_DARK} />
      <rect x="73.6" y="74" width="3.4" height="22" fill={WOOD_DARK} />
      <rect x="30" y="68.8" width="49" height="6" rx="1.2" fill={WOOD} />
      <rect x="30" y="68.8" width="49" height="2.2" rx="1" fill={WOOD_LIGHT} />
      {/* きまり ばこ: ふたの すきま と 2本の おび */}
      <rect x="34" y="57.5" width="41" height="11.5" rx="1.4" fill={WOOD_DARK} />
      <rect x="34" y="57.5" width="41" height="3.6" rx="1.4" fill={WOOD} />
      <rect x="45" y="57.5" width="2.2" height="11.5" fill={WOOD} />
      <rect x="61.5" y="57.5" width="2.2" height="11.5" fill={WOOD} />
      <rect x="48.5" y="59.2" width="12" height="1.2" rx="0.6" fill={SUMI} opacity="0.7" />
    </Layer>
  )
}

/** 気もちの ハート。むね から ふわっと 出て、まんなかへ あつまる */
function SmallHeart({ at, x, y, scale, opacity }: { readonly at: Pt; readonly x: number; readonly y: number; readonly scale: number; readonly opacity: number }) {
  void at
  return <path d={HEART_PATH} fill={HEART} opacity={opacity} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${scale.toFixed(3)})`} />
}

function FeelingHearts({ t }: SceneProps) {
  const starts: readonly (readonly [Pt, number])[] = [
    [KID_CHEST, CHEST + 0.15],
    [MAN_CHEST, CALM + 0.25],
    [WOMAN_CHEST, CALM + 0.25],
  ]
  return (
    <>
      {starts.map(([from, start], i) => {
        const appear = span(t, start, start + 0.35, backOut)
        const fly = span(t, i === 0 ? FLY - 0.1 : FLY + 0.1, MERGE, easeInOut)
        if (appear <= 0 || fly >= 1) return null
        const rise = Math.max(0, appear) * 5 * (1 - fly)
        const x = lerp(from[0], HEART_AT[0], fly)
        const y = lerp(from[1] - rise - 3, HEART_AT[1], fly) - Math.sin(fly * Math.PI) * 9
        const s = Math.max(0, lerp(0.45, 0.9, fly)) * Math.min(1, appear)
        return <SmallHeart key={i} at={from} x={x} y={y} scale={s} opacity={1 - span(t, MERGE - 0.15, MERGE)} />
      })}
    </>
  )
}

/** みんなの 気もちが あつまった 大きな ハート(つくえの 前) */
function BigHeart({ t }: SceneProps) {
  const pop = span(t, MERGE - 0.1, MERGE + 0.4, backOut)
  if (pop <= 0) return null
  const beat = 1 + wave(t, 0.9) * 0.03
  const s = Math.max(0, pop) * 2.2 * beat
  return (
    <g transform={`translate(${HEART_AT[0]} ${HEART_AT[1]}) scale(${s.toFixed(3)})`}>
      <path d={HEART_PATH} fill={HEART} />
      <path d="M-5.6 -4.6 C-6.8 -3.4 -6.8 -1.8 -6 -0.6" fill="none" stroke={HEART_LIGHT} strokeWidth="1.1" strokeLinecap="round" />
    </g>
  )
}

/** おじさん: 右むき。おばさん と 言いあらそい、おちつき、むねに 手を あてる */
function manAt(t: number): PersonProps {
  const walking = walk(t, { from: MAN_X - 32, to: MAN_X, start: WALK_IN, end: ARGUE - 0.2, build: 'adult', height: ADULT_HEIGHT })
  const argueAmp = span(t, ARGUE, ARGUE + 0.3) * (1 - span(t, CHEST + 0.3, CALM))
  const arg: Limb = { swing: 38 + wave(t, 0.7) * 16 * argueAmp, bend: 75 }
  const hang: Limb = { swing: 4, bend: 8 }
  const chest: Limb = { to: MAN_CHEST }
  const arm = mixLimb(mixLimb(hang, arg, argueAmp), chest, span(t, CALM, CALM + 0.45, easeInOut))
  const nod = span(t, WRITE + 0.3, WRITE + 1.6) * Math.max(0, wave(t, 0.9)) * 6
  const face = t < ARGUE ? 'normal' : t < CALM ? 'angry' : t < CALM + 0.5 ? 'normal' : 'smile'
  return {
    ...walking,
    y: FLOOR,
    build: 'adult',
    height: ADULT_HEIGHT,
    look: { ...LOOKS.man },
    face,
    pose: t < ARGUE ? walking.pose : { leftArm: arm, head: (t < CALM ? wave(t, 0.5) * 5 * argueAmp : 0) + nod, torso: 3 * argueAmp },
  }
}

/** おばさん: 左むき。おじさん と むかいあう */
function womanAt(t: number): PersonProps {
  const walking = walk(t, { from: WOMAN_X + 32, to: WOMAN_X, start: WALK_IN + 0.15, end: ARGUE - 0.1, build: 'adult', height: ADULT_HEIGHT })
  const argueAmp = span(t, ARGUE + 0.25, ARGUE + 0.55) * (1 - span(t, CHEST + 0.3, CALM))
  const arg: Limb = { swing: 58 + wave(t, 0.8, 0.3) * 24 * argueAmp, bend: 55 }
  const hang: Limb = { swing: 4, bend: 8 }
  const chest: Limb = { to: WOMAN_CHEST }
  const arm = mixLimb(mixLimb(hang, arg, argueAmp), chest, span(t, CALM + 0.1, CALM + 0.55, easeInOut))
  const nod = span(t, WRITE + 0.3, WRITE + 1.6) * Math.max(0, wave(t, 0.9, 0.2)) * 6
  const face = t < ARGUE ? 'normal' : t < CALM + 0.1 ? 'angry' : t < CALM + 0.6 ? 'normal' : 'smile'
  return {
    ...walking,
    y: FLOOR,
    build: 'adult',
    height: ADULT_HEIGHT,
    look: { ...LOOKS.woman },
    face,
    pose: t < ARGUE ? walking.pose : { rightArm: arm, head: (t < CALM ? wave(t, 0.55) * 5 * argueAmp : 0) + nod, torso: 3 * argueAmp },
  }
}

/** 男の子(主役): あるいてきて 正面を むく。おろおろ → 気づく → むねに 手 → にっこり */
function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: KID_X - 38, to: KID_X, start: WALK_IN + 0.2, end: ARGUE - 0.15, build: 'child', height: KID_HEIGHT })
  const turn = turnAround(t, ARGUE - 0.1, 'right', 'front')
  const hang: Limb = { swing: 4, bend: 8 }
  const fidget: Limb = { swing: 10 + wave(t, 0.5) * 8, bend: 30 }
  const worry = during(t, ARGUE, IDEA, 0.15)
  const arm = mixLimb(mixLimb(hang, fidget, worry), { to: KID_CHEST }, span(t, CHEST - 0.15, CHEST + 0.3, easeInOut))
  const look = Math.sin(span(t, ARGUE, IDEA) * Math.PI * 4) * 0.8 * worry
  const face = t < ARGUE ? 'normal' : t < IDEA ? 'worried' : t < CHEST ? 'surprised' : 'smile'
  const nod = span(t, WRITE + 0.3, WRITE + 1.6) * Math.max(0, wave(t, 0.9, 0.1)) * 6
  return {
    ...walking,
    ...(t < ARGUE - 0.1 ? {} : turn),
    y: FLOOR + 1,
    build: 'child',
    height: KID_HEIGHT,
    look: LOOKS.boy,
    face,
    gaze: t < ARGUE ? 0 : look,
    pose: t < ARGUE - 0.1 ? walking.pose : { rightArm: arm, head: nod },
  }
}

/** 小鳥が やねの むね に とまる */
function RoofBird({ t }: SceneProps) {
  const arrive = span(t, 3.3, 4.1, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  const x = lerp(118, 79, arrive)
  const y = lerp(4, 13.2, arrive) - Math.sin(arrive * Math.PI) * 6 - (landed ? Math.max(0, wave(t, 0.8)) * 0.8 : 0)
  return <Bird x={x} y={y} t={t} flying={!landed} facing="left" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 16)
  const man = manAt(t)
  const woman = womanAt(t)
  const kid = kidAt(t)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const personFade = (from: number): number => span(t, from, from + 0.12)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[92, 14]} clouds={[[16, 12, 0.6]]} />
        <Meeting t={t} />
        <RuleBoard t={t} />
        <TableAndBox t={t} />
        <RoofBird t={t} />
        <Layer opacity={personFade(WALK_IN - 0.05)}>
          <Person {...man} />
        </Layer>
        <Layer opacity={personFade(WALK_IN + 0.1)}>
          <Person {...woman} />
        </Layer>
        <Layer opacity={personFade(WALK_IN + 0.15)}>
          <Person {...kid} />
        </Layer>
        {/* 言いあらそい の「むっ」 と おろおろ の あせ */}
        <Notice x={MAN_X + 5} y={32} r={3.2} show={during(t, ARGUE + 0.1, CHEST, 0.2)} dir={1} />
        <Notice x={WOMAN_X - 5} y={32} r={3.2} show={during(t, ARGUE + 0.4, CHEST, 0.2)} dir={-1} />
        <Sweat t={t} x={KID_X + 8} y={FLOOR - 40} show={during(t, ARGUE + 0.2, IDEA, 0.2)} />
        <Notice x={KID_X + 7} y={FLOOR - 42} r={3} show={during(t, IDEA, CHEST, 0.15)} dir={1} />
        <FeelingHearts t={t} />
        <BigHeart t={t} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Layer scale={1 + bump} origin={[54.5, 54.5]}>
        <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      </Layer>
      <Sparkles cx={54.5} cy={54} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: '大きな やねの 広間 が できる', sound: 'pop' },
    { at: WALK_IN, label: '人が あつまってくる' },
    { at: ARGUE, label: '「こうだ」「いや こうだ」と 言いあらそう' },
    { at: IDEA, label: '男の子が 気づく。みんなの 気もちが 大事', sound: 'pop' },
    { at: CALM, label: '2人も おちついて、手を むねに あてる' },
    { at: MERGE, label: 'こころが 1つの ハートに あつまる', sound: 'pop' },
    { at: WRITE, label: 'かべの 紙に、きまりが 書かれていく' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '憲 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
