/*
 * 庭(にわ): やねの ある 家の まえの、たいらな ひろば。こどもが かけまわって あそぶ。
 *
 * ほね(画と絵の対応)
 *   広(1〜3画目)  … 家。1画目 = やねの まんなかの かざり、2画目 = やねの のき(ひさし)、3画目 = 左の はしら
 *   廷(4〜10画目) … ひろばと そこで あそぶ こども
 *     4画目  … 小鳥が とんでくる とちゅうの 弧(とんできて 木に とまる)
 *     5画目  … こどもが りょうてを ひろげた うで
 *     6画目  … こどもの からだ(あたま から あし まで)
 *     7画目  … こどもが のる たいらな いし(ふみ石)
 *     8・9画目 … 庭の 松(まがった みき と えだ)
 *     10画目 … 家から ひろばへ のびる 石の みち
 *
 * ながれ
 *   家が たつ → ひろばが ひらたく ひろがる → こどもが 家の よこから あるいてくる
 *   → 「はっ」と ひろい 庭に びっくり → うれしくて かけまわる(行って もどる)
 *   → たいらな いしに ぴょんと のって、りょうてを ひろげて「やったー」(小鳥も とんでくる)
 *   → ほね が ひかって、絵が うすくなり、字「庭」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Bird, Clouds, LOOKS, mixLimb, PALETTE, Person, personRig, run, Sun, Tuft, turnAround, walk, Notice, type Expression, type PersonPose } from '../sceneFigures'

const CHAR = '庭'

/** くぎり の時間(秒) */
const YARD = 0.6
const ENTER = 1.3
const SEE = 2.6
const RUN = 3.1
const RUN_END = 4.7
const TURN_BACK = 4.8
const BACK = 5.1
const BACK_END = 5.9
const TURN_FRONT = 6.0
const STEP = 6.15
const SPREAD = 6.4
const BIRD = 6.5
const INK = 7.6
const DONE = 10.8
const DURATION = 11.4

/** こどもの 背の高さ(体格 child の まま、少しだけ ひろばの おくに いる) */
const KID_HEIGHT = 36
/** ひろばの 地面 の y と、いしの 上の面 の y */
const YARD_FEET = 76
const STONE_TOP = 71.6
/** こどもが たつ いしの まんなか。からだ が 6画目に のる */
const STONE_X = 71.3
/** りょうてを ひろげた 手先(5画目の りょうはし) */
const HAND_L: readonly [number, number] = [55, 54]
const HAND_R: readonly [number, number] = [88, 54]

const STONE_COLOR = '#cfc8ba'
const PATH_COLOR = '#d6c9ae'
const SAND = '#f1e3c4'
const SAND_LINE = '#e3d2ac'
const ROOF_LINE = '#bb4f38'

/** 家: かべ・やね・はしら。やね と はしら は 1画目〜3画目の 上に のる */
function House({ t }: SceneProps) {
  const wall = span(t, 0, 0.45, backOut)
  const roof = span(t, 0.2, 0.7, backOut)
  const post = span(t, 0.4, 0.85, easeOut)
  return (
    <>
      <Layer scaleY={wall} origin={[55, 62]}>
        <rect x="24" y="26" width="61" height="36" fill={PALETTE.wall} />
        {/* あいた とびら: 中は くらく、りょうわき に しょうじ */}
        <rect x="31" y="33" width="48" height="29" fill="#a98763" />
        <rect x="31" y="33" width="16" height="29" fill="#fffaf0" />
        <rect x="63" y="33" width="16" height="29" fill="#fffaf0" />
        <path d="M39 33 V62 M71 33 V62 M31 40 H47 M31 47 H47 M31 54 H47 M63 40 H79 M63 47 H79 M63 54 H79" fill="none" stroke="#d9c7a0" strokeWidth="0.6" />
      </Layer>
      <Layer y={-(1 - roof) * 18} opacity={Math.min(1, roof * 2)}>
        <path d="M38 9 H71 Q73 9 74.5 10.6 L92 26.5 Q93.5 28.5 91 28.5 H18 Q15.5 28.5 17 26.5 L34.5 10.6 Q36 9 38 9 Z" fill={PALETTE.roof} />
        <path d="M31 17 H78 M25 22.5 H84" fill="none" stroke={ROOF_LINE} strokeWidth="0.9" strokeLinecap="round" />
        <Bone char={CHAR} n={2} color={PALETTE.barkDark} width={3} />
        <Bone char={CHAR} n={1} color="#ffe9b8" width={3.4} />
      </Layer>
      <Layer scaleY={post} origin={[24, 28]}>
        <Bone char={CHAR} n={3} color={PALETTE.bark} width={3.6} />
      </Layer>
    </>
  )
}

/** 地面: はじめは くさの 地面。ひらたい すな の ひろばが ひらいて ひろがる */
function Ground({ t }: SceneProps) {
  const open = span(t, YARD, YARD + 1.0, easeOut)
  return (
    <>
      <rect x="-2" y="60" width="113" height="51" fill={PALETTE.grass} />
      <Tuft x={6} y={63} />
      <Tuft x={101} y={62.5} />
      <Layer scaleX={open} origin={[54.5, 64]}>
        <rect x="-2" y="64" width="113" height="47" fill={SAND} />
        {/* たいらな ことが わかる よこの すじ */}
        <path d="M-2 82 H111 M-2 94 H111 M-2 104 H111" fill="none" stroke={SAND_LINE} strokeWidth="0.8" />
      </Layer>
    </>
  )
}

/** 松: まがった みき(9画目)と えだ(8画目)。えだ の 先に ふさ */
function Pine({ t }: SceneProps) {
  const grow = span(t, YARD + 0.3, YARD + 1.1, backOut)
  const sway = wave(t, 3.2) * 1.2
  return (
    <Layer scale={grow} origin={[27, 93]}>
      <ellipse cx="29" cy="93.4" rx="9" ry="2.2" fill="#000000" opacity="0.1" />
      <Bone char={CHAR} n={9} color={PALETTE.bark} width={4.6} />
      <Bone char={CHAR} n={8} color={PALETTE.bark} width={4} />
      <Layer rotate={sway} origin={[38, 46]}>
        <circle cx="41" cy="39" r="7" fill={PALETTE.pine} />
        <circle cx="32" cy="43" r="5.2" fill={PALETTE.pine} />
        <circle cx="47" cy="42.5" r="4.6" fill={PALETTE.pine} />
        <circle cx="42" cy="37" r="4.4" fill={PALETTE.pineLight} />
        <circle cx="32.8" cy="41.4" r="3" fill={PALETTE.pineLight} />
      </Layer>
    </Layer>
  )
}

/** 家の とびら から ひろばへ のびる 石の みち(10画目)と、たいらな いし(7画目) */
function Stones({ t }: SceneProps) {
  const lay = span(t, YARD + 0.4, YARD + 1.2, easeOut)
  return (
    <>
      <Layer opacity={lay}>
        <Bone char={CHAR} n={10} color={PATH_COLOR} width={5.4} />
      </Layer>
      <Layer scaleX={lay} origin={[STONE_X, 73]}>
        <rect x="56" y={STONE_TOP} width="33" height="3.6" rx="1.4" fill={STONE_COLOR} />
        <rect x="56" y={STONE_TOP + 2.2} width="33" height="1.4" rx="0.7" fill="#b3ab9b" />
      </Layer>
    </>
  )
}

/** こどもの 場所と かっこう。1人を 1か所の Person で 描く */
function kidAt(t: number) {
  const enter = walk(t, { from: -12, to: 13, start: ENTER, end: SEE - 0.2, build: 'child', height: KID_HEIGHT })
  const out = run(t, { from: 13, to: 98, start: RUN, end: RUN_END, build: 'child', height: KID_HEIGHT })
  const back = run(t, { from: 98, to: STONE_X, start: BACK, end: BACK_END, build: 'child', height: KID_HEIGHT })
  const base = t < RUN ? enter : t < BACK ? out : back
  const lift = t < RUN ? 0 : t < BACK ? out.lift : back.lift
  const turn = t < RUN_END ? {} : t < BACK ? turnAround(t, TURN_BACK, 'right', 'left') : t < TURN_FRONT ? {} : turnAround(t, TURN_FRONT, 'left', 'front')
  // いしに ぴょんと のる
  const up = span(t, STEP, STEP + 0.25, easeOut)
  const hop = Math.sin(span(t, STEP, STEP + 0.3) * Math.PI) * 3
  const spread = span(t, SPREAD, SPREAD + 0.6, easeInOut)
  const hang = { swing: 4, bend: 8 }
  const joyPose: PersonPose = {
    rightArm: mixLimb(hang, { to: HAND_L }, spread),
    leftArm: mixLimb(hang, { to: HAND_R }, spread),
    head: -4 * spread,
  }
  const pose: PersonPose = t < TURN_FRONT ? base.pose : joyPose
  const face: Expression = t < SEE - 0.1 ? 'normal' : t < RUN - 0.1 ? 'surprised' : 'joy'
  return {
    ...base,
    ...turn,
    y: YARD_FEET + (STONE_TOP - YARD_FEET) * up,
    lift: lift + hop,
    pose,
    face,
    look: LOOKS.girl,
    hairSway: wave(t, 0.36) * 12 * (base.moving ? 1 : 0.2),
  } as const
}

/** 小鳥: 4画目の 弧を とんで、松に とまる */
const BIRD_ROUTE: readonly (readonly [number, number])[] = [
  [118, 20],
  [96, 26],
  [79, 31.8],
  [77.3, 34.8],
  [74.4, 37],
  [71.2, 38.8],
  [68, 40.4],
  [64.6, 41.8],
  [61.2, 43],
  [57.7, 44.1],
  [50, 40],
  [43, 31.6],
]

function Songbird({ t }: SceneProps) {
  const p = span(t, BIRD, BIRD + 1.1, easeInOut)
  if (p <= 0) return null
  const at = p * (BIRD_ROUTE.length - 1)
  const i = Math.min(BIRD_ROUTE.length - 2, Math.floor(at))
  const [x0, y0] = BIRD_ROUTE[i]
  const [x1, y1] = BIRD_ROUTE[i + 1]
  const k = at - i
  const landed = p >= 1
  return <Bird x={x0 + (x1 - x0) * k} y={y0 + (y1 - y0) * k - (landed ? Math.abs(wave(t, 0.7)) * 0.8 : 0)} t={t} flying={!landed} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const head = rig.world.head
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Sun t={t} x={98} y={12} r={5.4} />
        <Clouds t={t} at={[[50, 5, 0.8]]} speed={1} />
        <House t={t} />
        <Ground t={t} />
        <Stones t={t} />
        <Layer opacity={span(t, ENTER - 0.1, ENTER + 0.1)}>
          <Person {...kid} />
        </Layer>
        <Pine t={t} />
        <Notice x={head[0]} y={head[1]} r={rig.body.headR * rig.scale} show={during(t, SEE, RUN - 0.05, 0.15)} />
        <Songbird t={t} />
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
    { at: 0, label: 'やねの ある 家が たつ', sound: 'pop' },
    { at: YARD, label: '家の まえに、たいらな ひろばが ひろがる' },
    { at: ENTER, label: 'こどもが あるいてくる' },
    { at: SEE, label: '「はっ」ひろい 庭に びっくり', sound: 'pop' },
    { at: RUN, label: 'うれしくて かけまわる' },
    { at: STEP, label: 'いしに のって りょうてを ひろげる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '庭 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
