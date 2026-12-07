/*
 * 軍(ぐん): おもちゃの へいたいが、やねの ついた 車で パレード。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)   … やねの ひだりがわの たれた ふち
 *   2画目(フ)   … やね(ひさし)の うえの ふち
 *   3画目(一)   … やねの したの はり(へいたいの あたまの うえ)
 *   4・5画目    … 車の 荷台(はこ)の ひだりがわ と うえ・みぎがわ
 *   6・7画目    … 荷台の よこの いた(2まい)
 *   8画目(一)   … 車の じく(しゃりんを つなぐ ぼう)
 *   9画目(丨)   … まんなかに 立てた はたざお
 *   (冖 = やね 1〜2画目、車 = 3〜9画目)
 *
 * ながれ
 *   男の子が おもちゃの 車を ひいて、しょんぼり あるいてくる(ひとりで パレード)
 *   → 車の うえで、おもちゃの へいたいが「けいれい」して 音がくが ならぶ
 *   → 男の子は ふりむいて びっくり、大よろこびで ばんざい
 *   → ほね が ひかって、絵が うすくなり、字「軍」が のこる
 */
import { backOut, during, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, LOOKS, mixLimb, Person, posture, turnAround, walk, type Expression, type PersonPose, type Placement } from '../sceneFigures'

const CHAR = '軍'

/** くぎり の時間(秒) */
const START = 0.3
/** 車が ついて 男の子が とまる */
const ARRIVE = 3.5
/** へいたいが けいれい */
const SALUTE = 3.6
/** 男の子が ふりむく */
const TURN = 4.1
const INK = 6.0
const DONE = 8.9
const DURATION = 9.6

const GROUND = 96
/** 男の子の 最後の x(左はし)。車の よこで 立ちどまる */
const KID_END = 9.5
const KID_HEIGHT = 40
/** 男の子の 手と 車の ひだり ハブ を つなぐ ひもの 長さ に あたる ずれ */
const KID_START = 128

/** 車の いろ */
const CART = {
  body: '#e8604c',
  bodyDark: '#c9473a',
  plank: '#f2917f',
  wheel: '#3d6ea8',
  wheelDark: '#2d5486',
  hub: '#ffd24a',
  axle: '#5b5f6e',
  roof: '#4f9be0',
  roofLight: '#ffffff',
  roofDark: '#3a7dc0',
  pole: '#d9b25a',
  flag: '#e8453c',
} as const

/** 車の しゃりん(中心 x)。8画目の りょうはし */
const WHEEL_LEFT_X = 22
const WHEEL_RIGHT_X = 88
const AXLE_Y = 78
const WHEEL_R = 9

/** 男の子の 場所と かっこう。左むき に ひっぱって あるき、とまったら ふりむいて よろこぶ */
function kidAt(t: number): Placement & { readonly face: Expression; readonly gazeY: number } {
  const walking = walk(t, { from: KID_START, to: KID_END, start: START, end: ARRIVE, build: 'child', height: KID_HEIGHT, armSwing: 14 })
  const turn = turnAround(t, TURN, 'left', 'front', 0.3)
  const joy = span(t, TURN + 0.25, TURN + 0.65, backOut)
  const cheer = during(t, TURN + 0.4, INK - 0.1, 0.15)
  const hop = Math.abs(wave(t - TURN, 0.6)) * 2.6 * cheer
  // ひっぱる うで(てまえの 右うで)は うしろの ひもへ。ばんざい で りょうてを あげる
  const pull: PersonPose = { ...walking.pose, rightArm: { to: [walking.x + 7, GROUND - 25] }, torso: -5, head: 10 }
  const up = posture('banzai', 'front')
  const cheerPose: PersonPose = { ...up, rightArm: mixLimb({ swing: 5, bend: 8 }, up.rightArm ?? { swing: 160, bend: 10 }, joy), leftArm: mixLimb({ swing: 5, bend: 8 }, up.leftArm ?? { swing: 160, bend: 10 }, joy) }
  const turned = t >= TURN
  const face: Expression = t < ARRIVE ? 'worried' : t < TURN + 0.2 ? 'surprised' : 'joy'
  return {
    ...walking,
    ...(turned ? { x: KID_END, ...turn } : {}),
    y: GROUND,
    lift: turned ? hop : 0,
    pose: turned ? cheerPose : t < ARRIVE ? pull : { ...walking.pose, torso: 0 },
    face,
    gazeY: t < ARRIVE ? 0.8 : 0,
  }
}

/** 車の ずれ。男の子の あとを おって うごく(右から 入ってくる) */
function cartShift(kidX: number): number {
  return kidX - KID_END
}

/** しゃりん。ころがった きょりで まわる */
function Wheel({ cx, spin }: { readonly cx: number; readonly spin: number }) {
  return (
    <g>
      <circle cx={cx} cy={AXLE_Y} r={WHEEL_R} fill={CART.wheel} />
      <circle cx={cx} cy={AXLE_Y} r={WHEEL_R - 2.4} fill={CART.wheelDark} />
      <g transform={`rotate(${spin} ${cx} ${AXLE_Y})`}>
        {[0, 60, 120].map((deg) => (
          <rect key={deg} x={cx - 0.7} y={AXLE_Y - (WHEEL_R - 2.4)} width="1.4" height={(WHEEL_R - 2.4) * 2} rx="0.6" fill={CART.wheel} transform={`rotate(${deg} ${cx} ${AXLE_Y})`} />
        ))}
      </g>
      <circle cx={cx} cy={AXLE_Y} r="2.3" fill={CART.hub} />
    </g>
  )
}

/** パレードの 車(まえから 見た 形)。やね・荷台・じく・しゃりん・はたざお */
function Cart({ t, dx }: { readonly t: number; readonly dx: number }) {
  const spin = (-dx / (Math.PI * 2 * WHEEL_R)) * 360
  const flap = wave(t, 0.5)
  const bob = t < ARRIVE ? Math.abs(wave(t, 0.45)) * 0.7 : 0
  return (
    <Layer x={dx} y={-bob}>
      <ellipse cx="55" cy="97.6" rx="42" ry="2.6" fill="#000000" opacity="0.1" />
      {/* じく(8画目)と 荷台を つなぐ 足 */}
      <rect x="34" y="64" width="4" height="15" fill={CART.axle} />
      <rect x="72" y="64" width="4" height="15" fill={CART.axle} />
      <rect x="16" y="76.4" width="77" height="3.2" rx="1.4" fill={CART.axle} />
      <Wheel cx={WHEEL_LEFT_X} spin={spin} />
      <Wheel cx={WHEEL_RIGHT_X} spin={spin} />
      {/* 荷台(4・5画目 の はこ)。おくの かべ → へいたい → てまえの いた(6・7画目) */}
      <rect x="29.5" y="39.5" width="50" height="27" rx="3.4" fill={CART.body} />
      <rect x="31.5" y="41.5" width="46" height="23" rx="2.2" fill={CART.bodyDark} />
      <Soldier t={t} />
      <path d="M29.5 50.6 H79.5 V63 Q79.5 66.5 76 66.5 H33 Q29.5 66.5 29.5 63 Z" fill={CART.body} />
      <rect x="31.5" y="52.4" width="46" height="2.8" rx="1.2" fill={CART.plank} />
      <rect x="31.5" y="62" width="46" height="2.6" rx="1.2" fill={CART.plank} />
      {/* やね(1〜3画目): 左に たれた ふち、うえの ひさし、したの はり */}
      <path d="M24 18.6 Q54 14.6 83 15 Q89.5 15.6 87.5 21.5 L84.5 25.8 L30 29.6 Q20.5 30.6 19.4 36 L18.6 24.4 Q19 20.4 24 18.6 Z" fill={CART.roof} />
      <path d="M26 20.2 Q54 16.4 82 16.8 L81 19.8 Q54 19.6 28 23.4 Z" fill={CART.roofLight} opacity="0.85" />
      <path d="M19.4 36 Q20.5 30.6 30 29.6 L33 29.4 L33 34 Q25 34.4 19.4 36 Z" fill={CART.roofDark} />
      <rect x="32.5" y="28.2" width="42" height="3.4" rx="1.6" fill={CART.roofDark} />
      <rect x="34" y="30" width="3" height="9.6" fill={CART.axle} />
      <rect x="72" y="30" width="3" height="9.6" fill={CART.axle} />
      {/* はたざお(9画目)と はた */}
      <rect x="53" y="12" width="2.2" height="85" rx="1" fill={CART.pole} />
      <circle cx="54.1" cy="11.6" r="1.6" fill={CART.hub} />
      <path d={`M55.2 12.4 Q${60 + flap * 2} ${10.6 + flap} ${66} 12.8 Q${61 + flap * 2} ${15 - flap} 55.2 16 Z`} fill={CART.flag} />
    </Layer>
  )
}

/**
 * 車の うえの おもちゃの へいたい。やねの したに 立つ ちいさな 人形。
 * 車が ついたら、「けいれい」して、からだ を すこし はずませる
 */
function Soldier({ t }: { readonly t: number }) {
  const salute = span(t, SALUTE, SALUTE + 0.35, backOut)
  const x = 43
  const y = 56
  const hat = { ...LOOKS.boy, hat: 'cap' as const, hatColor: '#3a4f9a' }
  const pose: PersonPose = {
    rightArm: mixLimb({ swing: 4, bend: 6 }, { to: [x - 5.5, y - 20.5] }, salute),
    leftArm: { swing: 4, bend: 6 },
  }
  return <Person x={x} y={y} facing="front" build="toddler" height={26} look={hat} face={salute > 0.5 ? 'smile' : 'normal'} pose={pose} lift={salute > 0.9 ? Math.abs(wave(t - SALUTE, 0.7)) * 1.2 * (1 - span(t, INK - 0.3, INK)) : 0} />
}

/** 車に ひもで つながった 男の子の 手。ひき ながら あるくあいだ だけ見える */
function Rope({ t, kid, dx }: { readonly t: number; readonly kid: Placement; readonly dx: number }) {
  if (t >= TURN - 0.05) return null
  const hand: readonly [number, number] = [kid.x + 7, GROUND - 25]
  const hub: readonly [number, number] = [WHEEL_LEFT_X + dx, AXLE_Y]
  return <path d={`M${hand[0]} ${hand[1]} Q${(hand[0] + hub[0]) / 2} ${hand[1] + 4} ${hub[0]} ${hub[1]}`} fill="none" stroke="#a8743c" strokeWidth="1.1" strokeLinecap="round" />
}

/** おんぷ。車が ついて へいたいが けいれい する あいだ、ぽんぽん と 上がる */
function Notes({ t }: SceneProps) {
  const show = during(t, SALUTE + 0.2, INK - 0.2, 0.25)
  if (show <= 0) return null
  return (
    <g opacity={show} fill="#f07f9e" stroke="#f07f9e" strokeWidth="0.8">
      {[0, 0.5, 1.0].map((offset, i) => {
        const p = ((t - SALUTE + offset) % 1.5) / 1.5
        const x = 62 + i * 11 + Math.sin(p * 6 + i) * 1.6
        const y = 12 - p * 9
        return (
          <g key={offset} opacity={Math.sin(p * Math.PI)}>
            <path d={`M${x} ${y} v-4.4 l2.6 -0.8 v4.2`} fill="none" />
            <ellipse cx={x - 0.8} cy={y} rx="1.1" ry="0.8" stroke="none" />
            <ellipse cx={x + 1.8} cy={y - 0.8} rx="1.1" ry="0.8" stroke="none" />
          </g>
        )
      })}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 9)
  const kid = kidAt(t)
  const dx = Math.max(0, cartShift(kid.x))
  // 車は 男の子の うしろで ついてくる。とまった あとは ぴたり と その場
  const settle = t >= ARRIVE ? 0 : dx
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Cart t={t} dx={settle} />
        <Rope t={t} kid={kid} dx={settle} />
        <Person {...kid} gaze={t >= TURN ? 0.9 : 0} look={{ ...LOOKS.boy, hat: 'cap', hatColor: '#d94a3a' }} />
        <Notes t={t} />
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
    { at: 0, label: '男の子が おもちゃの 車を ひく', sound: 'pop' },
    { at: ARRIVE, label: 'へいたいが けいれい', sound: 'pop' },
    { at: TURN, label: 'ふりむいて 大よろこび' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '軍 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
