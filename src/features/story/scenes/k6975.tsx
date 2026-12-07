/*
 * 極(きょく): 家の いちばん たかい ところに、木を わたす。これより うえは ない。
 *
 * ほね(画と絵の対応)
 *   1〜4画目   … 左の 大きな 木(おおきな えだ と みき)。この木の ざいもく で 家を たてる
 *   5画目(一)  … 家の いちばん うえに わたす 長い 木(むなぎ)
 *   6画目(丨)  … むなぎを うける まんなかの はしら
 *   7〜9画目   … 大工さんの からだ(足場の 上に 立って、むなぎを うける)
 *   10・11画目 … 下で ロープを ひく 子(右がわ)
 *   12画目(一) … 家の どだい(いちばん 下の 土台)
 *
 * ながれ
 *   木が そだち、家の はしらが 立つ → 大工さんが 足場の 上で、くもり空を 見て こまった顔
 *   → 下の 子を よぶ → 子が はしってきて ロープを ひく → むなぎが ぐんぐん あがる
 *   → いちばん うえの はしらに ぴたっと のる(これより うえは ない)→ ふたりで おおよろこび、空が はれる
 *   → ほね が ひかって、絵が うすくなり、字「極」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Canopy, CLOTHES, LOOKS, mixLimb, PALETTE, Person, personRig, Sweat, turnAround, walk, type Expression, type PersonPose } from '../sceneFigures'

const CHAR = '極'

/** くぎり の時間(秒) */
const WORRY = 1.2
const CALL = 1.9
const CHILD_COME = 2.0
const CHILD_ARRIVE = 3.1
const LIFT = 3.3
const TOP = 6.0
const SET = 6.5
const INK = 7.5
const DONE = 10.7
const DURATION = 11.4

/** 地面(どだい の 上) */
const GROUND = 90.5
/** 足場の 高さ(大工さんの 足もと) */
const DECK = 72
/** 大工さんの こし の x と 背 */
const CARP_X = 57
const CARP_H = 52
/** 子 の こし の x と 背 */
const KID_X = 98
const KID_H = 44

/** はしら の x(左・まんなか・右)。まんなかが 6画目 */
const POSTS = [47, 66.5, 88] as const
/** かっしゃ(ひきあげ用の 小さな くるくる)の 場所 */
const PULLEY: readonly [number, number] = [66.5, 4.6]
/** ロープの 手もとの はし(子の 手の あたり) */
const ROPE_TAIL: readonly [number, number] = [91, 70]

/** むなぎ(5画目)の いちばん下 から のぼった きょり。0 が できあがりの 場所 */
function beamRise(t: number): number {
  const up = mix(t, LIFT, TOP, 62, -1.5, easeInOut)
  const settle = mix(t, TOP, SET, 0, 1.5, easeOut)
  return t < TOP ? up : -1.5 + settle
}

function Tree({ t }: SceneProps) {
  // みき が下から のびて、えだ が ひろがり、さいごに 葉が ぽん と しげる
  const trunk = span(t, 0, 0.55, backOut)
  const boughs = span(t, 0.3, 0.75, backOut)
  const sway = wave(t, 3.4) * 1.3
  return (
    <>
      <ellipse cx="27.5" cy="97.4" rx={19 * trunk} ry="3" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[27.5, 96]}>
        <path d="M19 97 Q25 91 24 83 L32.6 83 Q32 91 38 97 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={2} color={PALETTE.bark} width={9.5} />
        <path d="M25.6 56 q1.6 5 0 11 M30.4 70 q-1.4 5 0.2 10" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.3" strokeLinecap="round" />
      </Layer>
      <Layer scale={boughs} origin={[27.5, 38]}>
        {[1, 3, 4].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={n === 1 ? 6.2 : 5.4} />
        ))}
      </Layer>
      <Canopy x={26} y={20} r={24} grow={span(t, 0.5, 1)} sway={sway} />
    </>
  )
}

/** 家の ほねぐみ。はしら が 下から 立ち、足場の いた を わたす */
function Frame({ t }: SceneProps) {
  const sill = span(t, 0.2, 0.7, easeOut)
  const post = span(t, 0.4, 1.1, backOut)
  const deck = span(t, 0.9, 1.3, easeOut)
  return (
    <>
      {/* どだい(12画目) */}
      <Layer scaleX={sill} origin={[41, 90]}>
        <Bone char={CHAR} n={12} color={PALETTE.barkDark} width={3.6} />
      </Layer>
      {/* はしら 3本(まんなかの 1本は 6画目、てっぺんに かっしゃ の ささえ) */}
      <Layer scaleY={post} origin={[0, 90]}>
        {POSTS.map((x) => (
          <rect key={x} x={x - 2} y={21} width={4} height={69} rx={1} fill={PALETTE.bark} />
        ))}
        <rect x={POSTS[1] - 1.4} y={6} width={2.8} height={16} rx={0.8} fill={PALETTE.barkDark} />
        <circle cx={PULLEY[0]} cy={PULLEY[1]} r={2.3} fill="#9aa3ad" />
        <circle cx={PULLEY[0]} cy={PULLEY[1]} r={0.8} fill="#5d646c" />
      </Layer>
      {/* 足場の いた(大工さんが 立つ) */}
      <Layer scaleX={deck} origin={[46, DECK]}>
        <rect x={44} y={DECK} width={50} height={2.8} rx={0.8} fill="#c9935f" />
        <rect x={44} y={DECK + 2.8} width={50} height={0.9} fill={PALETTE.barkDark} opacity={0.5} />
      </Layer>
    </>
  )
}

/** むなぎ(5画目)。ふとい 丸太。ロープで ぶらさげて ひきあげる */
function Ridge({ t }: SceneProps) {
  const dy = beamRise(t)
  const sling = 1 - span(t, SET, SET + 0.4)
  const ringY = 20 + dy - 9
  return (
    <Layer opacity={span(t, 0.8, 1.2)}>
      <Layer y={dy}>
        <Bone char={CHAR} n={5} color={PALETTE.bark} width={4.6} />
        {/* きりくち(わっか の もよう) */}
        <circle cx="43.4" cy="22.2" r="2.3" fill="#d9a877" />
        <circle cx="43.4" cy="22.2" r="1.1" fill="none" stroke={PALETTE.barkDark} strokeWidth="0.5" />
        <circle cx="90.4" cy="18.6" r="2.3" fill="#d9a877" />
        <circle cx="90.4" cy="18.6" r="1.1" fill="none" stroke={PALETTE.barkDark} strokeWidth="0.5" />
      </Layer>
      <g opacity={sling} fill="none" stroke="#d8c08a" strokeWidth="0.9" strokeLinecap="round">
        <path d={`M46 ${21 + dy} L66.5 ${ringY} L88 ${19.4 + dy}`} />
        <path d={`M66.5 ${ringY} L${PULLEY[0]} ${PULLEY[1] + 2.3}`} />
        <circle cx="66.5" cy={ringY} r="1.2" stroke="#9aa3ad" />
        <path d={`M${PULLEY[0] + 2.3} ${PULLEY[1]} L${ROPE_TAIL[0]} ${ROPE_TAIL[1]}`} />
      </g>
    </Layer>
  )
}

/** ロープの 上の 点。s = 0(かっしゃ)〜 1(手もとの はし) */
function ropePoint(s: number): readonly [number, number] {
  const sx = PULLEY[0] + 2.3
  return [sx + (ROPE_TAIL[0] - sx) * s, PULLEY[1] + (ROPE_TAIL[1] - PULLEY[1]) * s]
}

/** 主役の 大工さん。足場の 上で、こまる → よぶ → むなぎを うける → おおよろこび */
function Carpenter({ t }: SceneProps) {
  const pop = span(t, 0.8, 1.3, backOut)
  if (pop <= 0) return null
  const dy = beamRise(t)
  const bottom = 22.5 + dy
  // むなぎが とどく たかさ まで きたら 両手で うける
  const reach = 1 - Math.min(1, Math.max(0, (bottom - 34) / 14))
  const cheer = span(t, SET + 0.2, SET + 0.7, easeOut)
  const hang = { swing: 6, bend: 10 }
  const call = span(t, CALL - 0.2, CALL + 0.2) * (1 - span(t, CALL + 1.0, CALL + 1.3))
  const beckon = { swing: 120 + wave(t, 0.5) * 10, bend: 30 }
  const hold = (x: number) => ({ to: [x, bottom] as [number, number] })
  const up = { swing: 160, bend: 8 }
  const guideLeft = mixLimb(mixLimb(hang, beckon, call), hold(63), reach)
  const guideRight = mixLimb(hang, hold(51), reach)
  const pose: PersonPose = {
    leftArm: mixLimb(guideLeft, { swing: up.swing + wave(t, 0.4) * 8, bend: up.bend }, cheer),
    rightArm: mixLimb(guideRight, { swing: up.swing - wave(t, 0.4) * 8, bend: up.bend }, cheer),
    head: 0,
  }
  const face: Expression = t < WORRY ? 'normal' : t < LIFT + 0.5 ? 'worried' : t < SET - 0.4 ? 'strain' : 'joy'
  const gazeY = t < CALL + 1.2 ? 0.6 : -0.9
  const gaze = t < CALL + 1.2 ? 0.9 : 0
  const person = { x: CARP_X, y: DECK, facing: 'front', build: 'adult', height: CARP_H, look: { ...LOOKS.man, top: CLOTHES.yellow.top, hat: 'cap', hatColor: '#e0a030' }, face, gaze, gazeY, pose, lift: Math.abs(wave(t - SET, 0.5)) * 1.8 * during(t, SET + 0.3, INK, 0.2) } as const
  const head = personRig(person).world.head
  return (
    <Layer scale={pop} origin={[CARP_X, DECK]}>
      <Person {...person} />
      <Sweat t={t} x={head[0] + 7} y={head[1] - 2} show={during(t, LIFT + 1.5, TOP, 0.3)} dir={1} />
    </Layer>
  )
}

/** 下の 子。よばれて はしってきて、ロープを ひく。できたら ぴょんぴょん */
function Kid({ t }: SceneProps) {
  if (t < CHILD_COME) return null
  const walking = walk(t, { from: 122, to: KID_X, start: CHILD_COME, end: CHILD_ARRIVE, build: 'child', height: KID_H, step: 14 })
  const arrived = t >= CHILD_ARRIVE
  const pulling = span(t, LIFT, LIFT + 0.3) * (1 - span(t, TOP + 0.1, TOP + 0.5))
  const cycles = 4
  const p = span(t, LIFT, TOP)
  // ロープを じゅんぐりに 手ぐる: 下へ ひいて、すばやく もちかえる
  const phase = (p * cycles) % 1
  const s = 0.78 + 0.16 * (phase < 0.8 ? phase / 0.8 : 1 - (phase - 0.8) / 0.2)
  const hand1 = ropePoint(s)
  const hand2 = ropePoint(s + 0.09)
  const cheer = span(t, TOP + 0.4, TOP + 0.8, easeOut)
  const joy = { swing: 140, bend: 10 }
  const grab: PersonPose = {
    leftArm: mixLimb({ swing: 6, bend: 8 }, { to: hand1 as [number, number] }, pulling),
    rightArm: mixLimb({ swing: 6, bend: 8 }, { to: hand2 as [number, number] }, pulling),
  }
  const pose: PersonPose = arrived ? { leftArm: mixLimb(grab.leftArm ?? joy, joy, cheer), rightArm: mixLimb(grab.rightArm ?? joy, joy, cheer), torso: 0 } : walking.pose
  const hop = Math.abs(wave(t - TOP, 0.55)) * 2.6 * during(t, TOP + 0.4, INK, 0.2)
  const face: Expression = t < CHILD_ARRIVE ? 'surprised' : t < TOP + 0.2 ? 'strain' : 'joy'
  return (
    <Person {...walking} {...(t >= TOP + 0.3 ? turnAround(t, TOP + 0.3, 'left', 'front') : {})} y={GROUND} look={{ ...LOOKS.boy, top: CLOTHES.red.top }} face={face} pose={pose} lean={arrived ? -7 * pulling * (1 - cheer) : 0} lift={hop} />
  )
}

/** 空: むなぎが あがるまで くもり。のった とたん に はれる(いそぐ わけ) */
function skyCloud(t: number): number {
  return mix(t, 0.9, 2.6, 0, 0.85) * (1 - span(t, SET, SET + 1.0))
}

/** むなぎの 上に 小鳥が とまる(これより うえは ない) */
function Songbird({ t }: SceneProps) {
  const arrive = span(t, SET + 0.4, SET + 1.1, easeOut)
  if (arrive <= 0) return null
  const landed = arrive >= 1
  return <Bird x={118 - arrive * 36} y={4 + arrive * 10.4 - Math.sin(arrive * Math.PI) * 7 - (landed ? Math.abs(wave(t, 0.7)) * 0.9 : 0)} t={t} flying={!landed} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} overcast={skyCloud(t)} />
        <Tree t={t} />
        <Frame t={t} />
        <Ridge t={t} />
        <Carpenter t={t} />
        <Kid t={t} />
        <Songbird t={t} />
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
    { at: 0, label: '木が そだち、家の はしらが 立つ', sound: 'pop' },
    { at: WORRY, label: '大工さんは くもり空を 見て こまった顔' },
    { at: CHILD_COME, label: '下の 子を よぶ。子が はしってくる', sound: 'pop' },
    { at: LIFT, label: 'ロープで むなぎを ひきあげる' },
    { at: SET, label: 'いちばん うえに ぴたっと のる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '極 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
