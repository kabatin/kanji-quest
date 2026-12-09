/*
 * 棒(ぼう): うんどうかいの ぼうたいそう。木の 長い ぼうを、りょうてで ぐっと もちあげる。
 *
 * ほね(画と絵の対応)
 *   1〜4画目(木)   … 左の 木。みき(2画目)、よこに のびた えだ(1画目)、左右に たれた えだ(3・4画目)
 *   5・6・7画目    … ぼうの 上の はし あたり(ぼうの 先に むすんだ はた と 上の ほう)
 *   8・9画目       … ぼうを ささえて ふんばる 子の からだ(あたま の 右の 上〜 てまえ の うで)
 *   10・11画目     … 子の りょうてが ぼうを にぎる ところ(上の 手 と 下の 手)
 *   12画目         … 立ちあがった ぼう の 下の ぶぶん(じめん まで)
 *
 * ながれ
 *   木が そだつ。木に 長い ぼうが たてかけて ある(てっぺんは しげみの 中)
 *   → 子どもが あるいてきて、ぼうを 見上げる → りょうてで ぎゅっと にぎる
 *   → 「ふんっ」と 力を こめて もちあげる(ぼうの 先が しげみから ぬけ、おどろいた 小鳥が とびたつ)
 *   → ぼうが すっと 立つ。先に 赤い はたが ひらひら。子どもは にっこり
 *   → ほね が ひかって、絵が うすくなり、字「棒」が のこる
 *
 * 人は Person。あるきは walk。ぼうは 地面の 一点(ぼうの 根もと)を じくに まわす。
 * りょうてが ぼうに のるように、手の 場所は ぼうの 上の 点から 計算して { to } で わたす。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Canopy, LOOKS, mixLimb, PALETTE, Person, Sweat, walk, type PersonPose } from '../sceneFigures'

const CHAR = '棒'

/** くぎり の時間(秒) */
const WALK_FROM = 0.9
const WALK_TO = 2.6
/** ぼうを 見上げて、手を のばす */
const REACH = 2.9
const GRAB = 3.3
/** もちあげる あいだ */
const LIFT_FROM = 3.6
const LIFT_TO = 5.4
const INK = 6.3
const DONE = 9.6
const DURATION = 10.4

const GROUND = 96
/** 子の こし の x(立って ぼうを にぎる 場所) */
const KID_X = 53
/** ぼうが たてかけて ある うちは、手が とどく ように 少し てまえ(左)に 立つ。もちあげる ときに 1歩 ふみだす */
const KID_FIRST_X = 45
const STEP_FROM = 3.9
const STEP_TO = 4.9
const KID_HEIGHT = 46
/** ぼうの 根もと(じめん に つく はし)と 長さ。立つと 12画目 の 上に のる */
const POLE_BASE: readonly [number, number] = [68, 97.5]
const POLE_LENGTH = 86
const POLE_WIDTH = 3.6
/** ぼうを たてかけた ときの かたむき(度。マイナス = 木の ほうへ) */
const LEAN_ANGLE = -26
/** 手の 場所: 根もとから の きょり(上の 手 と 下の 手) */
const UPPER_HAND = 34
const LOWER_HAND = 22

const POLE_LIGHT = '#d9a76a'
const POLE_DARK = '#b5834c'
const FLAG_RED = '#e5463b'

/** ぼうの かたむき(度)。たてかけ → ぐらぐら しながら もちあがる → すっと 立つ */
function poleAngle(t: number): number {
  const rise = span(t, LIFT_FROM, LIFT_TO, easeInOut)
  // もちあげる とちゅう は おもくて、ぐらっ ぐらっ と ゆれる
  const wobble = wave(t, 0.5) * 2.2 * Math.sin(rise * Math.PI)
  return mix(t, LIFT_FROM, LIFT_TO, LEAN_ANGLE, 0, easeInOut) + wobble
}

/** ぼうの 上の 点(根もとから d の ところ)の 画面の 場所 */
function polePoint(angle: number, d: number): readonly [number, number] {
  const r = (angle * Math.PI) / 180
  return [POLE_BASE[0] + d * Math.sin(r), POLE_BASE[1] - d * Math.cos(r)]
}

function Pole({ t, angle }: { readonly t: number; readonly angle: number }) {
  const [bx, by] = POLE_BASE
  const top = by - POLE_LENGTH
  const flap = wave(t, 0.7)
  const flag = span(t, LIFT_TO - 0.6, LIFT_TO, easeOut)
  return (
    <>
      <ellipse cx={bx} cy={by + 1.3} rx="5" ry="1.4" fill="#000000" opacity="0.12" />
      <Layer rotate={angle} origin={[bx, by]}>
        <rect x={bx - POLE_WIDTH / 2} y={top} width={POLE_WIDTH} height={POLE_LENGTH + 1.5} rx="1.6" fill={POLE_LIGHT} />
        <rect x={bx + 0.2} y={top} width={POLE_WIDTH / 2 - 0.2} height={POLE_LENGTH + 1.5} rx="0.9" fill={POLE_DARK} />
        <path d={`M${bx - 0.6} ${top + 14} v8 M${bx - 0.6} ${top + 40} v7 M${bx - 0.6} ${top + 62} v6`} stroke={POLE_DARK} strokeWidth="0.6" strokeLinecap="round" fill="none" />
        {/* ぼうの 先に むすんだ 赤い はた(立ちあがって から ひらひら) */}
        <Layer scale={flag} origin={[bx + 1, top + 2]}>
          <path d={`M${bx + 1.6} ${top + 1} q${5 + flap * 1.2} ${-1.2 + flap} ${10 + flap * 1.6} ${0.4 + flap * 0.6} q${-3} ${2.2} ${-0.6 + flap * 0.4} ${4.6} q${-4.6} ${1.2 - flap} ${-9.4 - flap * 1.4} ${0.8} Z`} fill={FLAG_RED} />
          <circle cx={bx} cy={top + 0.6} r="1.5" fill={POLE_LIGHT} />
        </Layer>
      </Layer>
    </>
  )
}

/** 木。みき と えだ は 字の 1〜4画目、しげみ は その 上 */
function LeftTree({ t, grow }: { readonly t: number; readonly grow: number }) {
  const trunk = span(t, 0, 0.55, backOut)
  const boughs = span(t, 0.3, 0.75, backOut)
  const sway = wave(t, 3.4) * 1.1
  return (
    <>
      <ellipse cx="30.5" cy="98" rx={13 * trunk} ry="2.6" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[30.4, 98]}>
        <path d="M22.5 98.4 Q29 92 28.2 84 L33.2 84 Q33 92 39.5 98.4 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={2} color={PALETTE.bark} width={7.6} />
        <path d="M29 58 q1.4 5 0 10 M32 74 q-1.2 4 0.2 8" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.1" strokeLinecap="round" />
      </Layer>
      <Layer scale={boughs} origin={[30.4, 40]}>
        {[1, 3, 4].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={n === 1 ? 5 : 4.4} />
        ))}
      </Layer>
      <g opacity={grow}>{null}</g>
      <Layer rotate={sway} origin={[30, 30]}>
        <circle cx="14" cy="42.5" r="4.6" fill={PALETTE.leafDark} opacity={boughs} />
        <circle cx="16" cy="40.8" r="3.2" fill={PALETTE.leaf} opacity={boughs} />
        <circle cx="12.5" cy="72.5" r="3.6" fill={PALETTE.leafDark} opacity={boughs} />
        <circle cx="42" cy="55.5" r="3.4" fill={PALETTE.leafDark} opacity={boughs} />
      </Layer>
    </>
  )
}

/** 木の てっぺんの しげみ(ぼうの 先が かくれる) */
function Crown({ t }: SceneProps) {
  const sway = wave(t, 3.4) * 1.1
  // ぼうが ぬけて ゆれる ところで、しげみが ぶるっと ゆれる
  const shake = Math.sin(span(t, LIFT_FROM, LIFT_FROM + 0.8) * Math.PI * 4) * 2.4 * (1 - span(t, LIFT_FROM, LIFT_FROM + 0.8))
  return <Canopy x={30} y={11} r={25} grow={span(t, 0.5, 1)} sway={sway + shake} />
}

/** しげみ に とまっていた 小鳥。ぼうが ぬけて ゆれると おどろいて とびたつ */
function Songbird({ t }: SceneProps) {
  const arrive = span(t, 1.0, 1.6, easeOut)
  const away = span(t, LIFT_FROM + 0.1, LIFT_FROM + 1.3, easeOut)
  if (arrive <= 0 || away >= 1) return null
  const hop = away <= 0 ? Math.abs(wave(t, 0.8)) * (arrive >= 1 ? 0.7 : 0) : 0
  const x = away > 0 ? 38 + away * 78 : 62 - arrive * 24
  const y = away > 0 ? 34 - away * 24 - Math.sin(away * Math.PI) * 6 : -6 + arrive * 40 - hop
  return <Bird x={x} y={y} t={t} flying={arrive < 1 || away > 0} facing={away > 0 ? 'right' : 'left'} />
}

/** ゆれて おちる 葉 */
function FallingLeaf({ t }: SceneProps) {
  const p = span(t, LIFT_FROM + 0.1, LIFT_TO + 0.6)
  if (p <= 0 || p >= 1) return null
  const x = 40 - p * 8 + Math.sin(p * 8) * 5
  return <path d="M0 -3 Q2.6 0 0 3 Q-2.6 0 0 -3 Z" fill={PALETTE.leafLight} stroke={PALETTE.leafDark} strokeWidth="0.5" transform={`translate(${x} ${26 + p * 66}) rotate(${Math.sin(p * 8) * 50 + 20})`} />
}

/** 子ども の 場所と かっこう */
function kidAt(t: number) {
  const first = walk(t, { from: KID_FIRST_X - 56, to: KID_FIRST_X, start: WALK_FROM, end: WALK_TO, build: 'child', height: KID_HEIGHT })
  // ぼうを にぎった まま、あしを そろえて 1歩 ふみだす(うでは ぼうに のせる)
  const walking = t < STEP_FROM ? first : walk(t, { from: KID_FIRST_X, to: KID_X, start: STEP_FROM, end: STEP_TO, build: 'child', height: KID_HEIGHT, armSwing: 0 })
  const angle = poleAngle(t)
  const upper = polePoint(angle, UPPER_HAND)
  const lower = polePoint(angle, LOWER_HAND)
  const reach = span(t, REACH, GRAB, easeInOut)
  const hang = { swing: 4, bend: 10 }
  const straining = t >= GRAB && t < LIFT_TO + 0.2
  const done = span(t, LIFT_TO, LIFT_TO + 0.5)
  // つよく ふんばる: 上体を すこし まえに、あたまは ぼうを 見上げる
  const effort = span(t, GRAB, LIFT_FROM + 0.4) * (1 - done)
  const rightArm = mixLimb(hang, { to: upper }, reach)
  const leftArm = mixLimb(hang, { to: lower }, reach)
  const arrived = t >= WALK_TO
  const pose: PersonPose = arrived
    ? { ...walking.pose, rightArm, leftArm, torso: 5 * effort - 2 * done, head: mix(t, WALK_TO, REACH, 0, -10, easeInOut) * (1 - done) - 4 * effort }
    : { ...walking.pose, torso: 2 }
  const face = t < WALK_FROM + 1.4 ? 'smile' : t < GRAB ? 'worried' : straining ? 'strain' : 'joy'
  return { ...walking, y: GROUND, pose, face, angle, upper, lower } as const
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 12)
  const kid = kidAt(t)
  const { angle, upper: _upper, lower: _lower, face, ...place } = kid
  void _upper
  void _lower
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const headX = place.x
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <LeftTree t={t} grow={1} />
        <Layer opacity={span(t, 0.5, 1.0)}>
          <Pole t={t} angle={angle} />
        </Layer>
        <Crown t={t} />
        <Songbird t={t} />
        <Layer opacity={span(t, WALK_FROM - 0.1, WALK_FROM + 0.15)}>
          <Person {...place} look={LOOKS.boy} face={face} />
          <Sweat t={t} x={headX - 8} y={GROUND - KID_HEIGHT - 4} show={during(t, GRAB + 0.2, LIFT_TO, 0.25)} />
        </Layer>
        <FallingLeaf t={t} />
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
    { at: 0, label: '木が そだつ。長い ぼうが たてかけて ある', sound: 'pop' },
    { at: WALK_FROM, label: '子どもが あるいてくる' },
    { at: GRAB, label: 'りょうてで ぼうを ぎゅっと にぎる', sound: 'pop' },
    { at: LIFT_FROM, label: 'ぐっと もちあげる。小鳥が とびたつ' },
    { at: LIFT_TO, label: 'ぼうが 立つ。はたが ひらひら' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '棒 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
