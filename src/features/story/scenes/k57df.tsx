/*
 * 域(いき): つちに なわを はって、ばしょを くぎる。
 *
 * ほね(画と絵の対応)
 *   1画目(一)  … 左の くいに うちつけた ふだ(「ここから」の しるし)
 *   2画目(丨)  … 左の くい(ばしょの はじ)
 *   3画目(ノ)  … (絵の 点は とくに 作らない。字の 画は <Ink> が書く)
 *   4画目(一)  … 2本の くいの あいだに ぴんと はった なわ
 *   5〜7画目   … なわで くぎった 中(子が たのしそうに とびはねる あたり)
 *   9・10画目  … 右の くい と、おとなが なわを むすぶ うで
 *
 * ながれ
 *   子が ひとり「どこで あそぼう?」と こまっている → おとなが 来て、左の くいを うつ
 *   → なわを むすんで、のばしながら 右へ あるく → 右にも くいを うって なわを ぴんと むすぶ
 *   → ここから ここまでが ぼくたちの ばしょ! 子が よろこんで はねる(小鳥も とまる)
 *   → ほね が ひかって、絵が うすくなり、字「域」が のこる
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Dust, LOOKS, mixLimb, PALETTE, Person, personRig, Question, walk, type LimbAngles } from '../sceneFigures'

const CHAR = '域'

/** くぎり の時間(秒) */
const ADULT_IN = 1.0
const POST_L = 2.1
const TIE_L = 2.4
const PULL = 3.0
const POST_R = 4.8
const TIE_R = 5.1
const HAPPY = 5.9
const INK = 7.4
const DONE = 10.2
const DURATION = 10.8

const GROUND = 92
/** くい と なわ の 場所 */
const LEFT_X = 26.8
const RIGHT_X = 86
const LEFT_TIE: readonly [number, number] = [LEFT_X, 36]
const RIGHT_TIE: readonly [number, number] = [RIGHT_X, 32.5]
const POST_TOP_L = 27
const POST_TOP_R = 25
/** おとなが 立つ ばしょ */
const ADULT_L = 13
const ADULT_R = 74
const ADULT_HEIGHT = 58
const KID_X = 50
const KID_HEIGHT = 44

const ROPE = '#c9a35f'
const ROPE_DARK = '#a07f3e'

/** なわを もって あるく とき の うで(てまえの 左うで を まえへ) */
const CARRY: LimbAngles = { swing: 72, bend: 18 }
const HANG: LimbAngles = { swing: 4, bend: 8 }

/** くい。うえから ぽん と おちて、地面に さる。ねもとに 土が もりあがる */
function Post({ t, x, top, from, tieY }: { readonly t: number; readonly x: number; readonly top: number; readonly from: number; readonly tieY: number }) {
  const fall = span(t, from, from + 0.3, easeIn)
  if (fall <= 0) return null
  const dust = span(t, from + 0.3, from + 0.9)
  return (
    <>
      <Layer y={-(1 - fall) * 46}>
        <rect x={x - 2} y={top} width="4" height={GROUND - top + 1} rx="1.4" fill={PALETTE.bark} />
        <rect x={x + 0.4} y={top + 1} width="1.5" height={GROUND - top - 1} rx="0.7" fill={PALETTE.barkDark} opacity="0.55" />
        <ellipse cx={x} cy={top + 0.4} rx="2" ry="1.1" fill={PALETTE.barkDark} />
        <circle cx={x} cy={tieY} r="1.6" fill={ROPE_DARK} />
      </Layer>
      <ellipse cx={x} cy={GROUND + 0.4} rx={6.5 * fall} ry="1.7" fill="#8a6a44" opacity={fall >= 1 ? 1 : 0} />
      <Dust x={x} y={GROUND + 0.5} p={dust} reach={9} />
    </>
  )
}

/** 左の くい に うちつけた ふだ(1画目)。くいが 立って から 出る */
function Board({ t }: SceneProps) {
  const show = span(t, POST_L + 0.3, POST_L + 0.6, backOut)
  if (show <= 0) return null
  return (
    <Layer scale={show} origin={[LEFT_X, 41]}>
      <rect x="13" y="37.6" width="26" height="6.6" rx="1.4" fill="#e6c48a" />
      <rect x="13" y="42.2" width="26" height="2" rx="1" fill="#c8a066" />
      <circle cx="16" cy="40.8" r="0.8" fill={PALETTE.barkDark} />
      <circle cx="36" cy="40.8" r="0.8" fill={PALETTE.barkDark} />
    </Layer>
  )
}

/** おとな の 場所と かっこう。左で くい に なわを むすぶ → なわを のばして 右へ → 右で むすぶ */
function adultAt(t: number) {
  const walkIn = walk(t, { from: -16, to: ADULT_L, start: ADULT_IN, end: ADULT_IN + 0.9, build: 'adult', height: ADULT_HEIGHT })
  const walkOut = walk(t, { from: ADULT_L, to: ADULT_R, start: PULL, end: PULL + 1.7, build: 'adult', height: ADULT_HEIGHT, armSwing: 14 })
  const w = t < PULL ? walkIn : walkOut
  const raiseL = span(t, TIE_L, TIE_L + 0.4, easeInOut)
  const letGoL = span(t, PULL - 0.1, PULL + 0.3, easeInOut)
  const raiseR = span(t, TIE_R, TIE_R + 0.4, easeInOut)
  const letGoR = span(t, HAPPY - 0.3, HAPPY + 0.2, easeInOut)
  // 左で むすぶ → なわを もつ → 右で むすぶ → うでを おろす
  const tieL = mixLimb(HANG, { to: LEFT_TIE }, raiseL)
  const carry = mixLimb(tieL, CARRY, letGoL)
  const tieR = mixLimb(CARRY, { to: RIGHT_TIE }, raiseR)
  const done = mixLimb(tieR, HANG, letGoR)
  const leftArm = t < TIE_R ? carry : done
  const face = t < ADULT_IN + 0.9 ? 'normal' : t < HAPPY ? 'smile' : 'joy'
  return { ...w, y: GROUND + 2, build: 'adult', height: ADULT_HEIGHT, look: LOOKS.man, face, pose: { ...w.pose, leftArm, torso: t >= PULL && t < PULL + 1.7 ? 6 : 0 } } as const
}

/** なわ。左の くいから、おとなの 手まで。右で むすばれると ぴんと はる */
function RopeLine({ t, hand }: { readonly t: number; readonly hand: readonly [number, number] }) {
  if (t < TIE_L + 0.35) return null
  const end: readonly [number, number] = t >= TIE_R + 0.3 ? RIGHT_TIE : hand
  const sag = mix(t, PULL, TIE_R + 0.7, 5, 0)
  const mx = (LEFT_TIE[0] + end[0]) / 2
  const my = (LEFT_TIE[1] + end[1]) / 2 + sag
  return (
    <>
      <path d={`M${LEFT_TIE[0]} ${LEFT_TIE[1]} Q${mx} ${my} ${end[0]} ${end[1]}`} fill="none" stroke={ROPE_DARK} strokeWidth="1.5" strokeLinecap="round" />
      <path d={`M${LEFT_TIE[0]} ${LEFT_TIE[1]} Q${mx} ${my} ${end[0]} ${end[1]}`} fill="none" stroke={ROPE} strokeWidth="0.9" strokeLinecap="round" />
    </>
  )
}

/** ぴんと はった なわ に ぶらさがる 小さな はた(ここから ここまで の しるし) */
function Flags({ t }: SceneProps) {
  const colors = ['#e8647a', '#ffd24a', '#4f9be0', '#e8647a'] as const
  return (
    <>
      {colors.map((color, i) => {
        const show = span(t, TIE_R + 0.7 + i * 0.12, TIE_R + 1.0 + i * 0.12, backOut)
        if (show <= 0) return null
        const k = (i + 1) / (colors.length + 1)
        const x = LEFT_TIE[0] + (RIGHT_TIE[0] - LEFT_TIE[0]) * k
        const y = LEFT_TIE[1] + (RIGHT_TIE[1] - LEFT_TIE[1]) * k + 0.4
        const sway = wave(t + i, 1.6) * 0.5
        return <path key={i} d={`M${x - 2.2} ${y} L${x + 2.2} ${y} L${x + sway} ${y + 5.4 * show} Z`} fill={color} />
      })}
    </>
  )
}

/** 主役の 子。まえむき。こまった → びっくり → にっこり → 大よろこび */
function Kid({ t }: SceneProps) {
  const pop = span(t, 0.2, 0.7, backOut)
  if (pop <= 0) return null
  const joy = span(t, HAPPY, HAPPY + 0.4, easeOut)
  const face = t < ADULT_IN + 0.5 ? 'worried' : t < POST_L + 0.6 ? 'surprised' : t < HAPPY ? 'smile' : 'joy'
  const hop = Math.abs(wave(t - HAPPY, 0.6)) * 3 * during(t, HAPPY, DONE - 1, 0.2)
  const cheer = mixLimb(HANG, { swing: 150, bend: 12 }, joy)
  const looking = t < ADULT_IN + 0.5 ? Math.sin(t * 2.4) * 0.9 : mix(t, ADULT_IN + 0.5, POST_R, -0.9, 0.9)
  return (
    <Layer scale={pop} origin={[KID_X, GROUND]}>
      <Person x={KID_X} y={GROUND} facing="front" build="child" height={KID_HEIGHT} look={LOOKS.boy} face={face} gaze={joy > 0 ? 0 : looking} lift={hop} pose={{ rightArm: cheer, leftArm: cheer, head: t < ADULT_IN + 0.5 ? 4 : 0 }} />
      <Question x={KID_X + 8} y={GROUND - KID_HEIGHT - 5} show={during(t, 0.7, ADULT_IN + 0.6, 0.2)} t={t} />
    </Layer>
  )
}

/** なわに 小鳥が とんできて とまる */
function Songbird({ t }: SceneProps) {
  const arrive = span(t, HAPPY + 0.2, HAPPY + 1.0, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  return <Bird x={118 - arrive * 52} y={6 + arrive * 25 - Math.sin(arrive * Math.PI) * 8 - (landed ? Math.abs(wave(t, 0.8)) * 0.8 : 0)} t={t} flying={!landed} facing="left" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const adult = adultAt(t)
  const hand = personRig(adult).world.arms.left.end
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Post t={t} x={LEFT_X} top={POST_TOP_L} from={POST_L} tieY={LEFT_TIE[1]} />
        <Board t={t} />
        <Post t={t} x={RIGHT_X} top={POST_TOP_R} from={POST_R} tieY={RIGHT_TIE[1]} />
        <Kid t={t} />
        {/* なわは おとなの うしろ(顔の まえを よこぎらない)。手は うでの 先 に つながる */}
        <RopeLine t={t} hand={hand} />
        <Layer opacity={span(t, ADULT_IN - 0.1, ADULT_IN + 0.1)}>
          <Person {...adult} />
        </Layer>
        <Flags t={t} />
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
    { at: 0, label: '子が ひとり、どこで あそぼうか こまっている', sound: 'pop' },
    { at: ADULT_IN, label: 'おとなが 来る' },
    { at: POST_L, label: 'くいを うつ', sound: 'pop' },
    { at: PULL, label: 'なわを むすんで、右へ のばす' },
    { at: POST_R, label: '右にも くいを うつ', sound: 'pop' },
    { at: HAPPY, label: 'ここから ここまでが ぼくたちの ばしょ!', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '域 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
