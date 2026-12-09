/*
 * 忘(わすれる): あめの あさ、こころから かさの ことが ふっと きえて、かさを わすれて でかけてしまう。
 *
 * ほね(画と絵の対応)
 *   1・2画目  … ふきだし(こころの なか)に うかんだ ひらいた かさ(1画目 = かさの さき、2画目 = かさの ふち)
 *   3画目     … ふきだしの したの もやもや(かさが きえる ところ)
 *   4〜7画目  … 「こころ」の ところ。むねの あたり、あめに ぬれた 子の まわり
 *   (字の 画に ぴったりは 合わせず、だいたい 同じ 場所・同じ 向き)
 *
 * ながれ
 *   あめ。のきした で、子が かさを 思いだして いる(ふきだし に かさ)
 *   → ちょうちょ が とんできて、子の 目が そちらへ → かさの ふきだし が すうっと きえる
 *   → 子は かさを おいたまま、ちょうちょ を おって はしりだす
 *   → あめが つよく なり、ぬれて はっと 気づく → ふりむくと、かさは のきした に ぽつんと のこっている
 *   → ほね が ひかって、絵が うすくなり、字「忘」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Butterfly, LOOKS, mixLimb, Notice, Person, personRig, Question, Rain, run, turnAround, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '忘'

/** くぎり の時間(秒) */
const THINK = 0.5
const NOTICE_BUTTERFLY = 1.7
const TURN = 2.2
const FORGET = 2.6
const RUN_START = 3.5
const RUN_END = 5.1
const SURPRISE = 5.3
const LOOK_BACK = 6.2
const INK = 7.6
const DONE = 10.8
const DURATION = 11.7

const GROUND = 96
const CHILD_HEIGHT = 44
/** 子の 立つ x(のきした)と、はしって とまる x */
const HOME_X = 34
const AWAY_X = 76
/** かさを たてかけた 場所(かべの よこ) */
const UMBRELLA_X = 14
const UMBRELLA_RED = '#e8554e'
const UMBRELLA_RED_DARK = '#c23f3a'
const WALL = '#f3e3c3'
const WALL_SHADE = '#e4d0a8'
const ROOF = '#b9665a'

/** 子の 場所と かっこう */
function childAt(t: number): Placement & { readonly face: 'worried' | 'smile' | 'surprised' | 'normal' | 'joy' } {
  const r = run(t, { from: HOME_X, to: AWAY_X, start: RUN_START, end: RUN_END, build: 'child', height: CHILD_HEIGHT })
  const turn = t < RUN_START ? turnAround(t, TURN, 'left', 'right') : turnAround(t, LOOK_BACK, 'right', 'left')
  // かんがえている とき は うでを あごの あたりへ。ちょうちょ を 見つけると 力が ぬける
  const thinking = span(t, THINK, THINK + 0.4, easeOut) * (1 - span(t, NOTICE_BUTTERFLY, NOTICE_BUTTERFLY + 0.4))
  const hang = { swing: 4, bend: 8 }
  // 気づいて、からっぽの 手を さし出す(かさを もっていない)
  const empty = span(t, SURPRISE + 0.2, SURPRISE + 0.7, easeInOut) * (1 - span(t, LOOK_BACK + 0.3, LOOK_BACK + 0.8))
  const idle: PersonPose = {
    rightArm: mixLimb(mixLimb(hang, { swing: 40, bend: 120 }, thinking), { swing: 38, bend: 30 }, empty),
    leftArm: hang,
    head: t < NOTICE_BUTTERFLY ? 4 : t < FORGET + 0.6 ? -8 : t < SURPRISE ? 0 : t < LOOK_BACK ? -6 : 4,
  }
  const pose: PersonPose = r.moving ? r.pose : idle
  const face = t < NOTICE_BUTTERFLY ? 'worried' : t < RUN_START ? 'smile' : t < SURPRISE ? 'joy' : t < LOOK_BACK ? 'surprised' : 'worried'
  return { ...r, ...turn, y: GROUND, pose, face }
}

/** のきした の かべ と やね。かさは ここに たてかけて ある */
function Porch() {
  return (
    <>
      <rect x="-2" y="52" width="14" height="45" fill={WALL} />
      <rect x="9" y="52" width="3" height="45" fill={WALL_SHADE} />
      <rect x="1" y="64" width="7" height="33" rx="1.5" fill="#a87b52" />
      <circle cx="6.3" cy="81" r="0.7" fill="#ffd24a" />
      <path d="M-3 53 L-3 46 Q8 42 24 52 L24 54 Z" fill={ROOF} />
      <rect x="-3" y="52" width="27" height="2.4" rx="1" fill="#9a5248" />
    </>
  )
}

/** とじた かさ。かべに たてかけて ある(ま下 から すこし かたむく) */
function ClosedUmbrella({ x, y }: { readonly x: number; readonly y: number }) {
  return (
    <Layer x={x} y={y} rotate={9} origin={[0, 0]}>
      {/* もちて(下の ほうの ふとい ぼう と、かぎの形) */}
      <path d="M0 0 V-24 M0 0 q0 3.4 -2.6 3.4 q-2.4 0 -2.4 -2.4" fill="none" stroke={UMBRELLA_RED_DARK} strokeWidth="1.5" strokeLinecap="round" />
      {/* たたんだ ぬの */}
      <path d="M0 -50 Q-3.6 -40 -3.2 -24 L3.2 -24 Q3.6 -40 0 -50 Z" fill={UMBRELLA_RED} />
      <path d="M0 -48 Q0.6 -38 0.4 -25" fill="none" stroke={UMBRELLA_RED_DARK} strokeWidth="0.8" strokeLinecap="round" />
      <circle cx="0" cy="-50.6" r="0.9" fill={UMBRELLA_RED_DARK} />
    </Layer>
  )
}

/** ふきだしの なかの ひらいた かさ(中心 = ふち の まんなか) */
function OpenUmbrella({ x, y, size }: { readonly x: number; readonly y: number; readonly size: number }) {
  return (
    <Layer x={x} y={y} scale={size}>
      <path d="M0 -1 V8 q0 2.6 -2.4 2.6" fill="none" stroke={UMBRELLA_RED_DARK} strokeWidth="1" strokeLinecap="round" />
      <path d="M-10 0 Q-9 -8 0 -9 Q9 -8 10 0 Q7.4 -2 5 0 Q2.5 -2 0 0 Q-2.5 -2 -5 0 Q-7.4 -2 -10 0 Z" fill={UMBRELLA_RED} />
      <path d="M0 -9 L0 -11.4" stroke={UMBRELLA_RED_DARK} strokeWidth="1" strokeLinecap="round" />
      <path d="M0 -9 Q-3 -5 -5 0 M0 -9 Q3 -5 5 0" fill="none" stroke={UMBRELLA_RED_DARK} strokeWidth="0.5" />
    </Layer>
  )
}

/** かんがえの ふきだし。かさを おもいうかべて、ちょうちょ で ふっと きえる */
function ThoughtBubble({ t, head }: { readonly t: number; readonly head: readonly [number, number] }) {
  const pop = span(t, THINK, THINK + 0.5, backOut)
  const fade = 1 - span(t, FORGET, FORGET + 0.7)
  // ふきだしは かさが きえた あと、ぽんと ひっこむ
  const vanish = 1 - span(t, FORGET + 0.8, FORGET + 1.1)
  const life = Math.max(0, Math.min(pop, 1.2) * vanish)
  if (life <= 0) return null
  const cx = 40
  const cy = 26
  return (
    <g opacity={Math.min(1, life)}>
      <Layer x={cx} y={cy} scale={life} origin={[0, 0]}>
        <circle cx="-9" cy="3" r="9" fill="#ffffff" />
        <circle cx="0" cy="-3" r="11.5" fill="#ffffff" />
        <circle cx="10" cy="3" r="9" fill="#ffffff" />
        <circle cx="0" cy="6" r="9" fill="#ffffff" />
      </Layer>
      {/* あたま から ふきだし へ 小さな まるが ならぶ */}
      <circle cx={head[0] - 2} cy={head[1] - 11} r={1.6 * life} fill="#ffffff" />
      <circle cx={head[0] - 4} cy={head[1] - 17} r={2.4 * life} fill="#ffffff" />
      <g opacity={fade}>
        <OpenUmbrella x={cx} y={cy + 3} size={Math.max(0.01, life * (0.85 + 0.15 * fade))} />
      </g>
    </g>
  )
}

/** ちょうちょ。のきの そばを とおって、子の 目を ひきつけ、おくへ とんでいく */
function Flutter({ t }: SceneProps) {
  const come = span(t, 1.0, NOTICE_BUTTERFLY + 0.9, easeOut)
  const go = span(t, RUN_START - 0.2, RUN_END + 0.4, easeInOut)
  if (come <= 0 || go >= 1) return null
  const x = come < 1 || t < RUN_START - 0.2 ? 104 - come * 38 : 66 + go * 52
  const y = (come < 1 || t < RUN_START - 0.2 ? 30 + Math.sin(come * 6) * 3 + come * 10 : 40 - go * 22) + Math.sin(t * 5) * 1.2
  return <Butterfly x={x} y={y} t={t} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const child = childAt(t)
  const rig = personRig(child)
  const head = rig.world.head
  const headR = rig.body.headR * rig.scale
  // あめは はじめ ぱらぱら、はしりだす ころ から つよく なる
  const rain = mix(t, 0, 0.8, 0.2, 0.45) +mix(t, RUN_END - 0.6, RUN_END + 0.6, 0, 0.55)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const away = t >= RUN_START
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} overcast={0.9} sun={[84, 22]} />
        <Porch />
        <ClosedUmbrella x={UMBRELLA_X + 2} y={GROUND} />
        <Flutter t={t} />
        <Person {...child} look={LOOKS.boy} />
        <ThoughtBubble t={t} head={head} />
        <Notice x={head[0]} y={head[1]} r={headR} show={during(t, SURPRISE, SURPRISE + 0.8, 0.15)} dir={away ? 1 : -1} />
        <Question x={head[0] + 8} y={head[1] - 12} show={during(t, LOOK_BACK + 0.4, INK - 0.1, 0.25)} t={t} />
        {/* のきした には あめが ふらない */}
        <Rain t={t} amount={rain} ground={98} left={24} right={111} />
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
    { at: 0, label: 'あめの あさ。のきした で かさを おもいだす', sound: 'pop' },
    { at: NOTICE_BUTTERFLY, label: 'ちょうちょ が とんできた' },
    { at: FORGET, label: 'かさの ことが こころから きえる', sound: 'pop' },
    { at: RUN_START, label: 'かさを おいて はしりだす' },
    { at: SURPRISE, label: 'あめに ぬれて はっと 気づく', sound: 'pop' },
    { at: LOOK_BACK, label: 'かさを わすれた!' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '忘 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
