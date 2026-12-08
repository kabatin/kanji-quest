/*
 * 像(ぞう): ひとが、ぞうの すがたを よく みて、そっくりに つくる。(共通部品 sceneFigures で 書いた)
 *
 * ほね(画と絵の対応)
 *   1・2画目(亻)  … ほりものを する 人。2画目 が 人の どう と あし(1画目 は 人の 左がわ の すじ)
 *   3〜14画目(象) … 右がわ の ぞう。あたま・みみ・せなか・はな・あし の あたり に ならぶ
 *                    (ぞうの 石ぞう が 字の 右がわ に たつ。ぴったり は 重ならなくて よい)
 *
 * ながれ
 *   人が あるいてくる → 本物の ぞうが のっしのっし やってくる(人は びっくり → にっこり)
 *   → ぞうが はなを 上げて パオーン。人は じっと みる → ぞうが 帰っていく
 *   → 「そうだ、つくろう!」 大きな 石が どすん と おちてくる
 *   → こつこつ ほる(石の かけら が とぶ)。石が だんだん ぞうの かたちに
 *   → できた! 台の 上に ぞうの 石ぞう。人は 大よろこび
 *   → ほね が ひかり、絵が うすくなって 字「像」が のこる
 */
import { backOut, during, easeIn, easeInOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Dust, Hearts, mixLimb, Notice, Person, personRig, posture, Sweat, walk, type Expression, type Placement } from '../sceneFigures'

const CHAR = '像'

/** くぎり の時間(秒) */
const ARRIVE = 2.2
const TRUMPET = 2.7
const LEAVE = 3.9
const DROP = 5.2
const LAND = 5.7
const CARVE = 5.9
const CARVED = 8.3
const INK = 8.9
const DONE = 11.4
const DURATION = 12

const GROUND = 96
/** 人(こし)の x。どう と あし が 2画目に のる */
const PERSON_X = 24.8
const PERSON_HEIGHT = 58
/** ぞう が 立つ ところ(からだ の まんなか) */
const ELEPHANT_X = 75
const ELEPHANT_FROM = 145
/** 石ぞう の 台の 上の 高さ */
const STATUE_Y = 92.5

interface ElephantColors {
  readonly body: string
  readonly far: string
  readonly ear: string
  readonly earIn: string
  readonly tusk: string
}
const LIVE: ElephantColors = { body: '#a3aebd', far: '#8793a4', ear: '#8e9aac', earIn: '#d9a9ae', tusk: '#fbf5e6' }
const STONE: ElephantColors = { body: '#d3cfc4', far: '#b9b4a8', ear: '#c2bdb1', earIn: '#b2ada1', tusk: '#ece6d6' }
const BLOCK = '#cfcbc0'
const BLOCK_SHADE = '#b6b1a5'

/** 横むき(左むき)の ぞう。ねもと(あしの まんなか)が 0,0。すこし 子どもの ぞう(人より ひくい) */
function Elephant({ x, y, flip = 1, phase = 0, amp = 0, trunkUp = 0, flap = 0, colors }: { readonly x: number; readonly y: number; readonly flip?: number; readonly phase?: number; readonly amp?: number; readonly trunkUp?: number; readonly flap?: number; readonly colors: ElephantColors }) {
  // 足は ななめの 2本 ずつ いっしょに 出る(右まえ と 左うしろ、左まえ と 右うしろ)
  const leg = (cx: number, ph: number, color: string) => {
    const dx = Math.sin(ph) * 4 * amp
    const lift = Math.max(0, Math.cos(ph)) * 2.4 * amp
    return <path key={`${cx}-${color}`} d={`M${cx} -28 L${cx + dx} ${-3.5 - lift}`} stroke={color} strokeWidth="8" strokeLinecap="round" />
  }
  const bob = Math.abs(Math.sin(phase)) * 0.8 * amp
  // はな(とちゅうで ねもとから さきへ なめらかに 上がる)
  const tipX = mix(trunkUp, 0, 1, -31, -33)
  const tipY = mix(trunkUp, 0, 1, -8, -60)
  const ctrlX = mix(trunkUp, 0, 1, -37, -37)
  const ctrlY = mix(trunkUp, 0, 1, -26, -36)
  return (
    <g transform={`translate(${x} ${y}) scale(${flip} 1)`}>
      <ellipse cx="2" cy="1.4" rx="29" ry="3" fill="#000000" opacity="0.1" />
      <g fill="none">
        {leg(-4, Math.PI + phase, colors.far)}
        {leg(22, phase, colors.far)}
      </g>
      <g transform={`translate(0 ${-bob})`}>
        {/* しっぽ */}
        <path d="M24.5 -44 Q31 -38 28.5 -25" fill="none" stroke={colors.far} strokeWidth="2" strokeLinecap="round" />
        <circle cx="28.4" cy="-24" r="1.9" fill={colors.far} />
        <ellipse cx="3" cy="-38" rx="24" ry="16.5" fill={colors.body} />
        <g fill="none">
          {leg(-12, phase, colors.body)}
          {leg(14, Math.PI + phase, colors.body)}
        </g>
        {/* あたま・はな・きば */}
        <circle cx="-21" cy="-41" r="11.5" fill={colors.body} />
        <path d={`M-29 -37 Q${ctrlX} ${ctrlY} ${tipX} ${tipY}`} fill="none" stroke={colors.body} strokeWidth="7.4" strokeLinecap="round" />
        <path d="M-30.5 -33 q-3.8 2 -4.2 6.4" fill="none" stroke={colors.tusk} strokeWidth="2.2" strokeLinecap="round" />
        {/* おおきな みみ(ぱたぱた) */}
        <g transform={`rotate(${flap * 9} -12 -48)`}>
          <ellipse cx="-12" cy="-40" rx="8" ry="11.5" fill={colors.ear} />
          <ellipse cx="-12.5" cy="-39" rx="4.6" ry="8" fill={colors.earIn} opacity="0.7" />
        </g>
        <circle cx="-25.8" cy="-44" r="1.5" fill="#2b2b2b" />
        <circle cx="-26.3" cy="-43.5" r="0.45" fill="#ffffff" />
      </g>
    </g>
  )
}

/** ぞうが どこに いて どう 動くか */
function liveElephant(t: number) {
  const entering = span(t, 0.6, ARRIVE, easeInOut)
  const leaving = span(t, LEAVE + 0.35, LEAVE + 1.5, easeInOut)
  const x = t < LEAVE + 0.35 ? mix(entering, 0, 1, ELEPHANT_FROM, ELEPHANT_X) : mix(leaving, 0, 1, ELEPHANT_X, ELEPHANT_FROM)
  // 歩いた きょり の 10ごとに 1歩(止まる ときに ちょうど 足が そろう)
  const travelled = t < LEAVE + 0.35 ? ELEPHANT_FROM - x : ELEPHANT_FROM - ELEPHANT_X + (x - ELEPHANT_X)
  const moving = entering > 0 && entering < 1 ? 1 : leaving > 0 && leaving < 1 ? 1 : 0
  // 帰る ときは くるっと むきを かえる(細くなって 入れかわる)
  const turn = span(t, LEAVE, LEAVE + 0.35)
  const flip = Math.cos(turn * Math.PI)
  return { x, flip, phase: (travelled / 10) * Math.PI, amp: moving, visible: t > 0.6 && leaving < 1 }
}

/** ひとが あるいてきて、ぞうを みて、石を ほる */
function personAt(t: number): Placement & { readonly face: Expression } {
  const walking = walk(t, { from: -14, to: PERSON_X, start: 0.2, end: 1.5, build: 'adult', height: PERSON_HEIGHT, armSwing: 20 })
  const hang = { swing: 3, bend: 8 }
  const watch = span(t, ARRIVE - 0.6, ARRIVE + 0.3) * (1 - span(t, LEAVE + 1.0, LEAVE + 1.4))
  // 石を ほる あいだ: ほる 場所(ぞうの あたま の あたり)を じゅんに たたく
  const carving = span(t, LAND + 0.1, CARVE) * (1 - span(t, CARVED, CARVED + 0.25))
  const spot = chiselSpot(t)
  const finish = span(t, CARVED + 0.1, CARVED + 0.6, backOut)
  const cheer = posture('banzai', 'right')
  const watching = { leftArm: hang, rightArm: hang, torso: 7 * watch, head: 4 * watch }
  const working = {
    leftArm: mixLimb(hang, { to: spot.hand }, carving),
    rightArm: mixLimb(hang, { to: [spot.hand[0] - 3, spot.hand[1] - 9 + spot.tap * 7] }, carving),
    torso: 5 + 7 * carving,
    head: 6 * carving,
  }
  const base = t < CARVE ? watching : working
  const done = {
    leftArm: mixLimb(base.leftArm, cheer.leftArm ?? hang, finish),
    rightArm: mixLimb(base.rightArm, cheer.rightArm ?? hang, finish),
    torso: base.torso * (1 - finish),
    head: base.head * (1 - finish) - 4 * finish,
  }
  const pose = t < 1.5 ? { ...walking.pose, torso: 3 } : t < CARVED ? base : done
  const face: Expression = t < 1.5 ? 'normal' : t < ARRIVE + 0.4 ? 'surprised' : t < LEAVE ? 'smile' : t < LAND - 0.2 ? 'normal' : t < LAND + 0.8 ? 'surprised' : t < CARVED ? 'strain' : 'joy'
  return { ...walking, y: GROUND, pose, face }
}

/** 石を ほる かこう。手の 場所(画面の 点)と、うちおろす ぐあい */
const SPOTS: readonly (readonly [number, number])[] = [[44, 56], [49, 52], [46, 62], [51, 58]]
const BEAT = 0.5
function chiselSpot(t: number) {
  const k = Math.max(0, t - CARVE) / BEAT
  const i = Math.floor(k)
  const f = k - i
  const a = SPOTS[i % SPOTS.length]
  const b = SPOTS[(i + 1) % SPOTS.length]
  const m = easeInOut(span(f, 0.6, 1))
  return { hand: [a[0] + (b[0] - a[0]) * m, a[1] + (b[1] - a[1]) * m] as const, tap: Math.max(0, Math.cos(f * Math.PI * 2 - 0.4)), f, i }
}

/** 石の かけら。うつ たびに ぱらぱら とぶ */
function Chips({ t }: SceneProps) {
  const show = span(t, CARVE, CARVE + 0.2) * (1 - span(t, CARVED, CARVED + 0.2))
  if (show <= 0) return null
  const spot = chiselSpot(t)
  return (
    <g fill="#d8d4c8" opacity={show}>
      {[0, 1, 2, 3, 4].map((n) => {
        const p = Math.min(1, spot.f * 1.6)
        const dx = (5 + n * 2.6) * p
        const dy = -(9 - n * 1.5) * p + 26 * p * p
        return <rect key={n} x={spot.hand[0] + 4 + dx} y={spot.hand[1] + dy} width="1.6" height="1.3" rx="0.3" opacity={1 - p * 0.8} transform={`rotate(${n * 40 + p * 200} ${spot.hand[0] + 4 + dx} ${spot.hand[1] + dy})`} />
      })}
    </g>
  )
}

/** 石ぞうの もと: 台と 石。石が おちてきて、ほられて、ぞうの かたち に なる */
function Statue({ t }: SceneProps) {
  const drop = span(t, DROP, LAND, easeIn)
  if (drop <= 0) return null
  const made = span(t, CARVE + 0.3, CARVED, easeInOut)
  const offset = -(1 - drop) * 70
  return (
    <>
      <rect x="37" y="92.8" width="70" height="5.2" rx="1.6" fill="#a8a396" />
      <rect x="37" y="92.8" width="70" height="1.6" rx="0.8" fill="#bdb8ab" />
      <g transform={`translate(0 ${offset})`} opacity={1 - Math.max(0, (made - 0.45) / 0.55)}>
        <rect x="41" y="31" width="66" height="62" rx="5" fill={BLOCK} />
        <rect x="41" y="31" width="66" height="9" rx="4.5" fill="#e0dcd1" />
        <path d="M41 80 H107 V88 Q107 93 102 93 H46 Q41 93 41 88 Z" fill={BLOCK_SHADE} />
      </g>
      {made > 0 && (
        <g opacity={made}>
          <Elephant x={ELEPHANT_X} y={STATUE_Y} colors={STONE} />
        </g>
      )}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 14)
  const person = personAt(t)
  const rig = personRig(person)
  const head = rig.world.head
  const headR = rig.body.headR * rig.scale
  const live = liveElephant(t)
  const spot = chiselSpot(t)
  const carving = t > CARVE && t < CARVED
  const trunkUp = during(t, TRUMPET, TRUMPET + 1.1, 0.3)
  const flap = wave(t, 0.5) * during(t, TRUMPET, TRUMPET + 1.1, 0.3)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  // できあがり: 人が ぴょんと はねる
  const hop = Math.abs(wave(t - CARVED, 0.6)) * 2 * span(t, CARVED + 0.4, CARVED + 0.5) * (1 - span(t, INK - 0.5, INK))
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Statue t={t} />
        {live.visible && <Elephant x={live.x} y={GROUND} flip={live.flip} phase={live.phase} amp={live.amp} trunkUp={trunkUp} flap={flap} colors={LIVE} />}
        <Person
          {...person}
          lift={hop}
          tools={carving ? { left: { kind: 'stick', tip: [spot.hand[0] + 4, spot.hand[1] + 1.5] } } : undefined}
        />
        <Notice x={head[0] + 1} y={head[1] - headR - 5} r={4} show={during(t, ARRIVE - 0.5, ARRIVE + 0.4, 0.15) + during(t, LEAVE + 1.0, LEAVE + 1.6, 0.15)} dir={1} />
        <Sweat t={t} x={head[0] - 6} y={head[1] - 4} show={during(t, CARVE + 1.2, CARVED - 0.2, 0.3)} />
        <Dust x={ELEPHANT_X} y={95} p={span(t, LAND, LAND + 0.6)} reach={22} />
        <Hearts t={t} x={head[0] + 1} y={head[1] - headR - 4} show={during(t, CARVED + 0.5, INK - 0.2, 0.25)} />
        <Chips t={t} />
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
    { at: 0, label: 'ひとが あるいてくる', sound: 'pop' },
    { at: 1.6, label: 'ぞうが やってくる' },
    { at: TRUMPET, label: 'ぞうを じっと みる', sound: 'pop' },
    { at: LEAVE + 1.0, label: '「ぞうを つくろう!」' },
    { at: DROP, label: '大きな 石が おちてくる', sound: 'pop' },
    { at: CARVE, label: 'こつこつ ほって ぞうの かたちに' },
    { at: CARVED, label: 'そっくりな ぞうが できた' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '像 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
