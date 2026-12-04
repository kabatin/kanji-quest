/*
 * 終(おわる): ふゆ。おばあちゃんが あんだ マフラーの いとの はしを むすんで、おわる。
 *
 * ほね(画と絵の対応)
 *   1〜6画目(糸) … 左がわ。さむそうに 立つ 子ども(と、その子に かける マフラーの いと)
 *   7〜11画目(冬) … 右がわ。いすに すわって あみものを する おばあちゃん と 窓の ゆき
 *   (字と ぴったり 重ならなくてよい。ほね が ひかる ときに だいたい 同じ場所)
 *
 * ながれ
 *   ふゆの へや。窓の そとは ゆき
 *   → さむくて ふるえる 子ども。おばあちゃんが あみものを する(マフラーが のびていく)
 *   → いとの はしを きゅっと むすんで「できた!」(おわり)
 *   → 子どもが そばへ いって、マフラーを まいてもらい にっこり
 *   → ほね が ひかって、絵が うすくなり、字「終」が のこる
 *
 * 人は Person。おばあちゃんは build="elder" で いす(posture('sitChair'))、子どもは walk。
 * マフラー・あみ棒・ゆき は ここで 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Chair, LOOKS, mixLimb, Person, personRig, posture, Room, Sigh, walk, type PersonPose } from '../sceneFigures'

const CHAR = '終'

/** くぎり の時間(秒) */
const KNIT_FROM = 0.9
const KNIT_TO = 4.4
const TIE = 4.9
const WALK_FROM = 5.3
const WALK_TO = 6.5
const WRAP = 6.8
const INK = 7.9
const DONE = 11.0
const DURATION = 12

const FLOOR = 96
/** おばあちゃん(こし の x)。ひだり むきに すわる */
const GRAN_X = 74
const GRAN_HEIGHT = 54
/** 子ども の たつ場所(はじめ)と、そばに 来た ところ */
const KID_X = 22
const KID_NEAR = 40
const KID_HEIGHT = 44

const SCARF = '#e5463b'
const SCARF_DARK = '#c23a31'
const SCARF_STRIPE = '#fff1b8'
const NEEDLE = '#d9b36a'

/** 窓の そとの ゆき(へや の 中から 見える) */
function SnowOutside({ t }: SceneProps) {
  const flakes = [0, 1, 2, 3, 4, 5, 6, 7]
  return (
    <g fill="#ffffff" opacity="0.95">
      {flakes.map((i) => {
        const p = (t * 0.28 + i * 0.131) % 1
        const x = 62 + ((i * 37) % 28) + Math.sin(p * 6 + i) * 1.5
        const y = 14 + p * 34
        return <circle key={i} cx={x} cy={y} r={0.9} />
      })}
    </g>
  )
}

/** マフラー の ししゅう もよう(よこ の しま)。length の 分だけ 下へ のびる */
function ScarfStrip({ x, top, length, width }: { readonly x: number; readonly top: number; readonly length: number; readonly width: number }) {
  if (length <= 0.5) return null
  const stripes = Array.from({ length: Math.floor(length / 5) }, (_, i) => top + 3 + i * 5)
  return (
    <g>
      <rect x={x - width / 2} y={top} width={width} height={length} rx={1.2} fill={SCARF} />
      <rect x={x - width / 2} y={top} width={width * 0.3} height={length} rx={1} fill={SCARF_DARK} opacity="0.5" />
      {stripes.map((y) => (
        <rect key={y} x={x - width / 2} y={y} width={width} height={1.4} fill={SCARF_STRIPE} opacity="0.9" />
      ))}
      {/* ふさ(いと の はし) */}
      <g stroke={SCARF} strokeWidth="0.7" strokeLinecap="round" opacity={length > 8 ? 1 : 0}>
        {[-0.35, -0.12, 0.12, 0.35].map((k) => (
          <path key={k} d={`M${x + k * width} ${top + length} v2.6`} />
        ))}
      </g>
    </g>
  )
}

/** おばあちゃん の かっこう(ひだり むき・いす) */
function granPose(t: number): { readonly pose: PersonPose; readonly face: 'normal' | 'smile' | 'joy' } {
  const sit = posture('sitChair', 'left')
  const knit = span(t, KNIT_FROM, KNIT_TO)
  const busy = knit > 0 && knit < 1 ? wave(t, 0.5) : 0
  // あみ棒を もつ 両手 は ひざの 上。あむ あいだ ちいさく ゆれる
  const hands: PersonPose = {
    rightArm: { to: [62 + busy * 1.4, 70 + Math.abs(busy) * 1.2] },
    leftArm: { to: [66 - busy * 1.4, 68 + Math.abs(busy) * 1.2] },
  }
  // むすぶ とき: 両手を 前で あわせる。そのあと、子どもに マフラーを さし出す
  const tie = during(t, TIE - 0.3, TIE + 0.5, 0.15)
  const offer = span(t, WALK_FROM, WALK_TO - 0.2, easeInOut) * (1 - span(t, WRAP, WRAP + 0.4))
  const tieHands: PersonPose = { rightArm: { to: [57, 68] }, leftArm: { to: [59, 70] } }
  const offerHands: PersonPose = { rightArm: { to: [52, 66] }, leftArm: { to: [54, 68] } }
  const a = mixLimb(hands.rightArm as never, tieHands.rightArm as never, tie)
  const b = mixLimb(hands.leftArm as never, tieHands.leftArm as never, tie)
  const c = mixLimb(a, offerHands.rightArm as never, offer)
  const d = mixLimb(b, offerHands.leftArm as never, offer)
  const bow = t < TIE ? 8 : 0
  return {
    pose: { ...sit, rightArm: c, leftArm: d, torso: bow, head: t < TIE ? 6 : 0 },
    face: t >= TIE ? (t >= WRAP ? 'joy' : 'smile') : 'normal',
  }
}

/** 子どもの 場所と かっこう */
function kidAt(t: number) {
  const w = walk(t, { from: KID_X, to: KID_NEAR, start: WALK_FROM, end: WALK_TO, build: 'child', height: KID_HEIGHT, armSwing: 12 })
  const walking = t >= WALK_FROM && t < WALK_TO
  const shiver = t < WALK_FROM ? wave(t, 0.16) * 0.6 : 0
  // さむい あいだは うでを まえで だきしめる
  const cold = 1 - span(t, WRAP - 0.2, WRAP + 0.4)
  const hug: PersonPose = { leftArm: { swing: 30, bend: 105 }, rightArm: { swing: 34, bend: 110 }, torso: 4, head: 6 }
  const pose = walking ? w.pose : cold > 0.01 ? hug : { torso: 0, head: -4 }
  const face = t < WALK_FROM ? 'worried' : t < WRAP ? 'smile' : 'joy'
  return { ...w, x: w.x + shiver, y: FLOOR, pose, face } as const
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const gran = granPose(t)
  const kid = kidAt(t)
  const grow = span(t, KNIT_FROM, KNIT_TO, easeOut)
  const rig = personRig({ x: GRAN_X, y: FLOOR, build: 'elder', height: GRAN_HEIGHT, facing: 'left', pose: gran.pose })
  const granHead = rig.world.head
  const kidRig = personRig({ ...kid, build: 'child', height: KID_HEIGHT })
  const kh = kidRig.world.head
  const kr = kidRig.body.headR * kidRig.scale
  // マフラー: おばあちゃん の ひざ から たれる。さいごに 子どもの くびへ
  const handedOver = span(t, WRAP, WRAP + 0.4, backOut)
  const lapLength = 4 + grow * 18
  const needleGo = t < TIE + 0.4
  const tieKnot = span(t, TIE, TIE + 0.35, backOut)
  const shown = 1 - span(t, WRAP - 0.1, WRAP + 0.2)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={72} time={0} window={[58, 12, 36, 38]} />
        <SnowOutside t={t} />
        {/* ゆか の ラグ */}
        <ellipse cx="50" cy="97" rx="40" ry="2.2" fill="#000000" opacity="0.08" />
        {/* おばあちゃん の ひざに たれる マフラー(あんで いる ところ) */}
        <Chair x={GRAN_X} y={FLOOR} build="elder" height={GRAN_HEIGHT} facing="left" pose={gran.pose} />
        <Person x={GRAN_X} y={FLOOR} build="elder" height={GRAN_HEIGHT} facing="left" look={LOOKS.grandma} pose={gran.pose} face={gran.face} />
        <g opacity={shown}>
          <ScarfStrip x={64} top={72} length={lapLength} width={7} />
          {/* あみ棒 */}
          {needleGo ? (
            <g stroke={NEEDLE} strokeWidth="0.9" strokeLinecap="round">
              <path d={`M${60 + wave(t, 0.5) * 1.4} ${67} l4.5 3.2`} />
              <path d={`M${68 - wave(t, 0.5) * 1.4} ${66} l-4.5 3.2`} />
            </g>
          ) : null}
          {/* むすびめ */}
          <circle cx="64" cy={72 + lapLength} r={2.4 * tieKnot} fill={SCARF_DARK} />
        </g>
        <Sigh x={granHead[0] - 8} y={granHead[1] - 2} p={span(t, TIE + 0.1, TIE + 0.8, easeOut)} show={during(t, TIE + 0.1, TIE + 0.8, 0.2)} />
        {/* 子ども */}
        <Person {...kid} look={LOOKS.girl} build="child" height={KID_HEIGHT} />
        {/* くびに まいた マフラー */}
        <Layer scale={handedOver} origin={[kh[0], kh[1] + kr * 1.1]} opacity={handedOver > 0 ? 1 : 0}>
          <rect x={kh[0] - kr * 1.15} y={kh[1] + kr * 0.85} width={kr * 2.3} height={kr * 0.8} rx={kr * 0.35} fill={SCARF} />
          <rect x={kh[0] - kr * 1.15} y={kh[1] + kr * 1.2} width={kr * 2.3} height={kr * 0.25} fill={SCARF_STRIPE} opacity="0.9" />
          <rect x={kh[0] - kr * 0.2} y={kh[1] + kr * 1.3} width={kr * 0.8} height={kr * 2.6} rx={kr * 0.25} fill={SCARF_DARK} />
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
    { at: 0, label: 'ふゆの へや。ゆきが ふる', sound: 'pop' },
    { at: KNIT_FROM, label: 'おばあちゃんが マフラーを あむ' },
    { at: TIE, label: 'いとの はしを むすんで おわり', sound: 'pop' },
    { at: WRAP, label: '子どもに まいてあげる', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '終 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
