/*
 * 課(か): 先生が「きょうの 課題は くだものの 絵」と いう。子は 木の 実を 見て、えんぴつを にぎる。
 *
 * ほね(画と絵の対応)
 *   1〜4画目(言の うえ)  … たて札に 書かれた 課題の 文字の ぎょう(白い チョーク)
 *   5〜7画目(言の 口)    … たて札の したの わく。この中に くだものの 絵が 入る
 *   8・9画目(果の 田)    … 木の しげみの 中の えだ
 *   10〜12画目            … えだ の さきの 横ぎり。ここに 実が なる
 *   13画目(丨)           … 木の みき
 *   14・15画目(ノ・ヽ)    … みき の ねもとから 下へ ひろがる 太い ね
 *
 * ながれ
 *   木が そだつ・たて札が たつ → 先生と 子が あるいてくる
 *   → 先生が たて札を さして 話す(文字が 書かれ、わくに 絵が 出る) → 子は「?」から「あっ」
 *   → 木の 実に 気づいて、えんぴつを にぎって にっこり
 *   → ほね が ひかって、絵が うすくなり、字「課」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Canopy, LOOKS, mixLimb, PALETTE, Notice, Person, personRig, Question, walk, type Placement } from '../sceneFigures'

const CHAR = '課'

/** くぎり の時間(秒) */
const ARRIVE = 0.7
const CHILD_COME = 1.3
const SPEAK = 2.7
const WONDER = 3.9
const NOTICE = 5.0
const INK = 6.8
const DONE = 10.0
const DURATION = 10.8

const GROUND = 96
const TEACHER_X = 54
const CHILD_X = 90
/** たて札の かべ(板)。5〜7画目の 口が この中に ある */
const BOARD = { x: 5, y: 8, w: 40, h: 84 }
const FRUIT_RED = '#e8503a'
const CHALK = '#f4f4ea'

/** 木の 実の ばしょ(えだの 上) */
const FRUITS: readonly (readonly [number, number])[] = [
  [52, 46],
  [60, 31],
  [73, 43],
  [82, 29],
  [50, 33],
  [88, 55],
]

function Tree({ t }: SceneProps) {
  // みき が下から のびて、えだ、しげみ の じゅんに そだつ
  const trunk = span(t, 0, 0.55, backOut)
  const boughs = span(t, 0.55, 1.0, backOut)
  const sway = wave(t, 3.4) * 1.3
  const ripe = span(t, 0.8, 1.2, backOut)
  return (
    <>
      <ellipse cx="66" cy="97.6" rx={26 * trunk} ry="3" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[66, 96]}>
        <Bone char={CHAR} n={14} color={PALETTE.bark} width={4.6} />
        <Bone char={CHAR} n={15} color={PALETTE.bark} width={4.6} />
        <Bone char={CHAR} n={13} color={PALETTE.bark} width={7.5} />
        <path d="M64.4 66 q1.4 5 0 10 M67.8 78 q-1.2 4 0.2 8" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.2" strokeLinecap="round" />
      </Layer>
      <Canopy x={66} y={16} r={31} grow={span(t, 0.4, 1)} sway={sway} />
      <Layer scale={boughs} origin={[66, 56]}>
        {[8, 9, 10, 11, 12].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.bark} width={n === 12 ? 3.6 : 2.4} />
        ))}
      </Layer>
      <Layer scale={ripe} origin={[66, 40]}>
        {FRUITS.map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <circle cx={x} cy={y} r="3.4" fill={FRUIT_RED} />
            <circle cx={x - 1} cy={y - 1.1} r="1" fill="#ffffff" opacity="0.5" />
            <path d={`M${x} ${y - 3.2} l0.6 -1.8`} stroke={PALETTE.barkDark} strokeWidth="0.7" strokeLinecap="round" />
          </g>
        ))}
      </Layer>
    </>
  )
}

/** たて札。もじの ぎょう(1〜4画目)が 上から 書かれ、したの わく(5〜7画目)に りんごの 絵が 出る */
function Signboard({ t }: SceneProps) {
  const rise = span(t, 0.2, 0.9, backOut)
  const write = (from: number, to: number) => span(t, from, to)
  const apple = span(t, SPEAK + 1.9, SPEAK + 2.5, backOut)
  return (
    <Layer scaleY={rise} origin={[25, GROUND]}>
      <rect x="9" y="80" width="4" height="17" rx="1" fill={PALETTE.bark} />
      <rect x="37" y="80" width="4" height="17" rx="1" fill={PALETTE.bark} />
      <rect x={BOARD.x} y={BOARD.y} width={BOARD.w} height={BOARD.h - 4} rx="3" fill="#2f6b4f" stroke={PALETTE.bark} strokeWidth="2.2" />
      <Bone char={CHAR} n={1} color={CHALK} width={1.8} to={write(SPEAK + 0.1, SPEAK + 0.5)} />
      <Bone char={CHAR} n={2} color={CHALK} width={1.8} to={write(SPEAK + 0.5, SPEAK + 0.9)} />
      <Bone char={CHAR} n={3} color={CHALK} width={1.8} to={write(SPEAK + 0.9, SPEAK + 1.3)} />
      <Bone char={CHAR} n={4} color={CHALK} width={1.8} to={write(SPEAK + 1.3, SPEAK + 1.7)} />
      <Bone char={CHAR} n={5} color={CHALK} width={1.8} to={write(SPEAK + 1.5, SPEAK + 1.8)} />
      <Bone char={CHAR} n={6} color={CHALK} width={1.8} to={write(SPEAK + 1.8, SPEAK + 2.1)} />
      <Bone char={CHAR} n={7} color={CHALK} width={1.8} to={write(SPEAK + 2.1, SPEAK + 2.4)} />
      <Layer scale={apple} origin={[27, 79]}>
        <circle cx="27" cy="79.5" r="4.4" fill={FRUIT_RED} />
        <circle cx="25.6" cy="78" r="1.2" fill="#ffffff" opacity="0.5" />
        <path d="M27 75.4 l0.8 -2.4" stroke={PALETTE.barkDark} strokeWidth="0.9" strokeLinecap="round" />
        <path d="M28 74.4 q2.6 -1.4 3.6 0.4 q-2.2 1.2 -3.6 -0.4 Z" fill={PALETTE.leaf} />
      </Layer>
    </Layer>
  )
}

/** 先生。おとな。あるいてきて たて札を さして 話し、さいごに にっこり */
function teacherAt(t: number): Placement & { readonly face: 'normal' | 'smile' } {
  const w = walk(t, { from: 135, to: TEACHER_X, start: 0.2, end: ARRIVE + 1.2, build: 'adult', height: 58 })
  const point = span(t, SPEAK - 0.2, SPEAK + 0.5, easeOut)
  const hang = { swing: 3, bend: 8 }
  const rightArm = mixLimb(t < ARRIVE + 1.2 ? (w.pose.rightArm ?? hang) : hang, { to: [36, 48] }, point * (1 - span(t, NOTICE + 0.6, NOTICE + 1.1)))
  const pose = t < ARRIVE + 1.2 ? { ...w.pose, rightArm } : { rightArm, leftArm: hang, head: -2 * point }
  return { ...w, y: GROUND, pose, face: t >= NOTICE + 0.6 ? 'smile' : 'normal' }
}

/** 先生の こえ。くちの ひだりへ ひろがる 3本の すじ */
function Voice({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, SPEAK, SPEAK + 2.6, 0.2)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="none" stroke="#f0a43c" strokeWidth="1.1" strokeLinecap="round">
      {[0, 0.33, 0.66].map((offset) => {
        const p = (t - SPEAK + offset) % 1
        return <path key={offset} d={`M${x - p * 7} ${y - 3 - p} Q${x - 2 - p * 7} ${y} ${x - p * 7} ${y + 3 + p}`} opacity={1 - p} />
      })}
    </g>
  )
}

/** 子。こども。きいて「?」→「あっ」(木の 実)→ えんぴつを にぎって にっこり */
function childAt(t: number): Placement & { readonly face: 'normal' | 'surprised' | 'joy' | 'smile' } {
  const w = walk(t, { from: 135, to: CHILD_X, start: CHILD_COME - 0.4, end: CHILD_COME + 1.5, build: 'child', height: 44 })
  const arriving = t < CHILD_COME + 1.5
  const grip = span(t, NOTICE + 0.7, NOTICE + 1.4, easeInOut)
  const hang = { swing: 3, bend: 8 }
  // えんぴつを 木の ほうへ さしだす(子の 右うでが てまえ)
  const rightArm = mixLimb(arriving ? (w.pose.rightArm ?? hang) : hang, { to: [76, 62] }, grip)
  const hop = Math.abs(wave(t - NOTICE - 1.4, 0.5)) * 1.8 * during(t, NOTICE + 1.4, INK - 0.1, 0.1)
  const face = t < WONDER ? 'normal' : t < NOTICE ? 'normal' : t < NOTICE + 0.9 ? 'surprised' : 'joy'
  const pose = arriving ? { ...w.pose, rightArm } : { rightArm, leftArm: hang, head: t >= WONDER && t < NOTICE ? 4 : 0 }
  return { ...w, y: GROUND, pose, lift: hop, face }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 15)
  const teacher = teacherAt(t)
  const child = childAt(t)
  const teacherHead = personRig({ ...teacher, build: 'adult', height: 58 }).world.head
  const childHead = personRig({ ...child, build: 'child', height: 44 }).world.head
  const grip = span(t, NOTICE + 0.7, NOTICE + 1.4, easeInOut)
  // できあがりで、字が ぽん と はずむ
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Signboard t={t} />
        <Tree t={t} />
        <Person {...teacher} build="adult" height={58} look={LOOKS.man} face={teacher.face} />
        <Voice t={t} x={teacherHead[0] - 7} y={teacherHead[1] + 2} />
        <Person
          {...child}
          build="child"
          height={44}
          look={LOOKS.boy}
          face={child.face}
          tools={grip > 0 ? { right: { kind: 'pencil', tip: [70, 54] } } : undefined}
        />
        <Question x={childHead[0] + 6} y={childHead[1] - 9} show={during(t, WONDER - 0.2, NOTICE - 0.1, 0.2)} t={t} />
        <Notice x={childHead[0] + 5} y={childHead[1] - 9} r={4} show={during(t, NOTICE - 0.05, NOTICE + 0.8, 0.15)} dir={1} />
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
    { at: 0, label: '木が そだつ。たて札が たつ', sound: 'pop' },
    { at: CHILD_COME, label: '先生と 子が あるいてくる' },
    { at: SPEAK, label: '先生が「きょうの 課題」を 話す', sound: 'pop' },
    { at: NOTICE, label: '木の 実に 気づいて、えんぴつを にぎる', sound: 'pop' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '課 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
