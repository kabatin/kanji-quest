/*
 * 念(ねん): たんじょうびの しゃしんを パチリ。いまの きもちを、こころ(の はこ)に しまう。
 *
 * ほね(画と絵の対応)
 *   1・2画目(ノ・\) … パーティーの テントの やね(りょうがわ へ ひろがる 2本の ふち)
 *   3画目           … やねの 下に ひく かざりの ひも(三角の はた が ならぶ)
 *   4画目           … かざりの 下の はた(だいたい この あたり)
 *   5画目           … 子どもの あしもと(左)、きもちの 玉 の 1つめの あたり
 *   6画目           … こころの はこ(ふかい わん の ような はこ)の そこ
 *   7・8画目        … はこ の 上に おちて くる きもちの 玉(まんなか と 右)
 *
 * ながれ
 *   テントと こころの はこ が できる → 子どもが うれしそうに あるいてくる
 *   → カメラが パチリ(ぴかっ) → しゃしんを 手に とって にっこり
 *   → 「いまの きもち」が ぽわっと 3つの 玉に なって、むねから こころの はこへ しまわれる
 *   → はこが あたたかく ひかる → ほね が ひかり、絵が うすくなって 字「念」が のこる
 *
 * 人は Person。あるきは walk。しゃしんを もつのは holdPose。カメラ・テント・はこ は この場面で 描く。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, holdPose, LOOKS, mixPose, PALETTE, Person, walk, type PersonPose } from '../sceneFigures'

const CHAR = '念'

/** くぎり の時間(秒) */
const WALK_FROM = 1.0
const WALK_TO = 2.5
const FLASH = 3.0
/** しゃしんを 手に とる(うでが あがる) */
const PHOTO = 3.5
/** いまの きもちが 玉に なって むねから でる */
const ORB_FROM = 5.0
const ORB_GAP = 0.38
const ORB_TIME = 0.95
const INK = 7.9
const DONE = 11.0
const DURATION = 11.8

const GROUND = 96
const KID_X = 17
const KID_HEIGHT = 44

/** テントの やね(1・2画目 の ふち が のる) */
const ROOF_APEX: readonly [number, number] = [52.4, 10.6]
const ROOF_LEFT: readonly [number, number] = [14, 50]
const ROOF_RIGHT: readonly [number, number] = [97, 46]

/** こころの はこ: ふち の 高さ と、左右 の はし */
const BOX_TOP = 78
const BOX_LEFT = 33
const BOX_RIGHT = 80
const BOX_BOTTOM = 96.5
/** 玉が おちこむ 場所(はこ の 上) */
const ORB_TARGETS: readonly (readonly [number, number])[] = [
  [43, 82],
  [56, 82],
  [70, 82],
]

const TENT_RED = '#e86b5f'
const TENT_CREAM = '#fff3d6'
const BOX_WOOD = '#c98f5a'
const BOX_WOOD_DARK = '#a5764b'
const ORB_COLOR = '#ffb3c6'
const ORB_GLOW = '#ffe3ea'
const FLAG_COLORS = ['#ffd24a', '#7cc4f2', '#f7a8c0', '#8bd69a', '#ffd24a'] as const

/** テント: やねが ぽん と ひろがり、はしらが 立つ */
function Tent({ t }: SceneProps) {
  const grow = span(t, 0, 0.8, backOut)
  const pillars = span(t, 0.2, 0.7, easeOut)
  const flags = span(t, 0.5, 1.0, backOut)
  const sway = wave(t, 2.6) * 0.6
  return (
    <>
      {/* はしら(やね の 下の ふたつ) */}
      <rect x={ROOF_LEFT[0] + 1} y={ROOF_LEFT[1]} width="2.2" height={(GROUND - ROOF_LEFT[1]) * pillars} rx="1" fill="#b98b5e" />
      <rect x={ROOF_RIGHT[0] - 3.2} y={ROOF_RIGHT[1]} width="2.2" height={(GROUND - ROOF_RIGHT[1]) * pillars} rx="1" fill="#b98b5e" />
      <Layer scale={Math.max(0, grow)} origin={[52, 50]}>
        {/* やねの ぬの(うすい クリーム色)と、ふち の 赤 */}
        <path d={`M${ROOF_APEX[0]} ${ROOF_APEX[1]} L${ROOF_RIGHT[0]} ${ROOF_RIGHT[1]} L${ROOF_LEFT[0]} ${ROOF_LEFT[1]} Z`} fill={TENT_CREAM} />
        <Bone char={CHAR} n={1} color={TENT_RED} width={4.2} />
        <Bone char={CHAR} n={2} color={TENT_RED} width={4.2} />
      </Layer>
      {/* かざりの ひも と 三角の はた(3画目) */}
      <Layer scale={Math.max(0, flags)} origin={[54, 36]} rotate={sway}>
        <Bone char={CHAR} n={3} color="#8c6a4a" width={0.9} />
        {[44.5, 49.5, 54.5, 59.5, 64].map((x, i) => (
          <path key={x} d={`M${x - 2} 37.6 L${x + 2} 37.3 L${x} 42.4 Z`} fill={FLAG_COLORS[i]} />
        ))}
      </Layer>
    </>
  )
}

/** こころの はこ(わん の ような ふかい はこ)。玉が はいる ほど ハート が あたたかく ひかる */
function HeartBox({ t, filled }: { readonly t: number; readonly filled: number }) {
  const grow = span(t, 0.15, 0.9, backOut)
  const cx = (BOX_LEFT + BOX_RIGHT) / 2
  const body = `M${BOX_LEFT} ${BOX_TOP} L${BOX_RIGHT} ${BOX_TOP} Q${BOX_RIGHT - 1.5} ${BOX_BOTTOM} ${cx} ${BOX_BOTTOM} Q${BOX_LEFT + 1.5} ${BOX_BOTTOM} ${BOX_LEFT} ${BOX_TOP} Z`
  const glow = 0.35 + 0.65 * filled
  return (
    <Layer scale={Math.max(0, grow)} origin={[cx, GROUND]}>
      <ellipse cx={cx} cy="97.6" rx="28" ry="2.4" fill="#000000" opacity="0.1" />
      <path d={body} fill={BOX_WOOD} />
      {/* かげ(下がわ) */}
      <path d={`M${BOX_LEFT + 3} 90 Q${cx} 97.5 ${BOX_RIGHT - 3} 90 Q${BOX_RIGHT - 3} ${BOX_BOTTOM} ${cx} ${BOX_BOTTOM} Q${BOX_LEFT + 3} ${BOX_BOTTOM} ${BOX_LEFT + 3} 90 Z`} fill={BOX_WOOD_DARK} opacity="0.55" />
      {/* ふち */}
      <rect x={BOX_LEFT - 1.6} y={BOX_TOP - 1.6} width={BOX_RIGHT - BOX_LEFT + 3.2} height="3.6" rx="1.8" fill={BOX_WOOD_DARK} />
      {/* ハート(玉が はいると ひかる) */}
      <g transform={`translate(${cx} 87.6) scale(${1.9 + filled * 0.35})`}>
        <circle r="3.6" fill={ORB_GLOW} opacity={0.5 * filled} />
        <path d="M0 2.4 C-4 -0.6 -2.2 -3.6 0 -1.6 C2.2 -3.6 4 -0.6 0 2.4 Z" fill={PALETTE.heart} opacity={glow} />
      </g>
    </Layer>
  )
}

/** カメラ(さんきゃく つき)。じどうで パチリ と とる */
function Camera({ t }: SceneProps) {
  const appear = span(t, 0.4, 1.0, backOut)
  const blink = t > FLASH - 1.0 && t < FLASH ? (Math.floor(t * 6) % 2 === 0 ? 1 : 0.3) : 0.8
  return (
    <Layer scale={Math.max(0, appear)} origin={[98, GROUND]}>
      <path d="M98 81 L92.5 96.5 M98 81 L98 96.5 M98 81 L103.5 96.5" stroke="#5c5c66" strokeWidth="1.4" strokeLinecap="round" fill="none" />
      <rect x="91" y="70" width="14" height="11" rx="2" fill="#3b3f4a" />
      <rect x="93" y="68.2" width="5" height="2.6" rx="1" fill="#3b3f4a" />
      <circle cx="91.2" cy="75.4" r="4.2" fill="#2a2d35" />
      <circle cx="91.2" cy="75.4" r="2.4" fill="#7cc4f2" />
      <circle cx="101.5" cy="72.6" r="1" fill="#e5463b" opacity={blink} />
    </Layer>
  )
}

/** パチリ の ぴかっ。カメラの レンズ から ひろがる */
function Flash({ t }: SceneProps) {
  const show = during(t, FLASH, FLASH + 0.35, 0.12)
  if (show <= 0) return null
  const r = 6 + span(t, FLASH, FLASH + 0.3, easeOut) * 16
  return (
    <>
      <rect x="0" y="0" width="109" height="109" fill="#ffffff" opacity={show * 0.5} />
      <circle cx="91.2" cy="75.4" r={r} fill="#fffbe0" opacity={show * 0.85} />
    </>
  )
}

/** 子どもの しゃしん(ちいさな 四角い 紙。まんなか が 0,0) */
function Photo({ x, y, grow }: { readonly x: number; readonly y: number; readonly grow: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${Math.max(0, grow)})`}>
      <rect x="-5" y="-4.2" width="10" height="8.4" rx="0.8" fill="#ffffff" />
      <rect x="-4" y="-3.2" width="8" height="5.4" fill="#bfe3f7" />
      <circle cx="-1.4" cy="-1.4" r="1" fill="#ffd24a" />
      <path d="M-4 2.2 L-1 -0.4 L1 1.2 L2.2 0 L4 2.2 Z" fill="#8bd69a" />
    </g>
  )
}

type OrbState = { readonly x: number; readonly y: number; readonly size: number; readonly alpha: number }

/** きもちの 玉 i の 場所。むね から ふわっと 上へ でて、はこ へ おちる */
function orbAt(t: number, i: number, from: readonly [number, number]): OrbState {
  const start = ORB_FROM + i * ORB_GAP
  const p = span(t, start, start + ORB_TIME, easeInOut)
  const [tx, ty] = ORB_TARGETS[i]
  const rise = Math.sin(Math.min(1, p * 1.25) * Math.PI) * 17
  const pop = span(t, start - 0.15, start + 0.2, backOut)
  return {
    x: from[0] + (tx - from[0]) * p,
    y: from[1] + (ty - from[1]) * p - rise,
    size: Math.max(0, pop) * 2.6,
    alpha: p > 0 || t >= start - 0.15 ? 1 : 0,
  }
}

function Orb({ state, t }: { readonly state: OrbState; readonly t: number }) {
  if (state.alpha <= 0 || state.size <= 0) return null
  const pulse = 1 + wave(t, 0.5) * 0.12
  return (
    <g transform={`translate(${state.x} ${state.y})`}>
      <circle r={state.size * 1.9 * pulse} fill={ORB_GLOW} opacity="0.55" />
      <circle r={state.size} fill={ORB_COLOR} />
      <circle cx={-state.size * 0.3} cy={-state.size * 0.3} r={state.size * 0.32} fill="#ffffff" opacity="0.8" />
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)

  // 子ども: あるいてくる → ぴかっ に びっくり → しゃしん を もって にっこり
  const w = walk(t, { from: -18, to: KID_X, start: WALK_FROM, end: WALK_TO, build: 'child', height: KID_HEIGHT })
  const standing: PersonPose = { torso: 0, head: 0 }
  const placement = { ...w, y: GROUND, pose: standing }
  const hold = holdPose(placement, 'chest', 9)
  const reach = span(t, PHOTO, PHOTO + 0.6, easeInOut)
  const walking = t < WALK_TO + 0.05
  const pose: PersonPose = walking ? w.pose : { ...mixPose(standing, hold.pose, reach), head: mix(t, PHOTO + 0.3, PHOTO + 0.9, 0, 10) }
  const orbsStarted = t >= ORB_FROM - 0.1
  const allIn = span(t, ORB_FROM + 2 * ORB_GAP + ORB_TIME, ORB_FROM + 2 * ORB_GAP + ORB_TIME + 0.3)
  const face = t < FLASH - 0.4 ? (t < WALK_TO ? 'normal' : 'smile') : t < FLASH + 0.5 ? 'surprised' : allIn > 0 ? 'joy' : 'smile'

  // 玉が はこへ はいった かず(0〜1)
  const filled = [0, 1, 2].reduce((sum, i) => sum + span(t, ORB_FROM + i * ORB_GAP + ORB_TIME - 0.15, ORB_FROM + i * ORB_GAP + ORB_TIME + 0.15), 0) / 3

  const orbOrigin: readonly [number, number] = [hold.at[0] + 1, hold.at[1] - 2]
  const orbs = [0, 1, 2].map((i) => orbAt(t, i, orbOrigin))
  // 目線: しゃしん を 見る → 玉を 目で おう
  const gazeY = span(t, PHOTO + 0.4, PHOTO + 0.9) * (1 - span(t, ORB_FROM - 0.3, ORB_FROM))

  // 小鳥が テントの はし に とまって ちゅん
  const birdIn = span(t, 4.0, 4.8, easeOut)

  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Tent t={t} />
        <Camera t={t} />
        <Layer opacity={span(t, WALK_FROM - 0.1, WALK_FROM + 0.1)}>
          <Person
            {...placement}
            pose={pose}
            look={LOOKS.girl}
            face={face}
            gazeY={gazeY}
            held={reach > 0.4 ? <Photo x={hold.at[0]} y={hold.at[1]} grow={span(t, PHOTO + 0.3, PHOTO + 0.7, backOut)} /> : undefined}
          />
          <Hearts t={t} x={KID_X + 2} y={46} show={allIn > 0 ? during(t, ORB_FROM + 2 * ORB_GAP + ORB_TIME, ORB_FROM + 2 * ORB_GAP + ORB_TIME + 1.6, 0.3) : 0} />
        </Layer>
        {orbsStarted && orbs.map((o, i) => <Orb key={i} state={o} t={t} />)}
        <HeartBox t={t} filled={filled} />
        {birdIn > 0 && <Bird x={100 - birdIn * 44} y={9 + birdIn * 6 - Math.sin(birdIn * Math.PI) * 6} t={t} flying={birdIn < 1} facing="left" />}
        <Flash t={t} />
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
    { at: 0, label: 'パーティーの テントと こころの はこ', sound: 'pop' },
    { at: WALK_FROM, label: 'たんじょうびの 子が あるいてくる' },
    { at: FLASH, label: 'カメラが パチリ', sound: 'pop' },
    { at: PHOTO, label: 'しゃしんを 手に とって にっこり' },
    { at: ORB_FROM, label: 'いまの きもちを、こころの はこに しまう', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '念 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
