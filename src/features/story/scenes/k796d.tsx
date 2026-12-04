/*
 * 祭(まつり): ごちそうの お肉を、かみさまの 台に そなえて、みんなで おいわい。
 *
 * ほね(画と絵の対応)
 *   1〜4画目   … お肉(月の かたち)。さいごは お肉が 台の 上の ほうに おかれる
 *   5・6画目   … 手(又)。お肉を もって のばした うで
 *   7画目(一)  … 台の 上の 小さな たな(お肉を のせる いた)
 *   8画目(一)  … 台の 大きな てんばん
 *   9画目(亅)  … 台の まんなかの あしら(しっかりした 柱)
 *   10・11画目  … 台の 左右に ひらいた あし
 *
 * ながれ
 *   台が たつ → 村の人が お肉を おちないように そっと もって あるいてくる
 *   → 台の まえで 止まり、たかく かかげて「かみさま、どうぞ」 → たなに そっと のせる
 *   → ぱあっと 光が さして、にっこり。ちょうちんが ともり、子どもが かけてきて おおよろこび
 *   → ほね が ひかって、絵が うすくなり、字「祭」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, LOOKS, mixLimb, Person, personRig, walk, type Expression, type Limb, type PersonPose, type Placement, type Point } from '../sceneFigures'

const CHAR = '祭'

/** くぎり の時間(秒) */
const WALK_START = 0.9
const WALK_END = 2.9
/** お肉を たかく かかげる */
const LIFT = 3.2
/** たなに おろして のせる */
const PLACE = 4.4
const SET = 5.1
/** 手を あわせて よろこぶ。ちょうちん が ともる */
const CHEER = 5.3
const INK = 7.0
const DONE = 10.0
const DURATION = 10.6

const GROUND = 96
/** 村の人(こし)の x と 背。体格 は おとな */
const ADULT_X = 80
const ADULT_H = 58
/** お肉が おかれる ばしょ(たな の 上。7画目の すこし 上) */
const SHELF_MEAT: Point = [55, 46.2]
/** 子どもの たつ ばしょ */
const KID_X = 9
const KID_H = 44

const WOOD = '#a8734c'
const WOOD_LIGHT = '#c99468'
const WOOD_DARK = '#8a5a3a'

/** 台(示の かたち)。みんなで つくった 木の 台が ぽん と たつ */
function Altar({ t }: SceneProps) {
  const rise = span(t, 0, 0.7, backOut)
  const post = { fill: 'none', stroke: WOOD_DARK, strokeWidth: 2.2, strokeLinecap: 'round' } as const
  return (
    <>
      <ellipse cx="54" cy="97.4" rx={34 * Math.min(1, rise)} ry="2.6" fill="#000000" opacity="0.1" />
      <Layer scaleY={rise} scaleX={0.7 + 0.3 * Math.min(1, rise)} origin={[54, 96]}>
        {/* あし(10・11画目)と まんなかの 柱(9画目) */}
        <Bone char={CHAR} n={10} color={WOOD_DARK} width={4.4} />
        <Bone char={CHAR} n={11} color={WOOD_DARK} width={4.4} />
        <Bone char={CHAR} n={9} color={WOOD} width={4.8} />
        {/* てんばん(8画目)と 上の たな(7画目)。たなは 2本の みじかい 柱で ささえる */}
        <path d="M43 52.5 V64" {...post} />
        <path d="M66 52.5 V64" {...post} />
        <Bone char={CHAR} n={8} color={WOOD_LIGHT} width={4.8} />
        <Bone char={CHAR} n={7} color={WOOD_LIGHT} width={3.4} />
      </Layer>
    </>
  )
}

/** 骨つきの お肉。なかみ の まん中 が (0,0)。ほね の ほうが 左 */
function Meat({ x, y, angle = 0, scale = 1 }: { readonly x: number; readonly y: number; readonly angle?: number; readonly scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}>
      <path d="M-9.6 -1.2 L-5 -1 L-5 1.2 L-9.6 1.4" fill="#f6efe0" />
      <circle cx="-10" cy="-1.6" r="1.7" fill="#f6efe0" />
      <circle cx="-10" cy="1.8" r="1.7" fill="#f6efe0" />
      <ellipse cx="1" cy="0" rx="6.6" ry="5" fill="#bf4a38" />
      <ellipse cx="2" cy="-1.4" rx="4.4" ry="2.6" fill="#dd6c55" />
      <path d="M-1.6 0.8 Q1 -0.6 4.4 0.4" fill="none" stroke="#f3c9b9" strokeWidth="0.8" strokeLinecap="round" />
    </g>
  )
}

/** 村の人の 場所と かっこう。お肉を もって あるく → かかげる → たなに おく → 手を あわせる */
function adultAt(t: number): Placement & { readonly face: Expression } {
  const w = walk(t, { from: 140, to: ADULT_X, start: WALK_START, end: WALK_END, build: 'adult', height: ADULT_H, armSwing: 6 })
  const raise = span(t, LIFT, LIFT + 0.8, easeInOut)
  const lower = span(t, PLACE, PLACE + 0.6, easeInOut)
  const clap = span(t, SET, SET + 0.4, easeInOut)
  // お肉を もつ うで: むねの まえ → 上へ → たなの 高さへ → 手を あわせる
  const chest: Limb = { swing: 52, bend: 72 }
  const up: Limb = { swing: 152, bend: 14 }
  const hands: Limb = { swing: 58, bend: 96 }
  const arm = (dy: number): Limb => mixLimb(mixLimb(mixLimb(chest, up, raise), { to: [SHELF_MEAT[0] + 7, SHELF_MEAT[1] + 1.5 + dy] }, lower), hands, clap)
  const lean = -4 * raise * (1 - lower) + 3 * lower * (1 - clap)
  const pose: PersonPose = { ...w.pose, rightArm: arm(0), leftArm: arm(1.6), torso: lean, head: -8 * raise * (1 - lower) + 4 * clap }
  const face: Expression = t < LIFT ? 'worried' : t < PLACE ? 'strain' : t < CHEER ? 'smile' : 'joy'
  return { ...w, y: GROUND, pose, face }
}

/** お肉の いち と かたむき。もっている あいだは 手の 先、おいたあとは たなの 上 */
function meatAt(t: number, hand: Point): { readonly at: Point; readonly angle: number } {
  const set = span(t, PLACE + 0.5, SET, easeOut)
  const at: Point = [hand[0] + (SHELF_MEAT[0] - hand[0]) * set, hand[1] + (SHELF_MEAT[1] - hand[1]) * set]
  // もっている ときは 手の すこし 上、むこうむき。ほねの ほうが てまえ
  const held: Point = [at[0] - 3 * (1 - set), at[1] - 3.4 * (1 - set)]
  const raise = span(t, LIFT, LIFT + 0.8)
  return { at: held, angle: -10 - 12 * raise * (1 - set) }
}

/** お肉が ぶじに のった とき、台の 上に ぱあっと さす 光 */
function Blessing({ t }: SceneProps) {
  const show = during(t, SET - 0.1, INK + 0.4, 0.5)
  if (show <= 0) return null
  const pulse = 1 + wave(t, 0.9) * 0.05
  return (
    <g opacity={show}>
      <circle cx={SHELF_MEAT[0]} cy={SHELF_MEAT[1]} r={20 * pulse} fill="#ffe27a" opacity="0.2" />
      <circle cx={SHELF_MEAT[0]} cy={SHELF_MEAT[1]} r={12 * pulse} fill="#fff1a8" opacity="0.28" />
    </g>
  )
}

/** かざりの ちょうちん。おいわい に なると、ひとつずつ ともる */
function Lanterns({ t }: SceneProps) {
  const xs = [8, 30, 52, 74, 96]
  return (
    <>
      <path d="M0 3.4 Q54 10 109 3.4" fill="none" stroke="#7a5a3c" strokeWidth="0.7" opacity={span(t, CHEER - 0.1, CHEER + 0.2)} />
      {xs.map((x, i) => {
        const on = span(t, CHEER + i * 0.12, CHEER + i * 0.12 + 0.4, backOut)
        if (on <= 0) return null
        const y = 3.4 + 6.6 * (1 - ((x - 54.5) / 54.5) ** 2)
        const sway = wave(t + i * 0.5, 1.6) * 3
        const size = Math.max(0, on)
        return (
          <Layer key={x} x={0} y={0} rotate={sway} origin={[x, y]} scale={size}>
            <circle cx={x} cy={y + 4.4} r="3.6" fill="#ffe27a" opacity="0.28" />
            <ellipse cx={x} cy={y + 4.4} rx="2.7" ry="3.2" fill={i % 2 === 0 ? '#e8503a' : '#f0a43c'} />
            <rect x={x - 1.3} y={y + 0.8} width="2.6" height="1.1" rx="0.4" fill="#6b4a32" />
            <rect x={x - 1.3} y={y + 7.1} width="2.6" height="0.9" rx="0.4" fill="#6b4a32" />
          </Layer>
        )
      })}
    </>
  )
}

/** 子ども: おいわい に かけてきて、りょうてを あげて ぴょんぴょん */
function Kid({ t }: SceneProps) {
  const start = CHEER - 0.3
  if (t < start) return null
  const w = walk(t, { from: -16, to: KID_X, start, end: start + 0.9, build: 'child', height: KID_H, step: KID_H * 0.42 })
  const arrived = span(t, start + 0.9, start + 1.2)
  const hop = Math.abs(wave(t - start - 0.9, 0.55)) * 2.4 * arrived
  const cheer: Limb = { swing: 120 + wave(t, 0.5) * 8, bend: 10 }
  const pose: PersonPose = { ...w.pose, rightArm: mixLimb(w.pose.rightArm ?? { swing: 4, bend: 8 }, cheer, arrived), leftArm: mixLimb(w.pose.leftArm ?? { swing: 4, bend: 8 }, cheer, arrived) }
  return <Person {...w} y={GROUND} look={LOOKS.girl} face={arrived > 0 ? 'joy' : 'smile'} lift={hop} pose={pose} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const adult = adultAt(t)
  const rig = personRig(adult)
  const hand = rig.world.arms.right.end
  const meat = meatAt(t, hand)
  const head = rig.world.head
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <ellipse cx="54" cy="97" rx="48" ry="4" fill="#e6d3a4" opacity="0.7" />
        <Altar t={t} />
        <Blessing t={t} />
        <Layer opacity={span(t, WALK_START - 0.1, WALK_START + 0.15)}>
          <Person {...adult} look={LOOKS.man} />
        </Layer>
        {t >= WALK_START && <Meat x={meat.at[0]} y={meat.at[1]} angle={meat.angle} />}
        <Hearts t={t} x={head[0] - 3} y={head[1] - 9} show={during(t, SET + 0.2, CHEER + 1.6, 0.3)} />
        <Lanterns t={t} />
        <Kid t={t} />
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
    { at: 0, label: '木の 台が たつ', sound: 'pop' },
    { at: WALK_START, label: 'お肉を そっと もって あるいてくる' },
    { at: LIFT, label: 'かみさま、どうぞ と かかげる' },
    { at: PLACE, label: '台の たなに そっと のせる', sound: 'pop' },
    { at: CHEER, label: 'ひかりが さして、みんなで おいわい' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '祭 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
