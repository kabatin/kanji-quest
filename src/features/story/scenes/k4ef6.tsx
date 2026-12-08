/*
 * 件(じけん): ぼくじょうの 牛が いなく なって、人が むしめがねで さがす。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)  … 人の あたまの てっぺんの かみ から かた を通って、まえへ のばした うで(さがす手)
 *   2画目(丨)  … 人の どう と あし(亻 = ひと)
 *   3画目(ノ)  … さくに たてかけた 木の いた
 *   4・5画目   … さくの 2本の よこ木(牛の つの・せ の かたち)
 *   6画目(丨)  … さくの まんなかの はしら(牛 の 字の まんなかの たて)
 *
 * ながれ
 *   さくの ある ぼくじょう → ぼくじょうの 人が にこにこ あるいてくる → 牛が もぐもぐ 草を たべる
 *   → 牛が ぶらぶら あるいて、さくの よこから いなく なる → 人が はっと して こまる
 *   → むしめがねで あちこち さがす(「?」)→ ほね が ひかって、絵が うすくなり、字「件」が のこる
 */
import { backOut, during, easeIn, easeInOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, mixLimb, Notice, PALETTE, Person, personRig, Question, Sweat, walk, type Expression, type PersonPose } from '../sceneFigures'

const CHAR = '件'

/** くぎり の時間(秒) */
const WALK_START = 0.3
const WALK_END = 1.9
/** 牛が あるきだす */
const COW_GO = 3.2
const COW_GONE = 5.4
/** 人が 牛の いないのに 気づく */
const NOTICE = 4.0
const SEARCH = 5.0
const INK = 7.2
const DONE = 9.9
const DURATION = 10.6

const GROUND = 96
const STAND_X = 25
const HEIGHT = 58
/** 牛が くさを たべている ばしょ(さくの うしろ) */
const COW_X = 72
const COW_SCALE = 1.15

const WOOD = PALETTE.bark
const WOOD_DARK = PALETTE.barkDark

/** さく: 3〜6画目の ほね を そのまま 木の いた・はしら に する */
function Fence({ t }: SceneProps) {
  const grow = span(t, 0, 0.7, backOut)
  return (
    <Layer scaleY={grow} origin={[68, GROUND]} opacity={Math.min(1, grow * 2)}>
      <Bone char={CHAR} n={6} color={WOOD} width={5.4} />
      <Bone char={CHAR} n={4} color={WOOD} width={4.2} />
      <Bone char={CHAR} n={5} color={WOOD} width={4.2} />
      <Bone char={CHAR} n={3} color={WOOD_DARK} width={3.6} />
      <circle cx="68.2" cy="38" r="0.9" fill={WOOD_DARK} />
      <circle cx="68.2" cy="57.5" r="0.9" fill={WOOD_DARK} />
    </Layer>
  )
}

/** 牛(よこむき): ぜんしん しろ に 茶の ぶち。あたま を さげて 草を たべ、あるく ときは 足を ふる */
function Cow({ x, graze, step, nod }: { readonly x: number; readonly graze: number; readonly step: number; readonly nod: number }) {
  const swing = Math.sin(step) * 24
  const legs: readonly (readonly [number, number])[] = [
    [-9.5, -swing],
    [-5.5, swing],
    [6, swing],
    [10, -swing],
  ]
  // あたまは くび の つけね(12,-23)を じく に さげる
  const headDown = 8 + graze * 34 + nod * 3
  return (
    <g transform={`translate(${x} ${GROUND}) scale(${COW_SCALE})`}>
      <ellipse cx="0" cy="0.8" rx="15" ry="2" fill="#000000" opacity="0.1" />
      {/* むこうがわ の 足 */}
      {legs.slice(0, 1).concat(legs.slice(3)).map(([lx, a]) => (
        <g key={`far${lx}`} transform={`rotate(${a} ${lx} -12)`}>
          <rect x={lx - 1.6} y="-12" width="3.2" height="11.4" rx="1.4" fill="#d9d2c6" />
          <rect x={lx - 1.8} y="-2.4" width="3.6" height="2.4" rx="1" fill="#4a3a30" />
        </g>
      ))}
      {/* しっぽ */}
      <path d="M-14 -22 Q-19 -20 -18 -12" fill="none" stroke="#e8e0d4" strokeWidth="1.6" strokeLinecap="round" />
      <ellipse cx="-18" cy="-11" rx="1.6" ry="2.4" fill="#4a3a30" />
      {/* どう */}
      <ellipse cx="0" cy="-18" rx="15" ry="9" fill="#f6f1e8" />
      <ellipse cx="-5" cy="-21" rx="4.6" ry="3.4" fill="#6b4a38" />
      <ellipse cx="6" cy="-14" rx="3.4" ry="2.6" fill="#6b4a38" />
      {/* てまえの 足 */}
      {legs.slice(1, 3).map(([lx, a]) => (
        <g key={`near${lx}`} transform={`rotate(${a} ${lx} -12)`}>
          <rect x={lx - 1.7} y="-12" width="3.4" height="11.4" rx="1.4" fill="#f6f1e8" />
          <rect x={lx - 1.9} y="-2.4" width="3.8" height="2.4" rx="1" fill="#4a3a30" />
        </g>
      ))}
      {/* あたま */}
      <g transform={`rotate(${headDown} 12 -23)`}>
        <path d="M13 -27 q1 -4 3 -4.6" fill="none" stroke="#f3e6c8" strokeWidth="1.6" strokeLinecap="round" />
        <ellipse cx="13.6" cy="-25.6" rx="2.6" ry="1.5" fill="#6b4a38" transform="rotate(-30 13.6 -25.6)" />
        <ellipse cx="19" cy="-22" rx="7.2" ry="5.2" fill="#f6f1e8" />
        <ellipse cx="24" cy="-20.6" rx="3.6" ry="3" fill="#f4b5b0" />
        <circle cx="23" cy="-20.6" r="0.5" fill="#8a4a50" />
        <circle cx="21" cy="-24" r="0.9" fill="#3a2a22" />
        <ellipse cx="17.4" cy="-26" rx="3" ry="1.9" fill="#6b4a38" />
      </g>
    </g>
  )
}

/** 牛の いちと あるき の ようす */
function cowAt(t: number): { readonly x: number; readonly graze: number; readonly step: number; readonly nod: number } {
  const go = span(t, COW_GO, COW_GONE, easeIn)
  const x = COW_X + go * 95
  const grazing = 1 - span(t, COW_GO - 0.4, COW_GO)
  const bite = 0.5 + 0.5 * wave(t, 1.3)
  return { x, graze: grazing * (0.6 + 0.4 * bite), step: (x - COW_X) * 0.55, nod: grazing * bite }
}

/** むしめがね: 手(hx, hy)に もって、レンズ は ななめ 右上 */
function Magnifier({ hx, hy, show }: { readonly hx: number; readonly hy: number; readonly show: number }) {
  if (show <= 0) return null
  const lx = hx + 5.2
  const ly = hy - 5.2
  return (
    <g opacity={Math.min(1, show)}>
      <line x1={hx} y1={hy} x2={lx - 2.8} y2={ly + 2.8} stroke={WOOD_DARK} strokeWidth="1.6" strokeLinecap="round" />
      <circle cx={lx} cy={ly} r="4.6" fill="#cfeaf8" opacity="0.7" />
      <circle cx={lx} cy={ly} r="4.6" fill="none" stroke="#7a7f86" strokeWidth="1.1" />
      <path d={`M${lx - 2.4} ${ly - 0.8} q0.6 -1.8 2.2 -2.2`} fill="none" stroke="#ffffff" strokeWidth="0.8" strokeLinecap="round" />
    </g>
  )
}

/** 人の ばしょ・かっこう・顔 */
function farmerAt(t: number) {
  const w = walk(t, { from: -22, to: STAND_X, start: WALK_START, end: WALK_END, build: 'adult', height: HEIGHT, armSwing: 14 })
  const hang = { swing: 3, bend: 8 }
  // さがす: めがね の 手を ゆっくり あちこちへ(牛の いた ほうを 中心に)
  const search = span(t, SEARCH, SEARCH + 0.6, easeInOut)
  const sweepX = 39 + wave(t, 2.4) * 4.5
  const sweepY = 57 + wave(t, 1.6, 0.25) * 2.2
  const lookDown = 3 + wave(t, 2.4) * 2
  const pose: PersonPose =
    search > 0
      ? { ...w.pose, leftArm: mixLimb(hang, { to: [sweepX, sweepY] }, search), torso: 4 * search, head: lookDown * search }
      : w.pose
  const face: Expression = t < NOTICE ? 'smile' : t < NOTICE + 0.7 ? 'surprised' : 'worried'
  return { plan: { ...w, y: GROUND, pose }, face, hand: [sweepX, sweepY] as const, search }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 6)
  const cow = cowAt(t)
  const farmer = farmerAt(t)
  const rig = personRig({ ...farmer.plan, build: 'adult', height: HEIGHT })
  const head = rig.world.head
  const headR = rig.body.headR * rig.scale
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Layer opacity={span(t, 0.2, 0.7)}>{cow.x < 135 && <Cow x={cow.x} graze={cow.graze} step={cow.step} nod={cow.nod} />}</Layer>
        <Fence t={t} />
        <Person {...farmer.plan} face={farmer.face} />
        <Magnifier hx={farmer.hand[0]} hy={farmer.hand[1]} show={farmer.search} />
        <Sweat t={t} x={head[0] - 9} y={head[1] - 5} show={during(t, NOTICE + 0.7, SEARCH + 1.8, 0.2)} />
        <Notice x={head[0]} y={head[1]} r={headR} show={during(t, NOTICE, NOTICE + 0.7, 0.15)} dir={1} />
        <Question x={head[0] + 8} y={head[1] - 12} show={during(t, SEARCH + 0.8, INK - 0.2, 0.3)} t={t} />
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
    { at: 0, label: 'ぼくじょうの さく', sound: 'pop' },
    { at: WALK_START, label: '人が あるいてくる。牛は もぐもぐ' },
    { at: COW_GO, label: '牛が ぶらぶら いなく なる', sound: 'pop' },
    { at: NOTICE, label: '人が はっと して こまる' },
    { at: SEARCH, label: 'むしめがねで さがす' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '件 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
