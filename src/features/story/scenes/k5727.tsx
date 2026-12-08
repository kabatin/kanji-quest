/*
 * 圧(あつ): こどもが りょうてで つちを ぎゅうっと おさえて、わか木を しっかり 立たせる。
 *
 * ほね(画と絵の対応)
 *   1画目(一)  … がけの うえに つき出した 大きな いわ(厂 の てん)
 *   2画目(ノ)  … がけの かべ(左がわ に 下へ おちる)
 *   3画目(一)  … わか木の よこに ひらいた 葉
 *   4画目(丨)  … わか木の みき
 *   5画目(一)  … じめん(つち の ぼう)
 *   (厂 = 1・2画目、土 = 3・4・5画目)
 *
 * ながれ
 *   がけの した に わか木 が ぐらぐら → こどもが かけてきて しゃがむ
 *   → りょうてで つちを ぎゅうっと おさえる(3かい、つち が ひくく かたまる)
 *   → わか木 が まっすぐ 立って にっこり → ほね が ひかって、絵が うすくなり、字「圧」が のこる
 */
import { backOut, during, easeInOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Dust, LOOKS, PALETTE, Person, personRig, Sweat, walk, posture, type PersonPose } from '../sceneFigures'

const CHAR = '圧'

/** くぎり の時間(秒) */
const COME = 1.0
const KNEEL = 2.5
const PRESS = 3.2
const PRESS_END = 6.2
const INK = 7.0
const DONE = 10.1
const DURATION = 11

/** 地面(5画目 の すぐ下) */
const GROUND = 91
/** わか木 の ねもと(4画目 の x) */
const STEM_X = 60.6
const STEM_BASE = 88
/** こどもが 立つ(しゃがむ)x。りょうてが 土に とどく ところ */
const KID_X = 82
/** 3回 おさえる:(はじまり, おわり) */
const PUSHES: readonly (readonly [number, number])[] = [
  [3.2, 4.1],
  [4.3, 5.2],
  [5.4, 6.2],
]

const ROCK = '#a79a8e'
const ROCK_DARK = '#8b7f75'
const SOIL = '#a06d46'
const SOIL_DARK = '#80532f'

/** なんかいめ の おさえか(0 = まだ、1,2,3)と、その中の 進み(0〜1) */
function pushState(t: number): { readonly done: number; readonly down: number } {
  const done = PUSHES.filter(([, end]) => t >= end).length
  const current = PUSHES.find(([from, end]) => t >= from && t < end)
  // おろす → おす(ぐっ)→ もどす
  const down = current ? Math.sin(span(t, current[0], current[1]) * Math.PI) : 0
  return { done, down }
}

/** がけ: 1画目 の つき出した いわ と、2画目 の かべ */
function Cliff() {
  return (
    <>
      <path d="M-2 14 L92 14 L90 27 L33 31 L31 48 Q27 78 12 96 L-2 96 Z" fill={ROCK} />
      <path d="M-2 14 L92 14 L91 18 L-2 18 Z" fill={ROCK_DARK} opacity="0.5" />
      <Bone char={CHAR} n={1} color={ROCK_DARK} width={9} />
      <Bone char={CHAR} n={2} color={ROCK} width={9} />
      <path d="M6 40 q5 2 4 8 M16 60 q-3 4 0 9" fill="none" stroke={ROCK_DARK} strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
    </>
  )
}

/** つち の もりあがり。h が たかい ほど ふかふか(ゆるい) */
function Mound({ h }: { readonly h: number }) {
  const left = STEM_X - 20
  const right = STEM_X + 20
  const top = STEM_BASE + 1 - h
  return (
    <>
      <path d={`M${left} ${GROUND - 1} Q${STEM_X - 9} ${top} ${STEM_X} ${top} Q${STEM_X + 9} ${top} ${right} ${GROUND - 1} Z`} fill={SOIL} />
      <path d={`M${left + 6} ${GROUND - 1} Q${STEM_X - 6} ${top + 2.5} ${STEM_X} ${top + 2} L${STEM_X} ${GROUND - 1} Z`} fill={SOIL_DARK} opacity="0.35" />
      <circle cx={STEM_X - 11} cy={top + 5} r="1.1" fill={SOIL_DARK} opacity="0.6" />
      <circle cx={STEM_X + 12} cy={top + 6.5} r="0.9" fill={SOIL_DARK} opacity="0.6" />
    </>
  )
}

/** わか木: 4画目 が みき、3画目 が ひらいた 葉。たおれかけ → まっすぐ */
function Sapling({ t, tilt }: { readonly t: number; readonly tilt: number }) {
  const grow = span(t, 0.1, 0.8, backOut)
  const wobble = tilt > 0.05 ? wave(t, 0.9) * 1.4 * tilt : 0
  return (
    <Layer origin={[STEM_X, STEM_BASE]} rotate={-tilt * 11 + wobble} scale={Math.max(0, grow)}>
      <Bone char={CHAR} n={4} color={PALETTE.bark} width={2.8} />
      <Bone char={CHAR} n={3} color={PALETTE.leaf} width={3.6} />
      <ellipse cx={STEM_X - 0.3} cy="31.5" rx="6.4" ry="4.4" fill={PALETTE.leafDark} />
      <ellipse cx={STEM_X + 1} cy="30" rx="4.6" ry="3.2" fill={PALETTE.leaf} />
      <ellipse cx="38" cy="56.8" rx="3.4" ry="2.6" fill={PALETTE.leafDark} />
      <ellipse cx="85" cy="55.6" rx="3.4" ry="2.6" fill={PALETTE.leafDark} />
    </Layer>
  )
}

/** こども の ばしょ と かっこう */
function kidAt(t: number): { readonly plan: ReturnType<typeof walk>; readonly pose: PersonPose; readonly face: 'worried' | 'strain' | 'joy' | 'normal'; readonly squatting: boolean } {
  const w = walk(t, { from: 130, to: KID_X, start: COME, end: KNEEL - 0.3, build: 'child', height: 44, step: 18 })
  const squatting = t >= KNEEL - 0.3
  const { down } = pushState(t)
  const reach = span(t, KNEEL - 0.3, PRESS, easeInOut)
  const finish = span(t, PRESS_END + 0.1, PRESS_END + 0.9, easeInOut)
  // りょうて は つち の うえ(おろす)→ ぐっと おす
  const handY = GROUND - 7 - (1 - down) * 7 + finish * 7
  const base = posture('squat', 'left')
  const press: PersonPose = {
    ...base,
    leftArm: { to: [STEM_X + 5.5, handY] },
    rightArm: { to: [STEM_X + 9.5, handY + 0.5] },
    torso: 10 + down * 14 - finish * 16,
    head: 6 + down * 4,
  }
  const prep: PersonPose = { ...base, leftArm: { to: [STEM_X + 8, GROUND - 16] }, rightArm: { to: [STEM_X + 12, GROUND - 15] }, torso: 4 }
  const pose = squatting ? (reach < 1 && t < PRESS ? { ...prep } : press) : { ...w.pose, torso: 6 }
  const face = t < COME + 0.4 ? 'worried' : t < PRESS_END + 0.1 ? (t < PRESS ? 'normal' : 'strain') : 'joy'
  return { plan: w, pose, face: t < COME ? 'worried' : face, squatting }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 5)
  const { done, down } = pushState(t)
  // つち: ふかふか(高い)→ 3かい おして ひくく かたまる
  const h = 11 - done * 3 - down * 2.4
  // わか木: ぐらぐら → おさえるたびに まっすぐ
  const tilt = Math.max(0, 1 - (done + down * 0.7) / 3)
  const kid = kidAt(t)
  const p = kid.plan
  const person = { ...p, y: GROUND, pose: kid.pose, ...(kid.squatting ? posture('squat', 'left') : {}) }
  const rig = personRig({ ...person, pose: kid.pose })
  const head = rig.world.head
  const thump = done >= 1 || down > 0 ? 1 : 0
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Layer opacity={span(t, 0, 0.5)}>
          <Cliff />
        </Layer>
        <Layer opacity={span(t, 0, 0.4)}>
          <ellipse cx="62" cy={GROUND} rx="48" ry="2.2" fill="#6b4a2f" opacity="0.5" />
          <Bone char={CHAR} n={5} color={SOIL_DARK} width={3.4} />
        </Layer>
        <Mound h={h} />
        <Sapling t={t} tilt={tilt} />
        {/* おさえた しゅんかん の つちけむり */}
        {PUSHES.map(([from, end]) => (
          <Dust key={from} x={STEM_X + 8} y={GROUND - 1} p={span(t, (from + end) / 2, (from + end) / 2 + 0.45)} reach={12} />
        ))}
        <Layer opacity={span(t, COME - 0.15, COME + 0.05)}>
          <Person {...person} face={kid.face} look={LOOKS.boy} />
          <Sweat t={t} x={head[0] + 3} y={head[1] - 6} show={during(t, PRESS + 0.8, PRESS_END, 0.3) * thump} />
        </Layer>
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
    { at: 0, label: 'がけの したで わか木が ぐらぐら', sound: 'pop' },
    { at: COME, label: 'こどもが かけてくる' },
    { at: PRESS, label: 'りょうてで つちを ぎゅうっと おさえる', sound: 'pop' },
    { at: PRESS_END, label: 'つちが かたまって、わか木が まっすぐ' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '圧 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
