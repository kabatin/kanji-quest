/*
 * 衛(まもる): おまわりさんが まちを みまわって、こまっている子を まもる。
 *
 * ほね(画と絵の対応)
 *   1・2・3画目 … 左がわ。3画目 は 木の みき、1・2画目 は その しげみ の ほうへ ななめに のびる えだ(みちの 左はし)
 *   4〜12画目   … まんなか。おまわりさん の ぐるりと みまわす あたま と 家(町)
 *   13画目      … おまわりさん の どう と あし(まんなか に たつ)
 *   14・15・16画目 … 右がわ。16画目 は 街灯の はしら、14・15画目 は その よこ
 *
 * ながれ
 *   町が できる(家・木・街灯)→ 右の 街灯の そばで 男の子が まいご になって こまっている
 *   → おまわりさんが あるいてきて、立ちどまって ぐるりと 町を みまわす
 *   → 男の子に きづいて、そばへ いく → 男の子は ほっとして よろこぶ(おまわりさんは 「もう だいじょうぶ」と 手を ふる)
 *   → ほね が ひかって、絵が うすくなり、字「衛」が のこる
 *
 * 人は Person(あるきは walk、ふりむきは turnAround)。おまわりさん は 青い 制服 と ぼうし(look)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Canopy, Hearts, House, LOOKS, mixLimb, Notice, PALETTE, Person, personRig, Question, turnAround, walk, type PersonProps } from '../sceneFigures'

const CHAR = '衛'

/** くぎり の時間(秒) */
const COME = 0.9
const STOP = 2.7
const LOOK_BACK = 3.0
const LOOK_FRONT = 3.7
const NOTICE = 3.9
const GO = 4.4
const MEET = 5.4
const INK = 6.8
const DONE = 10.0
const DURATION = 10.8

const GROUND = 96
/** おまわりさん(おとな)の 背 と、いちばん さいごの x(13画目 の どう と あし) */
const COP_HEIGHT = 58
const COP_STOP_X = 34
const COP_END_X = 54.6
/** 男の子 の はじめ の x(街灯の そば)と、かけよる さき */
const KID_X = 76
const KID_END_X = 68
const KID_HEIGHT = 44

const COP_LOOK = { hair: PALETTE.hairDark, top: '#3f64a8', bottom: '#2b3f66', hat: 'cap', hatColor: '#2b3f66' } as const
const KID_LOOK = { ...LOOKS.boy, top: '#f4c542' } as const
const POLE = '#8d99a6'
const LAMP_LIGHT = '#ffe58a'

/** 左の 木: 3画目 が みき。1・2画目 は えだ */
function LeftTree({ t }: SceneProps) {
  const trunk = span(t, 0, 0.5, backOut)
  const leaves = span(t, 0.35, 0.9, backOut)
  const sway = wave(t, 3.2) * 1.2
  return (
    <>
      <ellipse cx="25" cy="97.4" rx={9 * trunk} ry="2.2" fill="#000000" opacity="0.1" />
      <Layer scaleY={trunk} scaleX={0.6 + 0.4 * trunk} origin={[25, 96]}>
        <Bone char={CHAR} n={3} color={PALETTE.bark} width={5.4} />
      </Layer>
      <Layer scale={leaves} origin={[25, 52]}>
        <Bone char={CHAR} n={1} color={PALETTE.bark} width={2.6} />
        <Bone char={CHAR} n={2} color={PALETTE.bark} width={2.6} />
      </Layer>
      <Canopy x={21} y={22} r={20} grow={leaves} sway={sway} />
    </>
  )
}

/** 右の 街灯: 16画目 の はしら。上の あかりが ぽっと ともる */
function Streetlight({ t }: SceneProps) {
  const rise = span(t, 0.3, 0.8, backOut)
  const lit = span(t, 0.9, 1.3)
  return (
    <>
      <ellipse cx="85" cy="97" rx={4.5 * rise} ry="1.4" fill="#000000" opacity="0.1" />
      <Layer scaleY={rise} origin={[85, 96]}>
        <path d="M85 94 V47" stroke={POLE} strokeWidth="2.4" strokeLinecap="round" />
        <rect x="82.2" y="92" width="5.6" height="3.4" rx="1" fill={shadePole} />
        <path d="M85 47 q0 -4 5 -4.6" fill="none" stroke={POLE} strokeWidth="2" strokeLinecap="round" />
        <circle cx="91.4" cy="45" r={3.4 + lit * 0.4} fill={LAMP_LIGHT} opacity={0.35 + 0.65 * lit} />
        <circle cx="91.4" cy="45" r="2.4" fill={lit > 0.5 ? '#fff3b0' : '#e8eef5'} />
      </Layer>
    </>
  )
}
const shadePole = '#6f7b88'

/** 小鳥が 街灯から ぱっと とびたつ(男の子が ほっとした とき) */
function Sparrow({ t }: SceneProps) {
  const arrive = span(t, 1.2, 1.9, easeOut)
  const leave = span(t, MEET, MEET + 0.8, easeInOut)
  if (arrive <= 0 || leave >= 1) return null
  const flying = arrive < 1 || leave > 0
  const x = arrive < 1 ? 118 - arrive * 27 : 91 + leave * 30
  const y = arrive < 1 ? 8 + arrive * 28 - Math.sin(arrive * Math.PI) * 8 : 36 - leave * 30
  return <Bird x={x} y={y - (flying ? 0 : Math.max(0, wave(t, 1.0)) * 0.8)} t={t} flying={flying} facing={leave > 0 ? 'right' : 'left'} size={0.9} />
}

/** おまわりさん の 場所と かっこう */
function copAt(t: number): PersonProps {
  const first = walk(t, { from: -22, to: COP_STOP_X, start: COME, end: STOP, build: 'adult', height: COP_HEIGHT })
  const second = walk(t, { from: COP_STOP_X, to: COP_END_X, start: GO, end: MEET, build: 'adult', height: COP_HEIGHT })
  const walking = t < GO ? first : second
  // 立ちどまって ぐるりと みまわす: うしろ(左)を ちらっと 見て、また まえ(右)へ
  const turn = t < LOOK_FRONT ? turnAround(t, LOOK_BACK, 'right', 'left') : turnAround(t, LOOK_FRONT, 'left', 'right')
  const around = during(t, STOP, NOTICE + 0.3, 0.2)
  const greet = span(t, MEET + 0.1, MEET + 0.35, easeOut)
  const wag = wave(t, 0.5) * 8
  const hello = { swing: 128, bend: 30 + wag }
  const down = { swing: 4, bend: 8 }
  // みまわす とき、手を ひたいに かざす(左手 = てまえ の うで)。 あいさつ は 左手 を ふる
  const shade = { swing: 118, bend: 125 }
  const arm = mixLimb(mixLimb(down, shade, t < GO ? around : 0), hello, greet)
  const pose = { ...walking.pose, leftArm: t < STOP || (t >= GO && t < MEET) ? walking.pose.leftArm : arm, torso: 2 + around * 2 }
  const joy = t >= MEET
  return {
    ...walking,
    ...(t >= STOP ? turn : {}),
    y: GROUND,
    build: 'adult',
    height: COP_HEIGHT,
    look: COP_LOOK,
    face: joy ? 'smile' : t >= NOTICE ? 'surprised' : 'normal',
    gaze: 0,
    pose,
  }
}

/** 男の子: まいご で こまっている → おまわりさん に きづくと かけよる → ほっと よろこぶ */
function kidAt(t: number): PersonProps {
  const walking = walk(t, { from: KID_X, to: KID_END_X, start: GO + 0.2, end: MEET, build: 'child', height: KID_HEIGHT })
  // はじめ は 正面 で うつむく。おまわりさんが 来ると そちら(左)へ むく
  const turn = turnAround(t, GO, 'front', 'left')
  const joy = t >= MEET
  const rub = t < GO ? wave(t, 0.7) * 10 : 0
  const pose = t < GO ? { leftArm: { swing: 55 + rub, bend: 120 }, rightArm: { swing: 4, bend: 8 } } : walking.pose
  return {
    ...walking,
    ...turn,
    y: GROUND,
    look: KID_LOOK,
    opacity: span(t, 0.8, 1.0),
    face: joy ? 'joy' : t >= GO ? 'surprised' : 'worried',
    gazeY: t < GO ? 0.7 : 0,
    pose,
  }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 16)
  const cop = copAt(t)
  const kid = kidAt(t)
  const copHead = personRig(cop).world.head
  const kidHead = personRig(kid).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} clouds={[[88, 14, 0.7]]} />
        <House x={54} y={88} width={36} grow={span(t, 0, 0.6)} />
        <LeftTree t={t} />
        <Streetlight t={t} />
        <Sparrow t={t} />
        <Person {...kid} />
        <Question x={kidHead[0] + 7} y={kidHead[1] - 9} show={during(t, 1.1, GO, 0.2)} t={t} />
        <Hearts t={t} x={kidHead[0] + 1} y={kidHead[1] - 9} show={during(t, MEET + 0.1, INK - 0.3, 0.3)} />
        <Person {...cop} opacity={span(t, COME - 0.1, COME + 0.1)} />
        <Notice x={copHead[0]} y={copHead[1]} r={6} show={during(t, NOTICE, GO + 0.3, 0.15)} dir={1} />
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
    { at: 0, label: '町が できる', sound: 'pop' },
    { at: COME, label: 'まいごの 男の子。おまわりさんが やってくる' },
    { at: STOP, label: '立ちどまって、町を ぐるりと みまわす' },
    { at: NOTICE, label: '男の子に きづく', sound: 'pop' },
    { at: MEET, label: 'そばへ いって、まもる。男の子は ほっと' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '衛 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
