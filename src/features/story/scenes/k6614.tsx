/*
 * 昔(むかし): うすく 切った にくを、お日さまで 何日も ほす。ひが たって、ずっと まえ。
 *
 * ほね(画と絵の対応)
 *   1画目(一)  … ほしだい の うえの よこぼう(くみ木の はり)
 *   2・3画目(丨)… ほしだい の 2本の はしら
 *   4画目(一)  … にくを つるす 長い よこぼう(うすい にくが ならんで ぶらさがる)
 *   5〜8画目(日)… ほしだい の うしろで ひがのぼり ひがしずむ お日さま
 *                  (お日さまは まるい。字の 日 とは「だいたい 同じ 場所」)
 *
 * ながれ
 *   ほしだい が たつ → おとなが かごを もって あるいてくる(心配な かお)
 *   → うすい にくを 1まいずつ よこぼうに かけていく → お日さまが 3回 のぼって しずむ
 *   (にくは だんだん ちぢんで こい 茶色に なる。ひが たつ ほど 石が ふえる)
 *   → ほしあがった にくを ひとつ とって ぱくっ。にっこり → ほね が ひかって、字「昔」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Basket, Hearts, holdPose, LOOKS, mixColor, mixLimb, PALETTE, Person, personRig, Sigh, Sweat, walk, type Expression, type PersonPose } from '../sceneFigures'

const CHAR = '昔'

/** くぎり の時間(秒) */
const COME = 0.3
const SET_DOWN = 1.2
/** 1つめ の 場所(左)で かけはじめ */
const HANG_A = 1.4
const MOVE_AB = 2.4
const HANG_B = 3.1
const MOVE_BC = 3.85
const HANG_C = 4.4
/** お日さまが 何回も のぼる 日 */
const DAY0 = 5.4
const DAY1 = 7.3
/** ほした にくを とって たべる */
const EAT = 7.5
const INK = 9.3
const DONE = 11.7
const DURATION = 12

const GROUND = 96
const HEIGHT = 58
const STEP = 24
/** 3か所の たつ ばしょ(こし の x) */
const STAND_A = 14
const STAND_B = 44
const STAND_C = 63

/** にくを かける はば 8つ。はしら(x = 42・65 ごろ)を よけている */
const SLICE_XS = [22, 29, 36, 53, 60, 72, 79, 86] as const
const SLICE_AT = [HANG_A, HANG_A + 0.38, HANG_A + 0.76, HANG_B, HANG_B + 0.4, HANG_C, HANG_C + 0.38, HANG_C + 0.76] as const
/** たべる にく(8つの うち 6つめ) */
const EAT_INDEX = 5

/** 4画目 の よこぼう の たかさ(左が すこし ひくい) */
const railY = (x: number) => 50 - (x - 13.5) * 0.051

/** ほし ぐあい 0 = なま、1 = ほした */
const dryness = (t: number) => span(t, DAY0, DAY1)

/** お日さまの いちにち(0〜1 で 朝 → 夕方)。ずっと つづけて すすむ(3日ぶん) */
function dayProgress(t: number): number {
  if (t < DAY0) return 0.25 + 0.06 * span(t, 0, DAY0)
  return mix(t, DAY0, DAY1, 0.31, 2.5)
}

function sunScene(t: number) {
  const total = dayProgress(t)
  const p = total >= 2.5 ? 0.5 : total % 1
  // あさ は うす暗く、夕方 は あかく(0 昼 〜 1.2 くれる)
  const time = p < 0.12 ? 1.2 * (1 - p / 0.12) : p > 0.7 ? 1.2 * ((p - 0.7) / 0.3) : 0
  return { sun: [-8 + 125 * p, 88 - 72 * Math.sin(p * Math.PI)] as const, time, total }
}

/** ほしだい。はしら と よこぼう は 字の 1〜4画目 と おなじ 場所 */
function Rack({ t }: SceneProps) {
  const grow = span(t, 0, 0.7, backOut)
  return (
    <Layer scaleY={grow} origin={[54.5, 97]} opacity={span(t, 0, 0.2)}>
      <ellipse cx="54" cy="97.6" rx="44" ry="2.6" fill="#000000" opacity="0.1" />
      {/* はしら 2本(上 は 字の 2・3画目、下は じめん まで) */}
      <Bone char={CHAR} n={2} color={PALETTE.bark} width={3.4} />
      <Bone char={CHAR} n={3} color={PALETTE.bark} width={3.4} />
      <path d="M43.5 47 L43.5 97 M64 45.8 L64 97" stroke={PALETTE.bark} strokeWidth="3.4" strokeLinecap="round" fill="none" />
      <path d="M44 66 L44 67 M64.4 62 L64.4 63" stroke={PALETTE.barkDark} strokeWidth="1" fill="none" />
      {/* はり(1画目)と にくを つるす よこぼう(4画目) */}
      <Bone char={CHAR} n={1} color={PALETTE.barkDark} width={2.6} />
      <Bone char={CHAR} n={4} color={PALETTE.bark} width={2.8} />
    </Layer>
  )
}

/** うすい にく 1まい。ちぢんで 茶色く なる */
function Slice({ t, index }: { readonly t: number; readonly index: number }) {
  const x = SLICE_XS[index]
  const hung = span(t, SLICE_AT[index], SLICE_AT[index] + 0.22, backOut)
  if (hung <= 0) return null
  const dry = dryness(t)
  const y = railY(x) - 0.4
  const length = mix(dry, 0, 1, 13, 8.5)
  const width = mix(dry, 0, 1, 5.4, 4.2)
  const color = mixColor('#ee8a86', '#8a4b3a', dry)
  const light = mixColor('#f8b9b0', '#a8624c', dry)
  const sway = wave(t + index * 0.7, 2.6) * 1.6
  return (
    <Layer rotate={sway} origin={[x, y]} scaleY={Math.max(0, hung)} scaleX={Math.max(0, 0.6 + 0.4 * hung)}>
      <rect x={x - width / 2} y={y} width={width} height={length} rx={width * 0.45} fill={color} />
      <rect x={x - width * 0.25} y={y + length * 0.15} width={width * 0.28} height={length * 0.6} rx={width * 0.14} fill={light} opacity={0.8} />
    </Layer>
  )
}

/** てまえ の うで が 向かう さき(いま かけている にく)と その つよさ */
function reachTarget(t: number): { readonly goal: readonly [number, number]; readonly amount: number } {
  let best = 0
  let amount = 0
  SLICE_AT.forEach((at, i) => {
    const near = Math.max(0, 1 - Math.abs(t - at) / 0.3)
    if (near > amount) {
      amount = near
      best = i
    }
  })
  const x = SLICE_XS[best]
  return { goal: [x, railY(x) + 1.5], amount: easeOut(amount) }
}

/** ほした にくを とって、くちへ はこぶ とちゅう の 手の 場所 */
function eatHand(t: number): readonly [number, number] {
  const x = SLICE_XS[EAT_INDEX]
  const take = span(t, EAT, EAT + 0.4, easeInOut)
  const lift = span(t, EAT + 0.5, EAT + 0.95, easeInOut)
  const rest: readonly [number, number] = [STAND_C + 3, 72]
  const slice: readonly [number, number] = [x, railY(x) + 6]
  const mouth: readonly [number, number] = [STAND_C + 5.6, 43.8]
  const atSlice: readonly [number, number] = [mix(take, 0, 1, rest[0], slice[0]), mix(take, 0, 1, rest[1], slice[1])]
  return [mix(lift, 0, 1, atSlice[0], mouth[0]), mix(lift, 0, 1, atSlice[1], mouth[1])]
}

const HANG_DOWN = { swing: 4, bend: 12 } as const

/** 主役の おとな。かごを もって きて、にくを かけ、まって、たべる */
function Cook({ t }: SceneProps) {
  const first = walk(t, { from: -16, to: STAND_A, start: COME, end: SET_DOWN, build: 'adult', height: HEIGHT, step: STEP })
  const second = walk(t, { from: STAND_A, to: STAND_B, start: MOVE_AB, end: HANG_B - 0.1, build: 'adult', height: HEIGHT, step: STEP })
  const third = walk(t, { from: STAND_B, to: STAND_C, start: MOVE_BC, end: HANG_C - 0.1, build: 'adult', height: HEIGHT, step: STEP })
  const plan = t >= MOVE_BC ? third : t >= MOVE_AB ? second : first
  const walking = (t >= COME && t < SET_DOWN) || (t >= MOVE_AB && t < HANG_B - 0.1) || (t >= MOVE_BC && t < HANG_C - 0.1)
  const place = { ...plan, y: GROUND }
  const carrying = t < SET_DOWN
  const hold = holdPose(place, 'chest', 12)

  const reach = reachTarget(t)
  const hanging = t >= HANG_A - 0.3 && t < DAY0 && !walking
  // かける とき は てまえ(左)の うで を よこぼうへ
  const hangArm = mixLimb(HANG_DOWN, { to: reach.goal }, hanging ? reach.amount : 0)
  const waiting = t >= DAY0 && t < EAT
  const eating = t >= EAT
  const hand = eatHand(t)
  const sunLook = -10 * span(t, DAY0, DAY0 + 0.4) * (1 - span(t, DAY1 - 0.5, DAY1))

  let pose: PersonPose
  if (walking) pose = carrying ? { ...plan.pose, ...hold.pose } : { ...plan.pose, torso: 2 }
  else if (carrying) pose = { ...hold.pose }
  else if (eating) pose = { leftArm: { to: hand }, rightArm: HANG_DOWN, head: 0 }
  else pose = { leftArm: hanging ? hangArm : HANG_DOWN, rightArm: HANG_DOWN, head: waiting ? sunLook : hanging ? -6 : 2 }

  const face: Expression = t < SET_DOWN + 0.4 ? 'worried' : t < DAY0 ? (t > HANG_C + 1.2 ? 'smile' : 'normal') : t < EAT ? 'sleepy' : t < EAT + 0.9 ? 'normal' : 'joy'
  return (
    <>
      {!carrying && <Basket x={5} y={92.6} width={12} items={['#ee8a86', '#f8b9b0', '#ee8a86']} />}
      <Person {...place} pose={pose} face={face} look={LOOKS.man} held={carrying ? <Basket x={hold.at[0]} y={hold.at[1]} width={12} items={['#ee8a86', '#f8b9b0', '#ee8a86']} /> : undefined} />
    </>
  )
}

/** 日が たつ ごとに ふえる 石(1日 すぎた しるし) */
function DayStones({ t, total }: { readonly t: number; readonly total: number }) {
  const marks = [
    { x: 93, y: 96.6, at: 1 },
    { x: 98.6, y: 97.2, at: 2 },
    { x: 103.4, y: 96.4, at: 2.45 },
  ]
  return (
    <>
      {marks.map((m, i) => {
        const grow = Math.max(0, Math.min(1, (total - m.at + 0.06) / 0.1))
        if (grow <= 0 || t < DAY0) return null
        const r = 2.4 * backOut(grow)
        return (
          <g key={i}>
            <ellipse cx={m.x} cy={m.y} rx={Math.max(0, r)} ry={Math.max(0, r * 0.72)} fill="#a9a8a2" />
            <ellipse cx={m.x - 0.5} cy={m.y - 0.5} rx={Math.max(0, r * 0.6)} ry={Math.max(0, r * 0.4)} fill="#c9c8c1" />
          </g>
        )
      })}
    </>
  )
}

/** ほしている あいだ の ひざし(にくの うえに あたる ひかり) */
function Eaten({ t }: SceneProps) {
  // とった にくは 手に ついて くちへ はこばれ、すこし かじって へる
  if (t < EAT + 0.4) return null
  const hand = eatHand(t)
  const bite = span(t, EAT + 1.0, EAT + 1.4)
  const w = 4.2 * (1 - 0.3 * bite)
  const l = 8.5 * (1 - 0.35 * bite)
  return <rect x={hand[0] - w / 2} y={hand[1] - l * 0.15} width={w} height={l} rx={w * 0.45} fill="#8a4b3a" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const { sun, time, total } = sunScene(t)
  const head = personRig({ x: STAND_C, y: GROUND, build: 'adult', height: HEIGHT, facing: 'right' }).world.head
  const taken = t >= EAT + 0.4
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={sun} time={time} moon={null} />
        <Rack t={t} />
        {SLICE_XS.map((_, i) => (i === EAT_INDEX && taken ? null : <Slice key={i} t={t} index={i} />))}
        <DayStones t={t} total={total} />
        <Layer opacity={span(t, COME - 0.1, COME + 0.2)}>
          <Cook t={t} />
          <Sweat t={t} x={head[0] - 8} y={head[1] - 5} show={during(t, DAY0 + 0.2, DAY1 - 0.4, 0.3)} />
          <Sigh x={head[0] + 3} y={head[1] + 4} p={span(t, HANG_C + 1.3, HANG_C + 1.9, easeOut)} show={during(t, HANG_C + 1.3, HANG_C + 1.9, 0.2)} />
          <Hearts t={t} x={head[0] + 3} y={head[1] - 9} show={during(t, EAT + 1.0, INK - 0.1, 0.2)} />
          <Eaten t={t} />
        </Layer>
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'ほしだい が たつ', sound: 'pop' },
    { at: COME, label: 'うすく 切った にくを もって くる' },
    { at: HANG_A, label: '1まいずつ かけていく', sound: 'pop' },
    { at: DAY0, label: 'お日さまが 何回も のぼる' },
    { at: EAT, label: 'ほした にくを ぱくっ' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '昔 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
