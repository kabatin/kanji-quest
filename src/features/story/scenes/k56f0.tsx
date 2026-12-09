/*
 * 困(こまる): かべで かこまれた へやの 中で、木が のびて えだ が かべに ごつん。こまる。
 *
 * ほね(画と絵の対応)
 *   1画目(左) … へやの 左の かべ
 *   2画目(上と右) … てんじょう と 右の かべ
 *   7画目(下) … ゆか
 *   4画目(丨)  … 木の みき(てんじょう の すぐ下 まで のびる)
 *   3画目(一)  … 木の よこに のびた えだ(左右 とも かべ の ちかく)
 *   5・6画目   … 左右に たれた えだ
 *
 * ながれ
 *   おんしつ の 子どもが 小さな 芽に 水を やる → ぐんぐん のびて、うれしい
 *   → えだ が かべや てんじょう に ごつん → 子どもは あたまを かかえて こまる
 *   → ほね が ひかって、絵が うすくなり、字「困」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Dust, LOOKS, mixLimb, PALETTE, Person, personRig, Question, Sigh, Sweat, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '困'

/** くぎり の時間(秒) */
const WATER = 1.0
const GROW_END = 3.2
const HIT = 4.5
const WORRY = 4.9
const INK = 7.6
const DONE = 10.4
const DURATION = 11

const GROUND = 90.6
const KID_X = 37
const TRUNK_X = 54.4
const TRUNK_BASE = 90.6
const WALL_STONE = '#b9b2a6'
const WALL_SHADE = '#9c958a'
const ROOM_WALL = '#fdf3dc'
const ROOM_FLOOR = '#e8cf9f'

/** 木の しげみ の 場所(みき・えだ の 先)と、あたる かべ の むき */
const LEAF_SPOTS: readonly { readonly x: number; readonly y: number; readonly r: number; readonly push: readonly [number, number]; readonly from: number }[] = [
  { x: TRUNK_X, y: 25.5, r: 9, push: [0, -1], from: 0.0 },
  { x: 30.6, y: 41, r: 9.4, push: [-1, 0], from: 0.2 },
  { x: 78, y: 38.5, r: 9.4, push: [1, 0], from: 0.25 },
  { x: 31, y: 73.6, r: 8, push: [-1, 0], from: 0.55 },
  { x: 78.6, y: 70, r: 8, push: [1, 0], from: 0.6 },
]

/** かべの ゆれ(ごつん の あと すぐ おさまる) */
function wallShake(t: number): number {
  const s = t - HIT
  if (s < 0 || s > 0.7) return 0
  return Math.sin(s * 46) * Math.exp(-s * 6) * 0.9
}

function Room({ t }: SceneProps) {
  const open = span(t, 0, 0.7, easeOut)
  const shake = wallShake(t)
  return (
    <Layer opacity={open} x={shake}>
      <rect x="21" y="17" width="69" height="75" fill={ROOM_WALL} />
      <rect x="21" y="86" width="69" height="6.4" fill={ROOM_FLOOR} />
      {/* かべ(1・2・7画目) */}
      <Bone char={CHAR} n={1} color={WALL_STONE} width={4.6} />
      <Bone char={CHAR} n={2} color={WALL_STONE} width={4.6} />
      <Bone char={CHAR} n={7} color={WALL_SHADE} width={4.6} />
    </Layer>
  )
}

/** 木の みき・えだ・しげみ。のびきると かべに とどく */
function Tree({ t }: SceneProps) {
  const trunk = span(t, WATER + 0.2, GROW_END, easeInOut)
  const sprout = span(t, 0.7, 1.2, backOut)
  const arm3 = span(t, 3.0, 4.4, easeOut)
  const arm56 = span(t, 3.3, 4.45, easeOut)
  const sway = wave(t, 3.2) * 0.8
  const hitPulse = Math.max(0, wallShake(t))
  return (
    <Layer rotate={sway * 0.3} origin={[TRUNK_X, TRUNK_BASE]}>
      <Layer scaleY={Math.max(0.0001, trunk) * (1 - 0.001)} origin={[TRUNK_X, TRUNK_BASE]} opacity={trunk > 0.02 ? 1 : 0}>
        <Bone char={CHAR} n={4} color={PALETTE.bark} width={6.4} />
      </Layer>
      <Layer scaleX={arm3} origin={[TRUNK_X, 41]} opacity={arm3 > 0.02 ? 1 : 0}>
        <Bone char={CHAR} n={3} color={PALETTE.bark} width={4.6} />
      </Layer>
      <Layer scale={arm56} origin={[TRUNK_X, 41.5]} opacity={arm56 > 0.02 ? 1 : 0}>
        <Bone char={CHAR} n={5} color={PALETTE.bark} width={4.4} />
        <Bone char={CHAR} n={6} color={PALETTE.bark} width={4.4} />
      </Layer>
      {/* 芽(はじめ だけ) */}
      <Layer scale={sprout * (1 - span(t, WATER + 0.6, WATER + 1.0))} origin={[TRUNK_X, TRUNK_BASE]}>
        <path d={`M${TRUNK_X} ${TRUNK_BASE} q0 -4 0 -6`} stroke={PALETTE.leafDark} strokeWidth="1.2" fill="none" strokeLinecap="round" />
        <ellipse cx={TRUNK_X - 2.2} cy={TRUNK_BASE - 6.6} rx="2.4" ry="1.4" fill={PALETTE.leaf} transform={`rotate(-25 ${TRUNK_X - 2.2} ${TRUNK_BASE - 6.6})`} />
        <ellipse cx={TRUNK_X + 2.2} cy={TRUNK_BASE - 6.6} rx="2.4" ry="1.4" fill={PALETTE.leaf} transform={`rotate(25 ${TRUNK_X + 2.2} ${TRUNK_BASE - 6.6})`} />
      </Layer>
      {LEAF_SPOTS.map((s, i) => {
        const grow = span(t, 3.0 + s.from * 1.2, 4.3 + s.from * 0.4, backOut)
        if (grow <= 0) return null
        const g = Math.max(0, grow)
        // かべに あたった しげみ は、かべがわ に つぶれて すこし おし返される
        const squash = hitPulse * 1.2
        return (
          <Layer key={i} x={s.push[0] * -squash} y={s.push[1] * -squash} scale={g} origin={[s.x, s.y]}>
            <circle cx={s.x} cy={s.y} r={s.r} fill={PALETTE.leafDark} />
            <circle cx={s.x - s.r * 0.18} cy={s.y - s.r * 0.22} r={s.r * 0.72} fill={PALETTE.leaf} />
          </Layer>
        )
      })}
    </Layer>
  )
}

/** 水の しずく(子どもの じょうろ から 芽の ほうへ) */
function WaterDrops({ t, spout }: { readonly t: number; readonly spout: readonly [number, number] }) {
  const show = during(t, WATER + 0.2, GROW_END - 0.2, 0.15)
  if (show <= 0) return null
  return (
    <g opacity={show} fill={PALETTE.water}>
      {[0, 0.25, 0.5, 0.75].map((o) => {
        const p = (((t + o) % 1) + 1) % 1
        const x = spout[0] + p * (TRUNK_X - 1 - spout[0])
        const y = spout[1] + p * p * (TRUNK_BASE - 6 - spout[1])
        return <ellipse key={o} cx={x} cy={y} rx="0.9" ry="1.3" />
      })}
    </g>
  )
}

/** じょうろ(1回きり の 物 だから 場面で 描く) */
function Can({ x, y, tilt }: { readonly x: number; readonly y: number; readonly tilt: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
      <rect x="-4" y="-3.2" width="7" height="6" rx="1.4" fill="#e9884a" />
      <path d="M3 0 L8.4 -2.2 L8.4 -0.2 L3 2 Z" fill="#c96d34" />
      <path d="M-4 -1 q-3 0.4 -2.4 3.4" fill="none" stroke="#c96d34" strokeWidth="1" strokeLinecap="round" />
    </g>
  )
}

function kidProps(t: number): Placement & { readonly face: 'smile' | 'joy' | 'surprised' | 'worried'; readonly pose: PersonPose } {
  const base = { x: KID_X, y: GROUND, build: 'child' as const, facing: 'right' as const, look: LOOKS.girl }
  const watering = { to: [48, 66] as [number, number] }
  const worry = span(t, WORRY, WORRY + 0.5, easeInOut)
  const up = span(t, 2.4, 3.4, easeOut) * (1 - span(t, HIT - 0.2, HIT + 0.3))
  // あたま を かかえる(あたまの 横へ て を あげる)
  const headSpot = personRig({ ...base, pose: {} }).world.head
  const hold = { to: [headSpot[0] + 2, headSpot[1] - 3] as [number, number] }
  const arm = worry > 0 ? mixLimb(mixLimb({ swing: 20, bend: 25 }, hold, worry), mixLimb(hold, { to: [headSpot[0] + 3, headSpot[1] - 1] }, 0.5), 0.5 + 0.5 * wave(t, 0.8) * worry) : mixLimb({ swing: 6, bend: 14 }, watering, span(t, 0.6, 1.1, easeOut) * (1 - span(t, GROW_END - 0.2, GROW_END + 0.4)))
  const hit = span(t, HIT, HIT + 0.15) * (1 - span(t, HIT + 0.35, HIT + 0.5))
  const face = t < 2.6 ? 'smile' : t < HIT ? 'joy' : t < WORRY ? 'surprised' : 'worried'
  const pose: PersonPose = { leftArm: arm, rightArm: { swing: -8, bend: 14 }, head: -10 * up - hit * 4 + worry * 6, torso: -2 * up + worry * 3 }
  return { ...base, face, pose }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const kid = kidProps(t)
  const rig = personRig(kid)
  const hand = rig.world.arms.left.end
  const head = rig.world.head
  const watering = span(t, 0.6, 1.1) * (1 - span(t, GROW_END - 0.2, GROW_END + 0.4))
  const tilt = 10 + 35 * span(t, WATER, WATER + 0.3)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Bird x={112 - span(t, 0.3, 3.6) * 130} y={10 + Math.sin(t * 2) * 2} t={t} flying facing="left" />
        <Room t={t} />
        <Tree t={t} />
        <Layer opacity={span(t, 0.1, 0.5)}>
          <Person {...kid} />
          {watering > 0.01 ? (
            <>
              <Can x={hand[0] + 1} y={hand[1] - 1} tilt={tilt} />
              <WaterDrops t={t} spout={[hand[0] + 9, hand[1] + 1]} />
            </>
          ) : null}
          <Sweat t={t} x={head[0] - 4} y={head[1] - 6} show={during(t, WORRY + 0.3, INK, 0.2)} dir={-1} />
          <Sigh x={head[0] + 4} y={head[1] + 3} p={span(t, WORRY + 1.2, WORRY + 2.4, easeOut)} show={during(t, WORRY + 1.2, WORRY + 2.4, 0.2)} dir={1} />
          <Question x={head[0] + 7} y={head[1] - 10} show={during(t, WORRY + 0.5, INK - 0.2, 0.2)} t={t} />
        </Layer>
        <Dust x={22} y={41} p={span(t, HIT, HIT + 0.6)} reach={4} />
        <Dust x={88} y={39} p={span(t, HIT, HIT + 0.6)} reach={4} />
        <Dust x={TRUNK_X} y={19} p={span(t, HIT, HIT + 0.6)} reach={5} />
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
    { at: 0, label: 'かべで かこまれた へや', sound: 'pop' },
    { at: WATER, label: '芽に 水を やると、木が ぐんぐん のびる' },
    { at: HIT, label: 'えだ が かべに ごつん', sound: 'pop' },
    { at: WORRY, label: 'のばせなくて こまる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '困 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
