/*
 * 平(たいら): てんびんに おなじ おもりを のせたら、さお が まっすぐ。
 *
 * ほね(画と絵の対応)
 *   1画目(一)  … てんびんの 上の よこ木
 *   2・3画目   … よこ木の りょうはし から たれた 赤い かざりひも
 *   4画目(一)  … さお(おもりを のせる 皿を ぶらさげた よこぼう)。さいごは 水平
 *   5画目(丨)  … てんびんの 柱(さお の まんなか を ささえる)
 *
 * ながれ
 *   てんびんが たつ → 子が おもりを 2つ かかえて あるいてくる
 *   → 左の 皿に 1つ のせる と、さお が ぐらっと かたむく(子は「?」)
 *   → 右の 皿に おなじ おもりを のせる と、さお が ゆれて、ぴたっと まっすぐ
 *   → 子が ばんざい → ほね が ひかって、絵が うすくなり、字「平」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, mixLimb, PALETTE, Person, personRig, posture, Question, Sweat, turnAround, walk, type Expression, type PersonPose } from '../sceneFigures'

const CHAR = '平'

/** くぎり の時間(秒) */
const WALK_IN = 0.8
const ARRIVE = 2.0
/** 左の 皿に おもりを のせる しゅんかん */
const LAND_A = 3.2
const TURN_BACK = 4.2
const WALK_ON = 4.5
const ARRIVE_ON = 5.3
/** 右の 皿に おもりを のせる しゅんかん */
const LAND_B = 6.0
const CHEER = 6.5
const INK = 7.7
const DONE = 10.5
const DURATION = 11

const GROUND = 97
const CHILD_HEIGHT = 36
/** 子が 立つ 場所(こし の x)。左の 皿の そば / 右の 皿の そば */
const STAND_LEFT = 38
const STAND_RIGHT = 74
/** さお の まんなか(柱 との つなぎめ) */
const PIVOT: readonly [number, number] = [55, 59]
/** さお の まんなか から 皿を ぶらさげる 場所 までの きょり */
const HANG = 31
/** 皿の ひも の ながさ */
const STRING = 11
/** 4画目は ほんの すこし 右あがり。まっすぐ の ときは この ぶん だけ まわして 水平に する */
const BEAM_LEVEL = 2.8
/** 左が おもく さがった ときの かたむき(度。マイナス = 左が さがる) */
const TILT = -10

const IRON = '#5d6672'
const IRON_LIGHT = '#8a94a2'
const BRASS = '#e0b04a'
const BRASS_DARK = '#b98a2c'
const RIBBON = '#e8534a'

/** さお の かたむき(度)。左に のせる と ぐらっと さがり、右に のせる と ゆれて 水平に もどる */
function beamTilt(t: number): number {
  if (t < LAND_A) return 0
  if (t < LAND_B) return TILT * backOut(span(t, LAND_A, LAND_A + 0.55))
  const u = t - LAND_B
  return TILT * Math.exp(-2.6 * u) * Math.cos(6.5 * u)
}

/** 皿の ひもを かける 場所と 皿の まんなか(side: -1 = 左, 1 = 右) */
function panAt(side: -1 | 1, tilt: number) {
  const rad = (tilt * Math.PI) / 180
  const hook: readonly [number, number] = [PIVOT[0] + side * HANG * Math.cos(rad), PIVOT[1] + side * HANG * Math.sin(rad)]
  const rim: readonly [number, number] = [hook[0], hook[1] + STRING]
  /** おもりの 中心(皿の ふちの 少し 上) */
  const seat: readonly [number, number] = [rim[0], rim[1] - 0.5]
  return { hook, rim, seat }
}

/** おもり(鉄の かたまり に わっか) */
function Weight({ x, y }: { readonly x: number; readonly y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-3.6 3 L-2.6 -2.2 L2.6 -2.2 L3.6 3 Z" fill={IRON} />
      <path d="M-2.6 -2.2 L2.6 -2.2 L2.9 -0.6 L-2.9 -0.6 Z" fill={IRON_LIGHT} />
      <circle cx="0" cy="-3.7" r="1.5" fill="none" stroke={IRON} strokeWidth="0.8" />
    </g>
  )
}

/** 皿(ひも 2本 と 浅い おわん) */
function Pan({ side, tilt }: { readonly side: -1 | 1; readonly tilt: number }) {
  const { hook, rim } = panAt(side, tilt)
  const [hx, hy] = hook
  const [rx, ry] = rim
  return (
    <>
      <path d={`M${hx} ${hy} L${rx - 8} ${ry} M${hx} ${hy} L${rx + 8} ${ry}`} fill="none" stroke="#9a8a6e" strokeWidth="0.7" strokeLinecap="round" />
      <path d={`M${rx - 9} ${ry} Q${rx - 8} ${ry + 6} ${rx} ${ry + 6.5} Q${rx + 8} ${ry + 6} ${rx + 9} ${ry} Z`} fill={BRASS} />
      <path d={`M${rx - 9} ${ry} Q${rx - 8} ${ry + 3} ${rx} ${ry + 3.4} Q${rx + 8} ${ry + 3} ${rx + 9} ${ry} Z`} fill={BRASS_DARK} opacity="0.35" />
      <ellipse cx={rx} cy={ry} rx="9" ry="1.2" fill="#f2cf7a" />
      <circle cx={hx} cy={hy} r="1.3" fill={IRON} />
    </>
  )
}

/** てんびん ぜんたい。ぐらつく のは さお と 皿だけ(柱 と よこ木 は うごかない) */
function Balance({ t, tilt }: { readonly t: number; readonly tilt: number }) {
  const grow = span(t, 0, 0.55, backOut)
  const arms = span(t, 0.3, 0.8, backOut)
  const sway = wave(t, 2.4) * 3
  return (
    <>
      <ellipse cx="55" cy="98.4" rx={22 * grow} ry="2.6" fill="#000000" opacity="0.1" />
      <Layer scaleY={grow} scaleX={0.7 + 0.3 * grow} origin={[55, 99]}>
        {/* 柱の だい(どっしり) */}
        <path d="M44 99 Q50 97 51.5 91 L58.5 91 Q60 97 66 99 Z" fill={PALETTE.barkDark} />
        <Bone char={CHAR} n={5} color={PALETTE.bark} width={4.4} />
        <Bone char={CHAR} n={1} color={PALETTE.bark} width={4.4} />
      </Layer>
      {/* 1画目の りょうはし から 赤い かざりひも(2・3画目) */}
      <Layer scale={arms} origin={[55, 18]}>
        <path d="M27.2 18.6 L26.9 30.2 M80.6 15.6 L80.8 24.6" fill="none" stroke="#c8b79a" strokeWidth="1" strokeLinecap="round" />
        <Layer rotate={sway} origin={[27, 20]}>
          <Bone char={CHAR} n={2} color={RIBBON} width={3.2} />
        </Layer>
        <Layer rotate={-sway} origin={[80.7, 17]}>
          <Bone char={CHAR} n={3} color={RIBBON} width={3.2} />
        </Layer>
      </Layer>
      <Layer opacity={span(t, 0.45, 0.8)}>
        <Layer rotate={tilt + BEAM_LEVEL} origin={PIVOT}>
          <Bone char={CHAR} n={4} color={PALETTE.wood} width={4.6} />
        </Layer>
        <Pan side={-1} tilt={tilt} />
        <Pan side={1} tilt={tilt} />
        <circle cx={PIVOT[0]} cy={PIVOT[1]} r="3.2" fill={BRASS} />
        <circle cx={PIVOT[0]} cy={PIVOT[1]} r="1.3" fill={BRASS_DARK} />
      </Layer>
    </>
  )
}

/** 子の うでの かたち */
const HANG_ARM = { swing: 4, bend: 8 } as const

/** 子の 場所と かっこう。1人を 1か所で 描く(うごきは ぜんぶ ここで きめる) */
function childAt(t: number) {
  const first = walk(t, { from: -14, to: STAND_LEFT, start: WALK_IN, end: ARRIVE, build: 'child', height: CHILD_HEIGHT, armSwing: 14 })
  const second = walk(t, { from: STAND_LEFT, to: STAND_RIGHT, start: WALK_ON, end: ARRIVE_ON, build: 'child', height: CHILD_HEIGHT, armSwing: 14 })
  const base = t < TURN_BACK ? first : second
  const turn = t < ARRIVE ? { facing: base.facing, squash: 1 } : t < TURN_BACK ? turnAround(t, ARRIVE, 'right', 'left') : t < WALK_ON ? turnAround(t, TURN_BACK, 'left', 'right') : t < CHEER ? { facing: base.facing, squash: 1 } : turnAround(t, CHEER, 'right', 'front')
  const s = turn.facing === 'right' ? 1 : -1
  const chest = { to: [base.x + s * 7, GROUND - 17] } as const
  const handAt = (point: readonly [number, number]) => ({ to: [point[0] + s * 2, point[1] + 0.5] }) as const

  // 左の 皿: 子は 左むき。てまえ の うで(右)で おもりを のせる
  const levelLeft = panAt(-1, 0).seat
  const hoverA = handAt([levelLeft[0], levelLeft[1] - 5])
  const putA = handAt(levelLeft)
  const rightArmLeftSide = t < 2.4 ? chest : t < 3.0 ? mixLimb(chest, hoverA, span(t, 2.4, 3.0, easeInOut)) : t < LAND_A + 0.2 ? mixLimb(hoverA, putA, span(t, 3.0, LAND_A, easeInOut)) : mixLimb(putA, HANG_ARM, span(t, LAND_A + 0.2, LAND_A + 0.7, easeInOut))

  // 右の 皿: 子は 右むき。てまえ の うで(左)で おもりを のせる
  const raisedRight = panAt(1, TILT).seat
  const hoverB = handAt([raisedRight[0], raisedRight[1] - 5])
  const putB = handAt(raisedRight)
  const leftArmRightSide = t < 4.7 ? chest : t < 5.7 ? mixLimb(chest, hoverB, span(t, 4.7, 5.7, easeInOut)) : t < LAND_B + 0.2 ? mixLimb(hoverB, putB, span(t, 5.7, LAND_B, easeInOut)) : mixLimb(putB, HANG_ARM, span(t, LAND_B + 0.2, LAND_B + 0.7, easeInOut))

  const cheer = span(t, CHEER, CHEER + 0.4, easeOut)
  const banzai = posture('banzai', 'front')
  const jump = during(t, CHEER + 0.3, CHEER + 2.6, 0.01) * Math.abs(wave(t - CHEER, 0.8)) * 3

  let pose: PersonPose
  if (t < ARRIVE) pose = { ...first.pose, leftArm: chest, rightArm: chest }
  else if (t < TURN_BACK) pose = { rightArm: rightArmLeftSide, leftArm: chest, torso: t > LAND_A ? -3 : 2 }
  else if (t < ARRIVE_ON) pose = { ...second.pose, rightArm: HANG_ARM, leftArm: t < 4.7 ? chest : leftArmRightSide }
  else if (t < LAND_B + 0.7) pose = { rightArm: HANG_ARM, leftArm: leftArmRightSide, torso: t < LAND_B ? 3 : 0 }
  else pose = { rightArm: mixLimb(HANG_ARM, banzai.rightArm ?? HANG_ARM, cheer), leftArm: mixLimb(HANG_ARM, banzai.leftArm ?? HANG_ARM, cheer) }

  const face: Expression = t < LAND_A - 0.3 ? 'smile' : t < 3.9 ? 'surprised' : t < ARRIVE_ON ? 'worried' : t < LAND_B ? 'strain' : t < LAND_B + 0.4 ? 'surprised' : 'joy'
  return { x: base.x, y: GROUND, build: 'child' as const, height: CHILD_HEIGHT, facing: turn.facing, squash: turn.squash, pose, lift: jump, face, s }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 5)
  const tilt = beamTilt(t)
  const { s, face, ...placement } = childAt(t)
  const rig = personRig(placement)
  const head = rig.world.head
  const rightHand = rig.world.arms.right.end
  const leftHand = rig.world.arms.left.end

  // おもり A(左の 皿): それまで 右手、のせた あとは 皿の上
  const seatA = panAt(-1, tilt).seat
  const handA: readonly [number, number] = [rightHand[0] + s * 2, rightHand[1] - 0.5]
  const aOnPan = span(t, LAND_A - 0.15, LAND_A)
  const weightA: readonly [number, number] = [mix(aOnPan, 0, 1, handA[0], seatA[0]), mix(aOnPan, 0, 1, handA[1], seatA[1])]
  // おもり B(右の 皿): それまで 左手
  const seatB = panAt(1, tilt).seat
  const handB: readonly [number, number] = [leftHand[0] + s * 2, leftHand[1] - 0.5]
  const bOnPan = span(t, LAND_B - 0.15, LAND_B)
  const weightB: readonly [number, number] = [mix(bOnPan, 0, 1, handB[0], seatB[0]), mix(bOnPan, 0, 1, handB[1], seatB[1])]

  // 小鳥: よこ木の はしに ちょん と とまって、さお の ゆれを 見ている
  const arrive = span(t, 1.2, 2.2, easeOut)
  const landed = arrive >= 1
  const birdX = 118 - arrive * 40
  const birdY = 3 + arrive * 9.5 - Math.sin(arrive * Math.PI) * 6

  const lowSoft = Math.min(1, ink.picture)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Balance t={t} tilt={tilt} />
        {t >= LAND_B && <Weight x={weightB[0]} y={weightB[1]} />}
        {t >= LAND_A && <Weight x={weightA[0]} y={weightA[1]} />}
        {arrive > 0 && <Bird x={birdX} y={birdY} t={t} flying={!landed} facing="left" />}
        <Layer opacity={span(t, WALK_IN - 0.1, WALK_IN + 0.15)}>
          <Person {...placement} look={{ top: '#ff8f5a' }} face={face} />
          {t < LAND_A && <Weight x={weightA[0]} y={weightA[1]} />}
          {t < LAND_B && <Weight x={weightB[0]} y={weightB[1]} />}
          <Question x={head[0] + 5} y={head[1] - 8} show={during(t, 3.6, 4.4, 0.2)} t={t} />
          <Sweat t={t} x={head[0] + s * 6} y={head[1] - 4} show={during(t, 5.2, LAND_B + 0.1, 0.2)} />
          <Hearts t={t} x={head[0]} y={head[1] - 6} show={during(t, CHEER + 0.2, INK - 0.1, 0.3)} />
        </Layer>
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85 * lowSoft} />
      <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      <Sparkles cx={54.5} cy={52} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: 'てんびんが たつ', sound: 'pop' },
    { at: WALK_IN, label: '子が おもりを かかえて やってくる' },
    { at: LAND_A, label: '左の 皿に のせたら、ぐらっ', sound: 'pop' },
    { at: LAND_B, label: '右の 皿に おなじ おもりを のせたら、ぴたっ', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '平 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
