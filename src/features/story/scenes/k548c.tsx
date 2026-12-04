/*
 * 和(わ): いねの おこめを みんなで いただく。にこにこ なかよし。
 *
 * ほね(画と絵の対応)
 *   1画目(ノ)  … いねの ほ(おこめの つぶが ついた、おもたく たれた あたま)
 *   2画目(一)  … いねの よこに のびた は
 *   3画目(丨)  … いねの くき
 *   4・5画目   … くきから ひらいた は(ななめ下・ななめ上)
 *   6〜8画目   … 「口」: おこめを いれた おおきな おひつ(まわりの わく と そこ)
 *                  みんなが おにぎりを 口に いれて にっこり
 *
 * ながれ
 *   いねが そだって、ほが みのる → おなかを すかせた 女の子
 *   → ほの つぶが おひつに おちて、ごはんに なる(ほかほか)
 *   → 男の子も きて、おにぎりを もらう → ぱくっ と 口に いれて、ふたりで にっこり
 *   → ほね が ひかって、絵が うすくなり、字「和」が のこる
 */
import { backOut, during, easeInOut, easeOut, inkTiming, mix, span, wave, type SceneModule, type SceneProps } from '../sceneKit'
import { Bone, BoneGlow, Ink, Layer, Sparkles } from '../sceneParts'
import { Backdrop, Hearts, LOOKS, mixLimb, PALETTE, Person, personRig, Sigh, walk, type Expression, type Look, type Placement, type Point } from '../sceneFigures'

const CHAR = '和'

/** くぎり の時間(秒) */
const GROW = 1.3
/** つぶが おひつへ おちる */
const FALL = 2.3
const COOKED = 4.0
/** 男の子が くる */
const BOY = 3.8
const BOY_ARRIVE = 5.2
/** おにぎりが とんでくる */
const BALL = 5.4
const EAT = 6.5
const INK = 8.6
const DONE = 11.3
const DURATION = 12

const GROUND = 96
const CHILD = 44
const GIRL_X = 51
const BOY_X = 100
/** 「口」(6〜8画目)の 外わく */
const TUB = { l: 60, r: 93, top: 45, bottom: 78 } as const
const TUB_MID = (TUB.l + TUB.r) / 2
const RICE_GOLD = '#e8b83c'
const RICE_WHITE = '#fffdf4'
const WOOD = '#c8905a'

/** 1画目(ほ)の 上の 点。つぶを この上に ならべる */
const EAR_POINTS: readonly Point[] = [
  [46.1, 19],
  [42.2, 21.4],
  [38, 23.4],
  [33.8, 25.1],
  [29.5, 26.7],
  [25.2, 28],
]

function Plant({ t }: SceneProps) {
  const stem = span(t, 0, 0.7, backOut)
  const leaves = span(t, 0.5, 1.1, backOut)
  const ear = span(t, 0.9, GROW + 0.3, easeOut)
  const sway = wave(t, 3.6) * 0.8
  return (
    <>
      <ellipse cx="36" cy="97.4" rx={17 * stem} ry="2.6" fill="#000000" opacity="0.1" />
      <Layer scaleX={0.6 + 0.4 * stem} scaleY={stem} origin={[38.8, 96]}>
        <Bone char={CHAR} n={3} color={PALETTE.leaf} width={3.2} />
      </Layer>
      <Layer scale={leaves} origin={[38.9, 62]} rotate={sway * 0.6}>
        {[2, 4, 5].map((n) => (
          <Bone key={n} char={CHAR} n={n} color={PALETTE.leaf} width={n === 5 ? 3.4 : 3} />
        ))}
      </Layer>
      {/* ほ: おもたく たれる。つぶは おひつへ おちる ぶんだけ へる */}
      <Layer opacity={ear} rotate={sway * 0.4} origin={[38.9, 28]}>
        <path d="M38.9 29 V22.6" stroke={PALETTE.leafDark} strokeWidth="2.2" strokeLinecap="round" />
        <Bone char={CHAR} n={1} color={PALETTE.leafDark} width={2.2} />
        {EAR_POINTS.map(([x, y], i) => {
          const gone = span(t, FALL + i * 0.16, FALL + i * 0.16 + 0.1)
          if (gone >= 1) return null
          return (
            <g key={i}>
              <ellipse cx={x} cy={y + 2.4} rx="1.5" ry="2.7" fill={RICE_GOLD} transform={`rotate(${-20 + i * 4} ${x} ${y + 2.4})`} />
              <ellipse cx={x - 2.2} cy={y + 3.8} rx="1.3" ry="2.4" fill="#d19f2a" transform={`rotate(${-35 + i * 4} ${x - 2.2} ${y + 3.8})`} />
            </g>
          )
        })}
      </Layer>
    </>
  )
}

/** ほから おひつへ ころころ おちる つぶ。つぎつぎ と とぶ */
function FallingGrains({ t }: SceneProps) {
  return (
    <>
      {EAR_POINTS.map(([x, y], i) => {
        const start = FALL + i * 0.16
        const p = span(t, start, start + 0.7)
        if (p <= 0 || p >= 1) return null
        const gx = x + (TUB_MID - x) * easeInOut(p)
        const gy = y + 2.4 + (TUB.top - 1 - y) * p * p - Math.sin(p * Math.PI) * 12
        return <ellipse key={i} cx={gx} cy={gy} rx="1.3" ry="2.2" fill={RICE_GOLD} transform={`rotate(${p * 280} ${gx} ${gy})`} />
      })}
    </>
  )
}

/** 「口」: おこめを いれる おおきな おひつ(きの たる) と、のせる 台 */
function Tub({ t }: SceneProps) {
  const pop = span(t, 0.9, 1.6, backOut)
  const rice = span(t, FALL + 0.6, COOKED, easeOut)
  const steam = during(t, COOKED - 0.3, BALL + 1.2, 0.4)
  const w = TUB.r - TUB.l
  const h = TUB.bottom - TUB.top
  return (
    <Layer scale={pop} origin={[TUB_MID, TUB.bottom + 18]}>
      {/* 台(ひくい つくえ) */}
      <rect x={TUB.l - 3} y={TUB.bottom} width={w + 6} height="3.4" rx="1" fill="#a87049" />
      <rect x={TUB.l + 1} y={TUB.bottom + 3} width="3.2" height={GROUND + 0.4 - TUB.bottom - 3} fill="#8c5b3c" />
      <rect x={TUB.r - 4.2} y={TUB.bottom + 3} width="3.2" height={GROUND + 0.4 - TUB.bottom - 3} fill="#8c5b3c" />
      {/* ごはん(ほかほか の やま) */}
      <path d={`M${TUB.l + 1} ${TUB.top + 1} Q${TUB_MID} ${TUB.top + 1 - 15 * rice} ${TUB.r - 1} ${TUB.top + 1} Z`} fill={RICE_WHITE} />
      {/* おひつ */}
      <rect x={TUB.l} y={TUB.top} width={w} height={h} rx="3" fill={WOOD} />
      <rect x={TUB.l} y={TUB.top} width={w} height="3.6" rx="1.8" fill="#e0b27c" />
      {[0.25, 0.5, 0.75].map((k) => (
        <path key={k} d={`M${TUB.l + w * k} ${TUB.top + 4} V${TUB.bottom - 1}`} stroke="#b17d49" strokeWidth="0.7" />
      ))}
      <rect x={TUB.l} y={TUB.top + 9} width={w} height="3" fill="#8c5b3c" />
      <rect x={TUB.l} y={TUB.bottom - 11} width={w} height="3" fill="#8c5b3c" />
      <g opacity={steam} fill="none" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round">
        {[-8, 0, 8].map((dx, i) => {
          const p = ((t * 0.7 + i * 0.33) % 1 + 1) % 1
          return <path key={dx} d={`M${TUB_MID + dx} ${TUB.top - 12 - p * 6} q-2 -3 0 -6 q2 -3 0 -6`} opacity={Math.sin(p * Math.PI) * 0.9} />
        })}
      </g>
    </Layer>
  )
}

/** おにぎり(さんかく)。size 1 で 3.6 ぐらい の はんけい */
function Onigiri({ x, y, size, bite }: { readonly x: number; readonly y: number; readonly size: number; readonly bite: number }) {
  const s = Math.max(0.01, size) * (1 - bite * 0.55)
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 -4.4 Q1.4 -4.2 4.2 2.2 Q4.8 3.6 3.2 3.8 L-3.2 3.8 Q-4.8 3.6 -4.2 2.2 Q-1.4 -4.2 0 -4.4 Z" fill={RICE_WHITE} stroke="#e4ddc8" strokeWidth="0.35" />
      <path d="M-2.6 1.2 L2.6 1.2 L3.6 3.8 L-3.6 3.8 Z" fill="#2f4a3a" />
    </g>
  )
}

type Kid = {
  readonly x: number
  readonly dir: 1 | -1
  readonly look: Look
}

const GIRL: Kid = { x: GIRL_X, dir: 1, look: LOOKS.girl }
const BOY_KID: Kid = { x: BOY_X, dir: -1, look: LOOKS.boy }

/** こども の 場所(あし の うごき は 男の子 だけ walk) */
function kidPlace(t: number, kid: Kid): Placement {
  if (kid === BOY_KID) {
    return { y: GROUND, ...walk(t, { from: 130, to: BOY_X, start: BOY, end: BOY_ARRIVE, build: 'child', height: CHILD, step: CHILD * 0.34 }) }
  }
  return { x: kid.x, y: GROUND, facing: 'right', build: 'child', height: CHILD }
}

/** 手に もつ おにぎり の いち と、口の いち */
function eatingPoints(kid: Kid, place: Placement) {
  const head = personRig({ ...place, y: GROUND }).world.head
  const hold: Point = [kid.x + kid.dir * 6, GROUND - 26]
  const mouth: Point = [head[0] + kid.dir * 4.6, head[1] + 3]
  return { hold, mouth }
}

function Kids({ t }: SceneProps) {
  return (
    <>
      {[GIRL, BOY_KID].map((kid) => {
        const isBoy = kid === BOY_KID
        const appear = isBoy ? BOY : 0.5
        if (t < appear) return null
        const place = kidPlace(t, kid)
        const { hold, mouth } = eatingPoints(kid, place)
        const reach = span(t, BALL + (isBoy ? 0.5 : 0), BALL + 0.8, easeInOut)
        const eating = span(t, EAT + (isBoy ? 0.35 : 0), EAT + 0.7, easeInOut)
        // ぱくっ ぱくっ: 口 に 入れて、はなす を くり返す
        const munch = Math.abs(wave(t - EAT, 1.3)) * during(t, EAT + 0.7, INK + 0.2, 0.2)
        const armIdle = place.pose?.leftArm ?? { swing: 4, bend: 8 }
        const handUp = mixLimb(mixLimb(armIdle, { to: hold }, reach), { to: mouth }, eating)
        const face: Expression = !isBoy ? (t < FALL ? 'worried' : t < COOKED + 0.6 ? 'surprised' : t < EAT ? 'smile' : 'joy') : t < BOY_ARRIVE ? 'normal' : t < EAT ? 'smile' : 'joy'
        const armKey = isBoy ? 'rightArm' : 'leftArm'
        // おなかを すかせた 女の子: 手を おなかに(ぐう)
        const hungry = !isBoy ? during(t, 0.9, FALL, 0.3) : 0
        const tummy = mixLimb(armIdle, { to: [kid.x + 3, GROUND - 22] }, hungry)
        const free = reach > 0 ? handUp : tummy
        const pose = { ...(place.pose ?? {}), [armKey]: free, torso: munch * 2 * (isBoy ? -1 : 1), head: reach > 0 ? munch * 3 : 0 }
        return <Person key={kid.x} {...place} y={GROUND} look={kid.look} face={face} pose={pose} gaze={0} />
      })}
    </>
  )
}

/** おなかが すいた「ぐう」 と ためいき */
function Hungry({ t }: SceneProps) {
  const place = kidPlace(t, GIRL)
  const head = personRig({ ...place, y: GROUND }).world.head
  const show = during(t, 0.9, FALL, 0.3)
  return <Sigh x={head[0] - 6} y={head[1] + 4} p={span(t, 1.2, FALL, easeOut)} show={show} dir={-1} />
}

/** おにぎり: おひつ から ふわっと とんで、てに のる。そのあと 口へ */
function Rice({ t }: SceneProps) {
  return (
    <>
      {[GIRL, BOY_KID].map((kid) => {
        const isBoy = kid === BOY_KID
        const place = kidPlace(t, kid)
        const { hold, mouth } = eatingPoints(kid, place)
        const start = BALL + (isBoy ? 0.5 : 0)
        const fly = span(t, start, start + 0.8, easeInOut)
        if (fly <= 0) return null
        const eating = span(t, EAT + (isBoy ? 0.35 : 0), EAT + 0.7, easeInOut)
        const munch = Math.abs(wave(t - EAT, 1.3)) * during(t, EAT + 0.7, INK + 0.2, 0.2)
        const handX = mix(eating, 0, 1, hold[0], mouth[0])
        const handY = mix(eating, 0, 1, hold[1], mouth[1])
        const x = mix(fly, 0, 1, TUB_MID, handX)
        const y = mix(fly, 0, 1, TUB.top - 4, handY) - Math.sin(fly * Math.PI) * 10
        const eaten = span(t, EAT + 0.9, DONE - 0.8)
        return <Onigiri key={kid.x} x={x} y={y} size={1.0} bite={Math.min(1, eaten + munch * 0.1)} />
      })}
    </>
  )
}

function Scene({ t }: SceneProps) {
  const ink = inkTiming(t, INK, DONE, 8)
  const bump = Math.sin(span(t, DONE - 0.9, DONE - 0.45) * Math.PI) * 0.06
  const gHead = personRig({ ...kidPlace(t, GIRL), y: GROUND }).world.head
  return (
    <>
      <Layer opacity={ink.picture}>
        <Backdrop t={t} sun={[98, 14]} clouds={[[66, 8, 0.8]]} />
        <Plant t={t} />
        <Tub t={t} />
        <FallingGrains t={t} />
        <Kids t={t} />
        <Hungry t={t} />
        <Rice t={t} />
        <Hearts t={t} x={gHead[0] + 6} y={gHead[1] - 6} show={during(t, EAT + 1.2, INK + 0.1, 0.3)} />
        <Hearts t={t + 0.4} x={BOY_X - 8} y={GROUND - 52} show={during(t, EAT + 1.4, INK + 0.1, 0.3)} />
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
    { at: 0, label: 'いねが そだつ', sound: 'pop' },
    { at: 0.9, label: 'おなかを すかせた 女の子' },
    { at: FALL, label: 'ほの つぶが おひつへ', sound: 'pop' },
    { at: BOY, label: '男の子も やってくる' },
    { at: COOKED, label: 'ごはんが ほかほか' },
    { at: BALL, label: 'おにぎりを もらう', sound: 'pop' },
    { at: EAT, label: '口に いれて にっこり' },
    { at: INK, label: 'ほね が ひかり、絵が うすくなって 字になる', sound: 'stroke' },
    { at: DONE - 0.9, label: '和 の できあがり', sound: 'ok' },
  ],
  Scene,
}

export default scene
