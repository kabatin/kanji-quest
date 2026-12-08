/*
 * 捨(すてる): 校舎の そうじ。ひろった ゴミを 手で ゴミばこに すてる。
 *
 * ほね(画と絵の対応)
 *   1画目(一)    … 校庭の ポールに とりつけた 「きれいに」の 立て札(よこ長の 板)
 *   2画目(丨)    … その ポール(立て札を ささえる 長い 柱)
 *   3画目(ノ)    … ポールに たてかけた ほうきの え(ななめの 棒)
 *   4・5画目     … 校舎の 三角やね(左右の ふち)
 *   6画目(一)    … やねの 下の はり(まどの 上の よこ木)
 *   7画目(丨)    … まどの まんなかの さん
 *   8画目(一)    … まどの したの しきい
 *   9〜11画目(口) … ゴミばこ(左の かべ・上と 右の ふち・そこ)
 *
 * ながれ
 *   校舎と ゴミばこが あらわれる → そうじ当番の 子が あるいてくる(ちょっと めんどうそう)
 *   → ろうかに ゴミを 見つけて「はっ」→ しゃがんで 手で ひろう → ゴミばこへ はこぶ
 *   → えいっと なげいれる → きれいに なって にっこり
 *   → ほね が ひかって、絵が うすくなり、字「捨」が のこる
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, mixLimb, mixPose, Notice, PALETTE, Person, personRig, posture, shade, walk, type Expression, type PersonPose, type PersonProps } from '../sceneFigures'

const CHAR = '捨'

/** くぎり の時間(秒) */
const WALK1 = 1.0
const SPOT = 2.5
const CROUCH = 3.0
const PICK = 3.75
const RISE = 4.0
const WALK2 = 4.7
const WALK2_END = 5.8
const WIND = 6.0
const TOSS = 6.45
const INK = 7.9
const DONE = 10.9
const DURATION = 11.6

/** そうじを する ろうか(ひろば)の 地面 */
const GROUND = 93
const HEIGHT = 44
/** ゴミの おちている 場所 */
const TRASH: readonly [number, number] = [24, 91.2]
/** 立って なげる ところ */
const THROW_X = 36
const PICK_X = 15
/** ゴミばこの 口の まんなか と 中の ひくい ところ */
const BIN_X = 65.5
const BIN_MOUTH = 74.5

const WOOD = '#b98957'
const WOOD_DARK = '#9a6e3e'
const WALL = '#f2e6d0'
const ROOF = '#c9654f'
const GLASS = '#cfe9fb'
const BIN = '#4f9be0'
const BIN_DARK = '#2f6fb0'
const PAPER = '#fffdf5'

/** 校舎: 三角やね(4・5画目)・はり(6)・まどの さん(7)・しきい(8) */
function School({ t }: SceneProps) {
  const rise = span(t, 0, 0.7, backOut)
  return (
    <Layer scaleY={rise} origin={[66, 84]} opacity={span(t, 0, 0.3)}>
      <rect x="40" y="46" width="55" height="38" fill={WALL} />
      <path d="M62.3 13.3 L40 46 L95 46 Z" fill="#ead7b6" />
      <path d="M62.3 13.3 L40.5 45.2 M63.2 16.7 L95 45.9" fill="none" stroke={ROOF} strokeWidth="4" strokeLinecap="round" />
      <path d="M46 46 h43" stroke={WOOD_DARK} strokeWidth="2.4" strokeLinecap="round" />
      <rect x="48" y="48.5" width="32" height="11" fill={GLASS} />
      <path d="M64 34 v26" stroke={WOOD_DARK} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M41 60.2 H92" stroke={WOOD} strokeWidth="2.6" strokeLinecap="round" />
      <path d="M58 33 q6 -3 12 0" fill="none" stroke="#ffffff" strokeWidth="0.6" opacity="0.8" />
      {/* 下の かいの かべ の まど */}
      <rect x="44" y="64" width="12" height="9" rx="0.6" fill={GLASS} />
      <rect x="85" y="64" width="8" height="9" rx="0.6" fill={GLASS} />
      <rect x="40" y="82" width="55" height="2" fill={shade(WALL, 0.12)} />
    </Layer>
  )
}

/** ポール と 立て札(1・2画目)・ほうき(3画目) */
function Pole({ t }: SceneProps) {
  const grow = span(t, 0.1, 0.8, backOut)
  return (
    <Layer scaleY={grow} origin={[29, 90]}>
      <ellipse cx="29" cy="90.4" rx="5.4" ry="1.6" fill="#000000" opacity="0.12" />
      <rect x="27.2" y="15" width="3.6" height="74" rx="1.4" fill={WOOD} />
      <rect x="27.2" y="15" width="1.2" height="74" fill={shade(WOOD, 0.1)} />
      <circle cx="29" cy="14.4" r="2.3" fill={PALETTE.sun} />
      <rect x="11" y="34.6" width="29" height="7.6" rx="1.6" fill="#ffffff" stroke={WOOD_DARK} strokeWidth="1" />
      <circle cx="17" cy="38.4" r="1.9" fill="#55b86e" />
      <path d="M22 38.4 h13" stroke="#8bd69a" strokeWidth="1.6" strokeLinecap="round" />
      {/* ほうき: え を ポールに たてかけた すがた(え の ななめの 線が 3画目) */}
      <path d="M33.8 53.6 L11.4 68" stroke={WOOD} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M9 66.8 l-5 8 l7 3.4 l4 -7 Z" fill="#e0c060" />
    </Layer>
  )
}

/** ゴミばこ(9〜11画目)。ゴミは 口の 中へ はいって、手前の かべに かくれる */
function BinBack() {
  return (
    <>
      <ellipse cx={BIN_X} cy="94" rx="19" ry="2" fill="#000000" opacity="0.12" />
      <path d="M48.3 74.6 L83 74.6 L81.4 92.6 L52.6 92.6 Z" fill={BIN_DARK} />
      <ellipse cx={BIN_X} cy={BIN_MOUTH} rx="17.4" ry="2.6" fill="#1f4a78" />
    </>
  )
}

function BinFront() {
  return (
    <>
      <path d="M48.3 74.6 Q65.7 79.8 83 74.6 L81.4 92.6 L52.6 92.6 Z" fill={BIN} />
      <path d="M50.4 80 L53.4 91.6" stroke="#ffffff" strokeWidth="1" opacity="0.35" strokeLinecap="round" />
      <ellipse cx={BIN_X} cy={BIN_MOUTH} rx="17.4" ry="2.6" fill="none" stroke="#8cc4f2" strokeWidth="1.4" />
      <circle cx="65.5" cy="85" r="3.2" fill="#ffffff" opacity="0.55" />
      <circle cx="65.5" cy="85" r="1.5" fill="none" stroke={BIN_DARK} strokeWidth="0.9" opacity="0.55" />
    </>
  )
}

/** 主役の 子 の 場所と ポーズ */
function kidAt(t: number): PersonProps & { readonly face: Expression } {
  const w1 = walk(t, { from: -14, to: PICK_X, start: WALK1, end: SPOT - 0.1, build: 'child', height: HEIGHT, armSwing: 14 })
  const w2 = walk(t, { from: PICK_X, to: THROW_X, start: WALK2, end: WALK2_END, build: 'child', height: HEIGHT, armSwing: 12 })
  const base = t < CROUCH ? w1 : w2
  const squat = span(t, CROUCH, CROUCH + 0.5, easeInOut) * (1 - span(t, RISE, RISE + 0.5, easeInOut))
  const stand = posture('stand', 'right')
  const down = { ...posture('squat', 'right') }
  const poseBase: PersonPose = t < CROUCH ? { ...w1.pose, torso: 4, head: 8 } : t < WALK2 ? mixPose(stand, down, squat) : w2.pose
  // てまえの 左うで: ゴミへ のばす → むねの まえで かかえる → うしろへ ひいて なげる
  const carry = { swing: 38, bend: 80 }
  const windBack = { swing: -40, bend: 25 }
  const throwOut = { swing: 80, bend: 8 }
  const reach = span(t, CROUCH + 0.3, PICK, easeOut)
  const lift = span(t, PICK, RISE + 0.5, easeInOut)
  const wind = span(t, WIND, TOSS - 0.15, easeInOut)
  const fling = span(t, TOSS - 0.15, TOSS + 0.1, easeOut)
  const settle = span(t, TOSS + 0.35, TOSS + 0.9, easeInOut)
  const hang = { swing: 6, bend: 10 }
  const leftBeforeThrow = mixLimb(mixLimb(hang, { to: TRASH }, reach), carry, lift)
  const leftArm = t < WIND ? leftBeforeThrow : mixLimb(mixLimb(mixLimb(carry, windBack, wind), throwOut, fling), hang, settle)
  const lean = t >= WIND ? -4 * wind * (1 - fling) + 6 * fling * (1 - settle) : 0
  const face: Expression = t < WALK1 + 0.3 ? 'normal' : t < SPOT ? 'worried' : t < SPOT + 0.5 ? 'surprised' : t < PICK ? 'strain' : t < TOSS + 0.2 ? 'normal' : t < TOSS + 0.7 ? 'smile' : 'joy'
  const hop = t >= TOSS + 0.8 ? Math.abs(wave(t - TOSS - 0.8, 0.55)) * 1.6 * during(t, TOSS + 0.8, TOSS + 2.2, 0.1) : 0
  return { ...base, y: GROUND, look: { hairStyle: 'ponytail', top: '#ff8f5a', bottomKind: 'skirt', sleeves: 'short' }, face, lift: hop, pose: { ...poseBase, leftArm, torso: (poseBase.torso ?? 0) + lean } }
}

/** ゴミ(まるめた かみ)。ひろわれる まで は 地面 → 手 → なげられて ゴミばこ へ */
function Trash({ t, hand, release }: { readonly t: number; readonly hand: readonly [number, number]; readonly release: readonly [number, number] }) {
  const fly = span(t, TOSS, TOSS + 0.55)
  const drop = span(t, TOSS + 0.55, TOSS + 0.85, easeIn)
  let x: number
  let y: number
  if (t < PICK) {
    ;[x, y] = TRASH
  } else if (t < TOSS) {
    ;[x, y] = [hand[0] + 1.4, hand[1] - 0.6]
  } else {
    x = mix(t, TOSS, TOSS + 0.55, release[0], BIN_X)
    y = mix(t, TOSS, TOSS + 0.55, release[1], BIN_MOUTH - 3) - Math.sin(fly * Math.PI) * 17 + drop * 15
  }
  const spin = t >= TOSS ? (t - TOSS) * 400 : 0
  return (
    <g transform={`translate(${x} ${y}) rotate(${spin}) scale(1.35)`}>
      <path d="M-2.6 0.2 Q-2.8 -2.4 -0.4 -2.7 Q2.6 -3 2.8 -0.2 Q3 2.6 0.4 2.8 Q-2.4 3 -2.6 0.2 Z" fill={PAPER} stroke="#c9c2ad" strokeWidth="0.5" />
      <path d="M-1.2 -1 L0.6 0.4 M0.4 -1.6 L1.2 1.4" fill="none" stroke="#c9c2ad" strokeWidth="0.4" />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const hand = rig.world.arms.left.end
  const releaseKid = kidAt(TOSS)
  const release = personRig(releaseKid).world.arms.left.end
  const noticeShow = during(t, SPOT, SPOT + 0.7, 0.1)
  const head = rig.world.head
  // ゴミが なくなった あとの 地面の きらきら
  const clean = during(t, TOSS + 0.9, INK + 0.2, 0.3)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const trashVisible = t >= WALK1 - 0.3
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[100, 14]} ground={86} />
        <School t={t} />
        <rect x="-2" y="84" width="113" height="27" fill="#d9d6d0" />
        <path d="M-2 84 H111" stroke="#c4c0b8" strokeWidth="0.8" />
        <path d="M-2 100 H111" stroke="#cbc8c1" strokeWidth="0.5" />
        <Pole t={t} />
        <g opacity={span(t, 0.4, 0.9)}>
          <BinBack />
          {trashVisible && <Trash t={t} hand={hand} release={release} />}
          <BinFront />
        </g>
        <Person {...kid} />
        <Notice x={head[0] + 1} y={head[1] - 9} r={4} show={noticeShow} />
        {clean > 0 && (
          <g opacity={clean} fill="#ffffff">
            {[0, 1, 2].map((i) => (
              <path key={i} d={`M${TRASH[0] - 5 + i * 5} ${TRASH[1] - 3 - (i % 2) * 2} l0.7 1.6 l1.6 0.7 l-1.6 0.7 l-0.7 1.6 l-0.7 -1.6 l-1.6 -0.7 l1.6 -0.7 Z`} />
            ))}
          </g>
        )}
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.5, 0.2) * 0.85} />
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
    { at: 0, label: '校舎の そうじの じかん', sound: 'pop' },
    { at: WALK1, label: 'そうじとうばんの 子が あるいてくる' },
    { at: SPOT, label: 'ゴミを 見つけた', sound: 'pop' },
    { at: CROUCH, label: 'しゃがんで 手で ひろう' },
    { at: WALK2, label: 'ゴミばこへ はこぶ' },
    { at: TOSS, label: 'えいっと すてる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '捨 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
