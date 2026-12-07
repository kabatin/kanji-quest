/*
 * 帯(おび): おまつりの ひ、ゆかたの おびを うしろで きゅっと むすぶ。
 *
 * ほね(画と絵の対応)
 *   1画目(一)    … ちょうちんを つるした ひも(おまつりの かざり)
 *   2・3・4画目  … ひもから ぶらさがる 3つの ちょうちん(まんなか が 人の あたまの 上)
 *   5〜7画目     … こしに まいた おびの よこの はば(うしろで むすぶ ところ)
 *   8・9画目     … むすんだ あとの おびの わ と たれ
 *   10画目(丨)   … うしろに 長く たれた おびの はし(人の せなかの まんなか)
 *   (人の 背は 58 のまま。字の画と ぴったり 重ならなくても、同じ あたり・同じ むき で よい)
 *
 * ながれ
 *   おまつりの よる、ちょうちんが ともる → ゆかたの おねえさんが あるいてきて、おびを こしに まく
 *   → うしろで むすぶのが むずかしくて こまった顔 → 背中を むけて「きゅっ」と ひっぱる
 *   → ちょうちょ むすびが ぽんと できて、花火が あがる → ふりむいて、ほっと にっこり
 *   → ほね が ひかって、絵が うすくなり、字「帯」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Bone, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, LOOKS, mixLimb, PALETTE, Person, personRig, Question, turnAround, walk, type Expression, type Placement } from '../sceneFigures'

const CHAR = '帯'

/** くぎり の時間(秒) */
const WALK = 0.7
/** たちどまって まえを むく */
const ARRIVE = 2.0
/** おびを こしに まく */
const WRAP = 2.5
/** うしろを むく(正面 → 横 → うしろ) */
const TURN_BACK = 3.9
/** うしろで むすぶ */
const TIE = 4.9
/** 「きゅっ」と ひっぱる */
const PULL = 6.0
/** ちょうちょ むすびが できる */
const BOW = 6.3
/** ふりむく(うしろ → 横) */
const TURN_SIDE = 7.0
const INK = 8.6
const DONE = 11.4
const DURATION = 12

const GROUND = 96
const HEIGHT = 58
/** 人(こし)の x。せなかの まんなか が 10画目の あたり */
const STAND_X = 54

/** ゆかた と おび の 色 */
const YUKATA = '#5b8fd1'
const OBI = '#e8534a'
const OBI_DARK = '#c23d3a'
const OBI_PALE = '#f78a7c'

const HANG = { swing: 3, bend: 8 } as const

/** 人の 場所と かっこう */
type Actor = Placement & { readonly face: Expression; readonly gazeY: number }

function actorAt(t: number): Actor {
  const walking = walk(t, { from: STAND_X - 80, to: STAND_X, start: WALK, end: ARRIVE - 0.1, build: 'adult', height: HEIGHT, armSwing: 20 })
  // 向き: あるく(右)→ 正面 → 横を とおって うしろ → 横
  const turn =
    t < TURN_BACK ? turnAround(t, ARRIVE, 'right', 'front') : t < TURN_SIDE ? turnAround(t, TURN_BACK, 'front', 'back', 0.3, 'right') : turnAround(t, TURN_SIDE, 'back', 'right')
  const view = turn.facing

  // 正面: おびを こしに まいて、手で おさえる。むすべなくて 下を 見て こまる
  const waistY = GROUND - 31
  const wrapK = span(t, WRAP, WRAP + 0.5, easeInOut) * (1 - span(t, TURN_BACK - 0.4, TURN_BACK - 0.05, easeInOut))
  const frontR = mixLimb(HANG, { to: [STAND_X - 9, waistY] }, wrapK)
  const frontL = mixLimb(HANG, { to: [STAND_X + 9, waistY] }, wrapK)

  // うしろ: りょうての さきを せなかの まんなかへ。「きゅっ」で ぐっと そとへ ひく
  const reachK = span(t, TURN_BACK + 0.6, TURN_BACK + 1.0, easeInOut) * (1 - span(t, BOW + 0.15, BOW + 0.5, easeInOut))
  const tug = span(t, PULL, PULL + 0.25, easeOut)
  const wiggle = during(t, TIE, PULL, 0.1) * wave(t, 0.5) * 0.9
  const reachX = 2.2 + tug * 3.2 + wiggle
  const backR = mixLimb(HANG, { to: [STAND_X + reachX, waistY - 2] }, reachK)
  const backL = mixLimb(HANG, { to: [STAND_X - reachX, waistY - 2] }, reachK)

  // 横: できた ちょうちょ むすびを てまえの 手で ぽんと さわる
  const patK = during(t, TURN_SIDE + 0.5, TURN_SIDE + 1.5, 0.3)
  const sideNear = mixLimb(HANG, { to: [STAND_X - 8, waistY - 1] }, patK)

  const isBack = t >= TURN_BACK && t < TURN_SIDE
  const rightArm = isBack ? backR : t < TURN_BACK ? frontR : HANG
  const leftArm = isBack ? backL : t < TURN_BACK ? frontL : sideNear
  const torso = isBack ? tug * 4 - wiggle * 2 : 0
  const head = t < TURN_BACK ? (wrapK > 0.5 ? 10 : 0) : isBack ? -2 : 0

  const joy = span(t, TURN_SIDE + 0.3, TURN_SIDE + 0.5)
  const hop = Math.abs(wave(t - TURN_SIDE, 0.6)) * 2.2 * during(t, TURN_SIDE + 0.7, INK - 0.3, 0.2)
  const walkingNow = t < ARRIVE
  const face: Expression = walkingNow ? 'smile' : t < TURN_BACK ? (wrapK > 0.5 ? 'worried' : 'smile') : t < TURN_SIDE ? 'strain' : joy > 0 ? 'joy' : 'smile'
  const pose = walkingNow ? { ...walking.pose } : { rightArm, leftArm, torso, head }
  return { ...walking, ...turn, facing: view, y: GROUND, lift: hop, build: 'adult', height: HEIGHT, pose, face, gazeY: t < TURN_BACK && wrapK > 0.5 ? 1 : 0 }
}

/** ちょうちん。ひもから ぶらさがり、ともると ほんのり あかるい */
function Lantern({ x, ropeY, lit, swing }: { readonly x: number; readonly ropeY: number; readonly lit: number; readonly swing: number }) {
  const top = ropeY + 2
  const cy = top + 4.2
  return (
    <Layer rotate={swing} origin={[x, ropeY]}>
      <circle cx={x} cy={cy} r={11} fill="#ffd27a" opacity={0.32 * lit} />
      <path d={`M${x} ${ropeY} V${top}`} stroke="#6b4a32" strokeWidth="0.8" />
      <rect x={x - 2.4} y={top - 0.4} width="4.8" height="1.6" rx="0.6" fill="#3e2c22" />
      <ellipse cx={x} cy={cy} rx="3.7" ry="3.7" fill={lit > 0.5 ? OBI : '#c9605a'} />
      <path d={`M${x - 3.2} ${cy - 2.2} Q${x} ${cy - 3} ${x + 3.2} ${cy - 2.2} M${x - 3.6} ${cy} H${x + 3.6} M${x - 3.2} ${cy + 2.2} Q${x} ${cy + 3} ${x + 3.2} ${cy + 2.2}`} fill="none" stroke="#f9b8a8" strokeWidth="0.5" opacity={0.8} />
      <ellipse cx={x - 1.4} cy={cy - 1.4} rx="1.1" ry="1.5" fill="#ffffff" opacity={0.35 + 0.3 * lit} />
      <rect x={x - 2.4} y={cy + 3.3} width="4.8" height="1.4" rx="0.6" fill="#3e2c22" />
      
    </Layer>
  )
}

/** まつりの かざり: 2ほんの はしら に ひもを わたし、ちょうちんを 3つ つるす */
function Festival({ t }: SceneProps) {
  const lit = span(t, 0.5, 1.4)
  const appear = span(t, 0, 0.5, backOut)
  const sway = wave(t, 2.6) * 2.5
  return (
    <Layer opacity={span(t, 0, 0.3)}>
      <rect x="4.6" y="26" width="2.4" height="72" rx="1" fill={PALETTE.bark} />
      <rect x="100.8" y="20" width="2.4" height="78" rx="1" fill={PALETTE.bark} />
      <path d="M6 28 L12.3 28" stroke="#6b4a32" strokeWidth="1" />
      <path d="M95 23.8 L101 21" stroke="#6b4a32" strokeWidth="1" />
      <Bone char={CHAR} n={1} color="#6b4a32" width={1.2} />
      <Layer scale={appear} origin={[54, 26]}>
        <Lantern x={33.6} ropeY={27.4} lit={lit} swing={sway} />
        <Lantern x={54.6} ropeY={24.7} lit={lit} swing={-sway * 0.8} />
        <Lantern x={75} ropeY={23.6} lit={lit} swing={sway * 0.9} />
      </Layer>
    </Layer>
  )
}

/** 花火: ぽんと ひらいて、すじが ひろがって きえる */
function Firework({ t, x, y, at, color }: { readonly t: number; readonly x: number; readonly y: number; readonly at: number; readonly color: string }) {
  const p = span(t, at, at + 1.1, easeOut)
  if (p <= 0 || p >= 1) return null
  const fade = 1 - span(t, at + 0.5, at + 1.1)
  return (
    <g opacity={fade} stroke={color} strokeLinecap="round" strokeWidth="1.1">
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2
        const r0 = 2 + p * 4
        const r1 = 3.5 + p * 9
        return <path key={i} d={`M${x + Math.cos(a) * r0} ${y + Math.sin(a) * r0} L${x + Math.cos(a) * r1} ${y + Math.sin(a) * r1}`} />
      })}
      <circle cx={x} cy={y} r={1.1 + (1 - p) * 1.4} fill={color} stroke="none" />
    </g>
  )
}

/** ちょうちょ むすびの わ と たれ。(bx, by)が むすびめ、dir は 横むき の うしろがわ(-1 = 左) */
function Bow({ x, y, pop, tail, sway, side }: { readonly x: number; readonly y: number; readonly pop: number; readonly tail: number; readonly sway: number; readonly side: number }) {
  const swing = (k: number) => sway * k
  // たれ(2本)。むすびめ から したへ ながれる
  const tails = (
    <>
      <path d={`M${x - 0.6} ${y + 1} L${x - 3.6 + swing(0.5)} ${y + tail} L${x - 0.4 + swing(0.5)} ${y + tail - 0.8} L${x + 1.6} ${y + 1} Z`} fill={OBI_DARK} />
      <path d={`M${x - 0.8} ${y + 1} L${x + 1.4 + swing(1)} ${y + tail * 0.9} L${x + 4.6 + swing(1)} ${y + tail * 0.9 - 0.6} L${x + 1.8} ${y + 1} Z`} fill={OBI} />
    </>
  )
  if (side !== 0) {
    // 横むき: うしろへ はみ出す わ が 1つと たれ
    return (
      <Layer scale={pop} origin={[x, y]}>
        {tails}
        <ellipse cx={x + side * 1.5} cy={y - 1.6} rx="4.6" ry="3.4" fill={OBI} transform={`rotate(${side * -14} ${x} ${y})`} />
        <ellipse cx={x + side * 2} cy={y - 1.6} rx="2.4" ry="1.5" fill={OBI_PALE} opacity="0.6" transform={`rotate(${side * -14} ${x} ${y})`} />
        <rect x={x - 1.6} y={y - 2.6} width="3.2" height="4.4" rx="1.1" fill={OBI_DARK} />
      </Layer>
    )
  }
  // うしろむき: 左右に ひろがる 2つの わ
  return (
    <Layer scale={pop} origin={[x, y]}>
      {tails}
      <ellipse cx={x - 5.2} cy={y - 1.4} rx="5.2" ry="3.7" fill={OBI} transform={`rotate(-12 ${x} ${y})`} />
      <ellipse cx={x + 5.2} cy={y - 1.4} rx="5.2" ry="3.7" fill={OBI} transform={`rotate(12 ${x} ${y})`} />
      <ellipse cx={x - 5.6} cy={y - 1.6} rx="2.8" ry="1.5" fill={OBI_PALE} opacity="0.6" transform={`rotate(-12 ${x} ${y})`} />
      <ellipse cx={x + 5.6} cy={y - 1.6} rx="2.8" ry="1.5" fill={OBI_PALE} opacity="0.6" transform={`rotate(12 ${x} ${y})`} />
      <rect x={x - 1.8} y={y - 3} width="3.6" height="4.8" rx="1.2" fill={OBI_DARK} />
    </Layer>
  )
}

/** おび(こしに まいた よこの はば)と、むすび。ひとの からだ(rig)の こしに あわせて 描く */
function Obi({ t, actor }: { readonly t: number; readonly actor: Actor }) {
  const rig = personRig(actor)
  const [px, py] = rig.world.pelvis
  const u = rig.scale
  const squash = actor.squash ?? 1
  const view = rig.view
  const wrap = span(t, WRAP, WRAP + 0.5, easeInOut)
  if (wrap <= 0 || view === 'side' && t < ARRIVE) return null
  const bandY = py - 10 * u
  const bandH = 10.5 * u
  const half = ((view === 'side' ? 17.5 : 24) * u + 1.6) * 0.5 * squash * wrap
  const bow = span(t, BOW, BOW + 0.45, backOut)
  const knot = span(t, TURN_BACK + 1.0, TURN_BACK + 1.3)
  const tail = mix(t, BOW, BOW + 0.5, 6, 20, easeOut)
  const sway = wave(t, 1.3) * 1.6 * bow
  const side = view === 'side' ? (actor.facing === 'right' ? -1 : 1) : 0
  const showBack = view === 'back' || side !== 0
  const bowX = view === 'back' ? px : px + side * (half + 1.4)
  const bowY = bandY + bandH * 0.1
  return (
    <>
      <rect x={px - half} y={bandY - bandH / 2} width={half * 2} height={bandH} rx={1.6} fill={OBI} />
      <rect x={px - half} y={bandY - bandH / 2} width={half * 2} height={2.2} rx={1} fill={OBI_PALE} opacity={0.6} />
      <rect x={px - half} y={bandY + bandH / 2 - 2} width={half * 2} height={2} rx={1} fill={OBI_DARK} opacity={0.45} />
      {showBack && knot > 0 && t >= TURN_BACK + 0.6 && <Bow x={bowX} y={bowY} pop={Math.max(bow, 0.01 + knot * 0.4)} tail={bow > 0 ? tail : 5} sway={sway} side={side} />}
      {view === 'back' && t >= TURN_BACK + 0.9 && t < BOW + 0.4 && <HandsAtBack actor={actor} />}
    </>
  )
}

/** うしろで むすぶ 手(おびの うえに 出す) */
function HandsAtBack({ actor }: { readonly actor: Actor }) {
  const w = personRig(actor).world.arms
  return (
    <>
      <circle cx={w.right.end[0]} cy={w.right.end[1]} r={2.1} fill={PALETTE.skin} />
      <circle cx={w.left.end[0]} cy={w.left.end[1]} r={2.1} fill={PALETTE.skin} />
    </>
  )
}

/** 「きゅっ」: むすびめの まわりに ちからの すじ */
function Squeeze({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, PULL, BOW + 0.1, 0.1)
  if (show <= 0) return null
  const p = span(t, PULL, BOW + 0.1)
  return (
    <g opacity={show} stroke="#f2b632" strokeWidth="1.1" strokeLinecap="round">
      {[-1, 1].map((d) => (
        <g key={d}>
          <path d={`M${x + d * (8 + p * 2)} ${y - 4} l${d * 3} -1.6`} />
          <path d={`M${x + d * (9 + p * 2)} ${y} l${d * 3.4} 0`} />
          <path d={`M${x + d * (8 + p * 2)} ${y + 4} l${d * 3} 1.6`} />
        </g>
      ))}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const actor = actorAt(t)
  const rig = personRig(actor)
  const head = rig.world.head
  const headR = rig.body.headR * rig.scale
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const [px, py] = rig.world.pelvis
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} time={mix(t, 0, 4, 0.8, 1.1)} sun={[92, 74]} clouds={[]} moon={null} tufts={[6, 24, 84, 100]} />
        <Festival t={t} />
        <Firework t={t} x={90} y={10} at={BOW + 0.2} color="#ffd24a" />
        <Firework t={t} x={14} y={12} at={BOW + 0.7} color="#ff7fa6" />
        <Person {...actor} look={{ ...LOOKS.woman, hairStyle: 'bun', top: YUKATA, bottom: YUKATA, bottomKind: 'dress', sleeves: 'short' }} />
        <Obi t={t} actor={actor} />
        <Question x={head[0] + headR + 1} y={head[1] - headR - 2} show={during(t, WRAP + 0.9, TURN_BACK - 0.3, 0.2)} t={t} />
        <Squeeze t={t} x={px} y={py - 10 * rig.scale} />
        <Hearts t={t} x={head[0] + 6} y={head[1] - headR} show={during(t, TURN_SIDE + 0.5, INK - 0.2, 0.3)} />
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
    { at: 0, label: 'おまつりの ちょうちんが ともる', sound: 'pop' },
    { at: WALK, label: 'ゆかたの おねえさんが あるいてくる' },
    { at: WRAP, label: 'おびを こしに まく。うしろで むすべるかな', sound: 'pop' },
    { at: TURN_BACK, label: 'うしろを むいて、むすぶ' },
    { at: PULL, label: 'きゅっ と ひっぱる', sound: 'pop' },
    { at: BOW, label: 'ちょうちょ むすびが できた', sound: 'ok' },
    { at: TURN_SIDE, label: 'ふりむいて にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '帯 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
