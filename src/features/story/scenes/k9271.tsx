/*
 * 鉱(こう): 山で、金ぞくの まじった 石を ほりだす。
 *
 * ほね(画と絵の対応)
 *   金(1〜8画目) … 左がわ。ほる 人の からだ と、ふりあげた つるはし の あたり
 *                   (ほりだした 石に まじる きらきら の 金ぞく が「金」の 意味)
 *   広(9〜13画目) … 右がわ。どっしり ひろがる 山 そのもの(山の てっぺん から すそ へ)
 *   ※ 絵は 現実の 形を 守り、字の 画には だいたい 同じ 場所・同じ 向き に 重なれば よい。
 *
 * ながれ
 *   山が せりあがる → ほり人が つるはし を かついで あるいてくる
 *   → えいっ と 山の はだ を ほる(石の かけら が とぶ。あせ、なかなか 出ない)
 *   → 2かい目 で あなの おくに きらっと ひかる もの!「はっ」 → 3かい目 で ごろっ と 石が ころげ出る
 *   → つるはし を おいて、しゃがんで 石を ひろい、立って 高く かかげる(金ぞくが きらきら、大よろこび)
 *   → ほね が ひかって、絵が うすくなり、字「鉱」が のこる
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, CLOTHES, Dust, LOOKS, Meadow, Mountain, mixLimb, mixPose, Notice, PALETTE, Person, personRig, posture, Sweat, walk, type Expression, type MountainShape, type Placement, type Point } from '../sceneFigures'

const CHAR = '鉱'

/** くぎり の時間(秒) */
const WALK_START = 0.9
const WALK_END = 2.5
/** つるはし が 山はだ に あたる 時刻(3かい) */
const HITS = [3.1, 4.1, 5.1] as const
/** 石が ころがりおちる はじまり と おわり */
const FALL = 5.15
const LANDED = 5.95
/** つるはし を はなす */
const LET_GO = 5.55
/** しゃがむ → 石を つかむ → 立って かかげる */
const SQUAT = 5.95
const GRAB = 6.45
const RISE = 6.7
const SHOW = 7.5
const INK = 7.9
const DONE = 10.9
const DURATION = 11.5

const GROUND = 96
/** ほり人の こし の x(ここで ほる) */
const PX = 33
const HEIGHT = 56
/** 山: てっぺん・ふもと・はば。左はだ は ほぼ 立っている(ほる 岩の かべ) */
const PEAK: MountainShape = { top: [76, 12], foot: 96, half: 50, straight: 0.85 }
/** ほる あな の まんなか */
const HOLE: Point = [51, 79]
/** 石が おちて とまる 地面 の 点 */
const STONE_REST: Point = [45, 93.2]
const STONE_R = 4

/** つるはし の ふりあげ(u = 0)と ふりおろし(u = 1)の 手と むき(度。0 = 右、90 = 下) */
const GRIP_UP = (x: number): Point => [x + 5, 38]
const GRIP_HIT = (x: number): Point => [x + 8, 66]
const ANGLE_UP = -150
const ANGLE_HIT = 52
const PICK_LEN = 15

/** つるはし の ふりぐあい: 0 = ふりあげ、1 = あたった しゅんかん */
function strike(t: number): number {
  // さいごの 1かい の あとは、つるはし を おろした まま
  if (t >= HITS[2]) return 1
  for (const hit of HITS) {
    if (t >= hit - 0.3 && t < hit) return easeIn(span(t, hit - 0.3, hit))
    if (t >= hit && t < hit + 0.12) return 1
    if (t >= hit + 0.12 && t < hit + 0.55) return 1 - easeOut(span(t, hit + 0.12, hit + 0.55))
  }
  return 0
}

/** ほり人 の かっこう(体・顔)。つるはし の 手は ここで きめる */
function minerAt(t: number): Placement & { readonly face: Expression; readonly gazeY: number; readonly pick: { readonly grip: Point; readonly angle: number } } {
  const walking = walk(t, { from: -16, to: PX, start: WALK_START, end: WALK_END, build: 'adult', height: HEIGHT, armSwing: 18 })
  const x = walking.x
  const u = strike(t)
  const grip: Point = [mix(u, 0, 1, GRIP_UP(x)[0], GRIP_HIT(x)[0]), mix(u, 0, 1, GRIP_UP(x)[1], GRIP_HIT(x)[1])]
  const angle = mix(u, 0, 1, ANGLE_UP, ANGLE_HIT)
  const dir = [Math.cos((angle * Math.PI) / 180), Math.sin((angle * Math.PI) / 180)] as const
  // うで: 手前の うで は 柄の まんなか、むこうの うで は おしりの ほう を にぎる
  const rear: Point = [grip[0] - dir[0] * 3, grip[1] - dir[1] * 3]
  const hitPose = { ...walking.pose, leftArm: { to: grip }, rightArm: { to: rear }, ...(t < WALK_END ? {} : { torso: 4 + u * 10, head: 4 }) }

  // 石を ひろう: しゃがんで てを のばし、立って かかげる
  const down = span(t, SQUAT, SQUAT + 0.45, easeInOut)
  const up = span(t, RISE, RISE + 0.7, easeInOut)
  const crouch = down * (1 - up)
  const grab = span(t, SQUAT + 0.2, GRAB, easeInOut)
  const lift = span(t, RISE, SHOW, easeInOut)
  const hang = { swing: 4, bend: 8 }
  const toStone = mixLimb(hang, { to: [STONE_REST[0] - 0.5, STONE_REST[1] - 1] }, grab)
  const arm = mixLimb(toStone, { to: [PX + 12, 38] }, lift)
  const pickedPose = mixPose({ leftArm: hang, rightArm: hang, torso: 0, head: 0 }, { ...posture('squat', 'right'), leftArm: hang }, crouch)
  const afterPose = { ...pickedPose, leftArm: arm, rightArm: mixLimb(hang, { swing: 18, bend: 20 }, grab) }

  const pose = t < LET_GO ? hitPose : afterPose
  const face: Expression =
    t < HITS[0] - 0.2 ? 'normal'
      : t < HITS[1] + 0.2 ? 'worried'
        : t < HITS[2] - 0.3 ? 'surprised'
          : t < HITS[2] + 0.1 ? 'strain'
            : t < GRAB ? 'surprised'
              : 'joy'
  return { ...walking, y: GROUND, pose, face, gazeY: t >= SQUAT && t < GRAB ? 0.8 : 0, pick: { grip, angle } }
}

/** つるはし。grip は 手の いち、angle は 柄の むき。さきの 鉄 は 柄に 十字 */
function Pickaxe({ grip, angle, rotate = 0 }: { readonly grip: Point; readonly angle: number; readonly rotate?: number }) {
  return (
    <g transform={`translate(${grip[0]} ${grip[1]}) rotate(${angle + rotate})`}>
      <line x1="-3.4" y1="0" x2={PICK_LEN} y2="0" stroke={PALETTE.bark} strokeWidth="1.9" strokeLinecap="round" />
      <path d={`M${PICK_LEN - 1.4} -6.6 Q${PICK_LEN + 2.6} 0 ${PICK_LEN - 1.4} 6.6`} fill="none" stroke="#7d848f" strokeWidth="2.4" strokeLinecap="round" />
      <path d={`M${PICK_LEN - 0.9} -5.2 Q${PICK_LEN + 1.8} 0 ${PICK_LEN - 0.9} 3`} fill="none" stroke="#c9cdd4" strokeWidth="0.7" strokeLinecap="round" />
    </g>
  )
}

/** ほる あな。3かい ほるたびに ふかく 大きくなる。2かい目から おくで 金ぞくが ひかる */
function Hole({ t }: SceneProps) {
  const size = 0.8 + 1.6 * span(t, HITS[0], HITS[0] + 0.12) + 1.5 * span(t, HITS[1], HITS[1] + 0.12) + 1.3 * span(t, HITS[2], HITS[2] + 0.12)
  const first = span(t, HITS[0], HITS[0] + 0.12)
  if (first <= 0) return null
  const glint = span(t, HITS[1] + 0.25, HITS[1] + 0.5, backOut)
  const glow = 0.6 + 0.4 * wave(t, 0.5)
  return (
    <>
      <ellipse cx={HOLE[0]} cy={HOLE[1]} rx={size * 1.55 + 0.5} ry={size * 1.25 + 0.4} fill="#8b919b" />
      <ellipse cx={HOLE[0] + 0.3} cy={HOLE[1] + 0.3} rx={size * 1.3} ry={size * 1.05} fill="#473b40" />
      {glint > 0 && (
        <g opacity={Math.min(1, glint) * glow}>
          <circle cx={HOLE[0] + 0.4} cy={HOLE[1] + 0.5} r={Math.max(0, 1.5 * glint)} fill="#f4c542" />
          <path d={`M${HOLE[0] - 2.6} ${HOLE[1] - 2.6} l1.4 0.6 M${HOLE[0] + 3} ${HOLE[1] - 2.4} l-1.2 1 M${HOLE[0] + 0.2} ${HOLE[1] - 4.4} v1.8`} stroke="#fff3b0" strokeWidth="0.8" strokeLinecap="round" />
        </g>
      )}
    </>
  )
}

/** あたるたびに とびちる 石の かけら(あたまの ほう には とばない) */
function Chips({ t }: SceneProps) {
  return (
    <>
      {HITS.map((hit, n) => {
        const p = span(t, hit, hit + 0.55)
        if (p <= 0 || p >= 1) return null
        return (
          <g key={hit} opacity={1 - p * p} fill="#a8adb6">
            {[0, 1, 2, 3].map((i) => {
              const vx = -(3.5 + i * 2.6 + n)
              const vy = -(9 - i * 1.7)
              const x = HOLE[0] - 4 + vx * p * 1.9
              const y = HOLE[1] - 2 + vy * p * 1.9 + 34 * p * p
              return <rect key={i} x={x - 0.9} y={y - 0.9} width={1.8 + (i % 2) * 0.6} height={1.6} rx="0.5" transform={`rotate(${p * 240 + i * 50} ${x} ${y})`} />
            })}
          </g>
        )
      })}
    </>
  )
}

/** 金ぞくの まじった 石。きんいろ・ぎんいろ の つぶ が ひかる */
function Ore({ x, y, rotate = 0, shine = 0 }: { readonly x: number; readonly y: number; readonly rotate?: number; readonly shine?: number }) {
  const r = STONE_R
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <path d={`M${-r} ${r * 0.5} Q${-r * 1.05} ${-r * 0.5} ${-r * 0.35} ${-r * 0.95} Q${r * 0.5} ${-r * 1.1} ${r * 0.95} ${-r * 0.3} Q${r * 1.1} ${r * 0.55} ${r * 0.45} ${r * 0.85} Q${-r * 0.4} ${r * 1.0} ${-r} ${r * 0.5} Z`} fill={PALETTE.rock} />
      <path d={`M${r * 0.95} ${-r * 0.3} Q${r * 1.1} ${r * 0.55} ${r * 0.45} ${r * 0.85} Q${-r * 0.1} ${r * 0.95} ${-r * 0.1} ${r * 0.3} Q${r * 0.5} ${r * 0.2} ${r * 0.95} ${-r * 0.3} Z`} fill={PALETTE.rockDark} />
      <circle cx={-r * 0.4} cy={-r * 0.3} r={r * 0.28} fill="#f4c542" />
      <circle cx={r * 0.25} cy={r * 0.3} r={r * 0.22} fill="#ffd24a" />
      <circle cx={-r * 0.45} cy={r * 0.45} r={r * 0.17} fill="#e2e8f0" />
      <circle cx={r * 0.35} cy={-r * 0.45} r={r * 0.17} fill="#e2e8f0" />
      {shine > 0 && (
        <g opacity={shine} stroke="#fff6c2" strokeWidth="0.9" strokeLinecap="round">
          <path d={`M${-r * 0.4} ${-r * 1.7} v${r * 0.9} M${-r * 0.85} ${-r * 1.25} h${r * 0.9}`} />
          <path d={`M${r * 1.5} ${-r * 0.7} l${r * 0.6} -${r * 0.6} M${r * 1.55} ${r * 0.1} h${r * 0.8}`} />
        </g>
      )}
    </g>
  )
}

/** 石の いち: ころがり おちる → じめん で とまる → 手に もたれる */
function stoneAt(t: number, hand: Point): { readonly x: number; readonly y: number; readonly rotate: number; readonly held: boolean } | null {
  if (t < FALL) return null
  if (t >= GRAB) return { x: hand[0], y: hand[1] - 0.6, rotate: 0, held: true }
  const p = span(t, FALL, LANDED)
  const bounce = Math.sin(span(p, 0.7, 1) * Math.PI) * 2.2
  const x = HOLE[0] + (STONE_REST[0] - HOLE[0]) * easeOut(p)
  const y = HOLE[1] + (STONE_REST[1] - HOLE[1]) * easeIn(Math.min(1, p / 0.78)) - bounce
  return { x, y, rotate: p * 340, held: false }
}

/** 山の かげで ひとやすみ していた 小鳥が、ガツンの おとに おどろいて とびたつ */
function Scarebird({ t }: SceneProps) {
  const p = span(t, HITS[0], HITS[0] + 1.6)
  if (p <= 0 || p >= 1) return null
  return <path d={`M${0} 0 q3 -3 6 0 q3 -3 6 0`} fill="none" stroke="#5a6a8a" strokeWidth="1" strokeLinecap="round" transform={`translate(${70 + p * 36} ${22 - p * 14})`} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  const miner = minerAt(t)
  const { pick, face, gazeY, ...place } = miner
  const rig = personRig({ ...place, build: 'adult', height: HEIGHT, facing: 'right' })
  const head = rig.world.head
  const hand = rig.world.arms.left.end
  const stone = stoneAt(t, hand)
  const held = pick.grip
  const letGo = span(t, LET_GO, LET_GO + 0.4, easeIn)
  const pickGrip: Point = [mix(letGo, 0, 1, held[0], PX - 10), mix(letGo, 0, 1, held[1], 94.6)]
  const pickAngle = mix(letGo, 0, 1, pick.angle, 175)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const shine = during(t, SHOW - 0.2, INK + 0.3, 0.3)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[98, 12]} clouds={[[26, 8, 0.7]]} />
        <Mountain shape={PEAK} rise={span(t, 0, 1.1, easeOut)} />
        <Hole t={t} />
        <Meadow tufts={[8, 18, 60, 100]} />
        <Scarebird t={t} />
        {letGo >= 1 && <Pickaxe grip={pickGrip} angle={pickAngle} />}
        <Layer opacity={span(t, WALK_START - 0.1, WALK_START + 0.1)}>
          <Person {...place} build="adult" height={HEIGHT} facing="right" look={{ ...LOOKS.man, top: CLOTHES.orange.top, hat: 'cap', hatColor: '#f4c542' }} face={face} gazeY={gazeY} />
          {letGo < 1 && <Pickaxe grip={pickGrip} angle={pickAngle} />}
          <Sweat t={t} x={head[0] - 6} y={head[1] - 5} show={during(t, HITS[0] + 0.3, HITS[1] + 0.6, 0.25)} />
          <Notice x={head[0]} y={head[1]} r={5} show={during(t, HITS[1] + 0.3, HITS[2] - 0.5, 0.15)} />
          <Notice x={head[0]} y={head[1]} r={5} show={during(t, FALL, FALL + 0.7, 0.15)} />
        </Layer>
        <Chips t={t} />
        <Dust x={HOLE[0] - 6} y={GROUND - 1.6} p={span(t, FALL + 0.5, FALL + 1.2)} reach={5} />
        {stone && <Ore x={stone.x} y={stone.y} rotate={stone.rotate} shine={stone.held ? shine : 0} />}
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
    { at: 0, label: '山が せりあがる', sound: 'pop' },
    { at: WALK_START, label: 'ほり人が つるはし を かついで くる' },
    { at: HITS[0], label: 'えいっ と 山を ほる', sound: 'pop' },
    { at: HITS[1] + 0.3, label: 'おくで きらっと ひかった!', sound: 'pop' },
    { at: FALL, label: '金ぞくの まじった 石が ころげ出る', sound: 'pop' },
    { at: RISE, label: '石を ひろって、高く かかげる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '鉱 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
