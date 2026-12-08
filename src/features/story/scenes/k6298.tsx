/*
 * 折(おる): きこりが おので、かれた えだを ぽきっと おる。
 *
 * ほね(画と絵の対応)
 *   1画目(一)    … かれ木の よこに のびた えだ
 *   2画目(丨)    … かれ木の みき
 *   3画目(ノ)    … みきから たれた かれえだ(おのが あたって、まんなかで ぽきっと おれる)
 *   4・5・6画目  … おのの 頭(はの 刃は 左がわ、うしろの 出っぱりは 右がわ)
 *   7画目(丨)    … おのの え(さいごに きこりが 地面に 立てて もつ えが この線に 重なる)
 *
 * ながれ
 *   かれ木が たつ → さむそうな きこりが おのを かついで あるいてくる
 *   → かれえだを 見つけて おのを ふりあげる → 1どめは はねかえされる
 *   → 2どめで えだが ぽきっと おれて おちる(小鳥は びっくり)
 *   → きこりは びっくり → にっこり。おのを 立てて こちらを むく
 *   → ほね が ひかって、絵が うすくなり、字「折」が のこる
 *
 * 人は Person、あるきは walk、ふりむきは turnAround。おのは この場面の中で 小さな 関数に して描く
 * (え の 上の 手の 場所は、おのの かたむき から 計算して、うで に { to } で わたす)。
 */
import { backOut, during, easeIn, easeInOut, easeOut, inkTiming, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Bird, Dust, LOOKS, mixLimb, Person, Sigh, turnAround, walk, type Limb, type PersonProps } from '../sceneFigures'

const CHAR = '折'

/** くぎり の時間(秒) */
const WALK_FROM = 0.9
const WALK_TO = 2.9
const COCK1 = 3.1
const HIT1 = 3.4
const RECOIL = 3.55
const COCK2 = 4.35
/** 2どめ。ここで えだが おれる */
const HIT2 = 4.62
const TURN = 5.7
const INK = 7.0
const DONE = 10.3
const DURATION = 11

const GROUND = 96
const MAN_X = 62
const MAN_HEIGHT = 56

type Pt = readonly [number, number]
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k
const rad = (deg: number): number => (deg * Math.PI) / 180

/** きまった時間 に きまった 値 を通り、あいだ を なめらかに つなぐ */
function keyed<T>(t: number, keys: readonly (readonly [number, T])[], blend: (a: T, b: T, k: number) => T): T {
  const [first] = keys
  if (t <= first[0]) return first[1]
  for (let i = 1; i < keys.length; i += 1) {
    const [t0, a] = keys[i - 1]
    const [t1, b] = keys[i]
    if (t <= t1) return blend(a, b, span(t, t0, t1, easeInOut))
  }
  return keys[keys.length - 1][1]
}

/* ───── かれ木(3画目の えだ だけ おれる) ───── */
const DEAD = '#8a7566'
const DEAD_DARK = '#6e5a4c'
/** 3画目の えだ(左はし → みきの よこ → 右の先)。この どこで おれるか(0〜1) */
const BREAK_AT = 0.5
/** おれる ところ の 場所(3画目の 線の 上) */
const BREAK: Pt = [27.4, 56.3]

/** おれた えだ の うごき: ぶらんと さがる → おちる → 地面に ころがる */
function snapMotion(t: number): { readonly angle: number; readonly drop: number } {
  const hang = span(t, HIT2 + 0.05, HIT2 + 0.3, backOut)
  const fall = span(t, HIT2 + 0.35, HIT2 + 0.85, easeIn)
  // えだ は はじめ 左下を むく(約154度)。まず ま下へ ぶらさがり(-64度)、おちながら 左へ ねそべる(+25.5度)
  return { angle: -64 * hang + (64 + 25.5) * fall, drop: (GROUND - 1 - BREAK[1]) * fall }
}

function DeadTree({ t }: SceneProps) {
  const trunk = span(t, 0, 0.55, backOut)
  const boughs = span(t, 0.3, 0.85, backOut)
  // 1どめ・2どめ に あたった とき、木が ぷるっと ゆれる
  const shake = Math.sin(span(t, HIT1, HIT1 + 0.4) * Math.PI * 3) * (1 - span(t, HIT1, HIT1 + 0.4)) * 0.9 + Math.sin(span(t, HIT2, HIT2 + 0.5) * Math.PI * 3) * (1 - span(t, HIT2, HIT2 + 0.5)) * 1.3
  const broken = t >= HIT2
  const { angle, drop } = snapMotion(t)
  return (
    <>
      <ellipse cx="34" cy="97.6" rx={14 * trunk} ry="2.6" fill="#000000" opacity="0.1" />
      <Layer rotate={shake} origin={[34, GROUND]}>
        <Layer scaleX={0.6 + 0.4 * trunk} scaleY={trunk} origin={[34, GROUND]}>
          <path d="M26 97.5 Q32 92 31.6 85 L36.6 85 Q36.6 92 43 97.5 Z" fill={DEAD} />
          <Bone char={CHAR} n={2} color={DEAD} width={5.2} />
          <path d="M33 18 q1 6 0 12 M35 58 q-1 6 0 12" fill="none" stroke={DEAD_DARK} strokeWidth="0.9" strokeLinecap="round" />
        </Layer>
        <Layer scale={boughs} origin={[34, 45]}>
          <Bone char={CHAR} n={1} color={DEAD} width={3.4} />
          {/* 3画目: おれる まえは ぜんぶ、おれた あとは おれた ところ から みき がわ だけ */}
          <Bone char={CHAR} n={3} color={DEAD} width={3.6} from={broken ? BREAK_AT : 0} />
          {/* ちぎれた あとの ささくれ */}
          {broken && <path d={`M${BREAK[0]} ${BREAK[1] - 1.6} l-1.6 -1.2 M${BREAK[0]} ${BREAK[1] + 1.4} l-1.8 1.4`} stroke={DEAD_DARK} strokeWidth="0.8" strokeLinecap="round" />}
        </Layer>
        {/* おれて おちる えだ */}
        {broken && (
          <g transform={`translate(0 ${drop.toFixed(2)}) rotate(${angle.toFixed(2)} ${BREAK[0]} ${BREAK[1]})`}>
            <Bone char={CHAR} n={3} color={DEAD} width={3.6} from={0} to={BREAK_AT} />
          </g>
        )}
      </Layer>
    </>
  )
}

/* ───── おの ───── */
const HANDLE = 40
const HEAD_FROM = 33
const HEAD_TO = 41
const WOOD = '#a5764b'
const STEEL = '#b9c2cc'
const STEEL_EDGE = '#eef3f7'
const STEEL_DARK = '#7c8791'

type AxeState = {
  /** え の おしり の 場所 */
  readonly butt: Pt
  /** え の かたむき(ま上 から、左へ ふった 角度) */
  readonly tilt: number
  /** 下の 手・上の 手 の 場所(おしり から の きょり) */
  readonly low: number
  readonly high: number
}

/** おのの 手 の 場所(え の 上の 点) */
function along(axe: AxeState, s: number): Pt {
  return [axe.butt[0] - Math.sin(rad(axe.tilt)) * s, axe.butt[1] - Math.cos(rad(axe.tilt)) * s]
}

/** きこりの 手 の 目あて(下の 手 の 場所 と かたむき)から、おのの 形 を きめる */
function axeAt(t: number, manX: number): AxeState {
  // [時間, 下の手の x(きこりから)・y, かたむき, 下の手 の 場所, 上の手 の 場所]
  const keys: readonly (readonly [number, readonly [number, number, number, number, number]])[] = [
    [COCK1 - 0.2, [-5, 65, -45, 8, 16]],
    [COCK1, [-4, 54, -25, 8, 16]],
    [HIT1, [-7, 60, 80, 8, 16]],
    [RECOIL, [-7, 60, 80, 8, 16]],
    [RECOIL + 0.2, [-6, 58, 55, 8, 16]],
    [COCK2, [-4, 54, -25, 8, 16]],
    [HIT2, [-7, 60, 80, 8, 16]],
    [TURN - 0.1, [-7, 60, 80, 8, 16]],
    [TURN + 0.9, [12, 71, 0, 26, 32]],
  ]
  const [dx, hy, tilt, low, high] = keyed(t, keys, (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(a[3], b[3], k), lerp(a[4], b[4], k)] as const)
  return { butt: [manX + dx + Math.sin(rad(tilt)) * low, hy + Math.cos(rad(tilt)) * low], tilt, low, high }
}

function Axe({ axe }: { readonly axe: AxeState }) {
  return (
    <g transform={`translate(${axe.butt[0].toFixed(2)} ${axe.butt[1].toFixed(2)}) rotate(${(-axe.tilt).toFixed(2)})`}>
      <line x1="0" y1="0" x2="0" y2={-HANDLE} stroke={WOOD} strokeWidth="2.2" strokeLinecap="round" />
      {/* 頭: 左が 刃、右が うしろの 出っぱり */}
      <rect x="1" y={-HEAD_TO} width="3.2" height={HEAD_TO - HEAD_FROM + 1} rx="0.8" fill={STEEL_DARK} />
      <path d={`M1.4 ${-HEAD_TO} L-7.6 ${-HEAD_TO - 2.6} Q-9.6 ${-(HEAD_TO + HEAD_FROM) / 2} -7.6 ${-HEAD_FROM + 2.6} L1.4 ${-HEAD_FROM} Z`} fill={STEEL} />
      <path d={`M-7.6 ${-HEAD_TO - 2.6} Q-9.6 ${-(HEAD_TO + HEAD_FROM) / 2} -7.6 ${-HEAD_FROM + 2.6}`} fill="none" stroke={STEEL_EDGE} strokeWidth="0.9" strokeLinecap="round" />
    </g>
  )
}

/* ───── きこり ───── */
const HANG: Limb = { swing: 5, bend: 8 }

function manAt(t: number): PersonProps & { readonly axe: AxeState } {
  const walking = walk(t, { from: MAN_X + 75, to: MAN_X, start: WALK_FROM, end: WALK_TO, build: 'adult', height: MAN_HEIGHT, armSwing: 10 })
  const turn = turnAround(t, TURN, 'left', 'front')
  const axe = axeAt(t, walking.x)
  const grip = (s: number): Pt => along(axe, s)
  // 左むきの あいだ は 右手(てまえ)が 下、左手 が 上。ふりむいて 立てた あとは 画面の 右がわの 左手 で もつ
  const free = span(t, TURN, TURN + 0.5, easeInOut)
  const rightArm: Limb = mixLimb({ to: grip(axe.low) }, HANG, free)
  const leftArm: Limb = { to: grip(axe.high) }
  const swinging = t >= COCK1 - 0.2 && t < HIT2 + 0.2
  const face = t >= TURN + 0.3 ? 'joy' : t >= HIT2 + 0.15 ? 'surprised' : swinging ? 'strain' : t >= WALK_TO ? 'normal' : 'worried'
  return {
    ...walking,
    ...turn,
    y: GROUND,
    look: { ...LOOKS.man, top: '#c8553d', bottom: '#5a4a3a' },
    face,
    // 木を 見あげる(えだ は 目の 高さ より 上)
    gazeY: t >= WALK_TO && t < TURN ? -0.2 : 0,
    pose: { ...walking.pose, rightArm, leftArm, torso: (swinging ? lerp(0, 8, span(t, HIT1 - 0.3, HIT1)) * (1 - span(t, HIT2 + 0.3, HIT2 + 0.6)) : 0) },
    axe,
  }
}

/* ───── にぎやかし ───── */

/** かれ木の えだ に とまった 小鳥。おれる おと に びっくりして とんでいく */
function Songbird({ t }: SceneProps) {
  const arrive = span(t, 1.2, 1.9, easeOut)
  const leave = span(t, HIT2 + 0.05, HIT2 + 0.9, easeInOut)
  if (arrive <= 0 || leave >= 1) return null
  const perch: Pt = [43, 30.4]
  const flying = arrive < 1 || leave > 0
  const x = arrive < 1 ? lerp(-8, perch[0], arrive) : lerp(perch[0], 60, leave)
  const y = arrive < 1 ? lerp(8, perch[1], arrive) - Math.sin(arrive * Math.PI) * 6 : lerp(perch[1], -8, leave)
  const hop = flying ? 0 : Math.max(0, wave(t, 1.1)) * 0.8
  return <Bird x={x} y={y - hop} t={t} flying={flying} facing={arrive < 1 ? 'right' : 'left'} />
}

/** ぽきっ の しるし(おれた ところ から とびちる 木くず) */
function SnapMarks({ t }: SceneProps) {
  const p = span(t, HIT2, HIT2 + 0.3)
  const show = during(t, HIT2, HIT2 + 0.45, 0.1)
  if (show <= 0) return null
  return (
    <g opacity={show} stroke="#f2b134" strokeWidth="1" strokeLinecap="round">
      {[-110, -70, -30, 150].map((a) => (
        <path key={a} d={`M${BREAK[0] + Math.cos(rad(a)) * (3 + p * 2)} ${BREAK[1] + Math.sin(rad(a)) * (3 + p * 2)} L${BREAK[0] + Math.cos(rad(a)) * (6 + p * 4)} ${BREAK[1] + Math.sin(rad(a)) * (6 + p * 4)}`} />
      ))}
    </g>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 7)
  const man = manAt(t)
  const { axe, ...person } = man
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.05
  const landing = span(t, HIT2 + 0.8, HIT2 + 1.3)
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[92, 16]} clouds={[[24, 12, 0.7]]} tufts={[8, 70, 100]} />
        <DeadTree t={t} />
        <Songbird t={t} />
        <SnapMarks t={t} />
        <Dust x={19} y={GROUND} p={landing} />
        <Person {...person} />
        <Sigh x={MAN_X + 12} y={44} p={span(t, WALK_TO - 0.9, WALK_TO)} show={during(t, WALK_TO - 0.9, WALK_TO, 0.2)} />
        <Axe axe={axe} />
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
    { at: 0, label: 'かれ木が たつ', sound: 'pop' },
    { at: WALK_FROM, label: 'きこりが おのを かついで あるいてくる' },
    { at: COCK1, label: 'おのを ふりあげる', sound: 'pop' },
    { at: HIT2, label: 'ぽきっ! えだが おれる', sound: 'pop' },
    { at: TURN, label: 'にっこり。おのを 立てる' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '折 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
