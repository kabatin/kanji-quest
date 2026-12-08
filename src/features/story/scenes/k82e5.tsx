/*
 * 若(わかい): はるの のはら。めを だした ばかりの わかい くさを、みぎてで つむ。
 *
 * ほね(画と絵の対応)
 *   1〜3画目(艹) … 手に もった わかい くさの たば(よこの 1本 と、ぴょこんと たった 2本の め)
 *                    さいごに 手を たかく あげて、たばを みせる
 *   4・5画目     … みぎ(右)の ほね。つむ ほうの うで(ななめ)と、のばした からだの すじ
 *   6〜8画目(口) … つんだ くさを いれる かご(口)のかたち。くさむらの 足もと あたり
 *
 * ながれ
 *   はるの のはらに めが ぽこぽこ でる → 女の子が あるいてくる → めを みつけて「はっ」
 *   → しゃがんで みぎてで 1本ずつ つむ(ぷちっ)→ 立って たばを たかく あげて にっこり
 *   → ほね が ひかって、絵が うすくなり、字「若」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Butterfly, Flower, Hearts, LOOKS, mixPose, Notice, PALETTE, Person, personRig, posture, Tuft, walk, type PersonPose } from '../sceneFigures'

const CHAR = '若'

/** くぎり の時間(秒) */
const WALK_START = 0.9
const WALK_END = 3.1
const SQUAT = 3.6
/** つみはじめ。1本 0.5秒 */
const PLUCK = 4.4
const PLUCK_EACH = 0.5
const STAND = 6.1
const INK = 7.8
const DONE = 10.6
const DURATION = 11.4

const GROUND = 96
const HEIGHT = 44
/** 女の子が しゃがむ ばしょ(こし の x) */
const KID_X = 62
/** めの x(左から) */
const SPROUT_X: readonly number[] = [36, 41, 46]
/** 手の ふだんの いち(しゃがんだ まま、ひざの まえ) */
const HAND_REST: readonly [number, number] = [47, 88]
/** 立って たばを みせる ときの 手の いち */
const HAND_UP: readonly [number, number] = [38, 46]

const SPROUT = '#9ad66b'
const SPROUT_DARK = '#6fb84c'

/** のはらに ちらばる、小さな はっぱ と 花(はじめに ぽこぽこ でる) */
function Spring({ t }: SceneProps) {
  return (
    <>
      {[10, 22, 78, 90, 100].map((x, i) => (
        <Tuft key={x} x={x} y={GROUND + 1.5 + (i % 2) * 1.5} color={PALETTE.leafLight} size={0.9 + (i % 3) * 0.2} />
      ))}
      <Flower x={84} y={GROUND + 1} color="#f6c34a" grow={span(t, 0.3, 0.9)} sway={wave(t, 2.6) * 4} size={0.8} />
      <Flower x={16} y={GROUND + 1.5} color="#f07f9e" grow={span(t, 0.5, 1.1)} sway={wave(t, 2.9) * 4} size={0.8} />
    </>
  )
}

/** めを だした ばかりの わかい くさ。ぷっくりした 2まいの ふたば */
function Shoot({ x, y, grow, tilt = 0 }: { readonly x: number; readonly y: number; readonly grow: number; readonly tilt?: number }) {
  const g = Math.max(0, grow)
  if (g <= 0) return null
  return (
    <Layer x={x} y={y} scale={g} rotate={tilt} origin={[0, 0]}>
      <path d="M0 0 Q-0.5 -4 0 -7.4" fill="none" stroke={SPROUT_DARK} strokeWidth="1.2" strokeLinecap="round" />
      <path d="M0 -6.6 Q-5.2 -8 -5.6 -12.4 Q-1 -12 0 -6.6 Z" fill={SPROUT} />
      <path d="M0 -6.6 Q5.2 -8 5.6 -12.4 Q1 -12 0 -6.6 Z" fill="#b5e48a" />
    </Layer>
  )
}

/** つむ 手の いち(1本ずつ。したへ のばして、ぷちっと ぬいて ひきもどす) */
function handAt(t: number): readonly [number, number] {
  const idx = Math.min(2, Math.max(0, Math.floor((t - PLUCK) / PLUCK_EACH)))
  const u = span(t, PLUCK + idx * PLUCK_EACH, PLUCK + (idx + 1) * PLUCK_EACH)
  if (t < PLUCK) return HAND_REST
  const target: readonly [number, number] = [SPROUT_X[idx] + 2, GROUND - 6]
  // 0〜0.4: のばす  0.4〜1: ぬいて もどる
  const k = u < 0.4 ? easeOut(u / 0.4) : 1 - easeInOut((u - 0.4) / 0.6)
  return [mix(k, 0, 1, HAND_REST[0], target[0]), mix(k, 0, 1, HAND_REST[1], target[1])]
}

/** いくつ つんだか(0〜3)。ぬく しゅんかん(u = 0.4)で ふえる */
function pickedCount(t: number): number {
  return SPROUT_X.reduce((n, _, i) => n + (t >= PLUCK + i * PLUCK_EACH + PLUCK_EACH * 0.4 ? 1 : 0), 0)
}

/** 女の子の ばしょ と かっこう */
function kidAt(t: number) {
  const w = walk(t, { from: 128, to: KID_X, start: WALK_START, end: WALK_END, build: 'child', height: HEIGHT, step: 9 })
  const stand: PersonPose = posture('stand', 'left')
  const hand = handAt(t)
  const squat: PersonPose = { ...posture('squat', 'left'), rightArm: { to: [hand[0], hand[1]] } }
  const rise = span(t, STAND, STAND + 0.6, easeInOut)
  const up: PersonPose = { ...posture('stand', 'left'), rightArm: { to: [HAND_UP[0], HAND_UP[1]] }, head: -6 }
  const down = mixPose(stand, squat, span(t, SQUAT, SQUAT + 0.5, easeInOut))
  const pose: PersonPose = t < WALK_END ? w.pose : t < STAND ? down : mixPose(squat, up, rise)
  const face = t < 2.6 ? 'normal' : t < PLUCK ? 'surprised' : t < STAND ? 'smile' : 'joy'
  const lift = t >= STAND + 0.6 ? Math.max(0, Math.sin(span(t, STAND + 0.7, STAND + 1.2) * Math.PI)) * 1.6 : 0
  return { ...w, y: GROUND, pose, face, lift } as const
}

/** 手に もった わかい くさの たば。2本の め と 1本 よこに のびた め(艹 の かたち) */
function Bundle({ x, y, n, show }: { readonly x: number; readonly y: number; readonly n: number; readonly show: number }) {
  if (n <= 0 || show <= 0) return null
  const tilts = [0, -26, 24]
  const off = [0, -2.6, 2.4]
  return (
    <g opacity={show}>
      {tilts.slice(0, n).map((tilt, i) => (
        <Shoot key={i} x={x + off[i]} y={y + 1.5} grow={1} tilt={tilt} />
      ))}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const kid = kidAt(t)
  const rig = personRig({ ...kid, build: "child" })
  const hand = rig.world.arms.right.end
  const head = rig.world.head
  const n = pickedCount(t)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Spring t={t} />
        {/* めが ぽこぽこ でる。つまれた めは きえる */}
        {SPROUT_X.map((x, i) => {
          const pulled = t >= PLUCK + i * PLUCK_EACH + PLUCK_EACH * 0.4
          return pulled ? null : <Shoot key={x} x={x} y={GROUND + 1} grow={backOut(span(t, 0.4 + i * 0.25, 1.0 + i * 0.25))} tilt={wave(t, 2.4 + i * 0.3) * 3} />
        })}
        <Layer opacity={span(t, WALK_START - 0.1, WALK_START + 0.2)}>
          <Person {...kid} build="child" look={LOOKS.girl} />
          <Bundle x={hand[0]} y={hand[1] - 1} n={n} show={1} />
          <Notice x={head[0] - 4} y={head[1] - 12} r={4} show={during(t, WALK_END - 0.2, SQUAT + 0.2, 0.15)} />
          <Hearts t={t} x={head[0] - 8} y={head[1] - 10} show={during(t, STAND + 0.9, INK - 0.1, 0.3)} />
        </Layer>
        <Butterfly x={92 - span(t, 4, 7) * 18 + Math.sin(t * 2.2) * 3} y={46 + Math.sin(t * 1.7) * 4} t={t} />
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
    { at: 0, label: 'はるの のはらに めが でる', sound: 'pop' },
    { at: WALK_START, label: '女の子が あるいてくる' },
    { at: WALK_END - 0.2, label: 'めを みつけて「はっ」', sound: 'pop' },
    { at: PLUCK, label: 'みぎてで 1本ずつ つむ', sound: 'pop' },
    { at: STAND, label: '立って、わかい くさを みせる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '若 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
