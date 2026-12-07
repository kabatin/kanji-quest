/*
 * 置(おく): 子どもたちが ゴールの あみを つって、ゴールを まっすぐ たてて おく。
 *
 * ほね(画と絵の対応)
 *   1〜5画目(罒) … 2本の ポールの あいだに つりあげた あみ(わく と たて2本 と した のへり)
 *   6画目(一)    … ポールの あいだに ぴんと はった ひも(まっすぐの めやす)
 *   7画目(丨)    … あみ から たれる おもり(さげふり)
 *   8・9画目     … ゴールの 左右の はしら と うえの よこぎ
 *   10〜12画目   … ゴールの ネットの よこ すじ
 *   13画目(L)    … ポールの した と、じめんの 白線
 *
 * ながれ
 *   ポールが たち、ゴールと あみは じめんに ねている
 *   → 女の子と 男の子が はしってきて、ロープを ひいて あみを つりあげる
 *   → ふたりで ゴールを おこす。さいしょは すこし かたむく(「あれっ」)
 *   → おもりと ひもを めやすに、ぐいっと なおして まっすぐ たつ(「やったあ」)
 *   → ほね が ひかって、絵が うすくなり、字「置」が のこる
 *
 * 人は Person、あるきは walk、ふりむきは turnAround。ゴールは Bone で つくる(本来 その形)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Dust, LOOKS, mixLimb, Person, personRig, Sweat, turnAround, walk, type Limb, type Placement, type PersonProps } from '../sceneFigures'

const CHAR = '置'

/** くぎり の時間(秒) */
const WALK_FROM = 0.5
const WALK_TO = 1.5
const TURN_OUT = 1.6
const HOIST_FROM = 2.1
const HOIST_TO = 3.6
const TURN_IN = 3.7
const LIFT_FROM = 4.2
const LIFT_TO = 5.5
const FIX_FROM = 5.9
const FIX_TO = 6.5
const CHEER = 7.0
const INK = 7.8
const DONE = 10.9
const DURATION = 11.6

const GROUND = 96
const KID = 44

/** ポール(左右の x)と てっぺん */
const POLE_L = 21.5
const POLE_R = 91.5
const POLE_TOP = 11
/** ロープが おりてくる x */
const ROPE_L = 25
const ROPE_R = 88.5
/** あみの わく(1〜5画目の まわり) */
const NET = { left: 23, right: 90, top: 14, bottom: 33 }
/** ねている あみが さがる ぶん */
const NET_DROP = 60

/** ゴール(8・9画目): ねもと の 点 と はしらの x、うえの よこぎ の y */
const GOAL_BASE: readonly [number, number] = [57, 86.5]
const GOAL_POST_L = 40
const GOAL_POST_R = 74.5
const GOAL_BAR_Y = 52.5
const FLAT = 0.12

const WOOD = '#a0724a'
const WOOD_DARK = '#7d5636'
const NET_LINE = '#f7f7f2'
const NET_SHADE = '#8a97a6'
const STRING = '#e8553f'
const CHALK = '#ffffff'

/** ゴールの 点が、たおれ ぐあい s・かたむき r(度) で どこに 見えるか */
function goalPoint(x: number, y: number, s: number, rotate: number): readonly [number, number] {
  const dx = x - GOAL_BASE[0]
  const dy = (y - GOAL_BASE[1]) * s
  const rad = (rotate * Math.PI) / 180
  return [GOAL_BASE[0] + dx * Math.cos(rad) - dy * Math.sin(rad), GOAL_BASE[1] + dx * Math.sin(rad) + dy * Math.cos(rad)]
}

/** ゴールの おき(たおれ ぐあい と かたむき) */
function goalAt(t: number): { readonly s: number; readonly r: number } {
  const up = span(t, LIFT_FROM, LIFT_TO, easeInOut)
  // おこしはじめ から すこし ひだりへ かたむき、なおす とき 少し ゆきすぎて もどる
  const lean = -9 * span(t, LIFT_FROM + 0.4, LIFT_TO, easeOut)
  const fix = span(t, FIX_FROM, FIX_TO, backOut)
  return { s: FLAT + (1 - FLAT) * up, r: lean * (1 - fix) }
}

/** ポール と ロープ と ひも */
function Poles({ t }: SceneProps) {
  const grow = span(t, 0, 0.6, backOut)
  const net = span(t, HOIST_FROM, HOIST_TO, easeInOut)
  const knots = [0, 1, 2].map((i) => POLE_TOP + 4 + ((net * 56 + i * 17) % 51))
  return (
    <>
      <Layer scaleY={grow} origin={[0, GROUND]}>
        {[POLE_L, POLE_R].map((x) => (
          <g key={x}>
            <rect x={x - 1.2} y={POLE_TOP} width="2.4" height={GROUND - POLE_TOP + 1} rx="1.1" fill={WOOD} />
            <rect x={x - 1.2} y={POLE_TOP} width="0.9" height={GROUND - POLE_TOP + 1} rx="0.45" fill={WOOD_DARK} opacity="0.55" />
            <circle cx={x} cy={POLE_TOP - 0.4} r="2.1" fill={WOOD_DARK} />
          </g>
        ))}
      </Layer>
      {/* 7画目の ひも: 6画目 の 位置 に ぴんと はった ひも と、小さな はた */}
      <g opacity={span(t, 0.3, 0.8)}>
        <path d={`M${POLE_L} 44.4 L28.3 44.3 Q56 42.2 84.4 40.3 L${POLE_R} 40.1`} fill="none" stroke={STRING} strokeWidth="0.9" strokeLinecap="round" />
        {[
          [36, 44.0],
          [50, 42.8],
          [64, 41.9],
          [78, 40.9],
        ].map(([x, y], i) => (
          <path key={x} d={`M${x} ${y + 0.3} l3.2 0.9 l-3.2 1.5 Z`} fill={i % 2 === 0 ? '#ffd24a' : STRING} transform={`rotate(${wave(t + i * 0.3, 2.2) * 4} ${x} ${y})`} />
        ))}
      </g>
      {/* ロープ: てっぺんの かっしゃ から、あみの かど と てもと へ */}
      <g stroke="#c9a87a" strokeWidth="0.9" strokeLinecap="round" fill="none" opacity={span(t, 0.6, 1.0)}>
        <path d={`M${POLE_L - 1.4} ${POLE_TOP} V${NET.bottom + NET_DROP * (1 - net)}`} />
        <path d={`M${POLE_R + 1.4} ${POLE_TOP} V${NET.bottom + NET_DROP * (1 - net)}`} />
        <path d={`M${POLE_L + 1.3} ${POLE_TOP} L${ROPE_L} 24 V86`} />
        <path d={`M${POLE_R - 1.3} ${POLE_TOP} L${ROPE_R} 24 V86`} />
      </g>
      <g fill="#8c6a43" opacity={span(t, 0.6, 1.0)}>
        {knots.map((y) => (
          <g key={y}>
            <circle cx={ROPE_L} cy={y} r="0.9" />
            <circle cx={ROPE_R} cy={y} r="0.9" />
          </g>
        ))}
      </g>
    </>
  )
}

/** つりあげる あみ(1〜5画目)と、したへ たれる おもり(7画目) */
function Net({ t }: SceneProps) {
  const hoist = span(t, HOIST_FROM, HOIST_TO, easeInOut)
  const sway = wave(t, 1.9) * 1.6 * span(t, HOIST_TO, HOIST_TO + 0.5) * (1 - span(t, FIX_FROM + 0.3, FIX_TO + 0.8))
  const w = NET.right - NET.left
  const h = NET.bottom - NET.top
  // ひし形の あみめ(画の すじ と ちがう ななめ で 薄く)
  const step = 5
  const down = Array.from({ length: Math.ceil((w + h) / step) }, (_, i) => -h + i * step).flatMap((k) => {
    const y0 = Math.max(NET.top, NET.top - k)
    const y1 = Math.min(NET.bottom, NET.top + w - k)
    return y1 > y0 ? [`M${NET.left + k + (y0 - NET.top)} ${y0} L${NET.left + k + (y1 - NET.top)} ${y1}`] : []
  })
  const up = Array.from({ length: Math.ceil((w + h) / step) }, (_, i) => i * step).flatMap((k) => {
    const y0 = Math.max(NET.top, NET.top + k - w)
    const y1 = Math.min(NET.bottom, NET.top + k)
    return y1 > y0 ? [`M${NET.left + k - (y0 - NET.top)} ${y0} L${NET.left + k - (y1 - NET.top)} ${y1}`] : []
  })
  return (
    <Layer y={NET_DROP * (1 - hoist)} scaleY={0.35 + 0.65 * hoist} origin={[56, NET.bottom]}>
      <rect x={NET.left} y={NET.top} width={w} height={h} rx="1.5" fill="#ffffff" opacity="0.28" />
      <path d={[...down, ...up].join(' ')} fill="none" stroke={NET_SHADE} strokeWidth="0.45" opacity="0.5" />
      {[1, 2, 3, 4, 5].map((n) => (
        <Bone key={`s${n}`} char={CHAR} n={n} color={NET_SHADE} width={n === 2 ? 3.2 : 2.6} />
      ))}
      {[1, 2, 3, 4, 5].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={NET_LINE} width={n === 2 ? 2 : 1.5} />
      ))}
      {/* あみ の した から ぶらさがる おもり(7画目) */}
      <g opacity={span(t, HOIST_TO - 0.2, HOIST_TO + 0.2)}>
        <Layer rotate={sway * 2.2} origin={[53.4, NET.bottom]}>
          <Bone char={CHAR} n={7} color="#6b5a49" width={0.8} />
          <path d="M53.4 51.6 l-1.9 -3.4 h3.8 Z" fill="#4c4c58" />
          <circle cx="53.4" cy="51.8" r="1.5" fill="#4c4c58" />
        </Layer>
      </g>
    </Layer>
  )
}

/** ゴール(8・9画目 と、ネットの 10〜12画目)。ねもと を じくに おきあがる */
function Goal({ t }: SceneProps) {
  const { s, r } = goalAt(t)
  const settle = span(t, FIX_TO - 0.2, FIX_TO + 0.5)
  return (
    <>
      <ellipse cx={GOAL_BASE[0]} cy={GOAL_BASE[1] + 0.6} rx="20" ry="2.2" fill="#000000" opacity="0.12" />
      <Layer rotate={r} origin={GOAL_BASE}>
        <Layer scaleY={s} origin={GOAL_BASE}>
          <rect x={GOAL_POST_L} y={GOAL_BAR_Y} width={GOAL_POST_R - GOAL_POST_L} height={GOAL_BASE[1] - GOAL_BAR_Y} fill="#dfe6ee" opacity="0.45" />
          {[10, 11, 12].map((n) => (
            <Bone key={n} char={CHAR} n={n} color={NET_SHADE} width={0.9} />
          ))}
          {[8, 9].map((n) => (
            <Bone key={`g${n}`} char={CHAR} n={n} color="#9aa6b2" width={4.4} />
          ))}
          {[8, 9].map((n) => (
            <Bone key={n} char={CHAR} n={n} color="#fbfbf7" width={3} />
          ))}
        </Layer>
      </Layer>
      <Dust x={GOAL_BASE[0]} y={GOAL_BASE[1] + 1} p={span(t, FIX_FROM + 0.1, FIX_TO + 0.5)} reach={18 + settle} />
    </>
  )
}

/** じめんの 白線(13画目の よこ) */
function Chalk({ t }: SceneProps) {
  const draw = span(t, 0.2, 0.9, easeOut)
  return <path d={`M24.5 94.3 Q58 92.6 ${24.5 + 69 * draw} ${93.2}`} fill="none" stroke={CHALK} strokeWidth="1.6" strokeLinecap="round" opacity="0.9" />
}

interface KidSpec {
  readonly look: NonNullable<PersonProps['look']>
  /** ゴールが ある がわ(右 = 1、左 = -1) */
  readonly dir: 1 | -1
  readonly x: number
  readonly ropeX: number
  readonly post: number
}

const GIRL: KidSpec = { look: LOOKS.girl, dir: 1, x: 28, ropeX: ROPE_L, post: GOAL_POST_L - 0.5 }
const BOY: KidSpec = { look: LOOKS.boy, dir: -1, x: 86, ropeX: ROPE_R, post: GOAL_POST_R + 1 }

/** 子どもの 場所・かっこう・顔 */
function kidAt(t: number, kid: KidSpec): Placement & { readonly face: 'normal' | 'strain' | 'worried' | 'joy' | 'smile' } {
  const toward = kid.dir > 0 ? 'right' : 'left'
  const away = kid.dir > 0 ? 'left' : 'right'
  const walking = walk(t, { from: kid.x - kid.dir * 43, to: kid.x, start: WALK_FROM, end: WALK_TO, build: 'child', height: KID, step: KID * 0.4, armSwing: 28 })
  const turn = t < TURN_IN - 0.1 ? turnAround(t, TURN_OUT, toward, away) : turnAround(t, TURN_IN, away, toward)

  const pull = wave(t, 0.8) * 4 * span(t, HOIST_FROM, HOIST_FROM + 0.2) * (1 - span(t, HOIST_TO - 0.2, HOIST_TO))
  const hang: Limb = { swing: 3, bend: 8 }
  const cheer: Limb = { swing: 150, bend: 14 }
  const { s, r } = goalAt(t)
  const arm = (rope: readonly [number, number], hold: readonly [number, number]): Limb => {
    const onRope = mixLimb(hang, { to: rope }, span(t, TURN_OUT, HOIST_FROM, easeInOut))
    const onGoal = mixLimb(onRope, { to: goalPoint(kid.post, hold[1], s, r) }, span(t, TURN_IN + 0.1, LIFT_FROM, easeInOut))
    const free = mixLimb(onGoal, hang, span(t, FIX_TO + 0.3, FIX_TO + 0.7))
    return mixLimb(free, cheer, span(t, CHEER, CHEER + 0.4, backOut))
  }
  const rightArm = arm([kid.ropeX + kid.dir * 0.5, 72 + pull], [kid.post, 58])
  const leftArm = arm([kid.ropeX - kid.dir * 0.5, 66 - pull], [kid.post, 65])
  const lifting = span(t, LIFT_FROM, LIFT_FROM + 0.3) * (1 - span(t, FIX_TO, FIX_TO + 0.3))
  const pose = t < WALK_TO ? { ...walking.pose, torso: 4 } : { rightArm, leftArm, torso: lifting * 6 * kid.dir * (kid.dir > 0 ? 1 : -1) }
  const hoisting = t >= HOIST_FROM && t < HOIST_TO
  const lifted = t >= LIFT_FROM && t < FIX_FROM
  const wobbly = t >= FIX_FROM - 0.5 && t < FIX_FROM
  const face = t >= CHEER - 0.3 || t >= FIX_TO ? 'joy' : wobbly ? 'worried' : lifted ? 'strain' : hoisting ? 'strain' : t >= HOIST_TO ? 'smile' : 'normal'
  return { ...walking, ...turn, y: GROUND, pose, face }
}

/** てっぺんの ポールに とまって ながめる 小鳥 */
function Watcher({ t }: SceneProps) {
  const arrive = span(t, FIX_TO + 0.2, FIX_TO + 1.0, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  return <Bird x={POLE_R + 14 - arrive * 14} y={POLE_TOP - 18 + arrive * 14.6 - Math.sin(arrive * Math.PI) * 6 - (landed ? Math.abs(wave(t, 0.9)) * 0.6 : 0)} t={t} flying={!landed} facing="left" size={0.9} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  const girl = kidAt(t, GIRL)
  const boy = kidAt(t, BOY)
  const girlHead = personRig(girl).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const kidOpacity = (from: number, to: number) => span(t, from, to)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} clouds={[[20, 6, 0.8]]} sun={[98, 10]} />
        <Poles t={t} />
        <Net t={t} />
        <Chalk t={t} />
        <Goal t={t} />
        <Layer opacity={kidOpacity(WALK_FROM - 0.1, WALK_FROM + 0.1)}>
          <Person {...girl} look={GIRL.look} />
          <Person {...boy} look={BOY.look} />
        </Layer>
        <Sweat t={t} x={girlHead[0] - 7} y={girlHead[1] - 4} show={during(t, FIX_FROM - 0.5, FIX_FROM + 0.2, 0.15)} dir={-1} />
        <Watcher t={t} />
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
    { at: 0, label: 'ポールが たつ', sound: 'pop' },
    { at: WALK_FROM, label: '子どもたちが はしってくる' },
    { at: HOIST_FROM, label: 'ロープを ひいて あみを つりあげる', sound: 'pop' },
    { at: LIFT_FROM, label: 'ゴールを おこす。すこし かたむく' },
    { at: FIX_FROM, label: 'まっすぐ なおして おく', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '置 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
