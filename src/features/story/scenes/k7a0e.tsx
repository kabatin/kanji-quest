/*
 * 税(ぜい): お兄さんが とれた いねを、村の くらに おさめる。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)  … いねの ほ(おもく たれた 穂)
 *   2画目(一)  … いねの はっぱ(よこに ひろがる)
 *   3画目(丨)  … いねの くき
 *   4・5画目   … いねの 下の はっぱ
 *   6〜8・9画目 … (絵の くらと お兄さんは、字の 右がわ「兌」の あたりに いる)
 *   11・12画目 … お兄さんの 足と、くらの 入口の あたり
 *
 * ながれ
 *   青い いね → 兄が こまった顔で やってくる → いねが きんいろに みのる
 *   → びっくり、そして にっこり → いねを かりとって かかえる
 *   → むきを かえて 村の くらへ はこぶ → くらの まえに そっと おさめる
 *   → やったあ! → ほね が ひかって、絵が うすくなり、字「税」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, HANG_ARM, Hearts, holdPose, LOOKS, mixColor, mixLimb, Notice, PALETTE, Person, personRig, Sweat, turnAround, walk, type Expression, type Limb, type Placement } from '../sceneFigures'

const CHAR = '税'

/** くぎり の時間(秒) */
const ARRIVE = 2.2
const RIPE = 2.4
const SURPRISE = 3.2
const REACH = 3.6
const CUT = 4.4
const TURN = 4.9
const CARRY = 5.3
const AT_KURA = 6.8
const PUT = 7.0
const CHEER = 8.0
const INK = 9.0
const DONE = 11.5
const DURATION = 12

const GROUND = 96
/** お兄さん(高学年) の背。きまった 体格 から かえない */
const HEIGHT = 51
/** いねを かる ときの 立ちば と、はこんだ さきの 立ちば(こし の x) */
const FIELD_X = 47
const KURA_X = 66
/** いねの くき の まんなか あたり。ここを つかんで かる */
const GRAB: readonly [number, number] = [33, 62]
/** 束の 大きさ */
const SHEAF = 9

const GREEN = PALETTE.leaf
const GOLD = '#e6b83a'

/** いね。くき(3画)・ほ(1画)・はっぱ(2・4・5画)を、そのまま ほね に する。みのると 青→きんいろ */
function Rice({ t }: SceneProps) {
  const grow = span(t, 0, 1.0, backOut)
  const ripe = span(t, RIPE, RIPE + 0.9, easeInOut)
  const cut = span(t, CUT, CUT + 0.2)
  const sway = wave(t, 2.6) * 1.2
  const stem = mixColor(GREEN, '#c9b24a', ripe)
  const leaf = mixColor(PALETTE.leafDark, '#b8a24a', ripe)
  const ear = mixColor('#9ccf6a', GOLD, ripe)
  // かりとられたら、ねもと だけ みじかく のこる
  const height = Math.max(0.16, 1 - cut * 0.84)
  const tops = 1 - cut
  return (
    <>
      <ellipse cx="31" cy="97.4" rx={9 * Math.max(0, grow)} ry="2.2" fill="#000000" opacity="0.1" />
      <Layer scaleY={Math.max(0, grow) * height} scaleX={0.7 + 0.3 * Math.min(1, grow)} origin={[31, 96]}>
        <Bone char={CHAR} n={3} color={stem} width={2.6} />
        <Layer opacity={tops}>
          <Bone char={CHAR} n={4} color={leaf} width={2.2} />
          <Bone char={CHAR} n={5} color={leaf} width={2.2} />
          <Bone char={CHAR} n={2} color={leaf} width={2.2} />
        </Layer>
      </Layer>
      <Layer origin={[31, 28]} rotate={sway} opacity={Math.max(0, grow) * tops}>
        <Bone char={CHAR} n={1} color={ear} width={ripe > 0.05 ? 4.6 : 3.2} />
        {/* ほの つぶ(みのると ふくらむ) */}
        {[0.12, 0.3, 0.48, 0.66, 0.84].map((p) => (
          <ellipse key={p} cx={37.6 - p * 25} cy={15.5 + p * 12 - 2.8} rx={1.5 + ripe * 0.4} ry={2.2 + ripe * 0.5} fill={mixColor('#b5dc86', '#f3cc4f', ripe)} transform={`rotate(${-25 + p * 10} ${37.6 - p * 25} ${12.7 + p * 12})`} />
        ))}
      </Layer>
    </>
  )
}

/** 村の くら(米を しまう 家)。字の 右がわ に たつ */
function Kura() {
  return (
    <g>
      <rect x="76" y="64" width="28" height="33" rx="1.2" fill={PALETTE.wall} />
      <path d="M76 64 H104 M76 71 H104" stroke="#e4d2ad" strokeWidth="0.8" />
      <path d="M72.5 65 L90 48 L107.5 65 Z" fill={PALETTE.roof} />
      <path d="M72.5 65 L90 48 L90 65 Z" fill="#c4543c" />
      <circle cx="90" cy="58" r="2.2" fill="#fff1d6" />
      <rect x="84" y="77" width="12" height="20" rx="1.2" fill={PALETTE.wood} />
      <path d="M90 77 V97" stroke="#70452b" strokeWidth="0.8" />
      <circle cx="87.6" cy="88" r="0.9" fill="#ffd24a" />
      <circle cx="92.4" cy="88" r="0.9" fill="#ffd24a" />
    </g>
  )
}

/** いねの 束。まんなか の 少し 下で しばる */
function Sheaf({ x, y }: { readonly x: number; readonly y: number }) {
  const w = SHEAF
  const h = w * 1.45
  return (
    <g>
      <path d={`M${x - w * 0.16} ${y + h / 2} L${x - w * 0.5} ${y - h / 2} Q${x} ${y - h * 0.68} ${x + w * 0.5} ${y - h / 2} L${x + w * 0.16} ${y + h / 2} Z`} fill={GOLD} />
      <path d={`M${x - w * 0.2} ${y - h * 0.4} L${x - w * 0.08} ${y + h * 0.4} M${x + w * 0.05} ${y - h * 0.45} L${x + w * 0.04} ${y + h * 0.4} M${x + w * 0.28} ${y - h * 0.4} L${x + w * 0.1} ${y + h * 0.4}`} stroke="#c9972a" strokeWidth="0.55" strokeLinecap="round" />
      <rect x={x - w * 0.24} y={y + h * 0.06} width={w * 0.48} height={w * 0.2} rx="0.8" fill="#c0562f" />
    </g>
  )
}

type Arms = { readonly leftArm: Limb; readonly rightArm: Limb }
type ArmGoal = { readonly leftArm?: Limb; readonly rightArm?: Limb }

const lerp = (a: number, b: number, k: number) => a + (b - a) * k

/** 主役の お兄さん の 場所・かっこう・顔・束の 場所 */
function brother(t: number) {
  const come = walk(t, { from: 128, to: FIELD_X, start: 0.2, end: ARRIVE, build: 'teen', height: HEIGHT, step: HEIGHT * 0.42 })
  const carry = walk(t, { from: FIELD_X, to: KURA_X, start: CARRY, end: AT_KURA, build: 'teen', height: HEIGHT, step: HEIGHT * 0.34, armSwing: 8 })
  const base = t < TURN ? come : { ...carry, ...turnAround(t, TURN, 'left', 'right') }
  const place: Placement = { ...base, y: GROUND, build: 'teen', height: HEIGHT }
  const chest = holdPose(place, 'chest', SHEAF)
  const waist = holdPose(place, 'waist', SHEAF)
  const hang: Arms = { leftArm: HANG_ARM, rightArm: HANG_ARM }
  const stage = (a: Arms, b: ArmGoal, k: number): Arms => ({
    leftArm: mixLimb(a.leftArm, b.leftArm ?? HANG_ARM, k),
    rightArm: mixLimb(a.rightArm, b.rightArm ?? HANG_ARM, k),
  })
  // うで: たらす → いねを つかむ → 束を むねに かかえる → こしの たかさへ おろす → ばんざい
  let arms = stage(hang, { rightArm: { to: GRAB } }, span(t, REACH, REACH + 0.6, easeInOut))
  arms = stage(arms, chest.pose, span(t, CUT + 0.1, CUT + 0.5, easeInOut))
  arms = stage(arms, waist.pose, span(t, PUT - 0.1, PUT + 0.3, easeInOut))
  arms = stage(arms, {}, span(t, PUT + 0.5, PUT + 0.9, easeInOut))
  arms = stage(arms, { leftArm: { swing: 125, bend: 30 }, rightArm: { swing: 125, bend: 30 } }, span(t, CHEER, CHEER + 0.4, easeOut))

  const looking = 6 - 6 * span(t, SURPRISE, REACH)
  const hop = Math.abs(wave(t - CHEER, 0.5)) * 2.6 * during(t, CHEER + 0.1, INK - 0.3, 0.15)
  const face: Expression = t < SURPRISE ? 'worried' : t < SURPRISE + 0.5 ? 'surprised' : t < PUT + 0.6 ? 'smile' : 'joy'
  const pose = { ...base.pose, ...arms, head: t < CARRY ? looking : 0 }

  // 束の 場所: かりとった ところ → むね → こし → 地面
  const ground: readonly [number, number] = [waist.at[0] + 1.5, GROUND - (SHEAF * 1.45) / 2]
  const fromHand: readonly [number, number] = [lerp(GRAB[0], chest.at[0], span(t, CUT, CUT + 0.5, easeOut)), lerp(GRAB[1], chest.at[1], span(t, CUT, CUT + 0.5, easeOut))]
  const toWaist = span(t, PUT - 0.1, PUT + 0.3, easeInOut)
  const toGround = span(t, PUT + 0.3, PUT + 0.55, easeOut)
  const inHand: readonly [number, number] = t < CUT + 0.5 ? fromHand : [lerp(chest.at[0], waist.at[0], toWaist), lerp(chest.at[1], waist.at[1], toWaist)]
  const sheaf: readonly [number, number] = [lerp(inHand[0], ground[0], toGround), lerp(inHand[1], ground[1], toGround)]
  return { place, pose, face, hop, sheaf, held: t >= CUT && t < PUT + 0.6, placed: t >= PUT + 0.6 }
}

/** 小鳥が よこぎる(はじまり) */
function Wanderer({ t }: SceneProps) {
  const p = span(t, 0.4, 3.2)
  if (p <= 0 || p >= 1) return null
  return <Bird x={118 - p * 130} y={16 + Math.sin(p * 6) * 3} t={t} flying facing="left" />
}

/** みのった しゅんかん の かがやき */
function Shimmer({ t }: SceneProps) {
  const show = during(t, RIPE + 0.2, RIPE + 1.3, 0.25)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="#fff6bd">
      {[
        [22, 22, 0],
        [38, 20, 0.35],
        [27, 48, 0.7],
        [36, 62, 0.2],
      ].map(([x, y, off]) => {
        const s = 0.6 + 0.4 * Math.abs(Math.sin((t - RIPE + off) * 5))
        return <path key={`${x}${y}`} d={`M${x} ${y - 2.6 * s} L${x + 0.8 * s} ${y - 0.8 * s} L${x + 2.6 * s} ${y} L${x + 0.8 * s} ${y + 0.8 * s} L${x} ${y + 2.6 * s} L${x - 0.8 * s} ${y + 0.8 * s} L${x - 2.6 * s} ${y} L${x - 0.8 * s} ${y - 0.8 * s} Z`} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const b = brother(t)
  const head = personRig({ ...b.place, pose: b.pose }).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const heldNode = b.held ? <Sheaf x={b.sheaf[0]} y={b.sheaf[1]} /> : undefined
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Kura />
        <Rice t={t} />
        <Shimmer t={t} />
        <Wanderer t={t} />
        {b.placed && <Sheaf x={b.sheaf[0]} y={b.sheaf[1]} />}
        <Layer opacity={span(t, 0.2, 0.3)}>
          <Person {...b.place} pose={b.pose} look={{ ...LOOKS.student, hat: 'straw' }} face={b.face} lift={b.hop} held={heldNode} />
          <Sweat t={t} x={head[0] + 7} y={head[1] - 5} show={during(t, ARRIVE - 0.3, SURPRISE, 0.2)} dir={1} />
          <Notice x={head[0]} y={head[1] - 3} r={5} show={during(t, SURPRISE, SURPRISE + 0.5, 0.1)} dir={1} />
          <Hearts t={t} x={head[0] + 2} y={head[1] - 8} show={during(t, CHEER + 0.2, INK - 0.4, 0.2)} />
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
    { at: 0, label: '青い いね', sound: 'pop' },
    { at: 0.5, label: 'お兄さんが やってくる' },
    { at: RIPE, label: 'いねが きんいろに みのる', sound: 'pop' },
    { at: CUT, label: 'いねを かりとる' },
    { at: CARRY, label: '村の くらへ はこぶ' },
    { at: PUT, label: 'くらに おさめる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '税 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
