/*
 * 脳(のう): なぞなぞを かんがえる 子の、あたまの 中で のうが ぴかっ。
 *
 * ほね(画と絵の対応)
 *   1〜4画目(月)   … 子の よこに ひらく まるい まど(あたまの 中を のぞく ふきだし)の ひだりがわ。
 *                      たてに ながい わく と、中の 2本の よこの すじ(のうの しわ)
 *   5・6・7画目     … ふきだし の 中の あたまの てっぺんに はえた かみの毛の 3本
 *   8・9・10・11画目 … かみの毛の 下の のう。ななめの しわ と、のうを つつむ ふくろ
 *
 * ながれ
 *   子が あるいてきて、なぞなぞを 出されて 「?」 → うーん と かんがえこむ
 *   → あたまの 中を のぞくと、かみの毛の 下に のうが ある → のうが ぴかっと ひかって、ひらめく(子は にっこり)
 *   → ほね が ひかって、絵が うすくなり、字「脳」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, mixLimb, PALETTE, Person, personRig, Notice, Question, turnAround, walk, type PersonPose } from '../sceneFigures'

const CHAR = '脳'

/** くぎり の時間(秒) */
const WALK = 0.3
const TURN = 1.9
const THINK = 2.2
const PEEK = 3.9
const FLASH = 5.2
const INK = 6.9
const DONE = 10.1
const DURATION = 11

const GROUND = 96
const KID_X = 22
const KID_HEIGHT = 44
/** ふきだし(あたまの 中を のぞく まど) の まんなか と はんけい */
const WIN: readonly [number, number] = [66, 54]
const WIN_R = 33

const SKIN = PALETTE.skin
const HAIR = PALETTE.hair
const BRAIN = '#f4a6b8'
const BRAIN_DARK = '#d9788f'
const BRAIN_LIGHT = '#ffd0da'

/** 子の 場所と かっこう */
function kidAt(t: number) {
  const walking = walk(t, { from: KID_X - 38, to: KID_X, start: WALK, end: TURN - 0.1, build: 'child', height: KID_HEIGHT })
  const turn = turnAround(t, TURN, 'right', 'front')
  const think = span(t, THINK, THINK + 0.6, easeInOut)
  const joy = span(t, FLASH + 0.3, FLASH + 0.7, easeOut)
  // かんがえる: 手を あごに(正面 だと 右手は 画面の 左)。ひらめくと ばんざいに ちかい
  const chin: PersonPose['rightArm'] = { to: [KID_X - 2.4, 62] }
  const hang = { swing: 6, bend: 8 }
  const cheer = { swing: 150, bend: 20 }
  const rightArm = mixLimb(mixLimb(hang, chin, think), mixLimb(chin, cheer, 1), joy)
  const leftArm = mixLimb(hang, { swing: 150, bend: 20 }, joy)
  const pose: PersonPose = { rightArm, leftArm, head: (think - joy) * 6 * Math.sin(Math.min(t - THINK, 1.2) * 2.4) + 0 }
  const arrived = t >= TURN
  const face = t < TURN ? 'normal' : t < FLASH + 0.3 ? 'worried' : 'joy'
  return { ...walking, ...(arrived ? turn : {}), y: GROUND, pose: arrived ? pose : walking.pose, face } as const
}

/** あたまの 中の ようす。かみの毛 → あたまの ほね → のう */
function Cutaway({ t }: SceneProps) {
  const open = span(t, PEEK - 0.6, PEEK + 0.1, backOut)
  const r = Math.max(0, WIN_R * open)
  const flash = during(t, FLASH, FLASH + 1.6, 0.25)
  const pulse = 1 + Math.sin(span(t, FLASH, FLASH + 0.5) * Math.PI) * 0.08
  const [cx, cy] = WIN
  return (
    <g opacity={Math.min(1, open * 1.5)}>
      {/* ふきだし の ふち と しっぽ(子の あたまへ) */}
      <path d={`M${cx - 26} ${cy + 12} L${KID_X + 6} 58 L${cx - 22} ${cy + 20} Z`} fill="#ffffff" opacity={open} />
      <circle cx={cx} cy={cy} r={r + 2} fill="#ffffff" stroke="#7cc4f2" strokeWidth="1.2" />
      <circle cx={cx} cy={cy} r={r} fill="#e9f4fb" />
      <Layer scale={Math.max(0.001, open)} origin={[cx, cy]}>
        {/* あたま の はだ と ほね(よこから 見た あたま の 中) */}
        <path d="M44 66 Q42 38 66 35 Q90 38 89 66 Q88 84 66 86 Q46 84 44 66 Z" fill={SKIN} />
        <path d="M48 65 Q47 41 66 39 Q85 41 85 65 Q84 81 66 83 Q50 81 48 65 Z" fill="#fff4e0" />
        {/* かみの毛(あたまの てっぺん から 3本 はえる) */}
        <path d="M43 52 Q42 33 66 30 Q90 33 90 52 Q80 38 66 38 Q52 38 43 52 Z" fill={HAIR} />
        <path d="M47 33 q4 4 5 10 M64 28 q4 4 5 10 M91 27 q-3 4 -9 11" fill="none" stroke={HAIR} strokeWidth="2.4" strokeLinecap="round" />
        {/* のう(でこぼこの ふたつの かたまり。かみの毛の 下) */}
        <Layer scale={pulse} origin={[66, 62]}>
          <g fill={BRAIN}>
            <circle cx="57" cy="56" r="7" />
            <circle cx="66" cy="52" r="7" />
            <circle cx="75" cy="56" r="7" />
            <circle cx="53" cy="65" r="7" />
            <circle cx="79" cy="65" r="7" />
            <circle cx="60" cy="72" r="7" />
            <circle cx="72" cy="72" r="7" />
            <ellipse cx="66" cy="63" rx="14" ry="13" />
          </g>
          <path d="M66 49 q-4 8 0 14 q4 6 0 15 M57 58 q5 3 6 8 M75 58 q-5 3 -6 8 M54 68 q4 0 6 4 M78 68 q-4 0 -6 4" fill="none" stroke={BRAIN_DARK} strokeWidth="1.4" strokeLinecap="round" />
          <path d="M55 55 Q58 50 63 49" fill="none" stroke={BRAIN_LIGHT} strokeWidth="1.8" strokeLinecap="round" />
          {/* ぴかっと ひかる */}
          <ellipse cx="66" cy="63" rx="20" ry="18" fill="#fff6a8" opacity={flash * 0.35} />
        </Layer>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a = (i / 6) * Math.PI * 2 + 0.4
          const len = 4 + flash * 6
          return <path key={i} d={`M${66 + Math.cos(a) * 25} ${63 + Math.sin(a) * 22} l${Math.cos(a) * len} ${Math.sin(a) * len}`} stroke="#ffd24a" strokeWidth="1.8" strokeLinecap="round" opacity={flash} />
        })}
      </Layer>
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const kid = kidAt(t)
  const head = personRig({ ...kid, build: 'child', height: KID_HEIGHT }).world.head
  const bump = Math.sin(span(t, DONE - 1, DONE - 0.5) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Cutaway t={t} />
        <Person {...kid} build="child" height={KID_HEIGHT} look={LOOKS.girl} />
        <Question x={head[0] + 8} y={head[1] - 12} show={during(t, THINK - 0.3, PEEK - 0.4, 0.3)} t={t} />
        <Notice x={head[0] - 9} y={head[1] - 9} r={4} show={during(t, FLASH + 0.2, FLASH + 1.4, 0.2)} />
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
    { at: 0, label: '子が あるいてくる', sound: 'pop' },
    { at: THINK, label: 'なぞなぞを かんがえる' },
    { at: PEEK, label: 'あたまの 中を のぞくと、かみの毛の 下に のう', sound: 'pop' },
    { at: FLASH, label: 'のうが ぴかっと ひかる', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '脳 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
