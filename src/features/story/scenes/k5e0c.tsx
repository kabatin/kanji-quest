/*
 * 希(のぞみ・き): くらい へやで、ぬの の すきまから ひかり が さして、きぼう が わく。
 *
 * ほね(画と絵の対応)  ※ 場面の 絵は だいたい 同じ 場所・同じ むき
 *   1・2画目(乂) … てんじょう の かぎ から おりた 2本の ひも。ばってん に まじわって、ぬの の さお を つる
 *   3画目(ノ)   … ひだり の ぬの の ななめ の ふち
 *   4画目(一)   … ぬの を かけた さお
 *   5画目(丨)   … ぬの の ひだり の ひだ
 *   6画目(囗)   … ぬの の おおきな ひだ
 *   7画目(丨)   … 2まい の ぬの の あいだ の すきま。ここから ひかり が さす
 *
 * ながれ
 *   くらい へや。ぬの が かかっている → 子ども が しょんぼり あるいて くる(まっくらで こまる)
 *   → かぜ で ぬの が ゆれて すきま が あく → ひかり が さす(はっ!) → 子ども が よろこんで ひかり の ほうへ
 *   → 手 を ひかり に かざして にっこり(きぼう) → ほね が ひかって、絵が うすくなり、字「希」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { LOOKS, mixColor, mixLimb, Notice, PALETTE, Person, Sigh, Wind, walk } from '../sceneFigures'

const CHAR = '希'

/** くぎり の時間(秒) */
const ARRIVE = 2.4
const WIND = 3.0
const OPEN = 3.4
const STEP = 4.5
const REACH = 5.7
const INK = 6.3
const DONE = 9.5
const DURATION = 10.3

const FLOOR = 84
const GROUND = 96
/** ぬの の すきま の まんなか(7画目) */
const SLIT_X = 58
const ROD_Y = 40
const HEM_Y = 88
const CLOTH = '#a79bc4'
const CLOTH_DARK = '#8b7fab'
const LIGHT = '#fff3b0'

function Room({ t }: SceneProps) {
  // ひかり が さすと、へや が すこし あかるく なる
  const glow = span(t, OPEN, OPEN + 1.4)
  return (
    <>
      <rect x="-2" y="-2" width="113" height={FLOOR + 2} fill={mixColor('#4a4868', '#6c6a8a', glow)} />
      <rect x="-2" y={FLOOR} width="113" height={113 - FLOOR} fill={mixColor('#5a4850', '#8a7468', glow)} />
      <rect x="-2" y={FLOOR - 2} width="113" height="2" fill={mixColor('#3a3850', '#524f6c', glow)} />
      {[3.5, 9, 17].map((d) => (
        <path key={d} d={`M-2 ${FLOOR + d} H111`} stroke="#000000" strokeWidth="0.5" opacity="0.12" />
      ))}
    </>
  )
}

/** てんじょう の かぎ と、ばってん に まじわる 2本の ひも。さお を つる */
function Cords() {
  return (
    <>
      <rect x="-2" y="-2" width="113" height="4.5" fill="#3a3850" />
      <circle cx="67.2" cy="8.4" r="2.2" fill="#c9a24a" />
      <circle cx="36.8" cy="15.3" r="2.2" fill="#c9a24a" />
      <path d="M67.2 8.4 Q57 22 24 40" fill="none" stroke="#e0b55a" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M36.8 15.3 Q70 20 79 40" fill="none" stroke="#e0b55a" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M67.2 8.4 V2" stroke="#c9a24a" strokeWidth="1.2" />
      <path d="M36.8 15.3 V2" stroke="#c9a24a" strokeWidth="1.2" />
    </>
  )
}

/** ぬの を かける さお と、2まい の ぬの。すきま が あく と、ひかり が もれる */
function Cloth({ t }: SceneProps) {
  const open = span(t, OPEN, OPEN + 0.9, backOut)
  const half = 0.2 + Math.max(0, open) * 2.6
  // かぜ で ぬの の したのほう が ゆれる
  const gust = during(t, WIND, OPEN + 1.6, 0.4)
  const swing = wave(t, 0.9) * 1.6 * gust
  const leftEdge = SLIT_X - half
  const rightEdge = SLIT_X + half
  const lSwing = swing - open * 1.2
  const rSwing = swing + open * 1.2
  const beamTop = ROD_Y + 1.6
  return (
    <>
      {/* すきま の ひかり(ぬの の うしろ) */}
      <rect x={SLIT_X - half - 0.4} y={beamTop} width={half * 2 + 0.8} height={HEM_Y - beamTop} fill={LIGHT} opacity={Math.min(1, open * 1.2)} />
      {/* ひだり の ぬの */}
      <path
        d={`M15 ${ROD_Y + 1} H${leftEdge.toFixed(2)} L${(leftEdge + lSwing).toFixed(2)} ${HEM_Y} Q${(34 + lSwing).toFixed(2)} ${HEM_Y + 2.4} ${(15 + lSwing * 0.4).toFixed(2)} ${HEM_Y} Z`}
        fill={CLOTH}
      />
      <path d={`M35 ${ROD_Y + 2} Q${36 + lSwing * 0.5} 64 ${35 + lSwing * 0.7} ${HEM_Y}`} fill="none" stroke={CLOTH_DARK} strokeWidth="1.3" strokeLinecap="round" />
      <path d={`M${(leftEdge - 1.2).toFixed(2)} ${ROD_Y + 2} L${(leftEdge - 1.2 + lSwing).toFixed(2)} ${HEM_Y}`} stroke={CLOTH_DARK} strokeWidth="1.3" strokeLinecap="round" />
      {/* みぎ の ぬの */}
      <path
        d={`M${rightEdge.toFixed(2)} ${ROD_Y + 1} H95 L${(95 + rSwing * 0.4).toFixed(2)} ${HEM_Y} Q${(78 + rSwing).toFixed(2)} ${HEM_Y + 2.4} ${(rightEdge + rSwing).toFixed(2)} ${HEM_Y} Z`}
        fill={CLOTH}
      />
      <path d={`M80 ${ROD_Y + 2} Q${81 + rSwing * 0.5} 64 ${80 + rSwing * 0.7} ${HEM_Y}`} fill="none" stroke={CLOTH_DARK} strokeWidth="1.3" strokeLinecap="round" />
      {/* さお(ひも が むすんで ある) */}
      <rect x="12" y={ROD_Y - 1.6} width="86" height="3.4" rx="1.7" fill={PALETTE.bark} />
      <circle cx="12" cy={ROD_Y} r="2.6" fill={PALETTE.barkDark} />
      <circle cx="98" cy={ROD_Y} r="2.6" fill={PALETTE.barkDark} />
      <circle cx="24" cy={ROD_Y} r="1.6" fill="#e0b55a" />
      <circle cx="79" cy={ROD_Y} r="1.6" fill="#e0b55a" />
    </>
  )
}

/** ゆか に おちる ひかり。すきま から ゆか へ ひろがる */
function FloorLight({ t }: SceneProps) {
  const grow = span(t, OPEN, OPEN + 1.1, easeOut)
  if (grow <= 0) return null
  const spread = 4 + grow * 12
  return (
    <>
      <path d={`M${SLIT_X - 2} ${HEM_Y} L${SLIT_X + 2} ${HEM_Y} L${SLIT_X + 4 + spread} 99 L${SLIT_X - 4 - spread} 99 Z`} fill={LIGHT} opacity={0.55 * grow} />
      <ellipse cx={SLIT_X} cy="99.5" rx={(spread + 5) * 1.1} ry="2.2" fill={LIGHT} opacity={0.6 * grow} />
    </>
  )
}

/** ひかり の つぶ。ゆっくり のぼる */
function Motes({ t }: SceneProps) {
  const show = span(t, OPEN + 0.8, OPEN + 1.6)
  if (show <= 0) return null
  return (
    <g fill="#ffffff" opacity={show * 0.9}>
      {[0, 0.33, 0.66].map((o, i) => {
        const p = (((t * 0.35 + o) % 1) + 1) % 1
        return <circle key={o} cx={SLIT_X - 8 + i * 8 + Math.sin(p * 6 + i) * 2} cy={95 - p * 38} r={0.7 + i * 0.2} opacity={Math.sin(p * Math.PI)} />
      })}
    </g>
  )
}

function Kid({ t }: SceneProps) {
  const arrive = walk(t, { from: -22, to: 24, start: 0.6, end: ARRIVE, build: 'child', height: 44, armSwing: 14 })
  const step = walk(t, { from: 24, to: 42, start: STEP, end: STEP + 0.9, build: 'child', height: 44 })
  const w = t >= STEP ? step : arrive
  const reach = span(t, REACH, REACH + 0.6, easeInOut)
  const hang = { swing: 3, bend: 6 }
  const pose = t >= STEP + 0.9 ? { ...w.pose, rightArm: mixLimb(hang, { to: [55, 74] }, reach), leftArm: hang } : t < ARRIVE ? { ...w.pose, torso: 5, head: 8 } : w.pose
  const face = t < OPEN ? 'sad' : t < STEP ? 'surprised' : t < REACH ? 'joy' : 'smile'
  const sad = t < OPEN
  return (
    <>
      <Person {...w} y={GROUND} look={LOOKS.girl} face={face} pose={sad && t >= ARRIVE ? { ...pose, head: 6, torso: 4 } : pose} />
      <Sigh x={w.x + 5} y={GROUND - 36} p={span(t, ARRIVE, OPEN, easeOut)} show={during(t, ARRIVE + 0.05, OPEN - 0.05, 0.2)} />
      <Notice x={w.x + 8} y={GROUND - 54} r={4} show={during(t, OPEN + 0.1, STEP, 0.15)} />
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room t={t} />
        <Layer opacity={span(t, 0.0, 0.5)} origin={[54, 20]} scale={mix(t, 0, 0.6, 0.85, 1, backOut)}>
          <Cords />
        </Layer>
        <Layer opacity={span(t, 0.2, 0.8)}>
          <Cloth t={t} />
        </Layer>
        <FloorLight t={t} />
        <Motes t={t} />
        <Kid t={t} />
        <Wind t={t} x={100} y={64} dir={-1} reach={36} show={during(t, WIND, OPEN + 1.0, 0.3) * 0.8} />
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
    { at: 0, label: 'ぬの が かかった くらい へや', sound: 'pop' },
    { at: 0.6, label: '子どもが しょんぼり あるいてくる' },
    { at: OPEN, label: 'かぜで ぬの が ゆれ、すきまから ひかり が さす', sound: 'pop' },
    { at: STEP, label: 'ひかり の ほうへ。きぼう が わく' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '希 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
