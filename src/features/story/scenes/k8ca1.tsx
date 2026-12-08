/*
 * 財(ざい): むかしの おかねは 貝。つちに うめたら 芽が 出て、たからが ふえた。
 *
 * ほね(画と絵の対応)
 *   1〜7画目(貝) … 貝を ならべる たな。1・2画目が よこの はしら、3・4・5画目が 3だんの いた、
 *                    6・7画目が 下の あし。たなの いたの上に、貝が ふえていく
 *   8〜10画目(才) … 土から 出た 芽。9画目が くき、8画目が よこに のびた 葉、10画目が ななめに のびた 葉
 *
 * ながれ
 *   からっぽの たなを 見て、しょんぼりした 子が 貝を 1こ もって あるいてくる
 *   → しゃがんで 土に 貝を うめる → 土から 芽が ぐんぐん 出る(子は びっくり)
 *   → 芽が ゆれるたび、たなに 貝が ぽん ぽん ふえる(子は 大よろこび)
 *   → ほね が ひかって、絵が うすくなり、字「財」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Dust, mixLimb, mixPose, Notice, PALETTE, Person, personRig, posture, Sigh, walk, LOOKS, type PersonProps } from '../sceneFigures'

const CHAR = '財'

/** くぎり の時間(秒) */
const WALK_FROM = 0.8
const WALK_TO = 2.7
const SQUAT_END = 3.3
const BURY = 3.6
const COVER = 4.3
const SPROUT = 4.8
const SPROUT_END = 5.9
const STAND = 5.6
const POP = 6.1
const INK = 8.0
const DONE = 11.0
const DURATION = 11.8

const GROUND = 96
/** 芽が 出る 場所(9画目の くき の x)と、うめる 場所 */
const SPROUT_X = 82.5
const SPROUT_BASE: readonly [number, number] = [SPROUT_X, 91]
const BURY_SPOT: readonly [number, number] = [84.5, 94.5]
/** 子の こし の x(うめる ときの ばしょ)と、画面の外 */
const KID_X = 99
const KID_FROM = 128
const KID = { build: 'child', height: 44 } as const
const STAND_POSE = posture('stand', 'left')
const SQUAT_POSE = posture('squat', 'left')

type Pt = readonly [number, number]

/** たなの 3だんの いた(3・4・5画目)の 上の 点。貝は ここへ ならぶ */
const SHELVES: readonly { readonly y: number; readonly xs: readonly number[] }[] = [
  { y: 36.4, xs: [26.5, 33, 39.5] },
  { y: 51.4, xs: [26.5, 33, 39.5] },
  { y: 68.2, xs: [26.5, 33, 39.5] },
]
/** 貝が ふえる じゅん(下の だん から 上へ、左から 右へ) */
const SHELL_SPOTS: readonly Pt[] = [...SHELVES].reverse().flatMap((row) => row.xs.map((x): Pt => [x, row.y - 0.9]))

const SHELL_COLOR = '#f6b7a8'
const SHELL_DARK = '#e08d7c'
const SHELL_LIGHT = '#fde0d4'
const WOOD = '#c98f55'

/** 貝(ほたて がた)。x は まんなか、y は 下の はし。size 1 で よこはば 6 */
function Shell({ x, y, size = 1, tilt = 0 }: { readonly x: number; readonly y: number; readonly size?: number; readonly tilt?: number }) {
  if (size <= 0) return null
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${size})`}>
      <path d="M-3 0 Q-3.7 -3.6 0 -5.2 Q3.7 -3.6 3 0 Z" fill={SHELL_COLOR} />
      <path d="M-1.6 -0.2 L-1.9 -3.9 M0 -0.2 L0 -4.6 M1.6 -0.2 L1.9 -3.9" stroke={SHELL_DARK} strokeWidth="0.45" strokeLinecap="round" fill="none" />
      <path d="M-1.7 0.5 Q0 -0.9 1.7 0.5 L1.2 -0.3 L-1.2 -0.3 Z" fill={SHELL_DARK} />
      <path d="M-2.4 -3.1 Q-2 -4.2 -0.9 -4.6" stroke={SHELL_LIGHT} strokeWidth="0.5" strokeLinecap="round" fill="none" />
    </g>
  )
}

/** 貝を ならべる たな。したから のびて、3だんの いた が そろう */
function Shelf({ t }: SceneProps) {
  const grow = span(t, 0.1, 0.8, backOut)
  return (
    <>
      <ellipse cx="32" cy="97.4" rx={19 * grow} ry="2.6" fill="#000000" opacity="0.1" />
      <Layer scaleY={grow} scaleX={0.7 + 0.3 * grow} origin={[32, 92]}>
        {[1, 2].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.barkDark} width={3.6} />
        ))}
        {[3, 4, 5].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={WOOD} width={3.4} />
        ))}
        {[6, 7].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.barkDark} width={3.6} />
        ))}
      </Layer>
    </>
  )
}

/** ふえる貝。ぽん と はずんで ならぶ */
function Shells({ t }: SceneProps) {
  return (
    <>
      {SHELL_SPOTS.map(([x, y], i) => {
        const at = POP + i * 0.15
        const k = span(t, at, at + 0.35, backOut)
        const ring = span(t, at, at + 0.45, easeOut)
        return (
          <g key={i}>
            <Shell x={x} y={y} size={Math.max(0, k) * 1.15} tilt={(i % 3) * 3 - 3} />
            {ring > 0 && ring < 1 && <circle cx={x} cy={y - 2.5} r={2 + ring * 5} fill="none" stroke="#ffffff" strokeWidth="0.7" opacity={1 - ring} />}
          </g>
        )
      })}
    </>
  )
}

/** 土から 出る 芽(才)。くき が のびて、2まいの 葉が ひろがる */
function Sprout({ t }: SceneProps) {
  const stem = span(t, SPROUT, SPROUT + 0.7, backOut)
  const leaf = span(t, SPROUT + 0.45, SPROUT_END, backOut)
  if (stem <= 0) return null
  const sway = wave(t, 1.6) * 1.6 * span(t, SPROUT_END, SPROUT_END + 0.4)
  // ぽん と 貝が ふえる ときに、芽が ぷるんと ゆれる
  const pop = Math.sin((t - POP) * 9) * 1.6 * during(t, POP, POP + 2.5, 0.3)
  return (
    <Layer rotate={sway + pop} origin={SPROUT_BASE}>
      <Layer scaleY={stem} scaleX={0.6 + 0.4 * stem} origin={SPROUT_BASE}>
        <Bone char={CHAR} n={9} color={PALETTE.leafDark} width={3.6} />
      </Layer>
      <Layer scale={Math.max(0, leaf)} origin={[82.5, 38]}>
        <Bone char={CHAR} n={8} color={PALETTE.leaf} width={4.4} />
        <Bone char={CHAR} n={10} color={PALETTE.leaf} width={4.2} />
        <circle cx="97.5" cy="34" r="2.6" fill={PALETTE.leafLight} />
        <circle cx="52.5" cy="73.6" r="2.4" fill={PALETTE.leafLight} />
      </Layer>
    </Layer>
  )
}

/** 土の もりあがり。貝を うめたあとに ふくらむ */
function Mound({ t }: SceneProps) {
  const k = span(t, BURY + 0.3, COVER, easeOut)
  return (
    <>
      <ellipse cx={SPROUT_X + 1} cy={GROUND - 0.4} rx={7 * Math.max(0.35, k)} ry={Math.max(0.2, 2.6 * k)} fill="#a07448" />
      <ellipse cx={SPROUT_X + 0.5} cy={GROUND - 1.4} rx={4.6 * k} ry={1.3 * k} fill="#b98a58" />
    </>
  )
}

type Kid = { readonly person: PersonProps; readonly shell: { readonly x: number; readonly y: number; readonly size: number } | null }

/** t の しゅんかんの 子。あるいてくる → しゃがんで うめる → たちあがって よろこぶ を 1か所の Person に まとめる */
function kidAt(t: number): Kid {
  const w = walk(t, { from: KID_FROM, to: KID_X, start: WALK_FROM, end: WALK_TO, ...KID, armSwing: 14 })
  const squat = span(t, WALK_TO, SQUAT_END, easeInOut) * (1 - span(t, STAND, STAND + 0.6, easeInOut))
  const sit = mixPose(STAND_POSE, SQUAT_POSE, squat)
  // 貝を もつ うで(右むき でない ので、てまえ は 右手)。むねの 前 → 土の 上 → ひっこめる
  const carry: Pt = [w.x - 8, GROUND - 28]
  const dig: Pt = [BURY_SPOT[0] + 1.5, BURY_SPOT[1] - 2.5]
  const holdA = mixLimb(w.pose.rightArm ?? { swing: 4, bend: 8 }, { to: carry }, span(t, WALK_FROM, WALK_FROM + 0.3))
  const toGround = mixLimb(holdA, { to: dig }, span(t, WALK_TO, SQUAT_END + 0.2, easeInOut))
  const release = mixLimb(toGround, { swing: 6, bend: 10 }, span(t, BURY + 0.3, BURY + 0.8, easeInOut))
  // たちあがったら ばんざい、ぴょんぴょん
  const cheer = span(t, POP + 0.1, POP + 0.5) * (1 - span(t, INK - 0.5, INK))
  const hop = cheer > 0 ? Math.abs(Math.sin((t - POP) * Math.PI * 1.7)) * 4 * cheer : 0
  const banzai = { swing: 135, bend: 10 }
  const rightArm = mixLimb(release, banzai, cheer)
  const leftArm = mixLimb(w.pose.leftArm ?? { swing: 4, bend: 8 }, banzai, cheer)
  const moving = w.moving
  const face = t < BURY ? 'worried' : t < SPROUT + 0.2 ? 'smile' : t < POP ? 'surprised' : 'joy'
  const person: PersonProps = {
    ...w,
    y: GROUND,
    lift: hop,
    look: LOOKS.boy,
    face,
    pose: {
      ...w.pose,
      ...sit,
      rightArm,
      leftArm,
      torso: moving ? 4 : sit.torso,
      leftLeg: moving ? w.pose.leftLeg : sit.leftLeg,
      rightLeg: moving ? w.pose.rightLeg : sit.rightLeg,
    },
  }
  // 手の 中の 貝: 手に ついて うごき、うめた あとは 土の 中
  const hand = personRig(person).world.arms.right.end
  const inHand = t < BURY + 0.35
  const buried = span(t, BURY, BURY + 0.35, easeInOut)
  const shell = t < WALK_FROM - 0.1 ? null : inHand ? { x: hand[0], y: hand[1] + buried * 1.5, size: 0.9 - buried * 0.2 } : null
  return { person, shell }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 10)
  const kid = kidAt(t)
  const head = personRig(kid.person).world.head
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Shelf t={t} />
        <Shells t={t} />
        <Mound t={t} />
        <Sprout t={t} />
        <Person {...kid.person} />
        {kid.shell && <Shell x={kid.shell.x} y={kid.shell.y + 1} size={kid.shell.size} />}
        <Sigh x={head[0] + 5} y={head[1] + 3} p={span(t, 0.9, 2.2, easeOut)} show={during(t, 0.9, 2.2, 0.25)} dir={1} />
        <Dust x={BURY_SPOT[0]} y={GROUND - 1} p={span(t, BURY + 0.2, BURY + 0.9)} />
        <Notice x={head[0] - 3} y={head[1] - 10} r={4} show={during(t, SPROUT + 0.5, SPROUT + 1.4, 0.15)} dir={-1} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Layer scale={1 + Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05} origin={[54.5, 54.5]}>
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
    { at: 0, label: 'からっぽの たな', sound: 'pop' },
    { at: WALK_FROM, label: '貝を もって あるいてくる' },
    { at: BURY, label: '土に 貝を うめる', sound: 'pop' },
    { at: SPROUT, label: '芽が 出る', sound: 'pop' },
    { at: POP, label: '貝が ぽん ぽん ふえる', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '財 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
