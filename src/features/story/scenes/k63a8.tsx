/*
 * 推(すい): 鳥の はねを 手に とって、「だれの かな?」と かんがえる。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目(扌) … 子どもの 手(はね を つまんで さしあげた うで)。3画目の ななめの 線が のばした うで
 *   4〜11画目(隹)   … 鳥 と とまり木。鳥の 絵は 字より 小さいので、ほね は「だいたい この あたり」
 *
 * ながれ
 *   のはらに、青い はねが ひらひら おちてくる → 女の子が あるいてきて 見つける
 *   → しゃがんで ひろい、立って 目の 高さで じっと 見る(「だれの かな?」)
 *   → さくの 上に 青い 小鳥が とんできて とまる → 「あっ!」 はねの 色と おなじ
 *   → 「きみの だったんだ!」 よろこんで はねを さしだす → ほね が ひかって、絵が うすくなり、字「推」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, LOOKS, mixLimb, mixPose, Notice, Person, personRig, posture, Question, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '推'

/** くぎり の時間(秒) */
const WALK_FROM = 0.7
const STOP = 2.5
const SQUAT_FROM = 2.9
const GRAB = 3.5
const RISE_FROM = 3.8
const LOOKING = 4.6
const BIRD_FROM = 5.0
const BIRD_LAND = 5.9
const JOY = 6.6
const INK = 7.8
const DONE = 10.9
const DURATION = 11.6

const GROUND = 96
const KID_X = 38
const KID_HEIGHT = 44
/** はねが おちて とまる ところ */
const FEATHER_REST: readonly [number, number] = [50, 95.2]
/** 立って 目の 高さで 見る ところ / 小鳥へ さしだす ところ */
const HOLD_UP: Limb = { to: [51, 63] }
const OFFER: Limb = { to: [55, 56] }
/** さく の 上の よこぼう(小鳥の とまり木) */
const RAIL_Y = 80
const FEATHER_BLUE = '#4f9be0'
const FEATHER_BLUE_DARK = '#2f6fb0'
const WOOD = '#a5764b'
const WOOD_DARK = '#8c5b3c'

type Pt = readonly [number, number]

/** 青い はね(まんなか が x, y。さきが rot の むき)。ほそい くき と、ふんわり した はね */
function Feather({ x, y, rot, size = 1 }: { readonly x: number; readonly y: number; readonly rot: number; readonly size?: number }) {
  return (
    <Layer x={x} y={y} rotate={rot} scale={size}>
      <path d="M-5.2 0 L-2.2 0" stroke="#e9dfc6" strokeWidth="0.7" strokeLinecap="round" />
      <path d="M-3 0 Q-1 -3.2 3 -2.6 Q6.4 -1.4 6.6 0 Q6.4 1.4 3 2.6 Q-1 3.2 -3 0 Z" fill={FEATHER_BLUE} />
      <path d="M-3 0 L6.2 0" stroke={FEATHER_BLUE_DARK} strokeWidth="0.5" strokeLinecap="round" />
      <path d="M0.4 0 L2.4 -2 M2.4 0 L4.4 -1.8 M0.4 0 L2.4 2 M2.4 0 L4.4 1.8" stroke={FEATHER_BLUE_DARK} strokeWidth="0.35" strokeLinecap="round" opacity="0.7" />
    </Layer>
  )
}

/** さく: よこぼう 1本 と はしら。小鳥の とまり木 */
function Fence({ t }: SceneProps) {
  const grow = span(t, 0.2, 0.8, backOut)
  return (
    <Layer scaleY={grow} origin={[80, 98]}>
      <rect x="62" y="82" width="38" height="2.6" rx="0.8" fill={WOOD_DARK} />
      <rect x="62" y={RAIL_Y} width="38" height="3" rx="1" fill={WOOD} />
      <rect x="66" y="78" width="4" height="20" rx="1" fill={WOOD} />
      <rect x="92" y="78" width="4" height="20" rx="1" fill={WOOD} />
      <rect x="66" y="78" width="1.4" height="20" rx="0.7" fill={WOOD_DARK} opacity="0.5" />
      <rect x="92" y="78" width="1.4" height="20" rx="0.7" fill={WOOD_DARK} opacity="0.5" />
    </Layer>
  )
}

/** はねの ようす。ひらひら おちる → じめん → 手の中 */
function featherAt(t: number, hand: Pt): { readonly x: number; readonly y: number; readonly rot: number } {
  const fall = span(t, 0.3, 2.3)
  const sway = Math.sin(fall * 7)
  const falling = { x: FEATHER_REST[0] + (1 - fall) * 6 * sway, y: mix(t, 0.3, 2.3, -6, FEATHER_REST[1]), rot: sway * 45 + 20 * (1 - fall) }
  const lying = { x: FEATHER_REST[0], y: FEATHER_REST[1], rot: -8 }
  const base = t < 2.3 ? falling : lying
  // 手に とったら、手先に ついて ゆく。むき は ななめ上へ
  const held = span(t, GRAB - 0.08, GRAB + 0.12)
  const toward = Math.min(1, held)
  const rot = base.rot + (-55 - base.rot) * toward
  // 小鳥に さしだす とき すこし ふる
  const shake = during(t, JOY + 0.2, DONE, 0.2) * wave(t, 0.5) * 8
  return { x: base.x + (hand[0] - base.x) * toward, y: base.y + (hand[1] - base.y) * toward, rot: rot + shake }
}

/** 子どもの 場所と かっこう */
function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: -14, to: KID_X, start: WALK_FROM, end: STOP, build: 'child', height: KID_HEIGHT })
  const squat = span(t, SQUAT_FROM, SQUAT_FROM + 0.45, easeInOut) * (1 - span(t, RISE_FROM, RISE_FROM + 0.5, easeInOut))
  const sit = mixPose(posture('stand', 'right'), posture('squat', 'right'), squat)
  const hang: Limb = { swing: 4, bend: 10 }
  // 手の うごき: たらす → はねへ → 目の 高さへ → 小鳥へ さしだす(うで は てまえの 左手)
  let arm = mixLimb(hang, { to: FEATHER_REST }, span(t, SQUAT_FROM + 0.1, GRAB, easeInOut))
  arm = mixLimb(arm, HOLD_UP, span(t, RISE_FROM + 0.1, LOOKING, easeInOut))
  arm = mixLimb(arm, OFFER, span(t, JOY, JOY + 0.5, easeOut))
  const far = mixLimb({ swing: -4, bend: 6 }, { swing: 55, bend: 20 }, span(t, JOY, JOY + 0.4, easeOut))
  const face = t >= JOY ? 'joy' : t >= BIRD_LAND + 0.1 ? 'surprised' : t >= LOOKING ? 'worried' : 'normal'
  const hop = during(t, JOY + 0.05, JOY + 0.7, 0.3)
  return {
    ...walking,
    y: GROUND,
    look: LOOKS.girl,
    face,
    lift: Math.sin(span(t, JOY + 0.05, JOY + 0.6) * Math.PI) * 2.5 * hop,
    gazeY: t < STOP ? 0 : t < RISE_FROM + 0.3 ? 1 : t < BIRD_LAND ? 0.3 : 0,
    hairSway: wave(t, 0.4) * (walking.moving ? 6 : 0),
    pose: t < STOP ? walking.pose : { ...sit, leftArm: arm, rightArm: far, head: squat * 18 },
  }
}

/** 小鳥: とんできて、さくに とまり、はねを 見ると ぴょんと はねて さえずる */
function Songbird({ t }: SceneProps) {
  const arrive = span(t, BIRD_FROM, BIRD_LAND, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  const hop = landed ? Math.max(0, wave(t, 0.6)) * 1.1 * (t > JOY ? 1 : 0.3) : 0
  const x = 120 - arrive * 40
  const y = 6 + arrive * 67 - Math.sin(arrive * Math.PI) * 10 - hop
  const note = during(t, JOY + 0.3, DONE, 0.25)
  const nx = 80 - wave(t, 1.2)
  const ny = 56 - ((t * 6) % 7)
  return (
    <>
      <Bird x={x} y={y} t={t} flying={!landed} size={2.2} color={FEATHER_BLUE} dark={FEATHER_BLUE_DARK} />
      <g opacity={note}>
        <path d={`M${nx} ${ny} v-4.4 l2.6 -0.8 v4.2`} fill="none" stroke="#f07f9e" strokeWidth="0.8" />
        <ellipse cx={nx - 0.8} cy={ny} rx="1.1" ry="0.8" fill="#f07f9e" />
      </g>
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const head = rig.world.head
  const hand = rig.world.arms.left.end
  const feather = featherAt(t, hand)
  const headR = rig.body.headR * rig.scale
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Fence t={t} />
        <Songbird t={t} />
        <Person {...kid} opacity={span(t, WALK_FROM - 0.05, WALK_FROM + 0.1)} />
        <Feather x={feather.x} y={feather.y} rot={feather.rot} />
        <Notice x={head[0] + headR + 2} y={head[1] - headR - 1} r={4} show={during(t, STOP + 0.05, SQUAT_FROM, 0.15) + during(t, BIRD_LAND, BIRD_LAND + 0.6, 0.15)} dir={1} />
        <Question x={head[0] - 3} y={head[1] - headR - 4} show={during(t, LOOKING, BIRD_LAND, 0.3)} t={t} />
        <Hearts t={t} x={head[0] + 6} y={head[1] - headR - 2} show={during(t, JOY + 0.3, DONE, 0.3)} />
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
    { at: 0, label: '青い はねが ひらひら おちてくる', sound: 'pop' },
    { at: STOP, label: '女の子が はねを 見つける' },
    { at: GRAB, label: 'ひろって 手に とる', sound: 'pop' },
    { at: LOOKING, label: '「だれの はね かな?」と かんがえる' },
    { at: BIRD_LAND, label: '青い 小鳥が とんでくる。「あっ!」', sound: 'pop' },
    { at: JOY, label: '「きみの だったんだ!」 すいり できた' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '推 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
