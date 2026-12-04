/*
 * 具(そなえる・どうぐ): 子どもが、りょうてで ごちそうの うつわを はこぶ。
 *
 * ほね(画と絵の対応)
 *   1・2画目   … 三だんの おじゅう(ごちそうの うつわ)の ひだりがわ と、ふた の ふち と みぎがわ
 *   3・4・5画目 … おじゅう の だんの さかいめ と、いちばん下の ふち
 *   6画目(一)  … ごちそうを のせる 台(ざたく)の いた
 *   7・8画目   … 台の ひらいた 2本の あし(丌 = りょうて で ささげる 台)
 *
 * ながれ
 *   台が できる → 子どもが おじゅう を あたまの 上に のせて、りょうてで ささえて あるいてくる
 *   (おもくて ぐっと ちからを 入れる・あせ) → 台の まえで とまり、そっと 台の 上へ おしだして おく
 *   → ほっとして こちらを むき、「できた!」と りょううでを あげて とびはねる(湯気が のぼる)
 *   → ほね が ひかって、絵が うすくなり、字「具」が のこる
 *
 * 人は Person。あるきは walk、りょうてで もつ しぐさは holdPose('overhead')、むきは turnAround。
 * 子どもは 台より てまえ(y = 104)に 立つ。てまえ の ほうが 大きく 見える ので、
 * おじゅう(高さ 42)を あたまの 上に かかげても 画面の 上に おさまる。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, holdPose, LOOKS, mixLimb, mixPose, PALETTE, Person, posture, Sigh, Sweat, turnAround, walk, type Placement } from '../sceneFigures'

const CHAR = '具'

/** くぎり の 時間(秒) */
const WALK_START = 0.9
const WALK_END = 3.8
const LOWER_START = 3.9
const LOWER_END = 4.8
const RELEASE_END = 5.1
const TURN = 5.2
const CHEER = 5.6
const INK = 6.8
const DONE = 9.8
const DURATION = 10.8

/** 子どもの 足もと(台より てまえ) */
const KID_Y = 104
const KID_HEIGHT = 44
/** 子どもが とまる x(おじゅうの まんなか 54.5 より 少し うしろ) */
const KID_STOP_X = 47
/** おじゅうの まんなか(字の 目 の まんなか) */
const VESSEL_X = 54.5
/** おじゅうの 台座の 下(ざたくの いたの うえ) */
const VESSEL_SET_Y = 67.5

const LACQUER_DARK = '#a8322c'
const LACQUER = '#d4493a'
const LACQUER_LIGHT = '#e8664d'
const GOLD = '#f4c95d'
const WOOD_DARK = '#a5764b'

/** ごちそうを のせる 台。6画目が いた、7・8画目が ひらいた あし(本来 その形の もの なので Bone を 使う) */
function Table({ t }: SceneProps) {
  const grow = span(t, 0, 0.7, backOut)
  return (
    <Layer scaleX={0.7 + 0.3 * Math.min(1, grow)} scaleY={Math.max(0, grow)} origin={[54.5, 96]} opacity={Math.min(1, grow * 2)}>
      <ellipse cx="54.5" cy="97.5" rx="42" ry="2.6" fill="#000000" opacity="0.1" />
      {/* あし を いた に つなぐ ところ */}
      <path d="M38.4 70 h5.6 v8 h-5.6 z M64.4 70 h5.6 v8 h-5.6 z" fill={WOOD_DARK} />
      <Bone char={CHAR} n={7} color={PALETTE.bark} width={4.8} />
      <Bone char={CHAR} n={8} color={PALETTE.bark} width={4.8} />
      <Bone char={CHAR} n={6} color={PALETTE.bark} width={5.4} />
      <path d="M18 69.2 Q54 66.8 92 69.4" fill="none" stroke={PALETTE.barkDark} strokeWidth="0.7" strokeLinecap="round" opacity="0.5" />
    </Layer>
  )
}

/** 三だんの おじゅう。ふた(上)・まんなか・下 の 三だん と、したの 台座。字の 目 と 同じ 場所に 描く */
function Vessel() {
  return (
    <>
      {/* 台座(たかい あし の ついた 台) */}
      <path d="M38 58.4 H71 L74.6 67.5 H34.4 Z" fill={PALETTE.bark} />
      <path d="M36.6 64.6 H72.4 L74.6 67.5 H34.4 Z" fill={PALETTE.barkDark} opacity="0.55" />
      {/* 三だん */}
      <rect x="33.4" y="45" width="42" height="13.8" rx="2" fill={LACQUER_LIGHT} />
      <rect x="33.4" y="32" width="42" height="13.4" rx="1.6" fill={LACQUER} />
      <rect x="33.4" y="15.4" width="42" height="16.8" rx="3" fill={LACQUER_DARK} />
      {/* ふち の 金の 線 */}
      <path d="M33.8 32.2 H75 M33.8 45.2 H75" stroke={GOLD} strokeWidth="1.2" />
      {/* ふた の つまみ と かざり */}
      <circle cx="54.4" cy="13.6" r="2.2" fill={GOLD} />
      <rect x="53.4" y="14" width="2" height="2" fill={GOLD} />
      <circle cx="54.4" cy="39" r="3" fill={GOLD} />
      <circle cx="54.4" cy="39" r="1.3" fill={LACQUER} />
      <path d="M38 24 h33" stroke={GOLD} strokeWidth="0.9" strokeLinecap="round" opacity="0.8" />
      <circle cx="42" cy="52" r="1.5" fill={GOLD} />
      <circle cx="54.4" cy="52" r="1.5" fill={GOLD} />
      <circle cx="66.8" cy="52" r="1.5" fill={GOLD} />
      {/* つや(ハイライト 1だん) */}
      <path d="M36 18.5 V29 M36 35 V43 M36 48 V56" stroke="#ffffff" strokeWidth="1" strokeLinecap="round" opacity="0.28" />
    </>
  )
}

type CarryState = {
  /** おじゅうの まんなか x と、台座の 下 y */
  readonly cx: number
  readonly bottom: number
  readonly place: Placement
  readonly handPoint: readonly [number, number] | null
}

/** 子どもが あるいている あいだ(とまるまで)の 場所 */
function walkPlace(t: number): Placement {
  const w = walk(t, { from: -16, to: KID_STOP_X, start: WALK_START, end: WALK_END, build: 'child', height: KID_HEIGHT, step: 13, armSwing: 10 })
  return { ...w, y: KID_Y }
}

/** あたまの 上で ささえた おじゅうの 場所(あるいている とき、体に ついて うごく) */
function carryAt(t: number): { readonly cx: number; readonly bottom: number; readonly place: Placement; readonly pose: Placement['pose'] } {
  const place = walkPlace(t)
  const hold = holdPose(place, 'overhead', 10)
  // あたまの 上に のせて、りょうてを あげて ささえる(うでは とどく かぎり のばす)
  return { cx: hold.at[0], bottom: hold.at[1] + 1.8, place, pose: { ...place.pose, ...hold.pose } }
}

function carryState(t: number): CarryState {
  const carry = carryAt(Math.min(t, WALK_END))
  if (t < LOWER_START) return { cx: carry.cx, bottom: carry.bottom, place: { ...carry.place, pose: carry.pose }, handPoint: null }
  // おじゅうを まえへ おしだしながら、ゆっくり 台の 上へ おろす
  const k = span(t, LOWER_START, LOWER_END, easeInOut)
  const cx = mix(t, LOWER_START, LOWER_END, carry.cx, VESSEL_X, easeInOut)
  const bottom = mix(t, LOWER_START, LOWER_END, carry.bottom, VESSEL_SET_Y, easeInOut)
  const hand: readonly [number, number] = [cx - 1.5, bottom + 0.6]
  const gripped = k < 1 || t < LOWER_END
  return { cx, bottom, place: { ...carry.place, pose: { leftArm: { to: hand }, rightArm: { to: [hand[0] + 1, hand[1] - 0.5] } } }, handPoint: gripped ? hand : null }
}

/** 子ども(しゅやく)。はこぶ → おろす → てをはなす → むきなおって よろこぶ */
function Kid({ t }: SceneProps) {
  const state = carryState(t)
  const hang = { swing: 3, bend: 8 }
  const carrying = t < RELEASE_END
  const strain = t < LOWER_START
  const place = state.place
  // 手を はなす: おろした 手から、そのまま 下へ たらす
  const letGo = span(t, LOWER_END, RELEASE_END, easeInOut)
  const end: readonly [number, number] = [VESSEL_X - 1.5, VESSEL_SET_Y + 0.6]
  const releasedPose = { leftArm: mixLimb({ to: end }, hang, letGo), rightArm: mixLimb({ to: end }, hang, letGo) }
  const sidePose = t < LOWER_END ? place.pose : releasedPose
  // よろこぶ: りょううでを あげて とびはねる
  const cheer = span(t, CHEER, CHEER + 0.5, easeOut)
  const jump = during(t, CHEER + 0.3, CHEER + 1.7, 0.01) > 0 ? Math.abs(Math.sin((t - CHEER - 0.3) * 8)) * 3.2 : 0
  const front = t >= TURN
  const pose = front ? mixPose(posture('stand', 'front'), posture('banzai', 'front'), cheer) : sidePose
  const turn = front ? turnAround(t, TURN, 'right', 'front') : {}
  const face = carrying ? (strain ? 'strain' : 'worried') : t < TURN + 0.3 ? 'smile' : 'joy'
  return (
    <Person
      {...place}
      {...turn}
      x={place.x ?? KID_STOP_X}
      y={KID_Y}
      pose={pose}
      lift={jump}
      face={face}
      look={LOOKS.girl}
    />
  )
}

/** おじゅう の 上に のぼる 湯気(おいしそう) */
function Steam({ t }: SceneProps) {
  const show = span(t, LOWER_END + 0.1, LOWER_END + 0.7)
  if (show <= 0) return null
  return (
    <g fill="none" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" opacity={0.8 * show}>
      {[0, 1, 2].map((i) => {
        const p = ((t * 0.55 + i / 3) % 1)
        const x = 43 + i * 11.5 + wave(t + i, 1.4) * 1.2
        const y = 12 - p * 9
        return <path key={i} d={`M${x} ${y} q-2 -2.4 0 -4.4 q2 -2 0 -4`} opacity={Math.sin(p * Math.PI)} />
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const state = carryState(t)
  const head: readonly [number, number] = [state.place.x ?? KID_STOP_X, KID_Y - KID_HEIGHT]
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Table t={t} />
        <Layer x={state.cx - VESSEL_X} y={state.bottom - VESSEL_SET_Y} opacity={span(t, WALK_START - 0.3, WALK_START + 0.2)}>
          <Vessel />
        </Layer>
        <Steam t={t} />
        <Kid t={t} />
        <Sweat t={t} x={head[0] - 8} y={head[1] - 2} show={during(t, WALK_START + 0.6, WALK_END, 0.2)} />
        <Sigh x={head[0] - 7} y={head[1] + 8} p={span(t, LOWER_END, RELEASE_END + 0.2, easeOut)} show={during(t, LOWER_END, RELEASE_END + 0.2, 0.15)} />
        <Hearts t={t} x={head[0]} y={head[1] - 12} show={during(t, CHEER + 0.3, INK - 0.1, 0.2)} />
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
    { at: 0, label: 'ごちそうを のせる 台が できる', sound: 'pop' },
    { at: WALK_START, label: '子どもが りょうてで おじゅうを はこぶ' },
    { at: LOWER_START, label: '台の 上に そっと おく', sound: 'pop' },
    { at: CHEER, label: 'できた! と りょううでを あげる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '具 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
