/*
 * 有(ある): おなかを すかせた 子が、手で 大きな お肉を しっかり つかむ。ごちそうが ある。
 *
 * ほね(画と絵の対応)
 *   1・2画目(ナ) … お肉に のばした 子どもの 手と うで(だいたい 同じ むき)
 *   3・4画目     … 大きな お肉の 左はし と 右はし
 *   5・6画目     … お肉の 中の しぼう(白い すじ)2本
 *
 * ながれ
 *   たき火の そばで 大きな お肉が やけて、いろが かわる
 *   → おなかを ぐうぐう ならした 子が とぼとぼ あるいてくる
 *   → いい においに 「はっ」と 気づく → 手を のばして お肉を ぐっと つかむ
 *   → ごちそうを 手に して 大よろこび
 *   → ほね が ひかって、絵が うすくなり、字「有」が のこる
 *
 * 人は Person、あるきは walk。お肉・石の だい・ゆげ は ここで 描く。
 */
import { during, easeInOut, inkTiming, span, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Campfire, Hearts, LOOKS, mixColor, mixLimb, Notice, Person, personRig, shade, walk, type PersonPose } from '../sceneFigures'

const CHAR = '有'

/** くぎり の時間(秒) */
const WALK_FROM = 0.9
const WALK_TO = 2.5
const NOTICE = 2.55
const REACH = 3.1
const GRIP = 3.7
const CHEER = 4.5
const INK = 6.3
const DONE = 9.0
const DURATION = 9.8

const GROUND = 96
const KID_X = 27
const KID_HEIGHT = 52

/** お肉(3画目 = 左はし、4画目 = 右はし、いちばん下は 地面) */
const MEAT_LEFT = 43.9
const MEAT_RIGHT = 74.8
const MEAT_TOP = 43
const MEAT_BOTTOM = 95
/** 手が お肉の 左はしを つかむ ところ(はしの 少し 中) */
const GRIP_AT: readonly [number, number] = [45.5, 62]

const RAW = '#ee9a98'
const COOKED = '#b4663a'
const FAT = '#fbe9bd'

/** お肉。やけて いろが かわり、ゆげが のぼる */
function Meat({ t, shake }: { readonly t: number; readonly shake: number }) {
  const cooked = span(t, 0.2, 2.6, easeInOut)
  const body = mixColor(RAW, COOKED, cooked)
  const dark = shade(body, 0.22)
  const w = MEAT_RIGHT - MEAT_LEFT
  const h = MEAT_BOTTOM - MEAT_TOP
  return (
    <Layer rotate={shake} origin={[(MEAT_LEFT + MEAT_RIGHT) / 2, MEAT_BOTTOM]}>
      <ellipse cx="59.4" cy="96.2" rx="21" ry="3.2" fill="#000000" opacity="0.1" />
      {/* ほね(お肉の てっぺんから 出ている。字の外) */}
      <path d="M56 45 L56 37.5 M63 45 L63 37.5" stroke="#f3ead6" strokeWidth="3.2" strokeLinecap="butt" />
      <circle cx="54.6" cy="36.6" r="3" fill="#f3ead6" />
      <circle cx="64.4" cy="36.6" r="3" fill="#f3ead6" />
      <rect x={MEAT_LEFT} y={MEAT_TOP} width={w} height={h} rx="9" fill={body} />
      {/* 右がわの かげ(1だん) */}
      <path d={`M${MEAT_RIGHT - 7} ${MEAT_TOP + 2} Q${MEAT_RIGHT + 0.5} ${MEAT_TOP + 8} ${MEAT_RIGHT} ${MEAT_BOTTOM - 9} Q${MEAT_RIGHT - 1} ${MEAT_BOTTOM} ${MEAT_RIGHT - 10} ${MEAT_BOTTOM} Q${MEAT_RIGHT - 3} ${MEAT_BOTTOM - 12} ${MEAT_RIGHT - 3} ${MEAT_TOP + 14} Z`} fill={dark} opacity="0.7" />
      {/* しぼう(5・6画目) */}
      <path d="M46.5 60.6 Q53 57.6 59.5 59.4 T72.6 57.6" fill="none" stroke={FAT} strokeWidth="3.4" strokeLinecap="round" />
      <path d="M46.8 74.2 Q53 71.4 59.5 73 T72.2 71.2" fill="none" stroke={FAT} strokeWidth="3.4" strokeLinecap="round" />
      {/* てっぺんの つや */}
      <path d="M48.5 48.5 Q58 46.4 67 46.2" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity={0.35 * cooked} />
    </Layer>
  )
}

/** お肉から のぼる ゆげ(やけて きたら ふえる) */
function Steam({ t }: { readonly t: number }) {
  const amount = span(t, 0.9, 2.2)
  if (amount <= 0) return null
  return (
    <g fill="none" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" opacity={0.75 * amount}>
      {[0, 0.45, 0.9].map((offset, i) => {
        const p = ((t * 0.7 + offset) % 1.35) / 1.35
        const x = 50 + i * 9.5 + Math.sin(p * 6 + i) * 1.6
        const y = 40 - p * 12
        return <path key={offset} d={`M${x} ${y} q2 -2.4 0 -4.6 t0 -4.6`} opacity={Math.sin(p * Math.PI)} />
      })}
    </g>
  )
}

/** お肉の においが、子どもの ほうへ ただよう */
function Smell({ t }: { readonly t: number }) {
  const show = during(t, 1.7, 3.2, 0.3)
  if (show <= 0) return null
  const drift = (t * 4) % 3
  return (
    <g fill="none" stroke="#f0b24a" strokeWidth="1.1" strokeLinecap="round" opacity={0.85 * show}>
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${41 - drift} ${52 + i * 6} q-2 -2 -4 0 t-4 0`} />
      ))}
    </g>
  )
}

/** おなかの ぐうぐう。おなかの よこに 小さな 輪が ひろがる */
function Grumble({ t, x, y }: { readonly t: number; readonly x: number; readonly y: number }) {
  const show = during(t, WALK_FROM + 0.1, WALK_TO - 0.1, 0.15)
  if (show <= 0) return null
  const p = ((t * 1.6) % 1)
  return (
    <g fill="none" stroke="#c9732f" strokeWidth="0.9" strokeLinecap="round" opacity={show * (1 - p)}>
      <path d={`M${x + 2 + p * 3} ${y - 3 - p * 2} q2 3 0 6 M${x + 5 + p * 4} ${y - 4.5 - p * 2.5} q3 4.5 0 9`} />
    </g>
  )
}

/** 石の だい(お肉を のせる)と たき火 */
function Hearth({ t }: { readonly t: number }) {
  return (
    <>
      <ellipse cx="59.4" cy="97.4" rx="23" ry="3.6" fill="#a8a29a" />
      <ellipse cx="59.4" cy="96.8" rx="22" ry="2.9" fill="#c9c4bb" />
      <Campfire t={t} x={91} y={97} size={0.9} />
    </>
  )
}

/** 子どもの 場所と かっこう */
function kidAt(t: number) {
  const walking = walk(t, { from: KID_X - 46, to: KID_X, start: WALK_FROM, end: WALK_TO, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  const reach = span(t, REACH, GRIP - 0.2, easeInOut)
  const hang = { swing: 4, bend: 8 }
  const hold = { swing: 40, bend: 30 }
  const pull = Math.sin(span(t, GRIP, GRIP + 0.5) * Math.PI) * 4
  const stopped: PersonPose = {
    leftArm: mixLimb(hang, { to: [GRIP_AT[0] - pull * 0.4, GRIP_AT[1]] }, reach),
    rightArm: mixLimb(hang, hold, reach * 0.4),
    torso: reach * 5 + pull * 0.6,
    head: 6 - reach * 8,
  }
  const walking_ = t < WALK_TO
  const pose = walking_ ? { ...walking.pose, torso: 5, head: 8 } : stopped
  const face = t < NOTICE ? 'worried' : t < GRIP - 0.1 ? 'surprised' : t < CHEER ? 'strain' : 'joy'
  return { ...walking, y: GROUND, pose, face } as const
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 6)
  const kid = kidAt(t)
  const rig = personRig(kid)
  const head = rig.world.head
  const shake = Math.sin(span(t, GRIP, GRIP + 0.5) * Math.PI * 2) * 1.1
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Hearth t={t} />
        <Meat t={t} shake={shake} />
        <Steam t={t} />
        <Smell t={t} />
        <Person {...kid} look={LOOKS.boy} />
        <Grumble t={t} x={kid.x} y={GROUND - KID_HEIGHT * 0.38} />
        <Notice x={head[0]} y={head[1] - 2} r={5} show={during(t, NOTICE, NOTICE + 0.55, 0.12)} dir={1} />
        <Hearts t={t} x={head[0] + 4} y={head[1] - 8} show={during(t, CHEER + 0.2, INK - 0.1, 0.3)} />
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
    { at: 0, label: 'たき火で 大きな お肉が やける', sound: 'pop' },
    { at: WALK_FROM, label: 'おなかが ぺこぺこの 子が あるいてくる' },
    { at: NOTICE, label: 'いい においに 気づく', sound: 'pop' },
    { at: GRIP, label: '手で お肉を ぐっと つかむ' },
    { at: CHEER, label: 'ごちそうが ある! 大よろこび', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '有 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
