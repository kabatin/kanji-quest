/*
 * 認(みとめる): かくれんぼで みつかった にんじゃが、「まいった」と まけを みとめる。
 *
 * ほね(画と絵の対応。だいたい 同じ 場所・同じ むき)
 *   1〜4画目(言の うえ) … 見つけた 子どもの「みつけた!」の 声(口から とぶ 声の すじ)
 *   5〜7画目(言の 口)  … 声を あげた 子ども(あたま から あし)
 *   8・9・10画目(刃)   … 大きな 木の しげみ(にんじゃが かくれる 木)
 *   11〜14画目(心)     … しげみの 下で ちぢこまる にんじゃ と、どきどき する むね
 *
 * ながれ
 *   木と しげみが できる → 女の子が 木に むかって 目を かくして かぞえる
 *   → にんじゃが こっそり きて、しげみの かげで しゃがむ(どきどき)
 *   → 女の子が ふりむいて さがしはじめ、しげみが ゆれるのを 見つける
 *   → 「みつけた!」 にんじゃは おどろいて 立ち、りょうてを あげて「まいった」と おじぎ(まけを みとめる)
 *   → 女の子は 大よろこび → ほね が ひかって、絵が うすくなり、字「認」が のこる
 *
 * 人は Person。あるきは walk、ふりむきは turnAround、しゃがみ・おじぎ・ばんざいは posture。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Canopy, Flower, LOOKS, mixLimb, mixPose, PALETTE, Person, personRig, posture, Question, Notice, Sweat, turnAround, walk, type Limb, type Look } from '../sceneFigures'

const CHAR = '認'

/** くぎり の時間(秒) */
const COUNT_END = 2.3 // 女の子が かぞえおわって ふりむく
const SEEK_FROM = 3.0 // さがしあるく
const SEEK_TO = 4.3
const FOUND = 4.5 // みつけた!
const SNEAK_FROM = 0.7
const SNEAK_TO = 1.9
const HIDE = 2.0 // しゃがむ
const POP = 4.75 // おどろいて 立つ
const STEP_FROM = 5.1
const STEP_TO = 5.7
const HANDS_UP = 5.8
const BOW = 6.8
const RISE = 7.8
const INK = 8.4
const DONE = 11.3
const DURATION = 12

const GROUND = 96
const KID_HEIGHT = 44
const NINJA_HEIGHT = 50
const SEEKER_START = 22
const SEEKER_STOP = 38
const BUSH_X = 79
const NINJA_STEP_TO = 62

/** にんじゃの 見た目(こん色の ふく と ずきん) */
const NINJA_LOOK: Look = { hair: '#2b2b3b', top: '#3a4160', bottom: '#3a4160', shoes: '#2b2b2b', hat: 'knit', hatColor: '#3a4160', accent: '#e5463b' }

const STAND_LEFT = posture('stand', 'left')
const SQUAT_LEFT = posture('squat', 'left')
const HANG: Limb = { swing: 3, bend: 8 }

/** 木の みき と しげみ(上の しげみが 刃の ところ) */
function BigTree({ t }: SceneProps) {
  const trunk = span(t, 0, 0.55, backOut)
  const leaves = span(t, 0.3, 1.0)
  const sway = wave(t, 3.4) * 1.2
  return (
    <>
      <ellipse cx="70" cy="97.6" rx={18 * trunk} ry="2.8" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[70, GROUND]}>
        <path d="M63 97 Q68 92 67 82 L73 82 Q72 92 78 97 Z" fill={PALETTE.bark} />
        <path d="M67 84 L67.6 34 L72.6 34 L73 84 Z" fill={PALETTE.bark} />
        <path d="M69.4 40 q1 5 0 10 M70.6 58 q-1 5 0.2 10" fill="none" stroke={PALETTE.barkDark} strokeWidth="1.1" strokeLinecap="round" />
      </Layer>
      <Canopy x={68} y={14} r={29} grow={leaves} sway={sway} />
    </>
  )
}

/** ちいさな しげみ。ゆれて、葉が ぱらぱら おちる。ninja の まえに おく */
function Bush({ t, shake }: { readonly t: number; readonly shake: number }) {
  const grow = span(t, 0.3, 0.9, backOut)
  const dx = Math.sin(t * 38) * 0.9 * shake
  return (
    <Layer x={dx} scale={grow} origin={[BUSH_X, GROUND]}>
      <ellipse cx={BUSH_X} cy="97.4" rx="15" ry="2.4" fill="#000000" opacity="0.1" />
      <circle cx={BUSH_X - 8} cy="89" r="8" fill={PALETTE.leafDark} />
      <circle cx={BUSH_X + 8} cy="89" r="8" fill={PALETTE.leafDark} />
      <circle cx={BUSH_X} cy="84" r="10" fill={PALETTE.leafDark} />
      <circle cx={BUSH_X - 3} cy="82" r="6" fill={PALETTE.leaf} />
      <circle cx={BUSH_X + 7} cy="87" r="4.5" fill={PALETTE.leaf} />
      <circle cx={BUSH_X - 9} cy="87" r="3.6" fill={PALETTE.leaf} />
      <circle cx={BUSH_X - 1.5} cy="79.5" r="2.4" fill={PALETTE.leafLight} />
    </Layer>
  )
}

/** しげみが ゆれる ときに おちる 葉 */
function RustleLeaves({ t }: SceneProps) {
  return (
    <>
      {[0, 0.45, 0.9].map((offset, i) => {
        const p = span(t, 3.3 + offset, 4.5 + offset)
        if (p <= 0 || p >= 1) return null
        const x = BUSH_X - 8 + i * 8 + Math.sin(p * 8 + i) * 3
        return <path key={offset} d="M0 -2.4 Q2.2 0 0 2.4 Q-2.2 0 0 -2.4 Z" fill={PALETTE.leafLight} stroke={PALETTE.leafDark} strokeWidth="0.4" transform={`translate(${x} ${74 + p * 20}) rotate(${Math.sin(p * 8) * 50 + 20})`} />
      })}
    </>
  )
}

/** にんじゃの どきどき(心の ところ)。しゃがんで かくれている あいだ だけ */
function Heartbeat({ t }: SceneProps) {
  const show = during(t, HIDE + 0.5, POP, 0.2)
  if (show <= 0) return null
  const beat = 1 + Math.max(0, Math.sin(t * 9)) * 0.25
  return (
    <g opacity={show} transform={`translate(88 67) scale(${beat * 1.2})`}>
      <path d="M0 3.6 C-6 -1 -3.2 -6 0 -2.8 C3.2 -6 6 -1 0 3.6 Z" fill={PALETTE.heart} />
      <path d="M-7.6 -1 q-1.4 1.8 0 3.6 M7.6 -1 q1.4 1.8 0 3.6" fill="none" stroke={PALETTE.heart} strokeWidth="0.8" strokeLinecap="round" />
    </g>
  )
}

/** にんじゃ。こっそり きて、しゃがみ、みつかって 立ち、まいった と ばんざい → おじぎ */
function ninjaAt(t: number) {
  const sneak = walk(t, { from: 122, to: BUSH_X, start: SNEAK_FROM, end: SNEAK_TO, build: 'teen', height: NINJA_HEIGHT, armSwing: 10 })
  const step = walk(t, { from: BUSH_X, to: NINJA_STEP_TO, start: STEP_FROM, end: STEP_TO, build: 'teen', height: NINJA_HEIGHT, armSwing: 14 })
  const crouch = span(t, HIDE, HIDE + 0.4, easeInOut) * (1 - span(t, POP, POP + 0.35, easeOut))
  const hidden = mixPose(STAND_LEFT, SQUAT_LEFT, crouch)
  const up = span(t, HANDS_UP, HANDS_UP + 0.4, easeOut) * (1 - span(t, BOW - 0.2, BOW + 0.1))
  const bowK = span(t, BOW, BOW + 0.45, easeInOut) * (1 - span(t, RISE, RISE + 0.4, easeInOut))
  const finish = mixPose(mixPose(STAND_LEFT, posture('banzai', 'left'), up), posture('bow', 'left'), bowK)
  const base = t < HIDE ? sneak : t < STEP_FROM ? { ...sneak, x: BUSH_X } : step
  const pose = t < HIDE ? sneak.pose : t < STEP_FROM ? hidden : t < STEP_TO ? step.pose : finish
  const face = t < HIDE ? 'normal' : t < POP ? 'smile' : t < HANDS_UP ? 'surprised' : t < BOW ? 'worried' : t < RISE ? 'closed' : 'smile'
  return { ...base, y: GROUND, build: 'teen' as const, height: NINJA_HEIGHT, look: NINJA_LOOK, face, pose } as const
}

/** みつける 子。目を かくして かぞえ → ふりむく → さがす → みつけた! → 大よろこび */
function seekerAt(t: number) {
  const walking = walk(t, { from: SEEKER_START, to: SEEKER_STOP, start: SEEK_FROM, end: SEEK_TO, build: 'child', height: KID_HEIGHT })
  const turn = turnAround(t, COUNT_END, 'back', 'right')
  const cover: Limb = { to: [SEEKER_START - 4.5, 57] }
  const coverR: Limb = { to: [SEEKER_START + 4.5, 57] }
  const cheer = span(t, 6.2, 6.6, easeOut) * (1 - span(t, 7.6, 8.0))
  const point: Limb = { to: [BUSH_X - 12, 70] }
  const pointK = span(t, FOUND, FOUND + 0.3, easeOut) * (1 - span(t, 6.0, 6.3))
  const arms = {
    leftArm: mixLimb(mixLimb(mixLimb(cover, HANG, span(t, COUNT_END - 0.1, COUNT_END)), point, pointK), { swing: 155, bend: 14 }, cheer),
    rightArm: mixLimb(mixLimb(coverR, HANG, span(t, COUNT_END - 0.1, COUNT_END)), { swing: 155, bend: 14 }, cheer),
  }
  const counting = t < COUNT_END
  const face = t >= 6.2 ? 'joy' : t >= FOUND ? 'joy' : t >= SEEK_FROM - 0.3 ? 'normal' : 'smile'
  const wp = walking.pose
  return {
    ...walking,
    ...(t < SEEK_FROM ? turn : {}),
    y: GROUND,
    look: LOOKS.girl,
    face,
    lift: Math.sin(span(t, 6.2, 7.6) * Math.PI * 3) * 2.2 * (t >= 6.2 && t < 7.6 ? 1 : 0),
    hairSway: wave(t, 0.4) * (walking.moving ? 6 : 0) + (t >= 6.2 && t < 7.6 ? wave(t, 0.36) * 12 : 0),
    pose: counting && t < COUNT_END - 0.1 ? { ...arms } : { ...wp, ...arms },
  } as const
}

/** みつけた! の 声: 口から ひろがる 声の すじ(言の 画に あたる) */
function Voice({ x, y, show }: { readonly x: number; readonly y: number; readonly show: number }) {
  if (show <= 0) return null
  return (
    <g opacity={show} fill="none" stroke="#f2a93b" strokeWidth="1.1" strokeLinecap="round">
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${x + i * 3.2} ${y - 3 - i * 1.2} q2.6 3 0 6 q0 0 0 0`} transform={`rotate(${(i - 1) * 18} ${x} ${y})`} />
      ))}
    </g>
  )
}

/** 木の 上の 小鳥。「みつけた!」の 声で びっくり して とんでいく */
function Songbird({ t }: SceneProps) {
  const arrive = span(t, 0.9, 1.6, easeOut)
  const leave = span(t, FOUND + 0.05, FOUND + 0.8, easeInOut)
  if (arrive <= 0 || leave >= 1) return null
  const perch = { x: 54, y: 33 }
  const flying = arrive < 1 || leave > 0
  const x = arrive < 1 ? perch.x + (1 - arrive) * 70 : perch.x - leave * 70
  const y = arrive < 1 ? perch.y - 22 + arrive * 22 - Math.sin(arrive * Math.PI) * 6 : perch.y - leave * 16
  return <Bird x={x} y={y} t={t} flying={flying} facing={leave > 0 ? 'left' : 'left'} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 14)
  const seeker = seekerAt(t)
  const ninja = ninjaAt(t)
  const seekerRig = personRig(seeker)
  const ninjaRig = personRig(ninja)
  const sHead = seekerRig.world.head
  const nHead = ninjaRig.world.head
  const shake = during(t, 3.3, POP, 0.2)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} clouds={[[24, 14, 0.7]]} />
        <Flower x={10} y={97} grow={span(t, 0.6, 1.0)} />
        <Flower x={36} y={98} grow={span(t, 0.7, 1.1)} color="#f7b6c8" />
        <BigTree t={t} />
        <Songbird t={t} />
        <Layer opacity={span(t, SNEAK_FROM - 0.1, SNEAK_FROM + 0.1)}>
          <Person {...ninja} />
        </Layer>
        <Bush t={t} shake={shake} />
        <Heartbeat t={t} />
        <RustleLeaves t={t} />
        <Person {...seeker} />
        <Question x={sHead[0] + 5} y={sHead[1] - 11} show={during(t, COUNT_END + 0.2, SEEK_FROM + 0.5, 0.15)} t={t} size={7} />
        <Notice x={sHead[0]} y={sHead[1]} r={6} show={during(t, FOUND, FOUND + 0.9, 0.15)} dir={1} />
        <Voice x={sHead[0] + 9} y={sHead[1] + 3} show={during(t, FOUND + 0.1, FOUND + 1.1, 0.15)} />
        <Sweat t={t} x={nHead[0] + 3} y={nHead[1] - 5} show={during(t, HIDE + 1.0, STEP_TO + 0.3, 0.2)} dir={1} />
      </Layer>
      <BoneGlow char={CHAR} opacity={during(t, INK - 0.2, INK + 0.45, 0.2) * 0.85} />
      <Layer scale={1 + bump} origin={[54.5, 54.5]}>
        <Ink char={CHAR} progress={ink.progress} tint={ink.tint} />
      </Layer>
      <Sparkles cx={54.5} cy={54} progress={ink.sparkle} />
    </>
  )
}

const scene: SceneModule = {
  char: CHAR,
  duration: DURATION,
  beats: [
    { at: 0, label: '大きな木と しげみ。かくれんぼの はじまり', sound: 'pop' },
    { at: SNEAK_FROM, label: 'にんじゃが こっそり かくれにくる' },
    { at: HIDE, label: 'しげみで しゃがむ。どきどき', sound: 'pop' },
    { at: COUNT_END, label: '女の子が ふりむいて さがす' },
    { at: FOUND, label: '「みつけた!」', sound: 'pop' },
    { at: HANDS_UP, label: 'にんじゃは「まいった」と まけを みとめる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '認 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
