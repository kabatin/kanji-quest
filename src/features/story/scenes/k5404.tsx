/*
 * 各(かく・おのおの): がっこうの かえりみち。みんな それぞれ、じぶんの いえの いりぐちに つく。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目(夂 あし) … いえに むかって あるいてきた 足(足あと)。字の 上がわ。
 *                            足あと が いえの いりぐちへ のびて、そこで 足が とまる
 *   4・5・6画目(口 くち) … いえの いりぐち(戸口の わく)。かもい・りょうがわ・しきい の 3本
 *
 * ながれ
 *   ほね が ひかる まえ: 子が つかれて とぼとぼ いえへ あるく(うしろすがた、とおくへ ちいさく)
 *   → いりぐちの まえで 足が とまる → くるっと ふりむいて「ただいま!」と 手を ふる
 *   → 戸口の あかりが ふわっと つく。ほね が ひかって、絵が うすくなり、字「各」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, LOOKS, mixLimb, Person, posture, Sweat, turnAround, walkDepth, type PersonPose } from '../sceneFigures'

const CHAR = '各'

/** くぎり の時間(秒) */
const WALK = 0.8
/** いりぐちに ついて 足が とまる */
const ARRIVE = 4.6
const TURN = 4.9
const HELLO = 5.5
const INK = 7.0
const DONE = 10.4
const DURATION = 11

/** いりぐち(口)の まんなかの x と、かいだん の いちばん上の y(足もと) */
const DOOR_X = 52.5
const DOOR_FEET = 96
/** あるきだす 足もと(わくの 下の そと)と、とちゅうの 背の たかさ */
const START: readonly [number, number] = [DOOR_X, 113]
const NEAR_HEIGHT = 44
/** 戸口の 中に 入る ほど とおい ので、戸口の たかさ(27)に おさまる 背 */
const DOOR_HEIGHT = 25

const COLORS = {
  wall: '#f3e2c0',
  wallShade: '#e4cd9f',
  roof: '#d9674f',
  roofDark: '#b84f3b',
  frame: '#8c5b3c',
  inside: '#fff0b8',
  insideDark: '#f7d57a',
  window: '#bfe3f7',
  glow: '#ffe28a',
} as const

/** 子が 戸口へ あるく みち(おくへ いくほど ほそい) */
function Road({ t }: SceneProps) {
  const grow = span(t, 0, 0.5, easeOut)
  return (
    <g opacity={grow}>
      <path d="M45 97 L60 97 L82 110 L24 110 Z" fill="#e8d3a6" />
      <path d="M49 97 L56 97 L64 110 L40 110 Z" fill="#f3e4bf" />
    </g>
  )
}

/** いえ。かべ・やね・まど。戸口の 中は あかり が つくと ふわっと あかるく なる */
function Home({ t }: SceneProps) {
  const pop = span(t, 0, 0.7, backOut)
  const light = span(t, HELLO - 0.4, HELLO + 0.5, easeInOut)
  return (
    <Layer scaleY={Math.max(0, pop)} origin={[54, 97]}>
      <ellipse cx="54" cy="97.6" rx="46" ry="2.4" fill="#000000" opacity="0.1" />
      <rect x="13" y="46" width="82" height="51" rx="1.5" fill={COLORS.wall} />
      <rect x="13" y="90" width="82" height="7" fill={COLORS.wallShade} />
      {/* やね */}
      <path d="M6 49 L54 13 L102 49 Z" fill={COLORS.roof} />
      <path d="M6 49 L54 13 L54 49 Z" fill={COLORS.roofDark} opacity="0.35" />
      <rect x="6" y="48" width="96" height="3.6" rx="1.4" fill={COLORS.roofDark} />
      {/* まど */}
      {[22, 77].map((x) => (
        <g key={x}>
          <rect x={x - 1.2} y="58.8" width="12.4" height="12.4" rx="1.2" fill={COLORS.frame} />
          <rect x={x} y="60" width="10" height="10" rx="0.8" fill={mixHex(COLORS.window, COLORS.glow, light * 0.6)} />
          <path d={`M${x + 5} 60 v10 M${x} 65 h10`} stroke={COLORS.frame} strokeWidth="0.9" />
        </g>
      ))}
      {/* 戸口(口): 中は へや。あかり が つく */}
      <rect x="35.8" y="72" width="33.4" height="24.4" fill={mixHex('#5a4a44', COLORS.inside, light)} />
      <rect x="35.8" y="86" width="33.4" height="10.4" fill={mixHex('#4a3c38', COLORS.insideDark, light)} />
      {/* 口の わく(4・5・6画目の あたり)。まっすぐな 木の わく。かもい・りょうがわ・しきい */}
      <rect x="33.8" y="69.6" width="3.6" height="27.4" rx="1" fill={COLORS.frame} />
      <rect x="67.6" y="69.6" width="3.6" height="27.4" rx="1" fill={COLORS.frame} />
      <rect x="33.8" y="69.6" width="37.4" height="3.6" rx="1" fill={COLORS.frame} />
      <rect x="32.4" y="94.6" width="40.2" height="2.8" rx="1" fill={COLORS.frame} />
    </Layer>
  )
}

/** '#rrggbb' 2色を まぜる(あかり の 色の へんか) */
function mixHex(a: string, b: string, k: number): string {
  const kk = Math.min(1, Math.max(0, k))
  const parse = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))
  const [ar, ag, ab] = parse(a)
  const [br, bg, bb] = parse(b)
  const to = (x: number, y: number) => Math.round(x + (y - x) * kk).toString(16).padStart(2, '0')
  return `#${to(ar, br)}${to(ag, bg)}${to(ab, bb)}`
}

/** 子の あるく 計画(うしろすがた で おくへ。とおく ほど ちいさい) */
const WALK_PLAN = { from: START, to: [DOOR_X, DOOR_FEET] as readonly [number, number], start: WALK, end: ARRIVE, height: NEAR_HEIGHT, toHeight: DOOR_HEIGHT } as const

/** 子の 場所と かっこう */
function kidAt(t: number) {
  const w = walkDepth(t, WALK_PLAN)
  if (t < TURN) {
    // つかれた あるき。うで は ちから なく ゆれる
    return { ...w, face: 'sad' as const, pose: { ...w.pose, head: 6 } as PersonPose }
  }
  const turn = turnAround(t, TURN, 'back', 'front', 0.3, 'right')
  const hello = span(t, HELLO, HELLO + 0.4, easeOut)
  const wavePose = mixLimb({ swing: 4, bend: 6 }, { swing: 150, bend: 22 + wave(t, 0.5) * 14 }, hello)
  const pose: PersonPose = { ...posture('stand', 'front'), leftArm: wavePose }
  return { ...w, ...turn, face: t < HELLO ? ('normal' as const) : ('joy' as const), pose }
}

/** 小さな にぎやかし: とんでいく 小鳥 */
function Songbird({ t }: SceneProps) {
  const p = span(t, 1.0, 5.0)
  if (p <= 0 || p >= 1) return null
  return <Bird x={110 - p * 120} y={14 + Math.sin(p * 9) * 2.4} t={t} flying facing="left" />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 6)
  const kid = kidAt(t)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const tired = during(t, WALK + 0.3, ARRIVE - 0.4, 0.3)
  const hearts = during(t, HELLO + 0.3, INK - 0.1, 0.3)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} time={mix(t, 0, 3, 0.1, 0.6)} />
        <Road t={t} />
        <Home t={t} />
        <Songbird t={t} />
        <Layer opacity={span(t, WALK - 0.1, WALK + 0.2)}>
          <Person {...kid} pack="randoseru" look={LOOKS.girl} />
          <Sweat t={t} x={DOOR_X - 7} y={kid.y - kid.height * 0.9} show={tired * (t < TURN ? 1 : 0)} />
          <Hearts t={t} x={DOOR_X + 8} y={kid.y - kid.height - 2} show={hearts} />
        </Layer>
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
    { at: 0, label: 'いえが たつ', sound: 'pop' },
    { at: WALK, label: 'がっこうの かえりみち。いえへ あるく' },
    { at: ARRIVE, label: 'いりぐちに ついて 足が とまる', sound: 'pop' },
    { at: HELLO, label: '「ただいま!」あかりが つく' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '各 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
