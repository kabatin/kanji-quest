/*
 * 価(あたい): お店の 人が、ふたつきの つぼに ねだんの ふだを つける。
 *
 * ほね(画と絵の対応)
 *   1・2画目(亻)  … お店の 人。2画目は 人の どう と あし(さいごに 左はしへ もどって 立つ)
 *   3画目(一)      … お店の ひさし(日よけ)
 *   4画目(丨)      … 台の ひだりの ふち
 *   5画目(コ)      … 台の うえの へり と みぎの ふち
 *   6・7画目(丨)   … ひさし を ささえる 2本の はしら(つぼ を くぎる)
 *   8画目(一)      … 台の 下の いた
 *   (つぼ は 台の うえ。ふた が ひさし の 下 に ならぶ)
 *
 * ながれ
 *   お店が たつ(台・はしら・ひさし、つぼ が ぽんぽん ならぶ)
 *   → 人が ふだ を もって やってくる。つぼ に ねだん が ない ので「?」と こまる
 *   → 1つ目の つぼに ふだ を つける → 2つ目 → 3つ目(つけると にっこり)
 *   → 全部に つけて 大よろこび、小鳥も とんでくる
 *   → 左はしへ もどって つぼ を ながめる → ほね が ひかって、絵が うすくなり、字「価」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, CLOTHES, LOOKS, mixLimb, PALETTE, Person, personRig, Question, turnAround, walk, type Expression, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '価'

/** くぎり の時間(秒) */
const COME = 0.7
const COME_END = 1.7
/** つぼ ごと:  つぼの x・人が 立つ x・うでを のばしはじめ・ふだを つけた しゅんかん・つぎへ あるきはじめ */
const POTS = [
  { x: 49, stand: 29, reach: 2.0, attach: 2.5, color: '#d98b5b', dark: '#b8683f' },
  { x: 66, stand: 46, reach: 3.7, attach: 4.2, color: '#6fa8d8', dark: '#4c86b8' },
  { x: 83, stand: 63, reach: 5.4, attach: 5.9, color: '#7cc38a', dark: '#4fa066' },
] as const
/** つぼ1 → 2 → 3 へ あるく 時間 */
const MOVES = [
  { start: 2.9, end: 3.6 },
  { start: 4.6, end: 5.3 },
] as const
/** 全部 つけて 大よろこび */
const CHEER = 6.4
/** 左はしへ もどる */
const BACK = { start: 7.0, end: 8.1 }
const TURN = 8.15
const INK = 8.8
const DONE = 11.4
const DURATION = 12

const GROUND = 96
const HEIGHT = 58
/** 2画目の 上に 立つ 人の x */
const HOME_X = 26.5
/** 台の うえの へり(つぼ が のる たかさ) */
const COUNTER_Y = 50.5
/** ふだを むすぶ つぼの くびの 位置(つぼの x から の ずれ、COUNTER_Y から の たかさ) */
const TAG_DX = -4.8
const TAG_Y = 39

const WOOD = PALETTE.bark
const WOOD_DARK = '#a86f45'

/** 人が あるく みち(つぼ ごとに 立ち どまる) */
const LEGS = [
  { from: -12, to: POTS[0].stand, start: COME, end: COME_END },
  { from: POTS[0].stand, to: POTS[1].stand, ...MOVES[0] },
  { from: POTS[1].stand, to: POTS[2].stand, ...MOVES[1] },
  { from: POTS[2].stand, to: HOME_X, ...BACK },
] as const

/** お店。台・はしら・ひさし が 下から ぽん と 立つ */
function Stall({ t }: SceneProps) {
  const grow = Math.max(0, span(t, 0, 0.6, backOut))
  return (
    <>
      <ellipse cx="66" cy="97.4" rx={30 * Math.min(1, grow)} ry="2.6" fill="#000000" opacity="0.1" />
      <Layer scale={grow} origin={[66, 96]}>
        {/* 台: はしら の うしろ に 板 を はる */}
        <rect x="40" y="50" width="52" height="36" rx="2" fill="#d9a36a" />
        <Bone char={CHAR} n={4} color={WOOD_DARK} width={2.6} />
        <Bone char={CHAR} n={5} color={WOOD_DARK} width={2.6} />
        <Bone char={CHAR} n={8} color={WOOD} width={3} />
        <rect x="38.4" y="48.6" width="55.2" height="3.2" rx="1.3" fill="#b9784a" />
        {/* 台の あしもと(地面 まで) */}
        <rect x="41" y="85" width="3.2" height="11" rx="1" fill={WOOD} />
        <rect x="88" y="85" width="3.2" height="11" rx="1" fill={WOOD} />
        <Bone char={CHAR} n={6} color={WOOD} width={3.2} />
        <Bone char={CHAR} n={7} color={WOOD} width={3.2} />
      </Layer>
    </>
  )
}

/** ひさし(日よけ)。しま と ふち の まるみ */
function Awning({ t }: SceneProps) {
  const grow = Math.max(0, span(t, 0.15, 0.7, backOut))
  const w = 58 / 6
  return (
    <Layer scale={grow} origin={[66, 25]}>
      <Bone char={CHAR} n={3} color={WOOD_DARK} width={3} />
      {Array.from({ length: 6 }, (_, i) => {
        const color = i % 2 === 0 ? '#e4574a' : '#fff3dc'
        return (
          <g key={i} fill={color}>
            <rect x={37 + i * w} y="21" width={w + 0.05} height="8" />
            <circle cx={37 + i * w + w / 2} cy="29" r={w / 2} />
          </g>
        )
      })}
    </Layer>
  )
}

/** ふたつきの つぼ。(x, y) は そこの まんなか */
function Pot({ x, y, color, dark }: { readonly x: number; readonly y: number; readonly color: string; readonly dark: string }) {
  return (
    <Layer x={x} y={y}>
      <path d="M-6 0 Q-7.6 -5.5 -5 -11 L5 -11 Q7.6 -5.5 6 0 Z" fill={color} />
      <path d="M2.2 -1 Q4.4 -5.5 3 -9.5" fill="none" stroke="#ffffff" strokeWidth="1" strokeLinecap="round" opacity="0.35" />
      <rect x="-6.2" y="-11.8" width="12.4" height="1.9" rx="0.95" fill={dark} />
      <path d="M-5 -11.8 Q0 -16.2 5 -11.8 Z" fill={color} />
      <circle cx="0" cy="-14.4" r="1.3" fill={dark} />
    </Layer>
  )
}

/** ねだん の ふだ。(x, y) は ひもを むすぶ 点。swing で ゆれる */
function PriceTag({ x, y, swing = 0 }: { readonly x: number; readonly y: number; readonly swing?: number }) {
  return (
    <Layer x={x} y={y} rotate={swing} origin={[0, 0]}>
      <path d="M0 0 L0 1.6" stroke="#8c5b3c" strokeWidth="0.5" strokeLinecap="round" />
      <rect x="-2.3" y="1.4" width="4.6" height="5.8" rx="0.9" fill="#fff6e0" stroke="#d6b27a" strokeWidth="0.4" />
      <circle cx="0" cy="4.5" r="1.2" fill="none" stroke="#e4574a" strokeWidth="0.55" />
    </Layer>
  )
}

/** ふだ を つけた しゅんかん の きらっ */
function Glint({ x, y, p }: { readonly x: number; readonly y: number; readonly p: number }) {
  if (p <= 0 || p >= 1) return null
  const r = 3.6 * Math.sin(p * Math.PI)
  return <path d={`M${x} ${y - r} L${x + r * 0.28} ${y - r * 0.28} L${x + r} ${y} L${x + r * 0.28} ${y + r * 0.28} L${x} ${y + r} L${x - r * 0.28} ${y + r * 0.28} L${x - r} ${y} L${x - r * 0.28} ${y - r * 0.28} Z`} fill="#ffd24a" />
}

/** お店の 人。ふだ を もって きて、つぼ に つけて まわる */
function personAt(t: number): Placement & { readonly face: Expression } {
  const leg = [...LEGS].reverse().find((l) => t >= l.start) ?? LEGS[0]
  const w = walk(t, { ...leg, build: 'adult', height: HEIGHT, armSwing: 16 })
  const base = w.pose.leftArm ?? { swing: 4, bend: 8 }
  // うで: つぼの くびへ のばして ふだ を むすび、すぐ おろす
  const reachArm = POTS.reduce((arm, pot) => {
    const k = span(t, pot.reach, pot.attach, easeInOut) * (1 - span(t, pot.attach, pot.attach + 0.4, easeInOut))
    return k > 0 ? mixLimb(base, { to: [pot.x + TAG_DX, TAG_Y] }, k) : arm
  }, base)
  const reaching = POTS.some((p) => t > p.reach && t < p.attach + 0.4)
  const cheer = during(t, CHEER, BACK.start, 0.15)
  const pose: PersonPose = { ...w.pose, leftArm: reachArm, torso: reaching ? 4 : (w.pose.torso ?? 0), head: reaching ? -4 : (w.pose.head ?? 0) }
  const turn = t >= TURN ? turnAround(t, TURN, 'left', 'right') : {}
  const face: Expression = t >= CHEER ? 'joy' : t >= POTS[0].attach ? 'smile' : t >= POTS[0].reach ? 'normal' : 'worried'
  const lift = cheer * Math.abs(wave(t - CHEER, 0.5)) * 2.6
  return { ...w, ...turn, y: GROUND, pose, lift, face }
}

/** ふだ を もって いる とき の 手の ふだ と、つぼに ついた ふだ */
function Tags({ t, hand }: { readonly t: number; readonly hand: readonly [number, number] }) {
  const holding = t >= COME && t < POTS[2].attach && !POTS.some((p, i) => i < 2 && t >= p.attach && t < p.attach + 0.55)
  return (
    <>
      {POTS.map((pot) => {
        if (t < pot.attach) return null
        const since = t - pot.attach
        const swing = Math.sin(since * 15) * 14 * Math.exp(-since * 3.2)
        return <PriceTag key={pot.x} x={pot.x + TAG_DX} y={TAG_Y} swing={swing} />
      })}
      {holding && <PriceTag x={hand[0]} y={hand[1]} />}
      {POTS.map((pot) => (
        <Glint key={pot.x} x={pot.x + TAG_DX + 2.5} y={TAG_Y + 3} p={span(t, pot.attach, pot.attach + 0.45)} />
      ))}
    </>
  )
}

/** ふだ を すべて つけた あと、小鳥が ひさしに とんで きて とまる */
function Songbird({ t }: SceneProps) {
  const arrive = span(t, CHEER + 0.1, CHEER + 1.0, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  const y = -4 + arrive * 25.2 - Math.sin(arrive * Math.PI) * 8 - (landed ? Math.abs(wave(t, 0.7)) * 0.9 : 0)
  return <Bird x={122 - arrive * 30} y={y} t={t} flying={!landed} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const person = personAt(t)
  const rig = personRig(person)
  const hand = rig.world.arms.left.end
  const head = rig.world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Stall t={t} />
        {POTS.map((pot, i) => (
          <Layer key={pot.x} scale={Math.max(0, span(t, 0.5 + 0.15 * i, 0.95 + 0.15 * i, backOut))} origin={[pot.x, COUNTER_Y]}>
            <Pot x={pot.x} y={COUNTER_Y} color={pot.color} dark={pot.dark} />
          </Layer>
        ))}
        <Awning t={t} />
        <Songbird t={t} />
        <Layer opacity={span(t, COME - 0.1, COME + 0.1)}>
          <Person {...person} build="adult" height={HEIGHT} look={{ ...LOOKS.man, top: CLOTHES.green.top }} />
          <Question x={head[0] + 6} y={head[1] - 9} show={during(t, COME_END, POTS[0].reach + 0.3, 0.2)} t={t} />
        </Layer>
        <Tags t={t} hand={hand} />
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
    { at: 0, label: 'お店が たつ。つぼが ならぶ', sound: 'pop' },
    { at: COME, label: 'お店の 人が ふだを もって くる' },
    { at: POTS[0].reach, label: '1つ目の つぼに ねだんの ふだを つける', sound: 'pop' },
    { at: POTS[1].reach, label: '2つ目の つぼにも', sound: 'pop' },
    { at: POTS[2].reach, label: '3つ目の つぼにも', sound: 'pop' },
    { at: CHEER, label: 'ぜんぶ つけて 大よろこび' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '価 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
