/*
 * 授(さずける): せんせい から 子どもへ、たいせつな 本を わたす。(共通部品 sceneFigures で 書いた)
 *
 * ほね(画と絵の対応)
 *   1画目(一)    … せんせいの 手が 本を さし出す、のばした うで(よこ むき)
 *   2画目(丨)    … せんせいの どう と あし(体)
 *   3画目(ノ)    … せんせいの 手の したから ななめに のびる ひかり(扌 = 手で わたす)
 *   4〜7画目     … 子どもの あたま の上(うけとる よろこび)
 *   8〜11画目    … 子どもが 本を うけとる 両手 と 体(受 = うけとる)
 *   (字の 形に ぴったり は 重ならない。だいたい 同じ 場所・同じ むき)
 *
 * ながれ
 *   せんせいが 本を もって 立つ → 子どもが きょとんと あるいてくる(「?」)
 *   → せんせいが 本を さし出す → 子どもが 両手で うけとる
 *   → だいじに むねに だいて 大よろこび(ハート) → ほね が ひかって、絵が うすくなり、字「授」が のこる
 */
import { during, easeInOut, inkTiming, span, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, LOOKS, mixLimb, Person, personRig, Question, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '授'

/** くぎり の時間(秒) */
const ARRIVE = 0.9
const STOP = 2.5
const OFFER = 3.0
const MEET = 3.7
const TAKEN = 4.0
const HUG = 4.8
const INK = 6.0
const DONE = 8.6
const DURATION = 9.4

const GROUND = 96
const TEACHER_X = 27
const TEACHER_HEIGHT = 58
const KID_X = 68
const KID_HEIGHT = 44

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]

/* 本の 場所(まんなか): せんせいの むね → さし出す → 子どもの むね */
const BOOK_CHEST: Pt = [TEACHER_X + 10, 64]
const BOOK_OFFER: Pt = [49, 61]
const BOOK_KID: Pt = [KID_X - 8, 68]
const BOOK_W = 9
const BOOK_H = 7

function bookAt(t: number): Pt {
  const out = lerpPt(BOOK_CHEST, BOOK_OFFER, span(t, OFFER, MEET, easeInOut))
  return lerpPt(out, BOOK_KID, span(t, TAKEN, HUG, easeInOut))
}

/** 本: 青い 表紙、よこに 白い ページ、せびょうし */
function Book({ x, y }: { readonly x: number; readonly y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-BOOK_W / 2} y={-BOOK_H / 2} width={BOOK_W} height={BOOK_H} rx="0.9" fill="#4f7fd8" />
      <rect x={BOOK_W / 2 - 1.4} y={-BOOK_H / 2 + 0.7} width="1.1" height={BOOK_H - 1.4} rx="0.3" fill="#fbf7ea" />
      <rect x={-BOOK_W / 2} y={-BOOK_H / 2} width="1.4" height={BOOK_H} rx="0.7" fill="#35599f" />
      <rect x="-2.4" y="-1.8" width="4.6" height="0.9" rx="0.45" fill="#ffd24a" />
      <rect x="-2.4" y="0.2" width="3" height="0.9" rx="0.45" fill="#ffd24a" />
    </g>
  )
}

const HANG: Limb = { swing: 4, bend: 8 }

/** せんせい: 本を もって 立つ → さし出す → 手を はなして にっこり */
function teacherAt(t: number): PersonProps {
  const book = bookAt(t)
  // 本の 左はし を 手で もつ(両手 とも 同じ ところ。横むき で 手が かさなって 見える)
  const hold: Limb = { to: [book[0] - BOOK_W / 2 + 1, book[1]] }
  const release = span(t, TAKEN, TAKEN + 0.5, easeInOut)
  const arm = mixLimb(hold, HANG, release)
  const bow = span(t, OFFER, MEET, easeInOut) * (1 - release)
  return {
    x: TEACHER_X,
    y: GROUND,
    build: 'adult',
    height: TEACHER_HEIGHT,
    facing: 'right',
    look: LOOKS.man,
    face: t >= HUG ? 'joy' : 'smile',
    pose: { leftArm: arm, rightArm: arm, torso: 2 + bow * 6, head: 2 + bow * 4 },
    opacity: span(t, 0.2, 0.4),
  }
}

/** 子ども: あるいてきて とまる → 手を のばして うけとる → むねに だく */
function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: 126, to: KID_X, start: ARRIVE, end: STOP, build: 'child', height: KID_HEIGHT })
  const book = bookAt(t)
  const reachK = span(t, MEET - 0.5, MEET, easeInOut)
  const target: Limb = { to: [book[0] + BOOK_W / 2 - 2.6, book[1]] }
  const arm = mixLimb(HANG, target, reachK)
  const pose = t < STOP ? walking.pose : { leftArm: arm, rightArm: arm, torso: -2 * span(t, TAKEN, HUG), head: 0 }
  const face = t >= TAKEN ? 'joy' : t >= MEET - 0.5 ? 'surprised' : 'normal'
  const hop = Math.max(0, Math.sin(span(t, HUG + 0.2, HUG + 0.8) * Math.PI)) * 3
  return { ...walking, y: GROUND, look: LOOKS.girl, face, pose, lift: hop, hairSway: walking.moving ? 6 * Math.sin(t * 12) : 0 }
}

/** 空を わたる 小鳥(にぎやかし) */
function Sparrow({ t }: SceneProps) {
  const p = span(t, 0.4, 3.4)
  if (p <= 0 || p >= 1) return null
  return <Bird x={118 - p * 130} y={16 + Math.sin(p * 6) * 3} t={t} flying facing="left" size={0.9} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 11)
  const teacher = teacherAt(t)
  const kid = kidAt(t)
  const book = bookAt(t)
  const head = personRig(kid).world.head
  const kidHasBook = t >= TAKEN
  const bookNode = <Book x={book[0]} y={book[1]} />
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Sparrow t={t} />
        <Person {...teacher} held={kidHasBook ? undefined : bookNode} />
        <Person {...kid} held={kidHasBook ? bookNode : undefined} />
        <Question x={head[0] + 3} y={head[1] - 11} show={during(t, STOP - 0.9, OFFER + 0.2, 0.25)} t={t} size={7} />
        <Hearts t={t} x={head[0] + 2} y={head[1] - 6} show={during(t, TAKEN + 0.3, INK, 0.3)} />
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
    { at: 0, label: 'せんせいが 本を もって 立つ', sound: 'pop' },
    { at: ARRIVE, label: '子どもが あるいてくる' },
    { at: OFFER, label: 'せんせいが 本を さし出す' },
    { at: TAKEN, label: '子どもが 両手で うけとる', sound: 'pop' },
    { at: HUG, label: 'だいじに だいて 大よろこび' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '授 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
