/*
 * 浅(あさい): 水が すくなくて ひざまでの、あさい 川を 子どもが じゃぶじゃぶ わたる。
 *
 * ほね(画と絵の対応)
 *   氵(1〜3画目)  … 水。左の きしの あたりと、あしもとで はねる 水の しずく
 *   戋(4〜9画目)  … 水の すじ(よこの 波)と、わたっていく 子の 体 と 足
 *   (字は さいごに <Ink> が 書く。絵は だいたい 同じ 場所・同じ 向き に あれば よい)
 *
 * ながれ
 *   水が たまって あさい 川に なる → 子が 左の きしで「ふかいかな?」と こまる
 *   → おそるおそる 川へ はいる → 水は ひざまで! と びっくり
 *   → うれしくて じゃぶじゃぶ(しずくが とぶ)→ むこうの きしの ちょうちょ に むかって わたりきる
 *   → ほね が ひかって、絵が うすくなり、字「浅」が のこる
 */
import { backOut, during, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Butterfly, LOOKS, mixLimb, PALETTE, Person, Notice, Question, walk } from '../sceneFigures'

const CHAR = '浅'

/** くぎり の時間(秒) */
const KID = 0.4
const WORRY = 0.9
/** 川へ あるきだす */
const GO = 2.0
/** わたりおわる */
const ARRIVE = 5.2
const INK = 6.6
const DONE = 9.4
const DURATION = 10

const GROUND = 94
/** 川の 左右の ふち と、水面の たかさ(子の ひざ の たかさ) */
const WATER_L = 22
const WATER_R = 84
const SURFACE = 82
const BOTTOM = 99
const KID_HEIGHT = 44
const BANK_L = 14
const BANK_R = 104

/** 川の 水。うしろ(あしの おく)と てまえ(あしを すかして 見せる)に 分ける */
function waterPath(t: number, top: number) {
  const ripple = Math.sin(t * 2.2) * 0.5
  return `M${WATER_L - 3} ${top + 2} L${WATER_L + 1} ${top + ripple} H${WATER_R - 1} L${WATER_R + 3} ${top + 2} L${WATER_R + 1} ${BOTTOM} H${WATER_L - 1} Z`
}

function RiverBack({ t }: SceneProps) {
  const fill = span(t, 0.05, 0.8, easeOut)
  return (
    <Layer scaleY={fill} origin={[55, BOTTOM]}>
      {/* きし の 土 */}
      <path d={`M${WATER_L - 5} ${SURFACE + 1} L${WATER_L} ${SURFACE - 1} H${WATER_R} L${WATER_R + 5} ${SURFACE + 1} L${WATER_R + 3} ${BOTTOM + 1} H${WATER_L - 3} Z`} fill={PALETTE.soil} opacity="0.7" />
      <path d={waterPath(t, SURFACE)} fill={PALETTE.waterDark} />
    </Layer>
  )
}

/** 水の なかを およぐ 小さな さかな。ひざの したを すいすい */
function Fish({ t }: SceneProps) {
  const show = span(t, 0.8, 1.2)
  const p = (((t * 0.12) % 1) + 1) % 1
  const x = WATER_L + 6 + p * (WATER_R - WATER_L - 12)
  const y = 92 + Math.sin(t * 3) * 0.8
  return (
    <g opacity={show * 0.9} transform={`translate(${x} ${y})`}>
      <path d="M-3.4 0 Q0 -2.4 3 0 Q0 2.4 -3.4 0 Z" fill="#f2a65a" />
      <path d="M-3 0 L-5.4 -1.8 L-5.4 1.8 Z" fill="#e58a3c" />
      <circle cx="1.4" cy="-0.4" r="0.5" fill="#3a2a22" />
    </g>
  )
}

/** てまえの 水。ひざ から したが すけて 見える。水面に 光の すじ */
function RiverFront({ t }: SceneProps) {
  const fill = span(t, 0.05, 0.8, easeOut)
  const shift = (t * 5) % 14
  return (
    <Layer scaleY={fill} origin={[55, BOTTOM]}>
      <path d={waterPath(t, SURFACE)} fill={PALETTE.water} opacity="0.55" />
      <path d={`M${WATER_L + 1} ${SURFACE} H${WATER_R - 1}`} stroke={PALETTE.waterLight} strokeWidth="0.9" strokeLinecap="round" fill="none" />
      <g stroke={PALETTE.waterLight} strokeWidth="0.8" strokeLinecap="round" opacity="0.9">
        {[0, 1, 2, 3, 4].map((i) => {
          const x = WATER_L + 3 + ((i * 14 + shift) % 60)
          return <path key={i} d={`M${x} ${SURFACE + 5 + (i % 3) * 4} h${4 + (i % 2) * 2}`} />
        })}
      </g>
    </Layer>
  )
}

/** あしもとで はねる 水の しずく。子が 水の なかを すすんでいる 間だけ */
function Splash({ t, x }: { readonly t: number; readonly x: number }) {
  const active = x > WATER_L + 1 && x < WATER_R - 1 ? 1 : 0
  if (active === 0) return null
  return (
    <g fill={PALETTE.waterLight}>
      {[0, 1, 2, 3, 4, 5].map((k) => {
        const p = (((t * 2.4 + k / 6) % 1) + 1) % 1
        const dir = k % 2 === 0 ? 1 : -1
        return <circle key={k} cx={x + dir * (2 + p * 5) + (k - 2.5) * 0.8} cy={SURFACE - 1 - Math.sin(p * Math.PI) * 7} r={0.5 + (1 - p) * 0.7} opacity={Math.sin(p * Math.PI) * 0.95} />
      })}
    </g>
  )
}

function Kid({ t }: SceneProps) {
  const pop = span(t, KID, KID + 0.4, backOut)
  const w = walk(t, { from: BANK_L, to: BANK_R - 8, start: GO, end: ARRIVE, build: 'child', height: KID_HEIGHT, step: 14, armSwing: 26 })
  const inWater = w.x > WATER_L + 1 && w.x < WATER_R - 1
  const face = t < GO + 0.4 ? 'worried' : t < GO + 1.6 ? 'surprised' : 'joy'
  // わたりおわったら、りょうてを あげて「やった!」
  const cheer = span(t, ARRIVE, ARRIVE + 0.45, easeOut)
  const hang = { swing: 6, bend: 8 }
  const up = { swing: 150, bend: 18 }
  const pose = {
    ...w.pose,
    rightArm: mixLimb(w.pose.rightArm ?? hang, up, cheer),
    leftArm: mixLimb(w.pose.leftArm ?? hang, { swing: 142, bend: 22 }, cheer),
  }
  // ためらう: きしで ちょっと 体を ひく
  const wary = during(t, WORRY, GO, 0.2)
  const hop = Math.abs(wave(t - ARRIVE, 0.5)) * 2 * during(t, ARRIVE + 0.3, ARRIVE + 1.4, 0.15)
  return (
    <Layer scale={pop} origin={[w.x, GROUND]}>
      <Person {...w} y={GROUND} look={LOOKS.girl} face={face} pose={{ ...pose, torso: -4 * wary, head: -3 * wary }} lift={hop + (inWater ? Math.abs(wave(t, 0.5)) * 0.4 : 0)} />
    </Layer>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const w = walk(t, { from: BANK_L, to: BANK_R - 8, start: GO, end: ARRIVE, build: 'child', height: KID_HEIGHT, step: 14, armSwing: 26 })
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  // ちょうちょ は むこうの きしで ひらひら(子が わたる ねらい)
  const fly = span(t, 1.4, 1.9)
  const bx = 76 + Math.sin(t * 1.7) * 5
  const by = 34 + Math.sin(t * 2.3) * 3
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[92, 13]} clouds={[[10, 14, 0.9]]} tufts={[4, 30, 60, 100]} />
        <RiverBack t={t} />
        <Fish t={t} />
        <Layer opacity={span(t, KID - 0.05, KID + 0.2)}>
          <Kid t={t} />
        </Layer>
        <RiverFront t={t} />
        <Splash t={t} x={w.x + 3} />
        <Layer opacity={span(t, KID, KID + 0.3)}>
          <Question x={w.x + 5} y={GROUND - KID_HEIGHT - 6} show={during(t, WORRY, GO + 0.2, 0.2)} t={t} />
          <Notice x={w.x + 6} y={GROUND - KID_HEIGHT - 5} r={4} show={during(t, GO + 0.5, GO + 1.5, 0.15)} dir={1} />
        </Layer>
        {fly > 0 && <Butterfly x={bx} y={by} t={t} />}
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
    { at: 0, label: '水が たまって あさい 川に なる', sound: 'pop' },
    { at: WORRY, label: '子が 川を 見て こまっている' },
    { at: GO, label: 'おそるおそる 川へ はいる', sound: 'pop' },
    { at: GO + 1.2, label: '水は ひざまで! じゃぶじゃぶ わたる' },
    { at: ARRIVE, label: 'むこうの きしに ついて、やった!', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '浅 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
