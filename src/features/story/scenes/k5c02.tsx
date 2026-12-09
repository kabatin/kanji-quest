/*
 * 専(もっぱら): てで いとまきを くるくる。ほかの ことは しないで、それ ひとすじ。
 *
 * ほね(画と絵の対応)
 *   叀(いとまき) 1〜6画目
 *     1画目 … いとまきの 上の つば     2・3画目 … いとを まく ところの わく
 *     4・5画目 … まきついた いとの すじ  6画目 … まんなかを とおる じく
 *   寸(て) 7〜9画目 … 7画目 は まえに のばした うで、8画目 は てくび から さきの 手、9画目 は おや指
 *     (女の子が ハンドルを まわす うで と 手 が、だいたい この あたりに くる)
 *
 * ながれ
 *   つくえに いとまき と まきぐるま が ならぶ → 女の子が あるいてきて、ハンドルを くるくる
 *   → ちょうちょ が とんできて 気が それる(手が とまる)
 *   → ちょうちょ が いなくなると、ぐっと 力を 入れて ひとすじに くるくる → いとが いっぱいに まけて にっこり
 *   → ほね が ひかって、絵が うすくなり、字「専」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Butterfly, Hearts, LOOKS, mixLimb, Notice, Person, personRig, Room, Sweat, walk, type PersonPose } from '../sceneFigures'

const CHAR = '専'

/** くぎり の時間(秒) */
const WALK_FROM = 0.8
const WALK_TO = 1.6
/** 1回目の くるくる */
const TURN1 = [1.6, 3.4] as const
/** ちょうちょ が いる間 */
const FLY = [3.2, 5.3] as const
/** 2回目の くるくる(ひとすじ) */
const TURN2 = [4.9, 6.5] as const
const INK = 6.8
const DONE = 9.8
const DURATION = 10.6

const GROUND = 96
const TABLE_Y = 66
const CHILD_X = 21
const CHILD_HEIGHT = 44
/** まきぐるま の まんなか と 大きさ、ハンドル の はんけい */
const WHEEL: readonly [number, number] = [40, 57]
const WHEEL_R = 8
const KNOB_R = 5
/** いとまき の じく の x(6画目 と おなじ)と、字より 少し 下げる ぶん */
const SPINDLE_X = 53.7
const SPOOL_DY = 4
/** いと玉(ボール)の 場所 */
const BALL: readonly [number, number] = [91, 60]

const WOOD = '#b98a5a'
const WOOD_DARK = '#8c6239'
const THREAD = '#ee6b86'
const THREAD_DARK = '#c94767'
const METAL = '#9aa4ad'

/** ハンドル が まわった 回数(止まる ときは ゆっくり、はじまる ときも ゆっくり) */
function turnsAt(t: number): number {
  return 2 * span(t, TURN1[0], TURN1[1], easeInOut) + 3.2 * span(t, TURN2[0], TURN2[1], easeInOut)
}

/** いとが まけた 度合い(0〜1) */
function fillAt(t: number): number {
  return 0.06 + 0.94 * (turnsAt(t) / 5.2)
}

/** いま 手が うごいて いるか(いと が ぴんと はるか たるむか) */
function movingAt(t: number): number {
  return Math.min(1, during(t, TURN1[0] + 0.1, TURN1[1] - 0.1, 0.3) + during(t, TURN2[0] + 0.1, TURN2[1] - 0.1, 0.3))
}

function knobAt(t: number): readonly [number, number] {
  const a = turnsAt(t) * Math.PI * 2
  return [WHEEL[0] + Math.cos(a) * KNOB_R, WHEEL[1] + Math.sin(a) * KNOB_R]
}

function TableTop() {
  return (
    <>
      <ellipse cx="68" cy="97.4" rx="34" ry="2.4" fill="#000000" opacity="0.1" />
      <rect x="38" y="69" width="3.6" height={GROUND - 69} fill={WOOD_DARK} />
      <rect x="94" y="69" width="3.6" height={GROUND - 69} fill={WOOD_DARK} />
      <rect x="34" y={TABLE_Y} width="68" height="4" rx="1.4" fill={WOOD} />
      <rect x="34" y={TABLE_Y + 2.6} width="68" height="1.4" rx="0.7" fill={WOOD_DARK} opacity="0.5" />
    </>
  )
}

/** いとまき: じく、上下の つば、まきついた いと。まくほど ふとる */
function Spool({ t }: SceneProps) {
  const fill = fillAt(t)
  const hw = 4 + 19 * fill
  const spin = turnsAt(t) * Math.PI * 2 * 0.8
  const rows = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
  return (
    <Layer y={SPOOL_DY}>
      {/* じく: つばの 上 と 下 に 出る */}
      <rect x={SPINDLE_X - 1.6} y="10" width="3.2" height="52" rx="1.4" fill={METAL} />
      <rect x={SPINDLE_X - 1.6} y="10" width="1.1" height="52" rx="0.5" fill="#ffffff" opacity="0.35" />
      {/* いと の まき */}
      <rect x={SPINDLE_X - hw} y="31.5" width={hw * 2} height="23.5" fill={THREAD} />
      {rows.map((i) => (
        <rect key={i} x={SPINDLE_X - hw} y={32.4 + i * 2.35} width={hw * 2} height="0.7" fill={THREAD_DARK} opacity="0.55" />
      ))}
      {/* まわる ときの ひかり(まるい 面を すべる たて すじ) */}
      {[0, 1, 2, 3].map((k) => {
        const a = spin + k * 1.57
        const vis = Math.cos(a)
        if (vis <= 0.1) return null
        return <rect key={k} x={SPINDLE_X + Math.sin(a) * hw - 0.45} y="31.8" width="0.9" height="23" rx="0.4" fill="#ffffff" opacity={0.3 * vis} />
      })}
      <rect x={SPINDLE_X - hw} y="31.5" width="2.2" height="23.5" fill="#000000" opacity="0.08" />
      {/* つば */}
      <rect x={SPINDLE_X - 26.7} y="27" width="53.4" height="4.5" rx="1.6" fill={WOOD} />
      <rect x={SPINDLE_X - 26.7} y="29.8" width="53.4" height="1.7" rx="0.8" fill={WOOD_DARK} opacity="0.5" />
      <rect x={SPINDLE_X - 26.7} y="55" width="53.4" height="4.5" rx="1.6" fill={WOOD} />
      <rect x={SPINDLE_X - 26.7} y="57.8" width="53.4" height="1.7" rx="0.8" fill={WOOD_DARK} opacity="0.5" />
      <circle cx={SPINDLE_X} cy="10" r="2.1" fill={METAL} />
      {/* じくの 下の 小さな ベルトぐるま */}
      <rect x={SPINDLE_X - 7.5} y="59.5" width="15" height="2.6" rx="1.2" fill={WOOD_DARK} />
      <rect x={SPINDLE_X - 3.6} y="59.5" width="7.2" height="2.6" rx="1.2" fill={METAL} />
    </Layer>
  )
}

/** まきぐるま: ハンドル を もって まわす。ベルト で いとまき の じく を まわす */
function Wheel({ t }: SceneProps) {
  const a = turnsAt(t) * 360
  const [kx, ky] = knobAt(t)
  const [wx, wy] = WHEEL
  const py = 60.8 + SPOOL_DY
  return (
    <>
      {/* ベルト */}
      <path d={`M${wx} ${wy - WHEEL_R + 0.4} L${SPINDLE_X} ${py - 1.4}`} stroke="#4a4036" strokeWidth="0.9" fill="none" />
      <path d={`M${wx} ${wy + WHEEL_R - 0.4} L${SPINDLE_X} ${py + 1.4}`} stroke="#4a4036" strokeWidth="0.9" fill="none" />
      {/* ささえ */}
      <rect x={wx - 1} y={wy} width="2" height={TABLE_Y - wy} fill={WOOD_DARK} />
      <circle cx={wx} cy={wy} r={WHEEL_R} fill={WOOD} />
      <circle cx={wx} cy={wy} r={WHEEL_R - 1.6} fill={WOOD_DARK} opacity="0.55" />
      <Layer origin={[wx, wy]} rotate={a}>
        {[0, 45, 90, 135].map((deg) => (
          <rect key={deg} x={wx - WHEEL_R + 1.2} y={wy - 0.6} width={(WHEEL_R - 1.2) * 2} height="1.2" rx="0.5" fill={WOOD} transform={`rotate(${deg} ${wx} ${wy})`} />
        ))}
      </Layer>
      <circle cx={wx} cy={wy} r="1.6" fill={METAL} />
      {/* ハンドル */}
      <circle cx={kx} cy={ky} r="1.9" fill={WOOD_DARK} />
      <circle cx={kx - 0.5} cy={ky - 0.5} r="0.8" fill="#ffffff" opacity="0.3" />
    </>
  )
}

/** いと玉 と、いと玉 から いとまき へ のびる いと。まくほど いと玉 は こまくなる */
function BallAndThread({ t }: SceneProps) {
  const fill = fillAt(t)
  const r = 6.6 - 3.4 * (fill - 0.06)
  const hw = 4 + 19 * fill
  const slack = 1 - movingAt(t)
  const startX = BALL[0] - r * 0.8
  const startY = BALL[1] - r * 0.6
  const endX = SPINDLE_X + hw
  const endY = 43 + SPOOL_DY
  // ぴんと はる ときは まっすぐ、とまると たるんで 下がる
  const ctrlY = (startY + endY) / 2 + 2 + slack * 9
  return (
    <>
      <path d={`M${startX} ${startY} Q${(startX + endX) / 2} ${ctrlY} ${endX} ${endY}`} stroke={THREAD} strokeWidth="0.9" fill="none" strokeLinecap="round" />
      <circle cx={BALL[0]} cy={BALL[1] + 6.6 - r} r={r} fill={THREAD} />
      <path d={`M${BALL[0] - r * 0.7} ${BALL[1] + 6.6 - r - 1} q${r * 0.7} ${r * 0.5} ${r * 1.4} -0.4 M${BALL[0] - r * 0.5} ${BALL[1] + 6.6 - r + 1.8} q${r * 0.5} ${r * 0.4} ${r} -0.2`} stroke={THREAD_DARK} strokeWidth="0.7" fill="none" strokeLinecap="round" />
      <circle cx={BALL[0] - r * 0.3} cy={BALL[1] + 6.6 - r - r * 0.35} r={r * 0.22} fill="#ffffff" opacity="0.35" />
    </>
  )
}

/** ちょうちょ: 右から ひらひら とんできて、まわりを とび、左上へ いってしまう */
function Flutter({ t }: SceneProps) {
  if (t < FLY[0] || t > FLY[1]) return null
  const go = span(t, 4.5, FLY[1])
  const x = mix(t, FLY[0], 4.5, 112, 46, easeOut) - go * 38
  const y = mix(t, FLY[0], 4.5, 10, 24, easeInOut) - go * 28 + Math.sin(t * 7) * 2.2
  return <Butterfly x={x} y={y} t={t} />
}

/** 女の子: 場所・かっこう・気持ち */
function girlAt(t: number) {
  const w = walk(t, { from: -12, to: CHILD_X, start: WALK_FROM, end: WALK_TO, build: 'child', height: CHILD_HEIGHT })
  const look = LOOKS.girl
  const turning = t >= WALK_TO
  const distracted = during(t, FLY[0] + 0.15, 4.9, 0.25)
  const hand = knobAt(t)
  const hang = { swing: 3, bend: 8 }
  const grip = span(t, WALK_TO, WALK_TO + 0.35, easeInOut)
  const effort = span(t, TURN2[0] - 0.2, TURN2[0] + 0.3)
  const pose: PersonPose = turning
    ? {
        leftArm: mixLimb(hang, { to: hand }, grip),
        rightArm: mixLimb(hang, { swing: 28, bend: 34 }, grip),
        torso: 3 + effort * 5 - distracted * 6,
        head: 4 + effort * 4 - distracted * 14,
      }
    : w.pose
  const face = t < WALK_TO ? 'normal' : t >= 6.4 ? 'joy' : t >= 4.9 ? 'strain' : t >= FLY[0] + 0.1 ? (t < 4.6 ? 'surprised' : 'worried') : 'smile'
  return { ...w, y: GROUND, pose, face, look, gazeY: -distracted * 0.9 } as const
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const girl = girlAt(t)
  const head = personRig({ ...girl, build: 'child', height: CHILD_HEIGHT }).world.head
  const set = span(t, 0, 0.55, backOut)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const sweat = during(t, TURN2[0] + 0.5, TURN2[1], 0.2)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Room floor={80} window={null} />
        <Layer opacity={Math.min(1, set)}>
          <TableTop />
        </Layer>
        <Layer scale={Math.max(0, set)} origin={[SPINDLE_X, TABLE_Y]}>
          <Spool t={t} />
          <Wheel t={t} />
          <BallAndThread t={t} />
        </Layer>
        <Flutter t={t} />
        <Person {...girl} build="child" height={CHILD_HEIGHT} />
        <Notice x={head[0] + 1} y={head[1] - 6} r={4} show={during(t, FLY[0] + 0.1, FLY[0] + 0.8, 0.15)} dir={1} />
        <Sweat t={t} x={head[0] - 6} y={head[1] - 4} show={sweat} dir={-1} />
        <Hearts t={t} x={head[0] + 4} y={head[1] - 9} show={during(t, 6.5, INK + 0.3, 0.2)} />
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
    { at: 0, label: 'つくえに いとまき と まきぐるま', sound: 'pop' },
    { at: WALK_FROM, label: '女の子が あるいてくる' },
    { at: TURN1[0], label: 'ハンドルを くるくる', sound: 'pop' },
    { at: FLY[0], label: 'ちょうちょ に 気が それる' },
    { at: TURN2[0], label: 'ぐっと 力を 入れて、それ ひとすじ' },
    { at: 6.4, label: 'いとが いっぱいに まけた' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '専 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
