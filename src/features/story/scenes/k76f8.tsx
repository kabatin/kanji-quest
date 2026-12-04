/*
 * 相(あい・みる): 子どもが 木を じっと 見る。木の ふしあなも 目のように こっちを 見かえす。
 *
 * ほね(画と絵の対応)
 *   1〜4画目(木) … 木の えだ・みき・左右に たれた えだ。みきの まんなかに 目のような ふしあな
 *   5〜9画目(目) … 小屋の まど の わく(たて2本・よこ 3本)。まど の 中で 木が うつる
 *   子ども      … 木と まど の あいだに 立って、木を 見あげる(字の 画には 重ねない)
 *
 * ながれ
 *   木と 小屋が できる → 子どもが 右から あるいてきて、木の まえで 立ちどまる
 *   → 木の みきに 目のような ふしあなが ぱちっと あく(子どもは びっくり)
 *   → 子どもが 動くと ふしあなの ひとみも 子どもを おいかける(見つめあう)
 *   → 子どもは にっこり 手を ふる → ほね が ひかって、絵が うすくなり、字「相」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Canopy, Hearts, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, walk, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '相'

/** くぎり の時間(秒) */
const ARRIVE = 0.9
const STOP = 2.6
/** ふしあなが あく */
const OPEN = 3.3
/** ひとみが 子どもを おいかける */
const FOLLOW = 4.3
/** 子どもが 手を ふる */
const WAVE = 5.2
const INK = 6.4
const DONE = 9.5
const DURATION = 10.4

const GROUND = 96
/** 子ども(こし)の x と 背の高さ */
const KID_X = 55
const KID_HEIGHT = 44
/** ふしあな(みきの まんなか、子どもの 目の たかさ) */
const KNOT: readonly [number, number] = [34.6, 58]

const FRAME = '#8a5a35'
const WALL = '#ecd3a8'
const WALL_SHADE = '#d9b985'
const ROOF = '#b5523f'
const GLASS = '#bfe6f7'
const HOLLOW = '#5a3a24'

function Tree({ t }: SceneProps) {
  const trunk = span(t, 0, 0.55, backOut)
  const boughs = span(t, 0.3, 0.75, backOut)
  const sway = wave(t, 3.4) * 1.1
  return (
    <>
      <ellipse cx="34.6" cy="97.6" rx={18 * trunk} ry="2.8" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[34.6, 96]}>
        <path d="M26 97 Q32 91 31 84 L38.2 84 Q37.6 91 44 97 Z" fill={PALETTE.bark} />
        <Bone char={CHAR} n={2} color={PALETTE.bark} width={9.5} />
      </Layer>
      <Layer scale={boughs} origin={[34.6, 38]}>
        {[1, 3, 4].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={n === 1 ? 6 : 5.4} />
        ))}
      </Layer>
      <Canopy x={33} y={18} r={25} grow={span(t, 0.5, 1)} sway={sway} />
    </>
  )
}

/** みきの ふしあな。ぱちっと あいて、ひとみが 子どもを おいかける */
function KnotEye({ t, look }: { readonly t: number; readonly look: number }) {
  const open = span(t, OPEN, OPEN + 0.25, backOut)
  if (open <= 0) return null
  // まばたき(ときどき 目を とじる)
  const blink = 1 - Math.max(0, Math.sin(((t - 4.8) / 0.3) * Math.PI)) * (t > 4.8 && t < 5.1 ? 1 : 0)
  const h = Math.max(0, open) * Math.max(0.05, blink)
  // 子どもは みぎ。ひとみは はじめ 上を 見て、あとで 子どもを むく
  const px = KNOT[0] + look * 1.5
  const py = KNOT[1] + (1 - look) * -0.9
  return (
    <g>
      <ellipse cx={KNOT[0]} cy={KNOT[1]} rx={4.6} ry={3.4 * h + 0.2} fill={HOLLOW} />
      <ellipse cx={KNOT[0]} cy={KNOT[1]} rx={3.6} ry={2.7 * h} fill="#fffaf0" />
      <circle cx={px} cy={py} r={Math.max(0, 1.5 * h)} fill="#2b2b2b" />
      <circle cx={px + 0.5} cy={py - 0.5} r={Math.max(0, 0.45 * h)} fill="#ffffff" />
    </g>
  )
}

/** 小屋。まどの わくが 目(5〜9画目)の かたち */
function Hut({ t }: SceneProps) {
  const rise = span(t, 0.1, 0.8, backOut)
  return (
    <Layer scaleY={Math.max(0.01, rise)} origin={[76, 97]}>
      <rect x="54" y="18" width="46" height="79" rx="1.5" fill={WALL} />
      <rect x="54" y="88" width="46" height="9" fill={WALL_SHADE} />
      <path d="M50 20 L77 6 L104 20 Z" fill={ROOF} />
      <rect x="58" y="29" width="35.6" height="63" rx="3" fill={GLASS} />
      {/* まどに うつる 木(ぼんやり) */}
      <ellipse cx="66" cy="45" rx="6" ry="9" fill={PALETTE.leaf} opacity="0.45" />
      <rect x="64.8" y="50" width="2.4" height="24" fill={PALETTE.bark} opacity="0.4" />
      {[5, 6, 7, 8, 9].map((n) => (
        <Bone key={n} char={CHAR} n={n} color={FRAME} width={3.2} />
      ))}
    </Layer>
  )
}

/** 子どもの 場所と かっこう */
function kidAt(t: number): Placement & { readonly face: 'normal' | 'surprised' | 'smile' | 'joy' } {
  const w = walk(t, { from: 122, to: KID_X, start: ARRIVE, end: STOP, build: 'child', height: KID_HEIGHT, armSwing: 22 })
  const surprise = span(t, OPEN + 0.05, OPEN + 0.3)
  const cheer = span(t, WAVE - 0.2, WAVE + 0.3)
  const bounce = Math.max(0, Math.sin(span(t, OPEN, OPEN + 0.35) * Math.PI)) * 2
  // 手を ふる: てまえの 右うで を あげて ゆらす
  const waving = t >= WAVE ? mixLimb({ swing: 4, bend: 8 }, { swing: 115 + wave(t, 0.5) * 16, bend: 30 }, cheer) : { swing: 4, bend: 8 }
  const pose: PersonPose = t < STOP ? w.pose : { rightArm: waving, leftArm: { swing: 4, bend: 8 }, torso: -3 * span(t, STOP, OPEN), head: -6 + (t > OPEN ? 0 : 0) }
  return { ...w, y: GROUND, lift: bounce, pose, face: t < OPEN ? 'normal' : t < WAVE - 0.3 ? (surprise > 0.5 && t < FOLLOW + 0.4 ? 'surprised' : 'smile') : 'joy' }
}

/** ちいさな 小鳥が えだに とまる */
function Songbird({ t }: SceneProps) {
  const arrive = span(t, 1.2, 2.2, easeOut)
  if (arrive <= 0) return null
  return <Bird x={20 + (1 - arrive) * 90} y={14 + (1 - arrive) * -4 - Math.sin(arrive * Math.PI) * 6} t={t} flying={arrive < 1} facing={arrive < 1 ? 'left' : 'right'} size={0.9} />
}

function FallingLeaf({ t }: SceneProps) {
  const p = span(t, 3.0, INK - 0.1)
  if (p <= 0) return null
  const x = 20 + p * -6 + Math.sin(p * 8) * 5
  return <path d="M0 -3 Q2.6 0 0 3 Q-2.6 0 0 -3 Z" fill={PALETTE.leafLight} stroke={PALETTE.leafDark} strokeWidth="0.5" transform={`translate(${x} ${30 + p * 64}) rotate(${Math.sin(p * 8) * 50 + 20})`} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const kid = kidAt(t)
  const head = personRig({ ...kid, build: "child", look: LOOKS.girl } as never).world.head
  const look = span(t, FOLLOW - 0.4, FOLLOW + 0.5, easeInOut)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Hut t={t} />
        <Tree t={t} />
        <KnotEye t={t} look={look} />
        <Songbird t={t} />
        <FallingLeaf t={t} />
        <Layer opacity={span(t, ARRIVE - 0.1, ARRIVE + 0.2)}>
          <Person {...kid} build="child" look={LOOKS.girl} />
          <Notice x={head[0] - 4} y={head[1] - 9} r={4} show={during(t, OPEN + 0.05, OPEN + 0.9, 0.15)} />
          <Hearts t={t} x={head[0] - 6} y={head[1] - 8} show={during(t, FOLLOW + 0.7, WAVE + 1.0, 0.3)} />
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
    { at: 0, label: '木と 小屋が できる', sound: 'pop' },
    { at: ARRIVE, label: '子どもが あるいてくる' },
    { at: OPEN, label: '木に 目のような ふしあなが あく', sound: 'pop' },
    { at: FOLLOW, label: '木と 子どもが 見つめあう' },
    { at: WAVE, label: '子どもが 手を ふる', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '相 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
