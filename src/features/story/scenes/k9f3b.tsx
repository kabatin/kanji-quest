/*
 * 鼻(はな): 「ぼく?」と じぶんの 鼻を ゆびで さす。
 *
 * ほね(画と絵の対応)
 *   1〜6画目(自) … 子どもの あたまの 上の ふきだし に うかぶ「はな の かたち」の えがき
 *                    (「ぼく?」と 鼻を さした とき、ここに はな の 絵が ぽん と 出る)
 *   7〜12画目(畀) … 子どもの どう・うで の まわり(うで を あげて 鼻を さす、足もと の 地面)
 *   13・14画目    … 子どもの 足
 *   ※ 畀 は 絵と だいたい 同じ 場所・同じ むき に そろえるだけ(人は ゆがめない)
 *
 * ながれ
 *   男の子が のはらに 立つ → ともだち(女の子)が あるいてきて「だれが やったの?」と 男の子を さす
 *   → 男の子は びっくり → 「ぼく?」と じぶんの 鼻を ゆびで さす
 *   → あたまの 上に 鼻の かたち(自)が うかぶ → ともだちが うなずくと にっこり
 *   → ほね が ひかって、絵が うすくなり、字「鼻」が のこる
 */
import { backOut, during, easeInOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, LOOKS, mixLimb, Person, personRig, Question, Sweat, walk, type Limb } from '../sceneFigures'

const CHAR = '鼻'

/** くぎり の時間(秒) */
const FRIEND_IN = 0.9
const ASK = 2.3
const SURPRISE = 2.6
const POINT = 3.7
const BUBBLE = 4.5
const NOD = 5.8
const INK = 6.6
const DONE = 10.0
const DURATION = 10.8

const GROUND = 96
/** 男の子(こし)の x。足 が 13・14画目 の あたり */
const BOY_X = 55
const BOY_H = 46
const FRIEND_STOP = 24
const FRIEND_H = 44
/** ふきだし(自 の 画が ある 場所) */
const BUBBLE_C: readonly [number, number] = [55.5, 26]
const NOSE_COLOR = '#e59a76'

/** 男の子の まわりを ふわっと ひかる はなの かたち: 自 の 6画 を 鼻の えがき として 描く */
function NoseDrawing({ t }: SceneProps) {
  const pop = span(t, BUBBLE, BUBBLE + 0.45, backOut)
  if (pop <= 0) return null
  const s = Math.max(0, pop)
  return (
    <Layer scale={s} origin={BUBBLE_C} opacity={Math.min(1, pop * 2)}>
      <ellipse cx={BUBBLE_C[0]} cy={BUBBLE_C[1] + 1} rx="21" ry="23" fill="#ffffff" opacity="0.95" />
      <ellipse cx={BUBBLE_C[0]} cy={BUBBLE_C[1] + 1} rx="21" ry="23" fill="none" stroke="#cfe3f5" strokeWidth="1.2" />
      {[1, 2, 3, 4, 5, 6].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={NOSE_COLOR} width={2.2} />
      ))}
    </Layer>
  )
}

/** 考えの ふきだしの ちいさな まる(あたまから ふきだしへ) */
function BubbleTrail({ t, head }: { readonly t: number; readonly head: readonly [number, number] }) {
  const p = span(t, BUBBLE - 0.35, BUBBLE + 0.1)
  if (p <= 0) return null
  return (
    <g opacity={Math.min(1, p * 2)} fill="#ffffff" stroke="#cfe3f5" strokeWidth="0.8">
      <circle cx={head[0] + 0.5} cy={head[1] - 13} r="1.4" />
      <circle cx={head[0] + 0.2} cy={head[1] - 17.5} r="2.2" />
    </g>
  )
}

/** 男の子: 立つ → ともだちに さされて びっくり → 鼻を さす → にっこり */
function boyAt(t: number) {
  const hangR: Limb = { swing: 4, bend: 6 }
  // 右手(画面の 左)で 鼻を さす。手先は あたまの まんなか の 少し 下
  const base = { x: BOY_X, y: GROUND, build: 'child', height: BOY_H, facing: 'front', look: LOOKS.boy } as const
  const head = personRig(base).world.head
  const nose: Limb = { to: [head[0] - 0.4, head[1] + 3.4], depth: 3 }
  const up = span(t, POINT - 0.2, POINT + 0.35, easeInOut)
  const down = span(t, NOD + 0.4, NOD + 0.9, easeInOut)
  const rightArm = mixLimb(mixLimb(hangR, nose, up), hangR, down)
  const startled = during(t, SURPRISE, POINT, 0.1)
  const face = t < SURPRISE ? 'normal' : t < POINT - 0.1 ? 'surprised' : t < NOD ? 'worried' : 'joy'
  const hop = Math.sin(span(t, SURPRISE, SURPRISE + 0.25) * Math.PI) * 2
  return {
    ...base,
    face,
    gaze: t < NOD + 0.3 ? -0.7 : 0.1,
    gazeY: t >= POINT && t < NOD ? 0.2 : 0,
    lift: hop,
    pose: { rightArm, leftArm: { swing: 5 + startled * 12, bend: 8 + startled * 14 }, head: t >= NOD ? -3 : 0, torso: 0 },
    opacity: span(t, 0.1, 0.4),
  } as const
}

/** ともだち: あるいてきて、男の子を さして「だれが やったの?」 */
function friendAt(t: number, boyHead: readonly [number, number]) {
  const w = walk(t, { from: -16, to: FRIEND_STOP, start: FRIEND_IN, end: ASK, build: 'child', height: FRIEND_H })
  const pointArm: Limb = { to: [boyHead[0] - 9, boyHead[1] + 4] }
  const rest: Limb = { swing: 4, bend: 8 }
  const pointing = mixLimb(rest, pointArm, span(t, ASK, ASK + 0.3, easeInOut) * (1 - span(t, NOD, NOD + 0.5)))
  const nodding = during(t, NOD + 0.1, NOD + 1.1, 0.2) * wave(t, 0.45) * 7
  return {
    ...w,
    y: GROUND,
    look: LOOKS.girl,
    face: t < ASK ? 'smile' : t < NOD ? 'normal' : 'smile',
    pose: t < ASK ? w.pose : { ...w.pose, leftArm: pointing, head: 3 + nodding },
    hairSway: wave(t, 0.4) * (w.moving ? 6 : 0),
  } as const
}

/** とおくの 小鳥(にぎやかし) */
function Songbird({ t }: SceneProps) {
  const p = span(t, 0.4, 3.2)
  if (p <= 0 || p >= 1) return null
  return <Bird x={118 - p * 130} y={10 + Math.sin(p * 6) * 3} t={t} flying facing="left" size={0.8} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 14)
  const boy = boyAt(t)
  const boyRig = personRig(boy)
  const head = boyRig.world.head
  const friend = friendAt(t, head)
  const friendHead = personRig(friend).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.04
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} clouds={[[88, 14, 0.7]]} />
        <Songbird t={t} />
        <Person {...friend} />
        <Person {...boy} />
        <Question x={friendHead[0] + 1} y={friendHead[1] - 15} show={during(t, ASK + 0.1, NOD, 0.2)} t={t} />
        <Question x={head[0] + 11} y={head[1] - 9} show={during(t, POINT - 0.1, BUBBLE, 0.15)} t={t} size={7} />
        <Sweat t={t} x={head[0] + 8} y={head[1] - 5} show={during(t, SURPRISE + 0.1, POINT, 0.2)} />
        <BubbleTrail t={t} head={head} />
        <NoseDrawing t={t} />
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
    { at: 0, label: '男の子が のはらに 立つ', sound: 'pop' },
    { at: FRIEND_IN, label: 'ともだちが あるいてくる' },
    { at: ASK, label: '「だれが やったの?」と さされて びっくり', sound: 'pop' },
    { at: POINT, label: '「ぼく?」と じぶんの 鼻を さす' },
    { at: BUBBLE, label: '鼻の かたち が うかぶ', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '鼻 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
