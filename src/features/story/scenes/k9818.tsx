/*
 * 領(りょう): だいとうりょうが あたまを ひねって、だいじな いいつけを だす。
 *
 * ほね(画と絵の対応)
 *   1〜3画目(令の やね・てん)… 立て札の さんかくの やねと、かたすみの 文字の すじ
 *   4・5画目(令の マ)        … 立て札の 下の ほうの いいつけの 書きつけ と その あし もと
 *   6〜14画目(頁)            … だいとうりょうの あたま(大きな 顔 と、からだ・あし)
 *                               6画目 = かんむり の うえ、8〜12画目 = 顔、13・14画目 = あし
 *   (字の 画に ぴったり 重ならなくても、だいたい 同じ 場所・同じ 向き なら よい)
 *
 * ながれ
 *   立て札が たつ → だいとうりょうが 立て札の まえで こまった顔、あたまを ひねって かんがえる
 *   → ひらめいた! → 子どもが あるいてくる → 立て札を ゆびさして、いいつけを 大きな こえで つたえる
 *   → 立て札に いいつけが 書かれ、子どもは うれしそう → ほね が ひかって、絵が うすくなり、字「領」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Question, Sweat, walk, type PersonPose, type PersonProps } from '../sceneFigures'

const CHAR = '領'

/** くぎり の時間(秒) */
const BOARD = 0.8
const THINK = 1.0
const IDEA = 3.2
const COME = 3.4
const ARRIVE = 5.0
const ORDER = 5.2
const INK = 7.2
const DONE = 10.4
const DURATION = 11.2

const GROUND = 96
/** だいとうりょうの こし の x と 背 */
const LEADER_X = 74
const LEADER_HEIGHT = 58
/** 子どもが とまる ところ */
const KID_X = 54
/** 立て札を さす 手先 */
const POINT_GOAL: readonly [number, number] = [46, 44]

/** 立て札: さんかくの やね の ついた いたに、いいつけ が 書かれていく */
function SignBoard({ t }: SceneProps) {
  const rise = span(t, 0, BOARD, backOut)
  const rows = span(t, ORDER + 0.3, ORDER + 1.8)
  return (
    <Layer scaleY={rise} scaleX={0.7 + 0.3 * rise} origin={[30, GROUND]}>
      <ellipse cx="30" cy="97.5" rx="9" ry="2" fill="#000000" opacity="0.1" />
      <rect x="27.6" y="60" width="5.6" height="37" rx="1.4" fill={PALETTE.bark} />
      <path d="M30.5 19 L47 38 Q48 39.4 48 41 L48 67 Q48 68.6 46.4 68.6 L14.6 68.6 Q13 68.6 13 67 L13 41 Q13 39.4 14 38 Z" fill="#f6e6bd" />
      <path d="M30.5 19 L47 38 Q48 39.4 48 41 L48 67 Q48 68.6 46.4 68.6 L14.6 68.6 Q13 68.6 13 67 L13 41 Q13 39.4 14 38 Z" fill="none" stroke="#c9503e" strokeWidth="2" strokeLinejoin="round" />
      {[47, 54, 61].map((y, i) => rows * 3 - i <= 0 ? null : (
        <path key={y} d={`M19 ${y} L${19 + 22 * Math.min(1, Math.max(0, rows * 3 - i))} ${y}`} stroke="#8c5b3c" strokeWidth="2" strokeLinecap="round" fill="none" />
      ))}
    </Layer>
  )
}

/** だいとうりょうの かんむり(あたまの まんなか が 0,0、半径 1) */
const CROWN = <path d="M-0.62 -0.86 L-0.7 -1.38 L-0.3 -1.08 L0 -1.5 L0.3 -1.08 L0.7 -1.38 L0.62 -0.86 Z" fill="#ffd24a" stroke="#d9a62a" strokeWidth="0.06" strokeLinejoin="round" />

/** 主役の だいとうりょう。立て札の ほう(左)を むく。かんがえる → ひらめく → ゆびさす */
function leaderProps(t: number): PersonProps {
  const thinking = during(t, THINK, IDEA, 0.25)
  // あたまを ひねる: 左右(うつむく・見上げる)に ゆっくり かたむける
  const twist = wave(t - THINK, 1.5) * 13 * thinking
  const point = span(t, ORDER - 0.3, ORDER + 0.3, easeOut)
  const hang = { swing: 3, bend: 10 }
  // かんがえる あいだは あごに 手(ひじを まげる)
  const chin = span(t, THINK + 0.2, THINK + 0.8, easeInOut) * (1 - span(t, IDEA - 0.1, IDEA + 0.3))
  const thinkArm = mixLimb(hang, { swing: 50, bend: 120 }, chin)
  const pose: PersonPose = {
    rightArm: mixLimb(thinkArm, { to: POINT_GOAL }, point),
    leftArm: hang,
    torso: -2 + 4 * span(t, ORDER, ORDER + 0.4),
    head: twist + (t >= IDEA ? -6 * span(t, IDEA, IDEA + 0.3) : 0),
  }
  const face = t < THINK ? 'normal' : t < IDEA ? 'worried' : t < ORDER ? 'surprised' : 'smile'
  return { x: LEADER_X, y: GROUND, build: 'adult', height: LEADER_HEIGHT, facing: 'left', look: { ...LOOKS.man, top: '#3b5fa8' }, face, pose, headwear: CROWN }
}

/** 「いいつけ」を 大きな こえで つたえる すじ(くち の 左へ) */
function Voice({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, ORDER, ORDER + 1.9, 0.2)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="none" stroke="#f0a43c" strokeWidth="1.1" strokeLinecap="round">
      {[0, 0.33, 0.66].map((offset) => {
        const p = ((t - ORDER + offset) % 1) / 1
        return <path key={offset} d={`M${x - p * 7} ${y - 3 - p * 1.4} Q${x - 2 - p * 7} ${y} ${x - p * 7} ${y + 3 + p * 1.4}`} opacity={1 - p} />
      })}
    </g>
  )
}

/** 子ども: あるいてきて、いいつけを きいて よろこぶ */
function Kid({ t }: SceneProps) {
  if (t < COME) return null
  const w = walk(t, { from: 116, to: KID_X, start: COME, end: ARRIVE, build: 'child', height: 44 })
  const cheer = span(t, ORDER + 0.9, ORDER + 1.5, easeOut)
  const pose: PersonPose = { ...w.pose, leftArm: mixLimb(w.pose.leftArm ?? { swing: 4, bend: 8 }, { swing: 150, bend: 12 + wave(t, 0.4) * 8 }, cheer) }
  return <Person {...w} y={GROUND} look={LOOKS.girl} face={cheer > 0 ? 'joy' : t < ARRIVE ? 'normal' : 'surprised'} pose={pose} />
}

/** 子どもが あるく とき、むこうの 立て札から 目を そらさない ように 左むきに 歩く */
function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 14)
  const leader = leaderProps(t)
  const head = personRig(leader).world.head
  const appear = span(t, 0.4, 0.9)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <SignBoard t={t} />
        <Layer opacity={appear}>
          <Person {...leader} />
          <Question x={head[0] - 5} y={head[1] - 12} show={during(t, THINK + 0.3, IDEA - 0.1, 0.25)} t={t} size={0.9} />
          <Sweat t={t} x={head[0] + 5} y={head[1] - 4} show={during(t, THINK + 0.6, IDEA - 0.2, 0.25)} />
          <Notice x={head[0] - 1} y={head[1] - 12} r={4} show={during(t, IDEA, IDEA + 0.9, 0.15)} />
          <Voice t={t} x={head[0] - 9} y={head[1] + 4} />
        </Layer>
        <Kid t={t} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.55, 0.2) * 0.85} />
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
    { at: 0, label: '立て札が たつ', sound: 'pop' },
    { at: THINK, label: 'だいとうりょうが あたまを ひねって かんがえる' },
    { at: IDEA, label: 'ひらめいた!', sound: 'pop' },
    { at: ORDER, label: 'だいじな いいつけを だす' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '領 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
