/*
 * 展(てん): 大きな ぬのを ぴんと ひろげて、絵を かざる。
 *
 * ほね(画と絵の対応)  ※ 分けない字。ひとつの 絵として 描く
 *   1・2画目   … いちばん うえの ぬのを かけた なわ(ぬのの うえの ふち)
 *   3画目(ノ) … ひだりの はしら(ぬのの いっぽうの はし)
 *   4〜7画目   … ぬのの おもてに ならべた 絵(よこの ならび と たての ならび)
 *   8〜10画目  … ぬのの したで、ぬのを ひっぱった 子 の すがた
 *   (字の 画は 絵の 大まかな 場所 に そろえる だけ。ぴったり 重ならなくて よい)
 *
 * ながれ
 *   はしらが たつ → 女の子が まるめた ぬのを かかえて、よいしょ と あるいてくる
 *   → ぬのを ひだりの はしらに かけて、はしを もって ぐいぐい みぎへ ひっぱる(ぬのが ひろがる)
 *   → みぎの はしらに むすんで ぴん! ほっと ひといき
 *   → ひだりへ もどりながら、かいた 絵を 1まい ずつ ぬのに はっていく
 *   → ぜんぶ はれて、りょうてを あげて 大よろこび → ほね が ひかって、絵が うすくなり、字「展」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, LOOKS, mixLimb, PALETTE, Person, Sigh, Sweat, turnAround, walk, holdPose, type PersonProps } from '../sceneFigures'

const CHAR = '展'

/** くぎり の時間(秒) */
const POLES = 0.6
const WALK_IN = 0.8
const ARRIVE = 2.3
const PULL = 3.1
const PULL_END = 5.0
const TURN = 5.6
const BACK = 5.9
const BACK_END = 7.5
const CHEER = 7.8
const INK = 8.6
const DONE = 11.2
const DURATION = 11.8

const GROUND = 96
const CHILD_HEIGHT = 44
/** はしら の x と、ぬのを かける なわ(うえの ふち)の y、ぬのの したの はし の y */
const POLE_L = 26
const POLE_R = 100
const ROPE_Y = 36
const CLOTH_BOTTOM = 64
/** 子が ぬのの はし を にぎる 高さ。子の かた より すこし 下 */
const GRIP_Y = 62
/** ひっぱる とき、手 は 体 より まえ(これだけ)に ある */
const GRIP_AHEAD = 9
/** はじめて ぬのを つかんだ(左の はしら に かけた)ときの、ぬのの よこはば */
const CLOTH_LEFT = POLE_L + 3
const CLOTH_RIGHT = POLE_R - 3
const CLOTH_COLOR = '#f7b2a6'
const CLOTH_SHADE = '#e48f82'
const ROLL_AT_POLE: readonly [number, number] = [CLOTH_LEFT, ROPE_Y + 7]

/** 絵を はる 4つの 場所(中心の x)と、はった ときの 子の 手の x */
const PICTURES = [76, 62, 48, 34] as const
const PICTURE_Y = 48
const PICTURE_W = 12
const PICTURE_H = 14

/** ぬのを ひっぱって いる あいだ(PULL〜PULL_END)の 子 */
const pullPlan = { from: 14, to: 88, start: PULL, end: PULL_END, build: 'child', height: CHILD_HEIGHT, step: CHILD_HEIGHT * 0.42 } as const
const backPlan = { from: 88, to: 46, start: BACK, end: BACK_END, build: 'child', height: CHILD_HEIGHT, step: CHILD_HEIGHT * 0.34 } as const
const inPlan = { from: -24, to: 14, start: WALK_IN, end: ARRIVE, build: 'child', height: CHILD_HEIGHT, step: CHILD_HEIGHT * 0.36, armSwing: 6 } as const

/** 子の ようす。ここで 場所・向き・ポーズ・顔を まとめて きめる(Person は JSX の 1か所 だけで 描く) */
function girlAt(t: number): PersonProps & { readonly roll: readonly [number, number] | null; readonly hand: number } {
  const look = LOOKS.girl
  // はじめ: まるめた ぬのを むねに かかえて あるいてくる
  if (t < PULL) {
    const w = walk(t, inPlan)
    const stand = { ...w, y: GROUND }
    const hold = holdPose(stand, 'chest', 13)
    const lift = span(t, ARRIVE + 0.1, PULL - 0.3, easeInOut)
    const rollAt: readonly [number, number] = [mix(t, ARRIVE + 0.1, PULL - 0.3, hold.at[0], ROLL_AT_POLE[0], easeInOut), mix(t, ARRIVE + 0.1, PULL - 0.3, hold.at[1], ROLL_AT_POLE[1], easeInOut)]
    // はしらに かけるとき、うでは まるめた ぬのと いっしょに 上へ のびる
    const lifting = lift > 0
    const pose = lifting ? { ...w.pose, leftArm: { to: [rollAt[0] + 1, rollAt[1] + 2] as const }, rightArm: { to: [rollAt[0] + 1, rollAt[1] + 2] as const }, head: -4 * lift } : { ...w.pose, ...hold.pose }
    return { ...stand, pose, face: 'worried', gaze: 0, roll: rollAt, hand: w.x + GRIP_AHEAD }
  }
  // ぬのを ひっぱって みぎへ
  if (t < TURN) {
    const w = walk(t, pullPlan)
    const grip = { to: [w.x + GRIP_AHEAD, GRIP_Y] as const }
    const done = t >= PULL_END
    return { ...w, y: GROUND, pose: { ...w.pose, leftArm: grip, rightArm: grip, torso: done ? 0 : 7 }, face: done ? 'smile' : 'strain', roll: null, hand: w.x + GRIP_AHEAD }
  }
  // ひだりへ もどりながら、絵を はる
  if (t < CHEER - 0.2) {
    const w = walk(t, backPlan)
    const turn = turnAround(t, TURN, 'right', 'left')
    const reach = span(t, BACK - 0.05, BACK + 0.3, easeOut)
    // 手は かおの まえを さけて、あたまより ずっと まえ(ひだり)の 高い ところへ
    const pin = { to: [w.x - 12, 56] as const }
    const hang = { swing: 6, bend: 10 }
    const arm = mixLimb(hang, pin, reach)
    return { ...w, ...turn, y: GROUND, pose: { ...w.pose, leftArm: arm, rightArm: arm }, face: 'smile', roll: null, hand: w.x - 12 }
  }
  // ぜんぶ はれた。こちらを むいて 大よろこび
  const turn = turnAround(t, CHEER - 0.2, 'left', 'front')
  const jump = Math.abs(wave(t - CHEER, 0.5)) * 2.6 * during(t, CHEER + 0.2, DONE, 0.15)
  const banzai = span(t, CHEER, CHEER + 0.4, backOut)
  const pose = { leftArm: mixLimb({ swing: 6, bend: 10 }, { swing: 140, bend: 10 }, banzai), rightArm: mixLimb({ swing: 6, bend: 10 }, { swing: 140, bend: 12 }, banzai) }
  return { facing: turn.facing, squash: turn.squash, x: backPlan.to, y: GROUND, build: 'child', height: CHILD_HEIGHT, look, pose, face: 'joy', lift: jump, roll: null, hand: backPlan.to - 12 }
}

/** まるめた ぬの(よこから 見た まきもの) */
function Roll({ at }: { readonly at: readonly [number, number] }) {
  return (
    <g transform={`translate(${at[0]} ${at[1]})`}>
      <rect x="-7" y="-3.4" width="14" height="6.8" rx="3.4" fill={CLOTH_COLOR} />
      <path d="M-7 0 h14" stroke={CLOTH_SHADE} strokeWidth="0.9" />
      <ellipse cx="6.4" cy="0" rx="1.9" ry="3.2" fill={CLOTH_SHADE} />
      <ellipse cx="6.4" cy="0" rx="0.7" ry="1.3" fill="#fbd8d0" />
    </g>
  )
}

/** ふたつの はしら と、なわ。さいしょに ぽん と たつ */
function Poles({ t }: SceneProps) {
  const grow = span(t, 0.05, POLES, backOut)
  return (
    <>
      {[POLE_L, POLE_R].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="97.4" rx={5 * grow} ry="1.6" fill="#000000" opacity="0.1" />
          <Layer scaleY={Math.max(0, grow)} origin={[x, GROUND + 1]}>
            <rect x={x - 2} y={ROPE_Y - 4} width="4" height={GROUND - ROPE_Y + 5} rx="1.6" fill={PALETTE.bark} />
            <rect x={x - 0.6} y={ROPE_Y} width="1.1" height="52" fill={PALETTE.barkDark} opacity="0.4" />
            <circle cx={x} cy={ROPE_Y - 4} r="2.6" fill={PALETTE.bark} />
          </Layer>
        </g>
      ))}
    </>
  )
}

/** ぬのの まんなか(ひだり から みぎの はし まで)。はし が ひっぱられる ほど ぴんと する */
function Cloth({ t, hand }: { readonly t: number; readonly hand: number }) {
  const show = span(t, PULL - 0.35, PULL - 0.1)
  if (show <= 0) return null
  const right = Math.min(CLOTH_RIGHT, Math.max(CLOTH_LEFT + 4, hand))
  const taut = span(right, CLOTH_LEFT + 20, CLOTH_RIGHT, easeInOut)
  // ぴんと ひっぱった しゅんかん、ぬのが ぷるっと ふるえる
  const twang = during(t, PULL_END - 0.1, PULL_END + 0.7, 0.1) * Math.sin((t - PULL_END) * 30) * 0.7
  const slack = (1 - taut) * 3.4 + Math.abs(twang)
  const steps = 14
  const bottom: string[] = []
  for (let i = steps; i >= 0; i--) {
    const u = i / steps
    const x = CLOTH_LEFT + (right - CLOTH_LEFT) * u
    const y = CLOTH_BOTTOM + Math.sin(u * Math.PI * 4 + t * 3) * slack * 0.7 - slack * 0.4 * (1 - u)
    bottom.push(`L${x.toFixed(2)} ${y.toFixed(2)}`)
  }
  const d = `M${CLOTH_LEFT} ${ROPE_Y} L${right.toFixed(2)} ${ROPE_Y} ${bottom.join(' ')} Z`
  // たるんで いる あいだは、たてに ひだ が 入る
  const spacing = 3.2 + taut * 6
  const folds: number[] = []
  for (let x = CLOTH_LEFT + spacing; x < right - 2; x += spacing) folds.push(x)
  return (
    <g opacity={show}>
      <path d={d} fill={CLOTH_COLOR} />
      {folds.map((x, i) => (
        <path key={i} d={`M${x.toFixed(2)} ${ROPE_Y + 1} Q${(x + (i % 2 ? 1.4 : -1.4) * (1 - taut)).toFixed(2)} ${(ROPE_Y + 16).toFixed(2)} ${x.toFixed(2)} ${(CLOTH_BOTTOM - 2 * slack * 0.3).toFixed(2)}`} fill="none" stroke={CLOTH_SHADE} strokeWidth="0.9" opacity={0.75 * (1 - taut * 0.7)} strokeLinecap="round" />
      ))}
      {/* うえの ふち は なわ に とおして ある */}
      <path d={`M${CLOTH_LEFT} ${ROPE_Y} L${right.toFixed(2)} ${ROPE_Y}`} stroke={CLOTH_SHADE} strokeWidth="1.6" strokeLinecap="round" />
      <path d={`M${POLE_L} ${ROPE_Y} L${POLE_R} ${ROPE_Y}`} stroke="#8a6a4a" strokeWidth="0.7" opacity={taut} />
    </g>
  )
}

/** みぎの はしらに ぬのを むすんだ ところ(ひも) */
function Knot({ t }: SceneProps) {
  const p = span(t, PULL_END, PULL_END + 0.3, backOut)
  if (p <= 0) return null
  return (
    <g transform={`translate(${CLOTH_RIGHT + 0.5} ${CLOTH_BOTTOM - 1}) scale(${Math.max(0, p)})`}>
      <path d="M-1.5 -1 L2.2 -0.4" stroke="#c9453f" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M0 0 q-1.6 2.6 -0.4 3.6 M0.8 0 q1.8 2.2 1.2 3.4" fill="none" stroke="#c9453f" strokeWidth="1" strokeLinecap="round" />
    </g>
  )
}

/** ぬのに はる 絵。わく の 中に 小さな 絵(なか みは 4しゅるい) */
function Picture({ kind, cx, scale }: { readonly kind: number; readonly cx: number; readonly scale: number }) {
  if (scale <= 0) return null
  const w = PICTURE_W
  const h = PICTURE_H
  return (
    <g transform={`translate(${cx} ${PICTURE_Y}) scale(${scale})`}>
      <rect x={-w / 2 - 0.4} y={-h / 2 + 0.5} width={w + 0.8} height={h + 0.8} rx="1" fill="#000000" opacity="0.12" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx="1" fill="#fffaf0" stroke="#e3d6bc" strokeWidth="0.5" />
      {kind === 0 && (
        <>
          <circle cx="2" cy="-3" r="2.4" fill="#ffd24a" />
          <path d="M-6 6.4 Q-2 -1 2 1 Q5 2.4 6 6.4 Z" fill={PALETTE.leaf} />
        </>
      )}
      {kind === 1 && (
        <>
          <rect x="-3.6" y="-0.6" width="7.2" height="5.8" fill="#f4c08a" />
          <path d="M-5 -0.4 L0 -5 L5 -0.4 Z" fill="#d9625a" />
          <rect x="-0.9" y="2" width="1.8" height="3.2" fill="#8c5b3c" />
        </>
      )}
      {kind === 2 && (
        <>
          <path d="M0 6.2 V0.4" stroke={PALETTE.leafDark} strokeWidth="0.9" />
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx="0" cy="-3" rx="1.5" ry="2.1" fill="#f27ca0" transform={`translate(0 2.6) rotate(${a})`} />
          ))}
          <circle cx="0" cy="-0.4" r="1.2" fill="#ffd24a" />
        </>
      )}
      {kind === 3 && (
        <>
          <ellipse cx="-0.4" cy="0" rx="4.2" ry="2.6" fill="#5aa6e0" />
          <path d="M3.4 0 L6.2 -2.4 V2.4 Z" fill="#5aa6e0" />
          <circle cx="-2.4" cy="-0.6" r="0.55" fill="#2c3e50" />
        </>
      )}
      <circle cx="0" cy={-h / 2 + 0.4} r="0.9" fill="#c9453f" />
    </g>
  )
}

/** 絵が 1まい ずつ ぽん と はられる。子の 手が ついた とき */
function Pictures({ t, hand }: { readonly t: number; readonly hand: number }) {
  return (
    <>
      {PICTURES.map((cx, i) => {
        // 手が えの まんなか に ちかづく ほど 0 → 1(ひだりへ すすむので 引き算)
        const near = Math.min(1, Math.max(0, (cx + 5 - hand) / 6))
        const arrived = t >= BACK
        const scale = arrived ? Math.max(0, backOut(Math.min(near, span(t, BACK + 0.1, BACK + 0.4)))) : 0
        return <Picture key={cx} kind={i} cx={cx} scale={t >= BACK_END ? 1 : scale} />
      })}
    </>
  )
}

/** ぬのを ひっぱる あいだ、ほこりが ちいさく たつ */
function Puffs({ t, x }: { readonly t: number; readonly x: number }) {
  const show = during(t, PULL + 0.2, PULL_END, 0.2)
  if (show <= 0) return null
  return (
    <g opacity={show * 0.7} fill="#ffffff">
      {[0, 0.5].map((offset) => {
        const p = (((t - PULL + offset) % 1) + 1) % 1
        return <circle key={offset} cx={x - 9 - p * 5} cy={GROUND - 1 - p * 3} r={0.8 + p * 1.6} opacity={1 - p} />
      })}
    </g>
  )
}

/** はしらの てっぺんに 小鳥。ぬのを かけに くると とんでいく */
function PoleBird({ t }: SceneProps) {
  const go = span(t, ARRIVE + 0.4, ARRIVE + 1.4, easeOut)
  if (t < POLES) return null
  if (go >= 1) return null
  return <Bird x={POLE_R - 1 + go * 16} y={ROPE_Y - 9 - go * 16} t={t} flying={go > 0} facing={go > 0 ? 'right' : 'left'} size={0.9} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const girl = girlAt(t)
  const { roll, hand, ...person } = girl
  const head = [person.x - 2, GROUND - CHILD_HEIGHT - 4] as const
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const clothHand = t < PULL ? CLOTH_LEFT + 14 : t < TURN ? hand : CLOTH_RIGHT
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[96, 12]} />
        <Poles t={t} />
        <PoleBird t={t} />
        <Cloth t={t} hand={clothHand} />
        <Knot t={t} />
        <Pictures t={t} hand={hand} />
        <Puffs t={t} x={person.x} />
        <Layer opacity={span(t, WALK_IN - 0.2, WALK_IN + 0.1)}>
          <Person {...person} look={LOOKS.girl} held={t < ARRIVE + 0.1 && roll ? <Roll at={roll} /> : undefined} />
          {roll && t >= ARRIVE + 0.1 && t < PULL - 0.05 ? <Roll at={roll} /> : null}
          <Sweat t={t} x={head[0] - 4} y={head[1]} show={during(t, PULL + 0.3, PULL_END, 0.2)} />
          <Sigh x={head[0] - 4} y={head[1] + 8} p={span(t, PULL_END + 0.1, PULL_END + 0.6, easeOut)} show={during(t, PULL_END + 0.1, PULL_END + 0.7, 0.15)} />
          <Hearts t={t} x={person.x} y={GROUND - CHILD_HEIGHT - 6} show={during(t, CHEER + 0.3, INK, 0.2)} />
        </Layer>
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
    { at: 0, label: 'はしらが たつ', sound: 'pop' },
    { at: WALK_IN, label: '女の子が まるめた ぬのを かかえてくる' },
    { at: PULL, label: 'ぬのを ぐいぐい ひっぱって ひろげる', sound: 'pop' },
    { at: PULL_END, label: 'ぴん! ほっと ひといき', sound: 'pop' },
    { at: BACK, label: '絵を 1まい ずつ はっていく' },
    { at: CHEER, label: 'できた! 大よろこび', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '展 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
