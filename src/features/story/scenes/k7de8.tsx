/*
 * 編(あむ): 竹の 札(ふだ)を 糸で あんで、本に する。
 *
 * ほね(画と絵の対応)
 *   1〜6画目   … 糸。(絵では) 人が 手に もった 糸まきから、のびていく 赤い 糸
 *   7〜10画目  … 扁の うえの ぶぶん。本の 上に さげた 名ふだ(戸)
 *   11・14・15画目 … たてに ならんだ 竹の 札(ふだ)
 *   12・13画目 … 札を よこに つなぐ 糸
 *
 * ながれ
 *   竹の 札が ぽん ぽん と たつ → 糸の ない 札は ばらばら。1まいが ぱたんと たおれて、人は こまる
 *   → 「はっ」と 糸を おもいつく → 糸を 札に むすび、あるきながら 2本の 糸で ぎゅっと あむ
 *   → 札が まっすぐ そろって 本に なる。名ふだを さげて にっこり
 *   → ほね が ひかって、絵が うすくなり、字「編」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Sweat, turnAround, walk, type Expression, type Limb, type Placement } from '../sceneFigures'

const CHAR = '編'

/** くぎり の時間(秒) */
const ENTER_START = 0.7
const ENTER_END = 2.2
/** 1まいが たおれる */
const FALL = 2.6
/** 「はっ」と 糸を おもいつく */
const IDEA = 3.6
/** 糸の むすびはじめ(さいしょの 札に ぎゅっと) */
const KNOT = 4.0
/** 糸を はりながら あるく */
const TIE_START = 4.6
const TIE_END = 6.6
/** あるいて もどる(にっこり) */
const BACK_START = 7.0
const BACK_END = 7.9
/** 名ふだ が おりてくる */
const PLAQUE = 6.9
const INK = 8.4
const DONE = 11.3
const DURATION = 12

/** 人は 札の てまえ(地面より 少し 下)を あるく */
const FEET = 99
const HEIGHT = 58
/** 札の 足もと、てっぺん、はば */
const SLAT_FOOT = 95
const SLAT_TOP = 52
const SLAT_W = 7
/** 札の x(そろった とき) */
const SLAT_X = [54, 64, 74, 84] as const
/** ばらばら の とき の ずれ と かたむき */
const LOOSE_DX = [0, 3, -3, 5] as const
const LOOSE_TILT = [-3, 6, 4, -7] as const
/** 糸の たかさ(上の 糸 と 下の 糸) */
const THREAD_Y = [60, 76] as const
/** 手が 人の こしの どれだけ まえに のびるか */
const REACH = 18

const WALK_BASE = { build: 'adult', height: HEIGHT, step: HEIGHT * 0.3 } as const
const HANG: Limb = { swing: 3, bend: 8 }

/** 札が 立つ しゅんかん(1まいずつ ぽん と) */
function slatPop(t: number, i: number): number {
  return span(t, 0.2 + i * 0.22, 0.65 + i * 0.22, backOut)
}

/** 札が 糸で そろう(あるきながら 糸が とおった ところから) */
function slatTidy(t: number, i: number): number {
  return span(t, TIE_START + i * 0.5, TIE_START + 0.6 + i * 0.5, easeOut)
}

/** 3ばん目の 札が たおれかかって、となりに もたれる */
function slatFall(t: number): number {
  return span(t, FALL, FALL + 0.4, easeOut)
}

function Slat({ x, tilt, pop }: { readonly x: number; readonly tilt: number; readonly pop: number }) {
  const h = SLAT_FOOT - SLAT_TOP
  return (
    <Layer rotate={tilt} scaleY={Math.max(0, pop)} origin={[x, SLAT_FOOT]}>
      <rect x={x - SLAT_W / 2} y={SLAT_TOP} width={SLAT_W} height={h} rx="1.6" fill="#e0c871" />
      <rect x={x + SLAT_W / 2 - 2.2} y={SLAT_TOP} width="2.2" height={h} rx="1.1" fill="#bfa24f" />
      {/* 竹の ふし */}
      <path d={`M${x - SLAT_W / 2} ${SLAT_TOP + 14} h${SLAT_W} M${x - SLAT_W / 2} ${SLAT_TOP + 31} h${SLAT_W}`} stroke="#a98d3f" strokeWidth="0.9" strokeLinecap="round" />
    </Layer>
  )
}

/** 札ぜんぶ。ばらばら から、糸で まっすぐ そろう */
function Slats({ t }: SceneProps) {
  return (
    <>
      {SLAT_X.map((bx, i) => {
        const pop = slatPop(t, i)
        if (pop <= 0) return null
        const k = slatTidy(t, i)
        const fall = i === 2 ? slatFall(t) : 0
        const tilt = (LOOSE_TILT[i] - fall * 34) * (1 - k)
        const x = bx + LOOSE_DX[i] * (1 - k)
        return <Slat key={bx} x={x} tilt={tilt} pop={pop} />
      })}
    </>
  )
}

/** 手の 場所に 合わせて のびる 2本の 糸 */
function Threads({ tipX, show }: { readonly tipX: number; readonly show: number }) {
  if (show <= 0) return null
  const start = 50.5
  const end = Math.max(start, Math.min(tipX, 88))
  return (
    <g opacity={show}>
      {THREAD_Y.map((y) => (
        <g key={y}>
          <path d={`M${start} ${y} L${end} ${y}`} stroke="#d9503f" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx={start} cy={y} r="1.7" fill="#b93d2f" />
        </g>
      ))}
    </g>
  )
}

/** 手に もった 糸まき(あかい 糸が まいて ある) */
function Reel({ x, y }: { readonly x: number; readonly y: number }) {
  return (
    <g>
      <ellipse cx={x} cy={y} rx="2.2" ry="2.8" fill="#d9503f" />
      <ellipse cx={x} cy={y} rx="2.6" ry="0.9" fill="#b93d2f" />
    </g>
  )
}

/** 名ふだ。うえから ひもで ぶらさがって おりてくる */
function Plaque({ t }: SceneProps) {
  const p = span(t, PLAQUE, PLAQUE + 0.7, backOut)
  if (p <= 0) return null
  const drop = (1 - p) * -34
  const swing = Math.sin((t - PLAQUE) * 5) * 3 * during(t, PLAQUE + 0.4, PLAQUE + 1.6, 0.4)
  return (
    <Layer y={drop} rotate={swing} origin={[70, 0]}>
      <path d="M58 0 L58 15 M82 0 L82 15" stroke="#8c5b3c" strokeWidth="1" />
      <rect x="49" y="14" width="42" height="20" rx="2.4" fill="#c99d63" />
      <rect x="49" y="29.5" width="42" height="4.5" rx="2" fill="#a97e47" />
      {/* 墨で かいた 字のように 見える すじ(文字では ない) */}
      <path d="M56 21 h28 M56 26 h20" stroke="#5a3b2a" strokeWidth="1.5" strokeLinecap="round" opacity="0.55" />
      <circle cx="58" cy="15" r="1.2" fill="#8c5b3c" />
      <circle cx="82" cy="15" r="1.2" fill="#8c5b3c" />
    </Layer>
  )
}

/** 人の ようす。はいってくる → こまる → 糸を はりながら あるく → もどって にっこり */
function personAt(t: number): Placement & { readonly face: Expression } {
  const enter = walk(t, { ...WALK_BASE, from: -12, to: 36, start: ENTER_START, end: ENTER_END })
  const forward = walk(t, { ...WALK_BASE, from: 36, to: 64, start: TIE_START, end: TIE_END, armSwing: 8 })
  const back = walk(t, { ...WALK_BASE, from: 64, to: 30, start: BACK_START, end: BACK_END, armSwing: 10 })
  const w = t >= BACK_START ? back : t >= TIE_START ? forward : enter
  const turn = t >= BACK_END ? turnAround(t, BACK_END, 'left', 'right') : {}
  // 糸を もった 両手: むすぶ とき から あるき おわる まで 前に のばし、もどる とき に おろす
  const reach = span(t, IDEA + 0.3, KNOT, easeOut) * (1 - span(t, TIE_END, TIE_END + 0.4, easeInOut))
  const tie = KNOT < t && t < TIE_START ? Math.sin((t - KNOT) * 18) * 1.4 : 0
  const hx = w.x + REACH
  const near: Limb = w.pose.leftArm ?? HANG
  const far: Limb = w.pose.rightArm ?? HANG
  const hands = (arm: Limb, y: number): Limb => mixLimb(arm, { to: [hx, y + tie] }, reach)
  const facingRight = w.facing === 'right'
  // 右むき: てまえ が 左うで。左むき: てまえ が 右うで(もどる とき は 手を おろして いる)
  const pose = facingRight ? { ...w.pose, leftArm: hands(near, THREAD_Y[0]), rightArm: hands(far, THREAD_Y[1]) } : { ...w.pose, leftArm: near, rightArm: far }
  const face: Expression = t < FALL ? 'normal' : t < IDEA ? 'worried' : t < IDEA + 0.5 ? 'surprised' : t < BACK_START ? 'smile' : 'joy'
  const hop = t >= BACK_END + 0.35 && t < INK - 0.3 ? Math.abs(wave(t - BACK_END, 0.5)) * 2.2 : 0
  return { ...w, ...turn, y: FEET, pose: { ...pose, torso: (pose.torso ?? 2) + reach * 6 }, face, lift: hop }
}

/** はじまりの 竹の はっぱ(にぎやかし) */
function BambooLeaves({ t }: SceneProps) {
  const grow = span(t, 0.1, 0.8, backOut)
  const sway = wave(t, 3) * 2
  return (
    <Layer scale={grow} rotate={sway} origin={[100, 96]}>
      <path d="M102 97 L102 56" stroke="#7fb45d" strokeWidth="3.6" strokeLinecap="round" />
      <path d="M102 80 h3.6 M102 66 h3.6" stroke="#5f9444" strokeWidth="1" />
      <path d="M102 62 Q94 56 90 58 Q96 64 102 62 Z M102 70 Q110 64 114 66 Q108 72 102 70 Z" fill={PALETTE.leaf} />
    </Layer>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 15)
  const person = personAt(t)
  const rig = personRig(person)
  const head = rig.world.head
  const leftHand = rig.world.arms.left.end
  const rightHand = rig.world.arms.right.end
  const facingRight = person.facing === 'right'
  const holding = t >= IDEA + 0.3 && t < TIE_END + 0.4
  // 糸は 手の いちに あわせて のびる。むすぶ まえ は まだ 出さない
  const threadShow = span(t, KNOT, KNOT + 0.2) * (1 - span(t, TIE_END + 0.4, TIE_END + 0.55))
  const tipX = Math.max(leftHand[0], rightHand[0])
  const keep = span(t, TIE_END, TIE_END + 0.4)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} tufts={[8, 40, 98, 106]} />
        <BambooLeaves t={t} />
        <Slats t={t} />
        {/* ほどけた あとの 糸は、そろった 札に のこる */}
        <Threads tipX={keep >= 1 || t >= TIE_END ? 88 : tipX} show={Math.max(threadShow, keep)} />
        <Plaque t={t} />
        <Layer opacity={span(t, ENTER_START - 0.1, ENTER_START + 0.15)}>
          <Person {...person} look={{ ...LOOKS.man, hat: undefined }} />
          {holding && facingRight && (
            <>
              <Reel x={leftHand[0]} y={leftHand[1]} />
              <Reel x={rightHand[0]} y={rightHand[1]} />
            </>
          )}
          <Sweat t={t} x={head[0] - 8} y={head[1] - 6} show={during(t, FALL + 0.2, IDEA, 0.2)} />
          <Notice x={head[0] + 3} y={head[1] - 12} r={5} show={during(t, IDEA, IDEA + 0.6, 0.15)} />
        </Layer>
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
    { at: 0, label: '竹の 札が ぽん ぽん と たつ', sound: 'pop' },
    { at: ENTER_START, label: '人が やってくる' },
    { at: FALL, label: '1まいが たおれて、こまる', sound: 'pop' },
    { at: IDEA, label: '「はっ」糸を おもいつく', sound: 'pop' },
    { at: TIE_START, label: '糸を はりながら、札を あんでいく' },
    { at: PLAQUE, label: '本に なった。名ふだを さげる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '編 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
