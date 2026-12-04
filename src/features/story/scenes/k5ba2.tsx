/*
 * 客(きゃく): いえに、おきゃくさんが やって くる。
 *
 * ほね(画と絵の対応)
 *   1画目(丶)    … やねの てっぺん(いえの とがった ところ)
 *   2画目(ノ)    … やねの ひだりの のき
 *   3画目(一)    … やねの のき(いえの かべの すぐ上)
 *   4〜6画目     … あるいて くる おきゃくさん(あし・からだ の あたり)
 *   7〜9画目(口) … いえの げんかん(ドア の あたり)
 *
 * ながれ
 *   いえが ぽん と たつ → ドア が あいて、子が「だれか くるかな」と まっている
 *   → とおくから おきゃくさんが おみやげを もって あるいてくる → 子が 気づいて「はっ」
 *   → おきゃくさんが ついて、子は 大よろこびで てを ふって むかえる
 *   → ほね が ひかって、絵が うすくなり、字「客」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Basket, Clouds, CLOTHES, Hearts, Hills, holdPose, LOOKS, Meadow, mixLimb, Notice, PALETTE, Person, shade, Sun, walk, type Expression } from '../sceneFigures'

const CHAR = '客'

/** くぎり の時間(秒) */
const OPEN = 0.8
const COME = 1.6
/** 子が おきゃくさんに 気づく */
const NOTICE = 3.0
/** おきゃくさんが ついて、むかえる */
const ARRIVE = 4.6
const INK = 6.6
const DONE = 9.6
const DURATION = 10.2

const GROUND = 96
/** いえ: かべ の はば と ドア */
const WALL_L = 30
const WALL_R = 78
const WALL_TOP = 27
const DOOR_L = 42
const DOOR_R = 66
const DOOR_TOP = 46
const HOST_X = 54
/** おきゃくさんが 立ち止まる ところ(かべの まえ、ドア の ひだり) */
const GUEST_X = 24

const HOUSE_DARK = shade(PALETTE.wall, 0.12)
/** ドア の なか(うす暗い へや) */
const INSIDE = '#8f6a4b'

/** いえ。ぽん と たつ。ドア は ひだり を じくに ひらく */
function Home({ t }: SceneProps) {
  const pop = Math.max(0, backOut(span(t, 0, 0.7)))
  if (pop <= 0) return null
  const open = span(t, OPEN, OPEN + 0.5, easeInOut)
  return (
    <Layer scale={pop} origin={[54, GROUND]}>
      <ellipse cx="54" cy="97.4" rx="38" ry="2.6" fill="#000000" opacity="0.1" />
      <rect x={WALL_L} y={WALL_TOP} width={WALL_R - WALL_L} height={GROUND - WALL_TOP} rx="1.2" fill={PALETTE.wall} />
      <rect x={WALL_L} y={WALL_TOP} width={WALL_R - WALL_L} height="3.4" fill={HOUSE_DARK} />
      {/* やね: かべ より 少し 外へ でる のき */}
      <path d="M22 28.4 L54 8.4 L86 28.4 Z" fill={PALETTE.roof} stroke={PALETTE.roof} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M22.4 28 H85.6" stroke={shade(PALETTE.roof, 0.2)} strokeWidth="1.6" strokeLinecap="round" />
      {/* まど */}
      <rect x="68" y="46" width="8" height="8" rx="0.8" fill="#cfe6f5" />
      <path d="M72 46 v8 M68 50 h8" stroke={HOUSE_DARK} strokeWidth="0.8" />
      {/* げんかん: なか が 見えて、ドア の いた が ひだり へ ひらく */}
      <rect x={DOOR_L - 1.2} y={DOOR_TOP - 1.2} width={DOOR_R - DOOR_L + 2.4} height={GROUND - DOOR_TOP + 1.2} rx="1.4" fill={PALETTE.wood} />
      <rect x={DOOR_L} y={DOOR_TOP} width={DOOR_R - DOOR_L} height={GROUND - DOOR_TOP} fill={INSIDE} opacity={open} />
      <rect x={DOOR_L} y={DOOR_TOP} width={DOOR_R - DOOR_L} height={GROUND - DOOR_TOP} fill={shade(PALETTE.wood, 0.1)} opacity={1 - open} />
      <rect x={DOOR_L} y={92} width={DOOR_R - DOOR_L} height="4" fill={shade(INSIDE, 0.25)} opacity={open} />
      <Layer scaleX={Math.max(0.12, 1 - open * 0.88)} origin={[DOOR_L, 71]}>
        <rect x={DOOR_L} y={DOOR_TOP} width={DOOR_R - DOOR_L} height={GROUND - DOOR_TOP} fill={PALETTE.wood} opacity={open > 0.98 ? 0 : 1} />
        <circle cx={DOOR_R - 3.4} cy="72" r="1.1" fill={PALETTE.sun} opacity={open > 0.98 ? 0 : 1} />
      </Layer>
    </Layer>
  )
}

/** 主役の 子。ドア の なかで「だれか くるかな」と まち、気づいて よろこぶ */
function Host({ t }: SceneProps) {
  const show = span(t, OPEN + 0.3, OPEN + 0.7)
  if (show <= 0) return null
  const face: Expression = t < NOTICE ? 'normal' : t < ARRIVE ? 'surprised' : 'joy'
  // まっている あいだ は ひだり(道の ほう)を きょろきょろ
  const gaze = t < NOTICE ? -0.9 + Math.sin(t * 2.2) * 0.35 : -0.7
  const waveArm = span(t, ARRIVE + 0.2, ARRIVE + 0.6, easeOut)
  // 画面の 右の うで(左うで)を 上げて ふる。ひだり(右うで)は たらす
  const raised = { swing: 8 + 140 * waveArm, bend: -4 + 18 * waveArm + wave(t, 0.5) * 16 * waveArm }
  const hop = Math.abs(wave(t - ARRIVE, 0.5)) * 2.2 * during(t, ARRIVE + 0.3, ARRIVE + 2.0, 0.15)
  return (
    <Person x={HOST_X} y={GROUND} facing="front" build="child" height={44} look={LOOKS.girl} face={face} gaze={gaze} lift={hop} pose={{ leftArm: raised, rightArm: mixLimb({ swing: 8, bend: -5 }, { swing: 28, bend: -8 }, waveArm), head: t < NOTICE ? 3 : 0 }} />
  )
}

/** おみやげ(かご)を もって あるいてくる おきゃくさん */
function Guest({ t }: SceneProps) {
  if (t < COME - 0.2) return null
  const w = walk(t, { from: -16, to: GUEST_X, start: COME, end: ARRIVE, build: 'adult', height: 54, armSwing: 8 })
  const hold = holdPose({ ...w, y: GROUND }, 'chest', 11)
  const greet = span(t, ARRIVE, ARRIVE + 0.4)
  return (
    <Person
      {...w}
      y={GROUND}
      look={{ ...LOOKS.man, top: CLOTHES.red.top }}
      face={greet > 0 ? 'smile' : 'normal'}
      pose={{ ...w.pose, ...hold.pose, head: greet * 6 }}
      held={<Basket x={hold.at[0]} y={hold.at[1]} width={11} items={['#e8503a', '#f6c445']} />}
    />
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Sun t={t} x={98} y={12} r={5.4} />
        <Hills />
        <Clouds t={t} at={[[70, 7, 0.8]]} speed={1} />
        <Meadow tufts={[6, 24, 86, 102]} />
        <Home t={t} />
        <Host t={t} />
        <Guest t={t} />
        <Notice x={HOST_X + 8} y={44} r={3.4} show={during(t, NOTICE, NOTICE + 0.8, 0.15)} />
        <Hearts t={t} x={HOST_X + 2} y={44} show={during(t, ARRIVE + 0.3, INK - 0.1, 0.3)} />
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
    { at: 0, label: 'いえが たつ', sound: 'pop' },
    { at: OPEN, label: 'ドアが あいて、子が まっている' },
    { at: COME, label: 'おきゃくさんが あるいてくる' },
    { at: NOTICE, label: '子が 気づく', sound: 'pop' },
    { at: ARRIVE, label: 'ついた! 子は 大よろこび', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '客 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
