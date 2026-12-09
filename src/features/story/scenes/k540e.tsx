/*
 * 后(きさき): お城の まどから、おきさきさまが ごあいさつ。
 *
 * ほね(画と絵の対応) ※ 分けない字。ぜんぶで 1つの お城の 絵
 *   1画目(ノ)   … お城の やね の ななめの ふち
 *   2画目(ノ)   … お城の 左がわの かべ(下が ひろがった いしがき)。てっぺんに 旗
 *   3画目(一)   … かべ の 上を まわる いしの ひさし
 *   4・5・6画目(口) … まど の わく。この 口 の 中から おきさきさまが かおを 出す
 *
 * ながれ
 *   お城が 立つ → 女の子が あるいてきて「だれが いるのかな?」と まどを 見上げる
 *   → カーテンが ひらき、おきさきさまが あらわれて 手を ふり、くちを ひらいて ごあいさつ
 *   → 女の子は はっと して、うれしそうに おじぎを かえす
 *   → ほね が ひかって、絵が うすくなり、字「后」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Hearts, mixLimb, Notice, PALETTE, Person, personRig, posture, Question, walk } from '../sceneFigures'

const CHAR = '后'

/** くぎり の時間(秒) */
const WALK_FROM = 0.7
const WALK_TO = 2.3
const OPEN = 3.4
const APPEAR = 3.9
const GREET = 4.6
const REPLY = 6.0
const INK = 7.1
const DONE = 10.0
const DURATION = 10.6

const GROUND = 96
/** まど の あな(口 の 中) */
const HOLE = { x: 41.5, y: 66, w: 37, h: 23 } as const
const GIRL_X = 101
const QUEEN_X = 60
const QUEEN_HEIGHT = 58
/** おきさき の あたまの まんなか の たかさ(まど の まんなか より 少し 上) */
const QUEEN_HEAD_Y = 77

const STONE = '#ddd6c8'
const STONE_SHADE = '#c5bcab'
const STONE_DARK = '#a79f90'
const ROOF_TRIM = '#b24a35'
const CURTAIN = '#e8647a'
const GOLD = '#f2b632'

/** お城: かべ・やね・まど。下から せりあがる */
function Castle({ t }: SceneProps) {
  const rise = span(t, 0, 1.0, backOut)
  const roofIn = span(t, 0.35, 1.0, backOut)
  const flag = wave(t, 1.3)
  return (
    <>
      <ellipse cx="52" cy="97.6" rx={46 * rise} ry="2.6" fill="#000000" opacity="0.1" />
      <Layer scaleY={rise} origin={[52, 97]}>
        {/* かべ: 左は 2画目に そって 下が ひろがる */}
        <path d="M29.7 33 L93 33 L93 97 L8.5 97 C10 93 11 90 11.5 87.3 C19 81 24 73 26.9 63.6 C28.6 54 29.6 44.5 29.7 33 Z" fill={STONE} />
        <path d="M93 33 L93 97 L84 97 L84 33 Z" fill={STONE_SHADE} />
        {/* いし の めじ */}
        <path d="M30 56 H40 M80 56 H92 M28 66 H38 M80 70 H92 M22 76 H38 M80 80 H92 M16 86 H38 M80 90 H92 M52 51 V57 M66 51 V57" fill="none" stroke={STONE_SHADE} strokeWidth="0.9" strokeLinecap="round" />
        <Bone char={CHAR} n={2} color={STONE_DARK} width={3.6} />
        <Bone char={CHAR} n={3} color={STONE_DARK} width={4.2} />
      </Layer>
      <Layer scale={roofIn} origin={[60, 33]}>
        <path d="M70.2 12 L96 33.5 L26 33.5 Z" fill={PALETTE.roof} />
        <Bone char={CHAR} n={1} color={ROOF_TRIM} width={3.4} />
        <path d="M70.2 12 V9" stroke={GOLD} strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="70.2" cy="8.4" r="1.5" fill={GOLD} />
      </Layer>
      {/* 左の とう の てっぺんの 旗 */}
      <Layer opacity={roofIn}>
        <path d="M28.8 25.5 V14" stroke={PALETTE.barkDark} strokeWidth="1" strokeLinecap="round" />
        <path d={`M29.3 14.4 Q${34 + flag * 1.4} ${13 + flag} ${38 + flag * 2} ${15.6} Q${34 + flag * 1.4} ${18 - flag} 29.3 19 Z`} fill={CURTAIN} />
      </Layer>
    </>
  )
}

/** まど の あな・カーテン・おきさき・わく。おきさき は あな の 中だけに 見える */
function Window({ t }: SceneProps) {
  const open = span(t, OPEN, OPEN + 0.7, easeInOut)
  const appear = span(t, APPEAR, APPEAR + 0.7, easeOut)
  const wave1 = span(t, GREET, GREET + 0.4) * (1 - span(t, REPLY + 0.6, REPLY + 1.0))
  const wag = wave(t, 0.55) * 7
  const talk = during(t, GREET, REPLY + 0.7, 0.1)
  const bowing = Math.sin(span(t, GREET + 0.1, GREET + 1.0) * Math.PI) * 6
  const face = t < GREET ? 'normal' : talk > 0.5 && wave(t, 0.7) > -0.2 ? 'joy' : 'smile'
  const handRaise: readonly [number, number] = [72.5 + wag * 0.35, 71.5 - wag * 0.25]
  const rest = { swing: 4, bend: 8 }
  const pose = {
    rightArm: rest,
    leftArm: mixLimb(rest, { to: handRaise }, wave1),
    torso: bowing * 0.4,
    head: bowing * 0.5,
  }
  const queen = {
    x: QUEEN_X,
    y: QUEEN_HEAD_Y + 51 + (1 - appear) * 26,
    build: 'adult',
    height: QUEEN_HEIGHT,
    facing: 'front',
    look: { hair: PALETTE.hairDark, hairStyle: 'bun', top: '#c24f8a', bottom: '#c24f8a', bottomKind: 'dress', sleeves: 'long', accent: GOLD },
    pose,
    face,
  } as const
  const head = personRig(queen).world.head
  const half = HOLE.w / 2
  // カーテン 1まい の はば(とじて いると はんぶん、ひらくと 3.2)
  const curtain = half - open * (half - 3.2)
  return (
    <g opacity={span(t, 0.2, 0.7)}>
      {/* あな の おく: へや の あかり */}
      <rect x={HOLE.x} y={HOLE.y} width={HOLE.w} height={HOLE.h} rx="1" fill="#8a6a86" />
      <rect x={HOLE.x} y={HOLE.y} width={HOLE.w} height={7} fill="#7a5a76" />
      {/* 入れ子の svg は はみだした ぶんを きりとる(おきさき の からだは まど の 中だけ) */}
      <svg x={HOLE.x} y={HOLE.y} width={HOLE.w} height={HOLE.h} viewBox={`${HOLE.x} ${HOLE.y} ${HOLE.w} ${HOLE.h}`} overflow="hidden">
        {appear > 0 && (
          <Person
            {...queen}
            headwear={
              <>
                <path d="M-0.62 -0.8 L-0.66 -1.32 L-0.32 -1.05 L0 -1.45 L0.32 -1.05 L0.66 -1.32 L0.62 -0.8 Z" fill={GOLD} stroke="#d99a1a" strokeWidth="0.06" strokeLinejoin="round" />
                <circle cx="0" cy="-1.12" r="0.1" fill={PALETTE.fruit} />
              </>
            }
          />
        )}
        {/* カーテン: ひらくと 左右の はしへ よる */}
        <rect x={HOLE.x - 0.5} y={HOLE.y} width={curtain + 0.5} height={HOLE.h} fill={CURTAIN} />
        <rect x={HOLE.x + HOLE.w - curtain} y={HOLE.y} width={curtain + 0.5} height={HOLE.h} fill={CURTAIN} />
        <path d={`M${HOLE.x + curtain - 2.5} ${HOLE.y} V${HOLE.y + HOLE.h} M${HOLE.x + HOLE.w - curtain + 2.5} ${HOLE.y} V${HOLE.y + HOLE.h}`} stroke="#c94b66" strokeWidth="0.8" />
      </svg>
      {/* ごあいさつ の 音: くちから ひろがる しるし */}
      <Layer opacity={talk * 0.9}>
        {[0, 1].map((i) => {
          const p = (((t - GREET) / 0.9 + i * 0.5) % 1 + 1) % 1
          return <path key={i} d={`M${head[0] + 9 + p * 6} ${head[1] - 2 - p * 3} q2 2 0 5`} fill="none" stroke={GOLD} strokeWidth="1" strokeLinecap="round" opacity={Math.sin(p * Math.PI)} />
        })}
      </Layer>
      {/* まど の わく(口) */}
      <Bone char={CHAR} n={4} color={PALETTE.wood} width={3.2} />
      <Bone char={CHAR} n={5} color={PALETTE.wood} width={3.2} />
      <Bone char={CHAR} n={6} color={PALETTE.wood} width={3.6} />
    </g>
  )
}

/** 女の子: あるいてきて、見上げて、はっと して、おじぎ */
function Girl({ t }: SceneProps) {
  const w = walk(t, { from: GIRL_X + 34, to: GIRL_X, start: WALK_FROM, end: WALK_TO, build: 'child', height: 44, armSwing: 20 })
  const looking = span(t, WALK_TO + 0.1, WALK_TO + 0.6, easeOut)
  const surprise = during(t, APPEAR + 0.2, GREET + 0.5, 0.15)
  const bow = Math.sin(span(t, REPLY, REPLY + 1.3) * Math.PI)
  const joyful = t >= GREET + 0.6
  const walking = t < WALK_TO
  const face = walking ? 'normal' : t < APPEAR + 0.2 ? 'worried' : t < GREET + 0.6 ? 'surprised' : 'joy'
  const stand = { ...posture('stand', 'left'), head: -14 * looking + 6 * bow, torso: bow * 22 }
  const pose = walking ? { ...w.pose, head: -4 } : { ...stand, rightArm: mixLimb({ swing: 3, bend: 8 }, { swing: 8, bend: 8 }, looking), leftArm: { swing: 3 + bow * 10, bend: 8 } }
  const girl = { ...w, y: GROUND, look: { ...{ hairStyle: 'ponytail', top: '#ff8f5a', bottomKind: 'skirt', sleeves: 'short' } as const }, pose, face, hairSway: wave(t, 0.5) * (walking ? 10 : 2) } as const
  const head = personRig(girl).world.head
  return (
    <>
      <Person {...girl} />
      <Question x={head[0] - 8} y={head[1] - 12} show={during(t, WALK_TO + 0.3, APPEAR + 0.1, 0.2)} t={t} size={7} />
      <Notice x={head[0]} y={head[1]} r={5.6} show={surprise} dir={-1} />
      <Hearts t={t} x={head[0] + 4} y={head[1] - 8} show={during(t, REPLY - 0.3, REPLY + 1.6, 0.25) * (joyful ? 1 : 0)} />
    </>
  )
}

/** にぎやかし: お城の 上を 小鳥が とぶ */
function Flyer({ t }: SceneProps) {
  const p = span(t, 1.2, 4.2)
  if (p <= 0 || p >= 1) return null
  return <Bird x={118 - p * 130} y={10 + Math.sin(p * 6) * 2.5} t={t} flying facing="left" size={0.8} />
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 6)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[96, 16]} />
        <Castle t={t} />
        <Window t={t} />
        <Girl t={t} />
        <Flyer t={t} />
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
    { at: 0, label: 'お城が 立つ', sound: 'pop' },
    { at: WALK_FROM, label: '女の子が あるいてくる' },
    { at: WALK_TO + 0.3, label: '「だれが いるのかな?」' },
    { at: OPEN, label: 'まどの カーテンが ひらく', sound: 'pop' },
    { at: GREET, label: 'おきさきさまが ごあいさつ' },
    { at: REPLY, label: '女の子も おじぎ', sound: 'ok' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '后 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
