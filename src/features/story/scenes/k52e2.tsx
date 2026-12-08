/*
 * 勢(いきおい): はたけに うえた なえが、ちからいっぱい ぐんぐん のびる。
 *
 * ほね(画と絵の対応)
 *   埶(1〜11画目) … 大きく そだった なえ。くき(下から上へ まっすぐ のびる)と、
 *                    左右に ひろがる 大きな 葉 が、字の 上の ほう(土と 丸)に あたる
 *   力(12・13画目) … なえ を そだてた 子ども。ちからこぶ を 見せる ように 立つ からだ が、字の 下の ほう に あたる
 *   (字との 重なりは「だいたい 同じ 場所」。人と なえ の かたち は ゆがめない)
 *
 * ながれ
 *   子どもが たねから 出た 小さな なえ を はたけに うえる(ぽん と 小さな 芽)
 *   → 小さな 雲 から 雨 が ふり、子どもは 空を 見あげて 「そだつかな」と ねがう
 *   → 雲が はれて お日さま。なえが ぐんぐん のびて、子どもの 背を こえ、大きな 葉 が ひらく
 *   → 子どもは びっくり、そして ばんざいで 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「勢」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Cloud, Field, LOOKS, mixLimb, mixPose, PALETTE, Person, Notice, posture, Rain, turnAround, walk, type PersonPose } from '../sceneFigures'

const CHAR = '勢'

/** くぎり の 時間(秒) */
const WALK_FROM = 0.5
const ARRIVE = 1.9
const PLANT = 2.5
const RAIN_ON = 3.1
const RAIN_OFF = 4.5
const GROW = 4.4
const STAND = 5.2
/** 正面 を 向く */
const TURN = 5.6
const CHEER = 6.2
const INK = 7.0
const DONE = 10.3
const DURATION = 11.1

const GROUND = 96
/** なえ を うえる 場所(x) */
const SEED_X = 52
/** 子ども の 立つ 場所(こし の x) */
const KID_X = 31
const KID_HEIGHT = 44
/** うえる とき の 手先 */
const PLANT_SPOT: readonly [number, number] = [SEED_X - 2, GROUND - 3]

const LEAF = PALETTE.leaf
const LEAF_DARK = PALETTE.leafDark
const LEAF_LIGHT = PALETTE.leafLight

/** 葉 1まい。根もと が (x, y)、angle は 画面の かくど(0 = 右、-90 = 上) */
function LeafShape({ x, y, len, angle, color, vein }: { readonly x: number; readonly y: number; readonly len: number; readonly angle: number; readonly color: string; readonly vein: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <path d={`M0 0 Q${len * 0.45} ${-len * 0.42} ${len} 0 Q${len * 0.45} ${len * 0.34} 0 0 Z`} fill={color} />
      <path d={`M0 0 L${len * 0.85} 0`} stroke={vein} strokeWidth="0.6" strokeLinecap="round" fill="none" />
    </g>
  )
}

/** そだった なえ(ぜんぶ 大きさ の まま 描き、Layer で ちいさく して 使う) */
function Plant({ t, grow }: { readonly t: number; readonly grow: number }) {
  if (grow <= 0) return null
  const sway = wave(t, 2.6) * 1.2 * grow
  const x = SEED_X
  return (
    <Layer scale={grow} origin={[x, GROUND]} rotate={sway}>
      <ellipse cx={x} cy={GROUND + 0.6} rx="6" ry="1.6" fill="#000000" opacity="0.12" />
      {/* くき: 地面 から まっすぐ 上へ。うすい 色の すじ で 太さ を 見せる */}
      <path d={`M${x} ${GROUND} C${x} 70 ${x + 3} 40 ${x + 2} 14`} fill="none" stroke={LEAF_DARK} strokeWidth="3.4" strokeLinecap="round" />
      <path d={`M${x - 0.6} ${GROUND - 2} C${x - 0.6} 70 ${x + 2.4} 40 ${x + 1.4} 16`} fill="none" stroke={LEAF} strokeWidth="1.2" strokeLinecap="round" />
      {/* 下の 葉(子どもの 背より 下): 右がわ だけ 大きく、左は みじかく */}
      <LeafShape x={x} y={80} len={13} angle={-28} color={LEAF} vein={LEAF_LIGHT} />
      <LeafShape x={x} y={84} len={8} angle={-150} color={LEAF_DARK} vein={LEAF} />
      {/* 中ほど の 葉 */}
      <LeafShape x={x + 1.2} y={62} len={19} angle={-34} color={LEAF} vein={LEAF_LIGHT} />
      <LeafShape x={x + 1.2} y={58} len={16} angle={-152} color={LEAF_DARK} vein={LEAF} />
      {/* 上の 大きな 葉 */}
      <LeafShape x={x + 2} y={40} len={24} angle={-24} color={LEAF} vein={LEAF_LIGHT} />
      <LeafShape x={x + 2} y={36} len={18} angle={-156} color={LEAF_DARK} vein={LEAF} />
      {/* てっぺん の わかい 芽 */}
      <LeafShape x={x + 2} y={16} len={13} angle={-62} color={LEAF_LIGHT} vein={LEAF} />
      <LeafShape x={x + 2} y={16} len={11} angle={-118} color={LEAF} vein={LEAF_LIGHT} />
    </Layer>
  )
}

/** なえ の 大きさ(0〜1): うえた とき は 小さな 芽、雨で すこし、お日さま で ぐんぐん */
function plantGrow(t: number): number {
  const sprout = span(t, PLANT, PLANT + 0.35, backOut) * 0.1
  const rain = mix(t, RAIN_ON, RAIN_OFF, 0, 0.07, easeInOut)
  const rush = span(t, GROW, STAND + 1.1, easeOut) * 0.83
  return Math.max(0, sprout + rain + rush)
}

/** 子ども の 場所と かっこう */
function kidAt(t: number) {
  const w = walk(t, { from: -14, to: KID_X, start: WALK_FROM, end: ARRIVE, build: 'child', height: KID_HEIGHT })
  const squat = posture('squat', 'right')
  const plantArm = mixLimb(squat.rightArm ?? { swing: 0, bend: 0 }, { to: PLANT_SPOT }, span(t, ARRIVE + 0.1, PLANT - 0.1, easeInOut))
  const crouch: PersonPose = { ...squat, rightArm: t < RAIN_ON + 0.3 ? plantArm : squat.rightArm }
  // うで を ま上 へ ぴんと のばして ばんざい(正面では + が 外がわ)
  const cheer: PersonPose = { leftArm: { swing: 140, bend: 0 }, rightArm: { swing: 140, bend: 0 } }
  const stand = posture('stand', 'right')
  const rise = span(t, STAND - 0.5, STAND + 0.2, easeInOut)
  const up = span(t, CHEER - 0.4, CHEER + 0.1, easeOut)
  const crouchToStand = mixPose(crouch, stand, rise)
  const down = t < ARRIVE ? w.pose : t < STAND - 0.5 ? mixPose(w.pose, crouch, span(t, ARRIVE, ARRIVE + 0.35, easeInOut)) : t < TURN ? crouchToStand : mixPose(stand, cheer, up)
  // ばんざい の ままで ぴょんぴょん はねる
  const hop = t > CHEER + 0.2 ? Math.abs(wave(t - CHEER, 0.8)) * 3 * (1 - span(t, INK - 0.6, INK)) : 0
  const face = t < ARRIVE ? 'smile' : t < STAND - 0.3 ? 'normal' : t < CHEER - 0.2 ? 'surprised' : 'joy'
  const gazeY = t >= RAIN_ON && t < RAIN_OFF + 0.4 ? -1 : t >= STAND - 0.3 && t < CHEER ? -0.6 : 0.3
  const turn = t >= TURN ? turnAround(t, TURN, 'right', 'front') : {}
  return { ...w, ...turn, y: GROUND, pose: down, lift: hop, face, gazeY } as const
}

/** 小さな 雲 と 雨(なえ の 上 だけ) */
function Shower({ t }: SceneProps) {
  const show = during(t, RAIN_ON - 0.3, RAIN_OFF + 0.2, 0.4)
  if (show <= 0) return null
  return (
    <>
      <Cloud x={SEED_X + 2 + wave(t, 3) * 1.2} y={30} size={1.5} opacity={show * 0.95} color="#b9c6d6" />
      <Rain t={t} amount={show} ground={GROUND + 1} top={34} left={SEED_X - 9} right={SEED_X + 13} />
    </>
  )
}

/** なえ が のびきった とき、てっぺん に とんで くる 小鳥(にぎやかし) */
function Visitor({ t }: SceneProps) {
  const arrive = span(t, CHEER + 0.2, CHEER + 1.1, easeOut)
  if (arrive <= 0) return null
  return <Bird x={116 - arrive * 38} y={10 + arrive * 3 - Math.sin(arrive * Math.PI) * 8} t={t} flying={arrive < 1} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  const kid = kidAt(t)
  const overcast = during(t, RAIN_ON - 0.4, RAIN_OFF + 0.2, 0.5) * 0.8
  // お日さま は 雨が あがると ひかって 大きく なる
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} overcast={overcast} />
        <Field x={SEED_X + 4} y={GROUND + 1} width={96} depth={8} kind="crop" rows={2} grow={span(t, 0, 0.7, easeOut)} />
        <Layer opacity={span(t, WALK_FROM - 0.1, WALK_FROM + 0.15)}>
          <Person {...kid} build="child" height={KID_HEIGHT} look={LOOKS.boy} />
        </Layer>
        <Plant t={t} grow={plantGrow(t)} />
        <Shower t={t} />
        <Notice x={KID_X + 8} y={GROUND - 52} r={4} show={during(t, STAND - 0.3, CHEER - 0.1, 0.12)} />
        <Visitor t={t} />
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
    { at: 0, label: 'はたけ', sound: 'pop' },
    { at: WALK_FROM, label: '子どもが なえ を もって くる' },
    { at: PLANT, label: 'なえ を うえる', sound: 'pop' },
    { at: RAIN_ON, label: '雨が ふる。「そだつかな」' },
    { at: GROW, label: 'お日さま。なえが ぐんぐん のびる', sound: 'pop' },
    { at: CHEER, label: 'すごい いきおい! ばんざい' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '勢 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
