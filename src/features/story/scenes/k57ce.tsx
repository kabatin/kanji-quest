/*
 * 城(しろ): つちを みんなで はこんで たかく つみあげ、りっぱな しろを たてる。
 *
 * ほね(画と絵の対応)
 *   1画目(一)  … ひるがえる はた の よこぼう
 *   2画目(丨)  … はた の ぼう(つちの やまの てっぺんに たてる)
 *   3画目(ノ)  … つちの やまの ひだりがわの のぼりざか
 *   4画目(丿)  … しろ の ひだりの かべ
 *   5画目(一)  … しろ の いちばん ひろい ひさし(のき)
 *   6画目(口)  … しろ の まど
 *   7画目(ノ乀) … しろ の おおきな やね と かべ(ひだりうえ から みぎしたへ)
 *   8画目(ノ)  … しろ の みぎの かべ
 *   9画目(丶)  … やね の てっぺんの きんの かざり
 *   (字の 画は 絵の だいたいの 場所に あわせる。人や もの の 形は ゆがめない)
 *
 * ながれ
 *   ちいさな つちの やま → 子が かごで つちを はこんでくる → ほんの すこし(さびしい)
 *   → おとなが 2人 あつまって きて 子は にっこり → みんなで つちを あける → やまが たかく なる
 *   → やまの よこに しろが たつ → みんなで ばんざい → ほね が ひかって、絵が うすくなり、字「城」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Basket, Bird, CLOTHES, Dust, holdPose, LOOKS, Notice, PALETTE, Person, personRig, posture, Sigh, Sweat, turnAround, walk, ByDepth, type Build, type Expression, type Look, type PersonPose } from '../sceneFigures'

const CHAR = '城'

/** くぎり の時間(秒) */
const CHILD_COMES = 0.3
const CHILD_POUR = 1.7
/** おとな が あつまってくる */
const HELP_COMES = 2.6
/** みんなで つちを あける(1回め・2回め) */
const POUR_A = 4.95
const POUR_B = 5.95
/** しろ が たちはじめる */
const CASTLE = 6.4
/** ばんざい */
const CHEER = 7.0
const INK = 8.2
const DONE = 11.4
const DURATION = 12

const SOIL = '#9a6b43'
const SOIL_LIGHT = '#b98a5a'
const SOIL_DARK = '#7d5434'
const GROUND = 96

/** つちの やま の ふもと は ここまで ひろがる(さいごの 大きさ)。てっぺん は (35, 61) */
const MOUND_PATH = 'M-20 96 L30 64.2 Q36 60.4 42 62.8 Q62 70 78 96 Z'

interface Worker {
  readonly key: string
  /** こしの x(とまる ところ) */
  readonly x: number
  /** 足もと の y。おくの 人ほど 小さい */
  readonly y: number
  readonly start: number
  readonly end: number
  readonly build: Build
  readonly height: number
  readonly look: Look
  /** かごを かたむけて つちを あける 時刻 */
  readonly pours: readonly number[]
  /** かごに つちが 入っている 時間 */
  readonly full: readonly (readonly [number, number])[]
}

const WORKERS: readonly Worker[] = [
  { key: 'child', x: 86, y: 96.5, start: CHILD_COMES, end: CHILD_POUR, build: 'child', height: 44, look: LOOKS.girl, pours: [CHILD_POUR, POUR_A, POUR_B], full: [[0, 2.0], [4.4, 5.25], [5.55, 6.3]] },
  { key: 'far', x: 45, y: 94, start: HELP_COMES, end: 4.6, build: 'adult', height: 50, look: { ...LOOKS.man, top: CLOTHES.yellow.top }, pours: [POUR_A + 0.08, POUR_B + 0.08], full: [[0, 5.35], [5.55, 6.35]] },
  { key: 'mid', x: 65, y: 95, start: HELP_COMES + 0.4, end: 4.7, build: 'adult', height: 50, look: { ...LOOKS.woman, top: CLOTHES.green.top }, pours: [POUR_A + 0.16, POUR_B + 0.16], full: [[0, 5.45], [5.55, 6.4]] },
]

/** かごの かたむき(0〜1)。p0 から 0.85秒 で かたむけて もどす */
function tiltAt(t: number, p0: number): number {
  return easeInOut(span(t, p0, p0 + 0.35)) * (1 - easeInOut(span(t, p0 + 0.55, p0 + 0.85)))
}

/** つちの やま の 高さ(0〜1)。かごを あけるたびに すこしずつ 高くなる */
function moundHeight(t: number): number {
  const base = 0.24 * span(t, 0, 0.7, backOut)
  const gain = (when: number, amount: number) => amount * easeOut(span(t, when + 0.45, when + 0.95))
  const total =
    base +
    gain(CHILD_POUR, 0.1) +
    [0, 0.08, 0.16].reduce((sum, d) => sum + gain(POUR_A + d, 0.12), 0) +
    [0, 0.08, 0.16].reduce((sum, d) => sum + gain(POUR_B + d, 0.1), 0)
  return Math.min(1, total)
}

/** つちの やま。ふもと(おなじ 場所)から はばも 高さも ふえる */
function Mound({ t }: SceneProps) {
  const k = moundHeight(t)
  return (
    <Layer scaleX={0.45 + 0.55 * k} scaleY={k} origin={[30, GROUND]}>
      <path d={MOUND_PATH} fill={SOIL} />
      {/* ひなた(ひだり うえ)の 明るい 面 */}
      <path d="M-20 96 L30 64.2 Q36 60.4 42 62.8 Q28 72 14 96 Z" fill={SOIL_LIGHT} />
      <g fill={SOIL_DARK}>
        <ellipse cx="46" cy="82" rx="2.6" ry="1.2" />
        <ellipse cx="58" cy="90" rx="3" ry="1.3" />
        <ellipse cx="30" cy="88" rx="2.4" ry="1.1" />
        <ellipse cx="8" cy="90" rx="2.2" ry="1" />
      </g>
    </Layer>
  )
}

/** しろ。下から じゅんに 組みあがる */
function Castle({ t }: SceneProps) {
  const base = span(t, CASTLE, CASTLE + 0.45, backOut)
  const keep = span(t, CASTLE + 0.35, CASTLE + 0.8, backOut)
  const upper = span(t, CASTLE + 0.65, CASTLE + 1.1, backOut)
  const top = span(t, CASTLE + 0.95, CASTLE + 1.4, backOut)
  const slate = '#52627a'
  const slateLight = '#6c7f99'
  const cream = '#f6f1e6'
  const gold = '#f5c542'
  return (
    <>
      <Layer scaleY={Math.max(0, base)} origin={[70, 93]}>
        <path d="M40 93 L99 93 L95 72 L44 72 Z" fill="#b4aea0" />
        <path d="M42 85 H97 M43 79 H96 M60 72 V79 M78 72 V79 M52 79 V85 M70 79 V85 M88 79 V85" fill="none" stroke="#9a948a" strokeWidth="0.8" />
        <path d="M65 93 V86 Q70 80 75 86 V93 Z" fill="#5d5750" />
      </Layer>
      <Layer scaleY={Math.max(0, keep)} origin={[70, 72]}>
        <rect x="49" y="53" width="42" height="19" fill={cream} />
        <g fill="#6b6a73">
          <rect x="55" y="59" width="5" height="7" rx="1" />
          <rect x="67.5" y="59" width="5" height="7" rx="1" />
          <rect x="80" y="59" width="5" height="7" rx="1" />
        </g>
        <path d="M40 56 L50 45 L90 45 L100 56 Z" fill={slate} />
        <path d="M40 56 Q70 52 100 56 L98.5 54 Q70 50 41.5 54 Z" fill={slateLight} />
      </Layer>
      <Layer scaleY={Math.max(0, upper)} origin={[70, 45]}>
        <rect x="57" y="36" width="26" height="9" fill={cream} />
        <rect x="67.5" y="38" width="5" height="5" rx="1" fill="#6b6a73" />
        <path d="M51 38 L60 27 L80 27 L89 38 Z" fill={slate} />
        <path d="M51 38 Q70 35 89 38 L88 36.5 Q70 33.5 52 36.5 Z" fill={slateLight} />
      </Layer>
      <Layer scaleY={Math.max(0, top)} origin={[70, 27]}>
        <rect x="63" y="22" width="14" height="5" fill={cream} />
        <path d="M57 25 L68 12 L86 25 Z" fill={slate} />
        <path d="M68 12 L86 25" fill="none" stroke={gold} strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="68" cy="11.6" r="1.8" fill={gold} />
      </Layer>
    </>
  )
}

/** てっぺんに ひるがえる はた。ぼう と よこぼう が 1・2画目 */
function Flag({ t }: SceneProps) {
  const rise = span(t, CHEER - 0.1, CHEER + 0.6, backOut)
  if (rise <= 0) return null
  const sway = wave(t, 1.3) * 3
  return (
    <Layer scaleY={Math.max(0, rise)} origin={[26, 67]}>
      <Bone char={CHAR} n={2} color={PALETTE.bark} width={2.2} />
      <Bone char={CHAR} n={1} color={PALETTE.bark} width={1.6} />
      <Layer rotate={sway} origin={[24, 46]}>
        <path d="M15 46.6 H35 V61 Q29 63.4 25 61 Q20 58.8 15 61 Z" fill="#d9534f" />
        <path d="M15 46.6 H35 V49 H15 Z" fill="#b8403d" />
      </Layer>
    </Layer>
  )
}

/** かごから おちる つち。たね(粒)ごとに すこし ずれて おちる */
function SoilFall({ t, from, groundY, pour }: { readonly t: number; readonly from: readonly [number, number]; readonly groundY: number; readonly pour: number }) {
  return (
    <>
      {[0, 1, 2, 3].map((i) => {
        const q = (t - (pour + 0.2 + i * 0.07)) / 0.38
        if (q <= 0 || q >= 1) return null
        const x = from[0] - 3 - i * 1.3 - q * 2
        const y = from[1] + q * q * (groundY - from[1] - 2)
        return <circle key={i} cx={x} cy={y} r={1.5 - (i % 2) * 0.3} fill={i % 2 === 0 ? SOIL : SOIL_LIGHT} />
      })}
      <Dust x={from[0] - 7} y={groundY} p={span(t, pour + 0.5, pour + 1.0)} reach={5} color={SOIL_LIGHT} />
    </>
  )
}

function inFull(t: number, full: Worker['full']): boolean {
  return full.some(([a, b]) => t >= a && t < b)
}

function expressionOf(w: Worker, t: number): Expression {
  if (t >= CHEER) return 'joy'
  if (w.key === 'child') {
    if (t < CHILD_POUR + 0.9) return 'worried'
    if (t < HELP_COMES + 0.5) return 'sad'
    if (t < 4.0) return 'surprised'
    return t < POUR_A ? 'smile' : 'joy'
  }
  return t < w.pours[0] ? 'normal' : 'smile'
}

/** はこぶ人。あるく → かごを かたむけて つちを あける → ばんざい */
function WorkerView({ t, w }: { readonly t: number; readonly w: Worker }) {
  const walking = walk(t, { from: 122, to: w.x, start: w.start, end: w.end, build: w.build, height: w.height, step: w.height * 0.4, armSwing: 14 })
  const place = { ...walking, y: w.y }
  const tilt = Math.max(...w.pours.map((p) => tiltAt(t, p)))
  const cheering = t >= CHEER
  const turn = t >= CHEER - 0.6 ? turnAround(t, CHEER - 0.6, 'left', 'front') : {}
  const hold = holdPose(place, 'chest', 11)
  const at: readonly [number, number] = [hold.at[0], hold.at[1] + tilt * 2]
  const hop = cheering ? Math.abs(wave(t - CHEER, 0.55)) * 2.4 * during(t, CHEER + 0.35, INK - 0.3, 0.2) : 0
  const up = span(t, CHEER, CHEER + 0.4, easeOut)
  const banzai = posture('banzai', 'front')
  const pose: PersonPose = cheering ? { leftArm: banzai.leftArm, rightArm: banzai.rightArm, head: -4 * up } : { ...walking.pose, ...hold.pose, torso: tilt * 8 }
  const props = { ...place, ...turn, pose, lift: hop, look: w.look, face: expressionOf(w, t) }
  const head = personRig({ ...place, ...turn, pose }).world.head
  const heldNode = cheering ? undefined : (
    <Layer rotate={-58 * tilt} origin={[at[0], at[1]]}>
      <Basket x={at[0]} y={at[1]} width={11} items={inFull(t, w.full) && tilt < 0.45 ? [SOIL, SOIL_LIGHT, SOIL] : []} />
    </Layer>
  )
  const drop = span(t, CHEER - 0.6, CHEER - 0.25, easeOut)
  return (
    <>
      {drop > 0 && <Basket x={w.x + 11} y={w.y - 3.4 - (1 - drop) * 8} width={11} />}
      <Person {...props} held={heldNode} />
      {w.pours.map((p) => (
        <SoilFall key={p} t={t} from={at} groundY={w.y - 1} pour={p} />
      ))}
      {w.key === 'child' && (
        <>
          <Sweat t={t} x={head[0] - 9} y={head[1] - 5} show={during(t, 1.0, CHILD_POUR + 0.6, 0.2)} />
          <Sigh x={head[0] - 7} y={head[1] + 4} p={span(t, 2.4, 3.1, easeOut)} show={during(t, 2.4, 3.1, 0.2)} />
          <Notice x={head[0]} y={head[1]} r={5.6} show={during(t, HELP_COMES + 0.6, HELP_COMES + 1.3, 0.15)} dir={-1} />
        </>
      )}
    </>
  )
}

/** そらを とぶ 小鳥(にぎやかし) */
function Flyer({ t }: SceneProps) {
  const p = span(t, 3.4, 6.6)
  if (p <= 0 || p >= 1) return null
  return <Bird x={118 - p * 130} y={14 + Math.sin(p * 6) * 3} t={t} flying facing="left" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Mound t={t} />
        <Castle t={t} />
        <Flag t={t} />
        <Flyer t={t} />
        <ByDepth items={WORKERS.map((w) => ({ key: w.key, z: w.y, node: <WorkerView t={t} w={w} /> }))} />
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
    { at: 0, label: 'ちいさな つちの やま', sound: 'pop' },
    { at: CHILD_COMES, label: '子が かごで つちを はこんでくる' },
    { at: CHILD_POUR, label: 'つちを あける。でも、ほんの すこし', sound: 'pop' },
    { at: HELP_COMES, label: 'みんなが つちを はこんで あつまってくる' },
    { at: POUR_A, label: 'みんなで つちを あけて、たかく つみあげる', sound: 'pop' },
    { at: CASTLE, label: 'りっぱな しろが たつ', sound: 'pop' },
    { at: CHEER, label: 'ばんざい!' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '城 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
