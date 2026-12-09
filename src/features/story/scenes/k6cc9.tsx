/*
 * 泉(いずみ): 岩の あなから、水が こんこんと わきでる。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)  … 岩の てっぺんに はえた、小さな 芽
 *   2〜5画目   … 岩(白)。わく が 岩の ふち、まんなかの 2本の よこ線 が あな の まわり
 *   6画目(亅)  … あな から ま下へ ながれおちる 水
 *   7・8・9画目 … ふもとで 左右に ひろがる 水(池に なって ひろがる)
 *
 * ながれ
 *   岩が せりあがる → あつくて のどが かわいた 子が とぼとぼ あるいてくる
 *   → 岩の あなに 気づく(「はっ」)→ あなから 水が ぽこぽこ わいて、ながれおちて 池になる
 *   → 子は しゃがんで 水を すくって ごくごく、にっこり
 *   → ほね が ひかって、絵が うすくなり、字「泉」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, mixPose, PALETTE, Person, personRig, posture, Notice, Pond, Sweat, walk, type PersonPose } from '../sceneFigures'

const CHAR = '泉'

/** くぎり の時間(秒) */
const WALK_FROM = 0.9
const NOTICE = 3.0
/** あなから 水が わきはじめる */
const SPRING = 3.5
/** 水が ふもとに とどいて 池に なる */
const POOL = 5.0
/** 子が しゃがむ */
const SQUAT = 5.3
const DRINK = 6.2
const INK = 8.0
const DONE = 11.3
const DURATION = 12

const GROUND = 96
/** 子の こし の x(池の ひだり) */
const KID_X = 17
const KID_HEIGHT = 44
/** 岩の あな の まんなか。水は ここから でる */
const HOLE: readonly [number, number] = [54, 47]
/** 水が ふもとの 池に つく y */
const POOL_Y = 94

const WATER_FACE = 'M27 97 Q23 50 38 27 Q54 12 70 27 Q85 50 81 97 Z'

/** 岩: 下から せりあがる。あな と、てっぺんの 芽 つき */
function RockHill({ t }: SceneProps) {
  const rise = span(t, 0, 0.9, backOut)
  const sprout = span(t, 0.7, 1.3, backOut)
  const sway = wave(t, 2.6) * 2
  return (
    <>
      <ellipse cx="54" cy="97.6" rx={31 * rise} ry="3" fill="#000000" opacity="0.1" />
      <Layer scaleY={rise} scaleX={0.7 + 0.3 * rise} origin={[54, 97]}>
        <path d={WATER_FACE} fill={PALETTE.rock} />
        {/* 日の あたる 左がわ と、下の かげ */}
        <path d="M31 80 Q28 50 40 30 Q50 18 60 18 Q42 28 38 52 Q36 68 40 84 Z" fill={PALETTE.rockLight} />
        <path d="M27 97 Q54 88 81 97 Z" fill="#000000" opacity="0.1" />
        {/* ひび */}
        <path d="M70 34 q-3 6 -1 12 M36 72 q4 2 6 7" fill="none" stroke="#000000" strokeWidth="1" strokeLinecap="round" opacity="0.14" />
        {/* あな */}
        <ellipse cx={HOLE[0]} cy={HOLE[1]} rx="10" ry="6.2" fill="#3c3a46" />
        <ellipse cx={HOLE[0]} cy={HOLE[1] - 1.2} rx="8" ry="4" fill="#25242d" />
      </Layer>
      {/* てっぺんの 芽 */}
      <Layer scale={sprout} rotate={sway} origin={[47, 19]}>
        <path d="M47.4 19.6 Q49 15 50.6 12.8" fill="none" stroke={PALETTE.leafDark} strokeWidth="1.2" strokeLinecap="round" />
        <path d="M50.6 12.8 Q54 9.6 56.6 11.2 Q54.4 14.6 50.6 12.8 Z" fill={PALETTE.leaf} />
        <path d="M49.2 15.6 Q45.6 13.4 43.4 15.4 Q45.6 18 49.2 15.6 Z" fill={PALETTE.leafLight} />
      </Layer>
    </>
  )
}

/** あなの 水: 中で ぽこぽこ わいて、あふれて ながれおちる */
function Spring({ t }: SceneProps) {
  const fill = span(t, SPRING, SPRING + 0.9, easeOut)
  if (fill <= 0) return null
  const flow = span(t, SPRING + 0.7, POOL, easeIn2)
  const width = 1.6 + 2.2 * span(t, SPRING + 0.8, POOL + 1.0)
  const bottom = HOLE[1] + 5 + (POOL_Y - HOLE[1] - 5) * flow
  const shine = ((t * 1.6) % 1) * (bottom - HOLE[1] - 5)
  return (
    <>
      <ellipse cx={HOLE[0]} cy={HOLE[1] + 0.6} rx={8.2 * fill} ry={4.4 * fill} fill={PALETTE.water} />
      {/* あなの 中で ぽこぽこ */}
      {[0, 0.5].map((offset) => {
        const p = (((t * 1.1 + offset) % 1) + 1) % 1
        return <circle key={offset} cx={HOLE[0] - 3 + offset * 6 + Math.sin(p * 6) * 0.8} cy={HOLE[1] + 1 - p * 3} r={0.6 + p * 1.2} fill="none" stroke={PALETTE.waterLight} strokeWidth="0.6" opacity={(1 - p) * fill} />
      })}
      {flow > 0 && (
        <>
          {/* ふち から あふれる */}
          <path d={`M${HOLE[0]} ${HOLE[1] + 3.5} V${bottom}`} stroke={PALETTE.water} strokeWidth={width} strokeLinecap="round" fill="none" />
          <path d={`M${HOLE[0] - width * 0.18} ${HOLE[1] + 4} V${bottom - 1}`} stroke={PALETTE.waterLight} strokeWidth={width * 0.28} strokeLinecap="round" fill="none" opacity="0.8" />
          <path d={`M${HOLE[0] + 0.2} ${HOLE[1] + 5 + shine * 0.9} v2.6`} stroke="#ffffff" strokeWidth="0.7" strokeLinecap="round" opacity="0.8" />
        </>
      )}
    </>
  )
}

/** だんだん はやく おちる 水 */
function easeIn2(x: number): number {
  return x * x * 0.6 + x * 0.4
}

/** 主役の 子。あるく → 気づく → しゃがんで のむ */
function Kid({ t }: SceneProps) {
  const w = walk(t, { from: -20, to: KID_X, start: WALK_FROM, end: NOTICE - 0.3, build: 'child', height: KID_HEIGHT, armSwing: 12 })
  const arrived = t >= NOTICE - 0.3
  const tired = t < NOTICE
  const crouch = span(t, SQUAT, SQUAT + 0.7, easeInOut)
  const drinking = span(t, DRINK, DRINK + 0.4)
  const scoop = Math.max(0, wave(t - DRINK, 1.1)) * drinking
  const rest = { ...posture('squat', 'right'), rightArm: { to: [31 + scoop * 1.2, 93 - scoop * 5] as const } }
  const hang = { swing: 3, bend: 8 }
  const standing: PersonPose = arrived ? { rightArm: hang, leftArm: hang, torso: tired ? 5 : 0, head: 0 } : { ...w.pose, torso: 6, head: 8 }
  // 立ち → しゃがむ は 関節の 角度 で まぜる
  const pose = mixPose(standing, rest, crouch)
  const face = t < NOTICE ? 'worried' : t < SPRING + 0.8 ? 'surprised' : t < DRINK ? 'smile' : t < DRINK + 1.3 ? 'closed' : 'joy'
  // 水を ぐびぐび のむ ときは、うつむいて ほほえむ
  const look = { ...LOOKS.boy, hat: 'straw' as const }
  const lookUp = t >= NOTICE - 0.2 && t < SQUAT ? -1 : 0
  return <Person {...w} x={w.x} y={GROUND} look={look} face={face} gazeY={lookUp} pose={pose} facing="right" />
}

function KidMarks({ t }: SceneProps) {
  const w = walk(t, { from: -20, to: KID_X, start: WALK_FROM, end: NOTICE - 0.3, build: 'child', height: KID_HEIGHT, armSwing: 12 })
  const head = personRig({ ...w, y: GROUND, build: 'child', height: KID_HEIGHT, facing: 'right' }).world.head
  return (
    <>
      <Sweat t={t} x={head[0] - 4} y={head[1] - 6} show={during(t, WALK_FROM + 0.3, NOTICE, 0.3)} dir={-1} />
      <Notice x={head[0] + 2} y={head[1] - 7} r={3} show={during(t, NOTICE, NOTICE + 0.9, 0.2)} dir={1} />
    </>
  )
}

/** 水の 音: あなから 小さな しぶき(たまが とぶ) */
function Droplets({ t }: SceneProps) {
  const show = span(t, POOL, POOL + 0.5)
  if (show <= 0) return null
  return (
    <g opacity={show}>
      {[0, 0.5].map((offset, i) => {
        const p = (((t * 1.2 + offset) % 1) + 1) % 1
        const dir = i === 0 ? -1 : 1
        return <circle key={offset} cx={HOLE[0] + dir * (6 + p * 12)} cy={POOL_Y - 1 - Math.sin(p * Math.PI) * 5} r="0.9" fill={PALETTE.waterLight} opacity={1 - p * 0.6} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const pool = span(t, POOL - 0.8, POOL + 1.2, easeOut)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[96, 13]} tufts={[4, 90, 100]} />
        <RockHill t={t} />
        <Spring t={t} />
        {pool > 0 && <Pond t={t} x={54} y={95.5} rx={31} ry={3.6} fill={pool} />}
        <Droplets t={t} />
        <Kid t={t} />
        <KidMarks t={t} />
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
    { at: 0, label: '岩が せりあがる', sound: 'pop' },
    { at: WALK_FROM, label: 'あつくて のどが かわいた 子が あるいてくる' },
    { at: NOTICE, label: '岩の あなに 気づく', sound: 'pop' },
    { at: SPRING, label: 'あなから 水が こんこんと わきでる', sound: 'pop' },
    { at: SQUAT, label: 'しゃがんで 水を ごくごく' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '泉 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
