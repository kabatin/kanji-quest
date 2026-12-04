/*
 * 意(こころの こえを ことばに する): 女の子が むねの おと(きもち)を きいて、ともだちに ことばで つたえる。
 *
 * ほね(画と絵の対応)
 *   1〜9画目(音) … 上の ふきだし(ことば)。こころの おとが、ふきだしに なって 空に ひろがる
 *   10〜13画目(心) … 下の ほう。女の子の むねに ある こころ(ハート)と、そこから ひびく おと
 *   (人の せい は 44 の まま なので、字とは ぴったり 重ならない。だいたい 上が ことば、下が こころ)
 *
 * ながれ
 *   女の子が 手を むねに あてて、なにか きもちが わいている → ハートが ぽん と 出て、おとが ひびく
 *   → ともだちが あるいてきて、女の子は 目を とじて おとを きく
 *   → ふうっと いきを すって、その おとを 声に して ともだちへ 言う(ふきだし)
 *   → ともだちが 「はっ」と して、にっこり うなずく。ふたりで ほっこり
 *   → ほね が ひかって、絵が うすくなり、字「意」が のこる
 *
 * 人は Person。ともだちの あるきは walk。ふきだし・ハート・おと は ここで 描く(1回きり の 物)。
 */
import { backOut, during, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, LOOKS, mixLimb, Person, personRig, Notice, walk, type PersonProps } from '../sceneFigures'

const CHAR = '意'

/** くぎり の時間(秒) */
const HEART = 0.9
const FRIEND_FROM = 1.2
const FRIEND_TO = 2.6
const LISTEN = 2.0
const BREATH = 3.4
const SPEAK = 3.9
const GLAD = 5.0
const INK = 6.2
const DONE = 9.6
const DURATION = 10.4

const GROUND = 96
const HEIGHT = 44
const GIRL_X = 32
const FRIEND_X = 76
/** 手を あてる むねの 高さ と、ハートの いち(女の子の まえ) */
const CHEST: readonly [number, number] = [GIRL_X + 7, 72]
const HEART_AT: readonly [number, number] = [GIRL_X + 15, 71]
/** ふきだし(上の ほう に 大きく) */
const BUBBLE = { x: 14, y: 9, w: 82, h: 29 }
const BUBBLE_TAIL: readonly [number, number] = [GIRL_X + 4, 47]

const PINK = '#f06c8e'
const PINK_LIGHT = '#ffb6c8'
const NOTE = '#7a5cd6'
const BAR_COLORS = ['#f2a93b', '#f06c8e', '#55b86e', '#5aa9e6', '#7a5cd6'] as const

function Heart({ t }: SceneProps) {
  const pop = Math.max(0, span(t, HEART, HEART + 0.5, backOut))
  if (pop <= 0) return null
  // どくん どくん と うつ。きいている あいだは すこし 大きく
  const beat = 1 + Math.max(0, wave(t, 0.7)) * 0.14
  const k = pop * beat * (1 + 0.15 * during(t, LISTEN, BREATH, 0.2))
  const [x, y] = HEART_AT
  return (
    <g transform={`translate(${x} ${y}) scale(${k * 1.6})`}>
      <circle r="4.6" fill={PINK_LIGHT} opacity="0.5" />
      <path d="M0 3.2 C-5.2 -0.4 -3.6 -4.8 0 -2.2 C3.6 -4.8 5.2 -0.4 0 3.2 Z" fill={PINK} />
      <ellipse cx="-1.7" cy="-1.9" rx="0.9" ry="0.55" fill="#ffffff" opacity="0.7" transform="rotate(-30 -1.7 -1.9)" />
    </g>
  )
}

/** こころの おとが ひびく: ハートから わっか が ひろがる */
function Ripples({ t }: SceneProps) {
  const on = during(t, HEART + 0.5, BREATH + 0.2, 0.2)
  if (on <= 0) return null
  return (
    <g fill="none" stroke={PINK} strokeWidth="0.8" opacity={on}>
      {[0, 0.45, 0.9].map((offset) => {
        const p = (((t - offset) % 1.35) + 1.35) % 1.35 / 1.35
        return <circle key={offset} cx={HEART_AT[0]} cy={HEART_AT[1]} r={3 + p * 11} opacity={Math.sin(p * Math.PI) * 0.8} />
      })}
    </g>
  )
}

/** おんぷ(ふたつ の まる と ぼう) */
function Note({ x, y, size, color = NOTE, rotate = 0 }: { readonly x: number; readonly y: number; readonly size: number; readonly color?: string; readonly rotate?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${size})`}>
      <path d="M1.6 2 V-5 L5 -4 V-2.6 L3 -3.2 V1" fill="none" stroke={color} strokeWidth="0.8" strokeLinecap="round" strokeLinejoin="round" />
      <ellipse cx="0.6" cy="2.3" rx="1.7" ry="1.2" fill={color} transform="rotate(-20 0.6 2.3)" />
    </g>
  )
}

/** ハートの そばで ふわふわ ういている おんぷ。きいている あいだ だけ */
function FloatingNotes({ t }: SceneProps) {
  const on = during(t, HEART + 0.6, BREATH, 0.25)
  if (on <= 0) return null
  return (
    <g opacity={on}>
      {[0, 0.6, 1.2].map((offset, i) => {
        const p = (((t - offset) % 1.8) + 1.8) % 1.8 / 1.8
        return <Note key={offset} x={HEART_AT[0] + 7 + i * 4 + Math.sin(p * 6) * 2} y={HEART_AT[1] - 3 - p * 14} size={0.75} rotate={Math.sin(p * 6) * 12} color={i === 1 ? PINK : NOTE} />
      })}
    </g>
  )
}

/** ふきだし: こころの おとが、ことば(いろいろの ぼう と おんぷ)に なって ひろがる */
function Bubble({ t }: SceneProps) {
  const open = Math.max(0, span(t, SPEAK, SPEAK + 0.5, backOut))
  if (open <= 0) return null
  const { x, y, w, h } = BUBBLE
  const cx = x + w / 2
  const cy = y + h / 2
  const voice = during(t, SPEAK + 0.2, GLAD + 0.6, 0.3)
  return (
    <Layer scale={open} origin={[BUBBLE_TAIL[0], BUBBLE_TAIL[1]]}>
      <rect x={x} y={y} width={w} height={h} rx="9" fill="#ffffff" opacity="0.95" stroke="#cfd8e6" strokeWidth="0.9" />
      <path d={`M${BUBBLE_TAIL[0] - 5} ${y + h - 0.6} L${BUBBLE_TAIL[0]} ${BUBBLE_TAIL[1]} L${BUBBLE_TAIL[0] + 6} ${y + h - 0.6} Z`} fill="#ffffff" opacity="0.95" />
      {/* ことば: おとの ぼう が 声に あわせて のびちぢみ */}
      {BAR_COLORS.map((color, i) => {
        const bx = cx - 20 + i * 8.5
        const bh = 6 + (wave(t + i * 0.13, 0.5 + i * 0.07) * 0.5 + 0.5) * 12 * voice
        return <rect key={color} x={bx - 2.2} y={cy - bh / 2} width="4.4" height={bh} rx="2.2" fill={color} />
      })}
      <Note x={x + 9} y={cy + 1} size={1.2} rotate={-10} />
      <Note x={x + w - 12} y={cy - 1} size={1.1} rotate={12} color={PINK} />
    </Layer>
  )
}

/** ハートから ふきだしへ、おとが とんで いく */
function FlyingNote({ t }: SceneProps) {
  const p = span(t, BREATH + 0.2, SPEAK + 0.15, easeInOut)
  if (p <= 0 || p >= 1) return null
  const x = HEART_AT[0] + (BUBBLE_TAIL[0] - HEART_AT[0]) * p
  const y = HEART_AT[1] + (BUBBLE_TAIL[1] - HEART_AT[1]) * p - Math.sin(p * Math.PI) * 4
  return <Note x={x} y={y} size={1 + p * 0.3} rotate={Math.sin(p * 8) * 14} color={PINK} />
}

/** 女の子: むねに 手を あてて きもちを きく → いきを すって 声に する */
function girlAt(t: number): PersonProps {
  const hand = { to: CHEST } as const
  const toFriend = { to: [GIRL_X + 20, 66] } as const
  const down = { swing: 3, bend: 8 } as const
  const arm = mixLimb(mixLimb(mixLimb(down, hand, span(t, 0.3, 0.8, easeOut)), down, span(t, BREATH - 0.2, BREATH + 0.1)), toFriend, span(t, SPEAK - 0.15, SPEAK + 0.3, easeOut))
  const armBack = mixLimb(arm, down, span(t, GLAD + 0.5, GLAD + 1.0))
  const listening = t >= LISTEN && t < BREATH
  const speaking = t >= SPEAK && t < GLAD
  const mouth = speaking && Math.floor(t * 5) % 2 === 0
  const breathBack = -4 * during(t, BREATH - 0.1, SPEAK + 0.05, 0.25)
  return {
    x: GIRL_X,
    y: GROUND,
    build: 'child',
    height: HEIGHT,
    facing: 'right',
    look: LOOKS.girl,
    face: t < HEART ? 'worried' : listening ? 'closed' : t < LISTEN ? 'normal' : speaking ? (mouth ? 'joy' : 'smile') : t >= GLAD ? 'smile' : 'normal',
    pose: { leftArm: armBack, rightArm: { swing: 3, bend: 8 }, torso: breathBack + (listening ? 2 : 0), head: listening ? 6 : t < HEART ? 5 : 0 },
    hairSway: wave(t, 0.6) * 2,
  }
}

/** ともだち: あるいてきて、女の子を 見る。ことばを きいて びっくり → にっこり */
function friendAt(t: number): PersonProps {
  const w = walk(t, { from: FRIEND_X + 56, to: FRIEND_X, start: FRIEND_FROM, end: FRIEND_TO, build: 'child', height: HEIGHT })
  const nod = Math.max(0, wave(t, 0.8)) * 6 * span(t, GLAD, GLAD + 0.3)
  const face = t >= GLAD ? 'joy' : t >= SPEAK + 0.5 ? 'surprised' : 'normal'
  return {
    ...w,
    y: GROUND,
    look: LOOKS.boy,
    face,
    pose: t < FRIEND_TO ? w.pose : { head: nod, torso: nod * 0.3 },
  }
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 13)
  const girl = girlAt(t)
  const friend = friendAt(t)
  const friendHead = personRig(friend).world.head
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} />
        <Person {...friend} />
        <Person {...girl} />
        <Heart t={t} />
        <Ripples t={t} />
        <FloatingNotes t={t} />
        <FlyingNote t={t} />
        <Bubble t={t} />
        <Notice x={friendHead[0]} y={friendHead[1] - 5} r={5} show={during(t, SPEAK + 0.5, SPEAK + 1.2, 0.15)} dir={-1} />
        <Hearts t={t} x={friendHead[0] + 3} y={friendHead[1] - 10} show={during(t, GLAD, INK - 0.2, 0.3)} />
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
    { at: 0, label: '女の子が むねに 手を あてる', sound: 'pop' },
    { at: HEART, label: 'こころ(ハート)が ぽん と 出て、おとが ひびく', sound: 'pop' },
    { at: LISTEN, label: 'こころの おとを きく' },
    { at: SPEAK, label: 'その おとを ことばに して、ともだちに つたえる', sound: 'pop' },
    { at: GLAD, label: 'ともだちが にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '意 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
