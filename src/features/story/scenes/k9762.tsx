/*
 * 面(おめん): おまつりの たな に かかった 大きな おめん。ぬのを ひきあげると、にっこり した おめん の 顔が あらわれる。
 *
 * ほね(画と絵の対応)
 *   1画目(一)  … たな の うで(よこに のびた 木の ぼう)。ぬのと ほし縄が ここから さがる
 *   2画目(ノ)  … おめん を つるす ひも
 *   3画目(丨)  … たな の 左の はしら
 *   4画目      … おめん の ふち(うえ・みぎ・した の かこみ)
 *   5・6画目   … おめん の まんなかの はなすじ の 左右の ふち
 *   7・8画目   … はなすじ の まゆ と くち の あたり の よこ すじ
 *   9画目(一)  … おめん を のせる たな の いた
 *
 * ながれ
 *   ぬのが かかった たな の まえへ 子どもが あるいてくる → 「なんだろう?」と 見あげる
 *   → ひもを ぐいっと ひく と ぬのが まきあがる → 大きな おめん が にっこり あらわれて 子どもは 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「面」が のこる
 */
import { during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, LOOKS, mixLimb, PALETTE, Person, personRig, Question, walk, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '面'

/** くぎり の時間(秒) */
const WALK_START = 0.3
const WALK_END = 1.7
const LOOK_UP = 2.0
const REACH = 2.5
const PULL_START = 3.3
const PULL_END = 4.6
const LET_GO = 5.0
const INK = 6.6
const DONE = 9.2
const DURATION = 10.2

const GROUND = 96
const CHILD_X = 99
const CHILD_HEIGHT = 44
/** ぬのの うえの はし(うでの したがわ)と、まきあがった ときの ひくさ */
const CLOTH_TOP = 21
const CLOTH_FULL = 66
const CLOTH_ROLLED = 4
const CLOTH_LEFT = 22
const CLOTH_RIGHT = 91
/** ほし縄 を とおす かっしゃ(うで の さき) */
const PULLEY: readonly [number, number] = [89.5, 20.5]
/** ひも を にぎる 手の 高さ(ひく まえ・ひいた あと) */
const GRIP_X = 93
const GRIP_HIGH = 52
const GRIP_LOW = 70

const WOOD_DARK = PALETTE.barkDark
const MASK_RED = '#e0634e'
const MASK_RED_DARK = '#b84a3a'
const MASK_PANEL = '#f6d6a0'
const CLOTH = '#a98ad6'
const CLOTH_DARK = '#8d6dbd'
const ROPE = '#d8b878'

/** たな: 左の はしら・うで・おめんを のせる いた */
function Stall() {
  return (
    <>
      <ellipse cx="18" cy="97.4" rx="6.5" ry="1.8" fill="#000000" opacity="0.1" />
      {/* 3画目 の はしら。うで と つながる てっぺん まで のばす */}
      <rect x="15" y="16.5" width="6" height="80.5" rx="2.4" fill={PALETTE.bark} />
      <Bone char={CHAR} n={3} color={PALETTE.bark} width={5.4} />
      {/* 1画目 の うで と、はしら から の ささえ */}
      <Bone char={CHAR} n={1} color={PALETTE.bark} width={3.6} />
      <path d="M19 28 L31 20.5 L31 23.4 L19 31.5 Z" fill={PALETTE.barkDark} />
      <rect x="15" y="17" width="9" height="3.6" rx="1.6" fill={PALETTE.bark} />
      <circle cx={PULLEY[0]} cy={PULLEY[1]} r="2" fill={WOOD_DARK} />
      <circle cx={PULLEY[0]} cy={PULLEY[1]} r="0.8" fill={ROPE} />
    </>
  )
}

/** おめん の 顔: 赤い ふち、はなすじ、大きな 目、にっこり の 口 */
function MaskFace({ glow }: { readonly glow: number }) {
  return (
    <>
      <rect x="21.5" y="39" width="70" height="46" rx="8" fill={MASK_RED_DARK} />
      <rect x="21.5" y="38" width="70" height="45" rx="8" fill={MASK_RED} />
      {/* はなすじ(5・6画目 の あいだ) */}
      <rect x="40.5" y="40.5" width="24.5" height="42" rx="5" fill={MASK_PANEL} />
      <ellipse cx="52.7" cy="62" rx="2.6" ry="2" fill="#d99a6c" />
      {/* まゆ(7画目 の あたり) */}
      <path d="M43.5 54.5 Q52.5 51.5 62 54.5" fill="none" stroke="#5a3b2a" strokeWidth="1.5" strokeLinecap="round" />
      {/* 大きな 目 */}
      {[31, 74.5].map((cx) => (
        <g key={cx}>
          <ellipse cx={cx} cy="56" rx="7" ry="5.6" fill="#ffffff" />
          <circle cx={cx + (cx < 50 ? 1 : -1)} cy="56.5" r="3.4" fill="#3a2a22" />
          <circle cx={cx + (cx < 50 ? 2 : -0.2)} cy="55" r="1.1" fill="#ffffff" />
          <path d={`M${cx - 8} 49.5 Q${cx} 45.5 ${cx + 8} 49.5`} fill="none" stroke="#5a3b2a" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      ))}
      {/* ほっぺ */}
      <ellipse cx="29" cy="68" rx="5" ry="3" fill="#f58f86" opacity="0.8" />
      <ellipse cx="77" cy="68" rx="5" ry="3" fill="#f58f86" opacity="0.8" />
      {/* 口(8画目 の あたり) */}
      <path d="M33 72 Q52.7 82.5 73 72 Q52.7 78 33 72 Z" fill="#7a2c2c" stroke="#7a2c2c" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M26 41 Q56 37 88 41" fill="none" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" opacity={0.35 + glow * 0.4} />
    </>
  )
}

/** おめん と、のせる いた と、つるす ひも */
function Mask({ t }: SceneProps) {
  const reveal = span(t, PULL_START + 0.4, PULL_END, easeOut)
  // ぬのが あがった しゅんかん、おめんが ちょっと はずむ
  const pop = Math.sin(span(t, PULL_END - 0.1, PULL_END + 0.45) * Math.PI) * 0.035
  return (
    <>
      <Layer scale={1 + pop} origin={[56.5, 84]}>
        <MaskFace glow={reveal} />
      </Layer>
      <Bone char={CHAR} n={9} color={PALETTE.bark} width={3.4} />
      <rect x="21.5" y="87" width="2.4" height="5" fill={PALETTE.barkDark} />
      <rect x="82.6" y="87" width="2.4" height="5" fill={PALETTE.barkDark} />
      <Bone char={CHAR} n={2} color={ROPE} width={1.7} />
    </>
  )
}

/** うで から さがる ぬの。ひもを ひくと したから まきあがる */
function Cloth({ up }: { readonly up: number }) {
  const bottom = CLOTH_TOP + mix(up, 0, 1, CLOTH_FULL, CLOTH_ROLLED, easeInOut)
  const width = CLOTH_RIGHT - CLOTH_LEFT
  return (
    <>
      <path
        d={`M${CLOTH_LEFT} ${CLOTH_TOP} L${CLOTH_RIGHT} ${CLOTH_TOP} L${CLOTH_RIGHT} ${bottom} Q${CLOTH_LEFT + width * 0.75} ${bottom + 2} ${CLOTH_LEFT + width * 0.5} ${bottom} Q${CLOTH_LEFT + width * 0.25} ${bottom - 2} ${CLOTH_LEFT} ${bottom} Z`}
        fill={CLOTH}
      />
      {up < 0.85 &&
        [0.2, 0.42, 0.66, 0.85].map((k) => (
          <path key={k} d={`M${CLOTH_LEFT + width * k} ${CLOTH_TOP + 1} L${CLOTH_LEFT + width * k + 1} ${bottom - 1}`} stroke={CLOTH_DARK} strokeWidth="1.1" strokeLinecap="round" opacity={0.6 * (1 - up)} />
        ))}
      <rect x={CLOTH_LEFT - 1} y={CLOTH_TOP - 1.2} width={width + 2} height="3.4" rx="1.7" fill={CLOTH_DARK} />
      {/* まきあがった ところ は ふくらむ */}
      <rect x={CLOTH_LEFT - 0.5} y={CLOTH_TOP + 1} width={width + 1} height={Math.max(0, up * 3.4)} rx="1.7" fill={CLOTH} />
    </>
  )
}

/** 子どもの 場所と かっこう。ひもを 見あげて、ひいて、よろこぶ */
function childAt(t: number): Placement & { readonly face: 'normal' | 'surprised' | 'strain' | 'joy' | 'smile'; readonly grip: readonly [number, number] } {
  const walking = walk(t, { from: CHILD_X + 28, to: CHILD_X, start: WALK_START, end: WALK_END, build: 'child', height: CHILD_HEIGHT })
  const pull = span(t, PULL_START, PULL_END, easeInOut)
  const gripY = GRIP_HIGH + (GRIP_LOW - GRIP_HIGH) * pull
  const hang = { swing: 4, bend: 8 }
  const hold = { to: [GRIP_X, gripY] as [number, number] }
  const raised = mixLimb(hang, { to: [GRIP_X, GRIP_HIGH] }, span(t, REACH, REACH + 0.5, easeOut))
  const rightArm = t < LET_GO ? (t < PULL_START ? raised : hold) : mixLimb(hold, hang, span(t, LET_GO, LET_GO + 0.5, easeInOut))
  const grip: readonly [number, number] = t < LET_GO ? [GRIP_X, gripY] : [GRIP_X - 3, GRIP_LOW + 3]
  // ひく あいだ は 体を ぐっと うしろへ。よろこびで ぴょん と はねる
  const lean = -4 * during(t, PULL_START, PULL_END + 0.1, 0.2)
  const hop = during(t, PULL_END + 0.2, LET_GO + 1.3, 0.1) * Math.abs(wave(t, 0.6)) * 2.4
  const pose: PersonPose = t < REACH ? { ...walking.pose, head: t > LOOK_UP ? -14 : 0 } : { ...walking.pose, rightArm, leftArm: t < LET_GO ? mixLimb(hang, { swing: 20, bend: 40 }, pull) : hang, head: t < PULL_END ? -14 : -4 }
  const face = t < LOOK_UP ? 'normal' : t < PULL_START ? 'surprised' : t < PULL_END ? 'strain' : t < LET_GO + 1.3 ? 'joy' : 'smile'
  return { ...walking, y: GROUND, lean, lift: hop, pose, face, grip }
}

/** ひも(ほし縄): かっしゃ を とおって、片方は 手へ、もう片方は ぬのの すみへ */
function Rope({ cloth, hand }: { readonly cloth: number; readonly hand: readonly [number, number] }) {
  const clothBottom = CLOTH_TOP + mix(cloth, 0, 1, CLOTH_FULL, CLOTH_ROLLED, easeInOut)
  return (
    <g fill="none" stroke={ROPE} strokeWidth="1.2" strokeLinecap="round">
      <path d={`M${PULLEY[0] + 1.6} ${PULLEY[1] + 1} L${hand[0]} ${hand[1]}`} />
      <path d={`M${PULLEY[0] - 1.6} ${PULLEY[1] + 1} L${PULLEY[0] - 1.6} ${clothBottom}`} />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const child = childAt(t)
  const cloth = span(t, PULL_START, PULL_END, easeInOut)
  const head = personRig(child).world.head
  const hand = personRig(child).world.arms.right.end
  // ひもの 手もと: にぎる まえ は 先が すこし たれる
  const ropeEnd: readonly [number, number] = t < REACH ? [GRIP_X - 2, GRIP_HIGH + 12] : t < LET_GO + 0.5 ? (t < LET_GO ? hand : [mix(t, LET_GO, LET_GO + 0.5, hand[0], GRIP_X - 3), mix(t, LET_GO, LET_GO + 0.5, hand[1], GRIP_LOW + 3)]) : [GRIP_X - 3, GRIP_LOW + 3]
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Stall />
        <Mask t={t} />
        <Cloth up={cloth} />
        <Rope cloth={cloth} hand={ropeEnd} />
        <Bird x={30} y={14.2} t={t} flying={false} size={0.9} />
        <Person {...child} look={LOOKS.boy} />
        <Question x={head[0] - 7} y={head[1] - 12} show={during(t, LOOK_UP + 0.1, PULL_START, 0.2)} t={t} />
        <Hearts t={t} x={head[0] - 2} y={head[1] - 6} show={during(t, PULL_END + 0.3, LET_GO + 1.5, 0.3)} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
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
    { at: 0, label: 'ぬのが かかった たな', sound: 'pop' },
    { at: WALK_START, label: '子どもが あるいてくる' },
    { at: LOOK_UP, label: '「なんだろう?」と 見あげる' },
    { at: PULL_START, label: 'ひもを ひくと ぬのが まきあがる', sound: 'pop' },
    { at: PULL_END, label: '大きな おめんが にっこり', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '面 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
