/*
 * 基(もと・どだい): 土を ぎゅっと かためて、家の どだい を 作る。
 *
 * ほね(画と絵の対応)
 *   9・10・11画目(土) … 9画目: かためた 土の てっぺん / 10画目: つき かため の 棒(つきぼう) /
 *                         11画目: 地面
 *   6画目(一)         … 家の ゆか の はり(たかゆか)
 *   7・8画目(ノ・ヽ)  … ゆか を ささえる ななめの はしら(石の 土台に のる)
 *   2・3画目(丨)      … 家の はしら 2本
 *   4・5画目(一)      … かべ の よこ ざん(2本)
 *   1画目(一)         … 屋根の したの はり
 *
 * ながれ
 *   やま に なった ゆるい 土 → おとこの人が 棒を もって やってくる
 *   → 「よいしょ」と 棒を もちあげて、どすん と つく。4かい つくと 土が かたく ひらたくなる(土ぼこり・あせ)
 *   → かたまった 土台の うえに、石・はしら・はり・屋根 と 家が たちあがる → 人は にっこり ばんざい
 *   → ほね が ひかって、絵が うすくなり、字「基」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Dust, LOOKS, mixLimb, PALETTE, Person, personRig, Sweat, walk, type Expression, type PersonPose } from '../sceneFigures'

const CHAR = '基'

/** くぎり の時間(秒) */
const WALK = 0.3
const ARRIVE = 1.3
/** つき かため はじめ。1かい 0.62 秒 */
const POUND = 1.7
const CYCLE = 0.62
const HITS = 4
const POUND_END = POUND + CYCLE * HITS
/** 家が たちあがる */
const BUILD = POUND_END + 0.3
const CHEER = 5.8
const INK = 6.7
const DONE = 9.5
const DURATION = 10.3

const GROUND = 94
/** 人の こし の x(足もと) */
const WORKER_X = 33
const WORKER_HEIGHT = 58
/** つきぼう の x(10画目の 上) */
const POLE_X = 53.5
/** 土の てっぺん(9画目)の たかさ。ゆるい ときは すこし 山なり で ひくい */
const LOOSE_TOP = 73
const FIRM_TOP = 75

const EARTH = '#a9764a'
const EARTH_DARK = '#8c5b3c'
const STONE = '#b9b4a8'
const STONE_DARK = '#9a958a'
const PLASTER = '#f3e3bf'
const ROOF = '#c8604f'
const ROOF_DARK = '#a64c3f'

/** 何かい つけたか(0〜HITS)。つく しゅんかん に 1 ふえる */
function hitCount(t: number): number {
  let n = 0
  for (let i = 0; i < HITS; i += 1) n += span(t, POUND + CYCLE * i + 0.5, POUND + CYCLE * i + 0.6)
  return n
}

/** つきぼう の もちあがり(0 = 土に ついている)。ゆっくり あげて、すとんと おとす */
function poleLift(t: number): number {
  if (t < POUND || t >= POUND_END) return 0
  const p = ((t - POUND) % CYCLE) / CYCLE
  if (p < 0.6) return 9 * easeOut(p / 0.6)
  if (p < 0.8) return 9 * (1 - ((p - 0.6) / 0.2) ** 2)
  return 0
}

/** 土の やま。つくたびに ひくく ひらたく なる */
function Mound({ t }: SceneProps) {
  const k = hitCount(t) / HITS
  const top = mix(k, 0, 1, LOOSE_TOP, FIRM_TOP)
  const dome = (1 - k) * 4.5
  const corner = top + 6
  return (
    <>
      <path d={`M27 ${GROUND} Q32 ${corner} 39 ${top - dome * 0.5} Q${POLE_X} ${top - dome * 1.7} 68 ${top - dome * 0.5} Q75 ${corner} 80 ${GROUND} Z`} fill={EARTH} />
      <path d={`M27 ${GROUND} Q32 ${corner + 4} 40 ${top + 8} L67 ${top + 8} Q75 ${corner + 4} 80 ${GROUND} Z`} fill={EARTH_DARK} opacity={0.55} />
      {/* かたまった しるし: てっぺん の うすい ひかり */}
      <path d={`M40 ${top + 1.4} L67 ${top + 1.4}`} stroke="#c99a6a" strokeWidth="1.2" strokeLinecap="round" opacity={k} />
    </>
  )
}

/** つきぼう。あたまに 丸太(おもし)が ついて いる。bottom = さきの たかさ */
function Pole({ bottom, opacity }: { readonly bottom: number; readonly opacity: number }) {
  return (
    <g opacity={opacity}>
      <rect x={POLE_X - 1.6} y={bottom - 38} width="3.2" height={34} rx="1.4" fill={PALETTE.bark} />
      <rect x={POLE_X - 4.4} y={bottom - 6} width="8.8" height="6" rx="1.8" fill={EARTH_DARK} />
      <rect x={POLE_X - 4.4} y={bottom - 6} width="8.8" height="2" rx="1" fill="#b78761" />
    </g>
  )
}

/** 家の 石の どだい(ななめの はしら の あしもと) */
function Footing({ x, top, grow }: { readonly x: number; readonly top: number; readonly grow: number }) {
  if (grow <= 0) return null
  return (
    <Layer scale={grow} origin={[x, GROUND - 2]}>
      <rect x={x - 5} y={top} width="10" height={GROUND - 1.5 - top} rx="2" fill={STONE} />
      <rect x={x - 5} y={top} width="10" height="3" rx="1.5" fill="#d3cfc3" />
      <rect x={x - 5} y={GROUND - 5} width="10" height="3.5" rx="1.5" fill={STONE_DARK} />
    </Layer>
  )
}

/** 家。石 → ななめの はしら → ゆか → はしら → かべ → 屋根 の じゅんに できる */
function House({ t }: SceneProps) {
  const stones = span(t, BUILD, BUILD + 0.4, backOut)
  const braces = span(t, BUILD + 0.3, BUILD + 0.8, easeOut)
  const floor = span(t, BUILD + 0.7, BUILD + 1.1, easeOut)
  const posts = span(t, BUILD + 1.0, BUILD + 1.5, easeOut)
  const wall = span(t, BUILD + 1.2, BUILD + 1.6)
  const slats = span(t, BUILD + 1.4, BUILD + 1.7, easeOut)
  const roof = span(t, BUILD + 1.5, BUILD + 2.0, backOut)
  return (
    <>
      <Footing x={15.5} top={82} grow={stones} />
      <Footing x={94} top={80} grow={stones} />
      <Layer scale={Math.max(0, roof)} origin={[53, 24]} opacity={Math.min(1, roof * 2)}>
        <path d="M13 25 L53 5 L93 25 Z" fill={ROOF} />
        <path d="M13 25 L53 5 L53 9 L19 25 Z" fill={ROOF_DARK} opacity={0.35} />
        <path d="M13 25 L93 25" stroke={ROOF_DARK} strokeWidth="1.6" strokeLinecap="round" />
      </Layer>
      <rect x={41.6} y={24} width="23.4" height={31} fill={PLASTER} opacity={wall} />
      <Bone char={CHAR} n={7} color={PALETTE.bark} width={5} to={braces} />
      <Bone char={CHAR} n={8} color={PALETTE.bark} width={5} to={braces} />
      <Bone char={CHAR} n={6} color={PALETTE.bark} width={5.6} to={floor} />
      <Bone char={CHAR} n={2} color={PALETTE.bark} width={4.4} from={0.18} to={posts} />
      <Bone char={CHAR} n={3} color={PALETTE.bark} width={4.4} from={0.18} to={posts} />
      <Bone char={CHAR} n={4} color={EARTH_DARK} width={2.4} to={slats} />
      <Bone char={CHAR} n={5} color={EARTH_DARK} width={2.4} to={slats} />
      <Bone char={CHAR} n={1} color={PALETTE.bark} width={4} to={Math.min(1, roof * 1.5)} />
    </>
  )
}

/** 主役の おとこの人。あるいてきて、棒を つく → ひとやすみ → ばんざい */
function Worker({ t }: SceneProps) {
  const walking = walk(t, { from: -8, to: WORKER_X, start: WALK, end: ARRIVE, build: 'adult', height: WORKER_HEIGHT, armSwing: 14 })
  const lift = poleLift(t)
  const bottom = mix(hitCount(t) / HITS, 0, 1, LOOSE_TOP, FIRM_TOP) - lift
  const grip = span(t, ARRIVE, ARRIVE + 0.4, easeInOut)
  const release = span(t, POUND_END, POUND_END + 0.4, easeInOut)
  const cheer = span(t, CHEER - 0.2, CHEER + 0.3, backOut)
  const down = { swing: 4, bend: 8 }
  const right = mixLimb(mixLimb(mixLimb(walking.pose.rightArm ?? down, { to: [POLE_X - 0.8, bottom - 27] }, grip), down, release), { swing: 150, bend: 20 }, cheer)
  const left = mixLimb(mixLimb(mixLimb(walking.pose.leftArm ?? down, { to: [POLE_X, bottom - 19] }, grip), down, release), { swing: 140, bend: 25 }, cheer)
  const effort = lift > 0.5 ? 1 : 0
  const pose: PersonPose = {
    ...walking.pose,
    rightArm: right,
    leftArm: left,
    torso: t < ARRIVE ? 4 : 4 + lift * 0.5 * (1 - release),
    head: t < ARRIVE ? 5 : 3 + lift * 0.4,
  }
  const face: Expression = t < WALK + 0.9 ? 'worried' : t < POUND_END ? (effort ? 'strain' : 'normal') : t < CHEER ? 'smile' : 'joy'
  const rig = personRig({ ...walking, y: GROUND, build: 'adult', height: WORKER_HEIGHT, pose })
  const head = rig.world.head
  const holding = t >= ARRIVE
  return (
    <>
      <Person {...walking} y={GROUND} look={LOOKS.man} face={face} gazeY={t >= BUILD && t < CHEER ? -0.8 : 0.4} pose={pose} />
      <Sweat t={t} x={head[0] - 4} y={head[1] - 6} show={holding ? during(t, POUND + 0.8, POUND_END + 0.3, 0.3) : 0} />
    </>
  )
}

/** つく しゅんかん の 土ぼこり */
function Puffs({ t }: SceneProps) {
  return (
    <>
      {Array.from({ length: HITS }, (_, i) => {
        const hit = POUND + CYCLE * i + 0.5
        const p = span(t, hit, hit + 0.45)
        if (p <= 0 || p >= 1) return null
        return (
          <g key={hit}>
            <Dust x={39} y={mix(i, 0, HITS, LOOSE_TOP, FIRM_TOP) + 6} p={p} />
            <Dust x={68} y={mix(i, 0, HITS, LOOSE_TOP, FIRM_TOP) + 6} p={p} />
          </g>
        )
      })}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const bottom = mix(hitCount(t) / HITS, 0, 1, LOOSE_TOP, FIRM_TOP) - poleLift(t)
  const poleShown = t >= WALK ? 1 - span(t, POUND_END, POUND_END + 0.5) : 1
  const sway = wave(t, 3) * 0.8
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        {/* 地面(11画目の あたり) */}
        <path d="M10 91 Q54 88.6 98 91 L98 99 L10 99 Z" fill={PALETTE.bark} opacity={0.85} />
        <House t={t} />
        <Mound t={t} />
        <Pole bottom={bottom} opacity={poleShown} />
        <Worker t={t} />
        <Puffs t={t} />
        <g transform={`translate(0 ${sway})`} />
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
    { at: 0, label: 'ゆるい 土の やま', sound: 'pop' },
    { at: WALK, label: '人が 棒を もって やってくる' },
    { at: POUND, label: 'どすん どすん と 土を つきかためる', sound: 'pop' },
    { at: BUILD, label: 'かたい どだい の うえに 家が たつ', sound: 'pop' },
    { at: CHEER, label: 'できた! ばんざい' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '基 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
